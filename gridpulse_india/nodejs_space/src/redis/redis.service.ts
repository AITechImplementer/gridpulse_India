import { Injectable, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private connectionFailed = false;

  constructor(private config: ConfigService) {}

  private getClient(): Redis | null {
    if (this.connectionFailed) return null;
    if (!this.client) {
      const url = this.config.get<string>('REDIS_URL');
      if (!url) {
        this.logger.warn('REDIS_URL not set, caching disabled');
        this.connectionFailed = true;
        return null;
      }
      try {
        this.client = new Redis(url, { maxRetriesPerRequest: 1, lazyConnect: true, connectTimeout: 3000 });
        this.client.on('error', (err) => {
          this.logger.warn(`Redis error: ${err.message}`);
        });
        this.client.connect().catch(() => {
          this.connectionFailed = true;
          this.client = null;
        });
      } catch {
        this.connectionFailed = true;
        return null;
      }
    }
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    try {
      const c = this.getClient();
      if (!c) return null;
      return await c.get(key);
    } catch {
      return null;
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    try {
      const c = this.getClient();
      if (!c) return;
      if (ttlSeconds) {
        await c.setex(key, ttlSeconds, value);
      } else {
        await c.set(key, value);
      }
    } catch {
      // ignore
    }
  }

  async del(key: string): Promise<void> {
    try {
      const c = this.getClient();
      if (!c) return;
      await c.del(key);
    } catch {
      // ignore
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit().catch(() => {});
    }
  }
}
