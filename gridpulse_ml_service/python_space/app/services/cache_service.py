"""Redis caching layer with graceful in-memory fallback (SWR-09, SRS-F-10).

TTL policy: forecasts 30 min, current carbon data 5 min. If Redis is not
configured or becomes unreachable, operations transparently fall back to a
bounded in-process cache so requests keep working (degraded, per-instance).
"""
from __future__ import annotations

import json
import time
from abc import ABC, abstractmethod
from collections import OrderedDict
from typing import Any

from app.config import Settings
from app.utils.logging import get_logger

log = get_logger(__name__)

KEY_PREFIX = "gridpulse:v1"


class CacheBackend(ABC):
    name: str = "abstract"

    @abstractmethod
    async def get(self, key: str) -> str | None: ...

    @abstractmethod
    async def set(self, key: str, value: str, ttl: int) -> None: ...

    @abstractmethod
    async def delete(self, *keys: str) -> int: ...

    @abstractmethod
    async def delete_prefix(self, prefix: str) -> int: ...

    @abstractmethod
    async def ping(self) -> bool: ...

    async def close(self) -> None:  # noqa: B027 - optional hook
        pass


class InMemoryCache(CacheBackend):
    name = "memory"

    def __init__(self, max_entries: int = 5000) -> None:
        self._data: OrderedDict[str, tuple[float, str]] = OrderedDict()
        self.max_entries = max_entries

    async def get(self, key: str) -> str | None:
        item = self._data.get(key)
        if item is None:
            return None
        expires, value = item
        if expires < time.monotonic():
            self._data.pop(key, None)
            return None
        self._data.move_to_end(key)
        return value

    async def set(self, key: str, value: str, ttl: int) -> None:
        self._data[key] = (time.monotonic() + ttl, value)
        self._data.move_to_end(key)
        while len(self._data) > self.max_entries:
            self._data.popitem(last=False)

    async def delete(self, *keys: str) -> int:
        return sum(1 for k in keys if self._data.pop(k, None) is not None)

    async def delete_prefix(self, prefix: str) -> int:
        doomed = [k for k in self._data if k.startswith(prefix)]
        for k in doomed:
            self._data.pop(k, None)
        return len(doomed)

    async def ping(self) -> bool:
        return True


class RedisCache(CacheBackend):
    name = "redis"

    def __init__(self, url: str) -> None:
        import redis.asyncio as redis

        self.client = redis.from_url(
            url,
            decode_responses=True,
            socket_timeout=2.0,
            socket_connect_timeout=2.0,
            health_check_interval=30,
            retry_on_timeout=False,
        )

    async def get(self, key: str) -> str | None:
        return await self.client.get(key)

    async def set(self, key: str, value: str, ttl: int) -> None:
        await self.client.set(key, value, ex=ttl)

    async def delete(self, *keys: str) -> int:
        return int(await self.client.delete(*keys)) if keys else 0

    async def delete_prefix(self, prefix: str) -> int:
        count = 0
        async for key in self.client.scan_iter(match=f"{prefix}*", count=500):
            count += int(await self.client.delete(key))
        return count

    async def ping(self) -> bool:
        return bool(await self.client.ping())

    async def close(self) -> None:
        await self.client.aclose()


class CacheService:
    """JSON cache facade: primary backend (Redis) with automatic in-memory fallback."""

    def __init__(self, primary: CacheBackend | None, fallback: CacheBackend | None = None) -> None:
        self.primary = primary
        self.fallback = fallback or InMemoryCache()

    @classmethod
    async def create(cls, settings: Settings) -> CacheService:
        primary: CacheBackend | None = None
        if settings.redis_url:
            try:
                primary = RedisCache(settings.redis_url)
                await primary.ping()
                log.info("cache_connected", backend="redis")
            except Exception as exc:  # noqa: BLE001
                log.warning("redis_unavailable_using_memory", error=str(exc))
        else:
            log.info("cache_connected", backend="memory", note="REDIS_URL not set")
        return cls(primary)

    # ------------------------------------------------------------- keys
    @staticmethod
    def forecast_key(region_code: str, model: str) -> str:
        return f"{KEY_PREFIX}:forecast:{region_code}:{model}"

    @staticmethod
    def forecast_prefix(region_code: str | None = None) -> str:
        return f"{KEY_PREFIX}:forecast:{region_code}:" if region_code else f"{KEY_PREFIX}:forecast:"

    @staticmethod
    def current_key(region_code: str) -> str:
        return f"{KEY_PREFIX}:current:{region_code}"

    @staticmethod
    def weather_key(region_code: str) -> str:
        return f"{KEY_PREFIX}:weather:{region_code}"

    # -------------------------------------------------------- operations
    @property
    def backend_name(self) -> str:
        return self.primary.name if self.primary else self.fallback.name

    async def _call(self, op: str, *args: Any) -> Any:
        if self.primary is not None:
            try:
                return await getattr(self.primary, op)(*args)
            except Exception as exc:  # noqa: BLE001 - degrade instead of failing the request
                log.warning("cache_primary_error", op=op, error=str(exc))
        return await getattr(self.fallback, op)(*args)

    async def get_json(self, key: str) -> Any | None:
        raw = await self._call("get", key)
        if raw is None:
            return None
        try:
            return json.loads(raw)
        except ValueError:
            return None

    async def set_json(self, key: str, value: Any, ttl: int) -> None:
        await self._call("set", key, json.dumps(value, default=str), ttl)

    async def delete(self, *keys: str) -> int:
        return await self._call("delete", *keys)

    async def invalidate_prefix(self, prefix: str) -> int:
        count = await self._call("delete_prefix", prefix)
        if self.primary is not None:  # also purge any values cached locally during an outage
            count += await self.fallback.delete_prefix(prefix)
        return count

    async def health(self) -> dict[str, Any]:
        if self.primary is None:
            return {"backend": "memory", "ok": True, "detail": "REDIS_URL not configured or unreachable at startup"}
        try:
            await self.primary.ping()
            return {"backend": "redis", "ok": True}
        except Exception as exc:  # noqa: BLE001
            return {"backend": "redis", "ok": False, "detail": str(exc), "fallback": "memory"}

    async def close(self) -> None:
        if self.primary is not None:
            await self.primary.close()
