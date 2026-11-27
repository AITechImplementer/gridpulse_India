"""Official Central Electricity Authority (CEA) daily generation reports: fetch + parse.

Grid-India (grid-india.in) publishes no stable machine-readable API and is
frequently unreachable, so real generation data is taken from the two official,
publicly downloadable CEA report series instead:

* **National Power Portal - Daily Generation Report (DGR)** - https://npp.gov.in
    - ``dgr1``  All-India / region-wise THERMAL, NUCLEAR, HYDRO actual generation (MU)
    - ``dgr2``  station-wise detail; the ``TYPE:`` subtotal rows split thermal into
      steam (coal + lignite) ``THERMAL``, gas ``THER (GT)`` and diesel ``THER (DG)``
    - ``dgr17`` All-India fuel-wise totals (coal, lignite, gas, diesel ...) - used for
      cross-verification only
  Conventional generation covers stations above 25 MW and **excludes renewables**.
* **CEA Renewable Project Monitoring - Daily Renewable Generation Report** -
  https://gen-re.cea.gov.in - wind, solar and other RES (biomass, bagasse, small
  hydro) actual generation per state and region (MU, net).

Both series are *daily energy totals for an IST calendar day*, typically published
the following afternoon (~17:00 IST). Intra-day (30-minute) resolution is derived
in :mod:`app.ingestion.profile`.

Everything below is pure parsing of bytes -> dicts so it is unit-testable offline
against the real report files in ``tests/fixtures/cea``.
"""
from __future__ import annotations

import asyncio
import io
import re
from dataclasses import dataclass, field
from datetime import date, datetime
from typing import Any

from app.ingestion.fetchers import HttpFetcher
from app.utils.exceptions import ParseError
from app.utils.logging import get_logger

log = get_logger(__name__)

NPP_BASE_URL = "https://npp.gov.in/public-reports/cea"
RE_BASE_URL = "https://gen-re.cea.gov.in/renewables/public/uploads/dailyReport/excel"
# npp.gov.in rejects some non-browser user agents; identify politely but browser-compatibly.
CEA_HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) GridPulseIndia/1.0 (carbon-aware EV charging research)",
    "Accept": "application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, */*",
}

XLS_MAGIC = b"\xd0\xcf\x11\xe0"  # OLE2 compound document (legacy .xls)
XLSX_MAGIC = b"PK\x03\x04"  # zip container (.xlsx)

#: Region names as they appear in each report -> RLDC code.
DGR1_REGIONS = {"NORTHERN": "NR", "WESTERN": "WR", "SOUTHERN": "SR", "EASTERN": "ER", "NORTH EASTERN": "NER"}
RE_REGIONS = {
    "northern region": "NR",
    "western region": "WR",
    "southern region": "SR",
    "eastern region": "ER",
    "north-eastern region": "NER",
}
REGION_ORDER = ("NR", "WR", "SR", "ER", "NER")
MU_TO_AVG_MW = 1000.0 / 24.0  # 1 MU/day == 41.667 MW average


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------
def to_num(value: Any) -> float | None:
    """'57,800.96' / 57800.96 / '' -> float | None."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value).strip().replace(",", "")
    if text in ("", "-", "--", "NA", "N/A"):
        return None
    try:
        return float(text)
    except ValueError:
        return None


def _xls_rows(content: bytes, label: str) -> list[list[Any]]:
    if not content.startswith(XLS_MAGIC):
        raise ParseError(f"{label}: not an XLS workbook (got {content[:16]!r})")
    import xlrd  # local import keeps module import cheap

    try:
        sheet = xlrd.open_workbook(file_contents=content).sheet_by_index(0)
    except Exception as exc:  # noqa: BLE001 - xlrd raises many types
        raise ParseError(f"{label}: unreadable XLS ({exc})") from exc
    return [sheet.row_values(r) for r in range(sheet.nrows)]


def _xlsx_rows(content: bytes, sheet: str, label: str) -> list[tuple[Any, ...]]:
    if not content.startswith(XLSX_MAGIC):
        raise ParseError(f"{label}: not an XLSX workbook (got {content[:16]!r})")
    import openpyxl

    try:
        wb = openpyxl.load_workbook(io.BytesIO(content), data_only=True, read_only=True)
    except Exception as exc:  # noqa: BLE001
        raise ParseError(f"{label}: unreadable XLSX ({exc})") from exc
    if sheet not in wb.sheetnames:
        raise ParseError(f"{label}: sheet {sheet!r} missing (have {wb.sheetnames})")
    rows = list(wb[sheet].iter_rows(values_only=True))
    wb.close()
    return rows


_DATE_PATTERNS = (
    (re.compile(r"(\d{1,2})-([A-Za-z]{3})-(\d{4})"), "%d-%b-%Y"),
    (re.compile(r"(\d{1,2})-([A-Za-z]+)-(\d{2})\b"), "%d-%B-%y"),
)


def _find_date(text: str) -> date | None:
    for pattern, fmt in _DATE_PATTERNS:
        m = pattern.search(text)
        if m:
            try:
                return datetime.strptime(m.group(0), fmt).date()
            except ValueError:
                continue
    return None


# --------------------------------------------------------------------------
# dgr1: All India / region-wise overview
# --------------------------------------------------------------------------
def parse_dgr1(content: bytes) -> dict[str, Any]:
    """Region-wise THERMAL / NUCLEAR / HYDRO today's actual generation (MU) + capacities.

    Columns (0-based): 1 label, 6 installed MW, 7 monitored MW, 9 today's programme MU,
    10 today's actual MU.
    """
    rows = _xls_rows(content, "dgr1")
    report_date = None
    for row in rows[:6]:
        for cell in row:
            if isinstance(cell, str) and "Generation Overview" in cell:
                report_date = _find_date(cell)
    regions: dict[str, dict[str, float]] = {}
    all_india: dict[str, float] = {}
    current: dict[str, float] | None = None
    for row in rows:
        label = str(row[1]).strip() if len(row) > 1 else ""
        upper = label.upper()
        if upper in DGR1_REGIONS:
            current = regions.setdefault(DGR1_REGIONS[upper], {})
            continue
        if upper == "ALL INDIA":
            current = all_india
            continue
        if current is None or len(row) < 11:
            continue
        key = {"THERMAL": "thermal", "NUCLEAR": "nuclear", "HYDRO": "hydro", "TOTAL": "total",
               "BHUTAN IMP.": "bhutan", "R.E.S": "res"}.get(upper)
        if key is None:
            continue
        actual = to_num(row[10])
        if actual is not None:
            current[key] = actual
        cap = to_num(row[6])
        if cap is not None:
            current[f"{key}_capacity_mw"] = cap
        prog = to_num(row[9])
        if prog is not None:
            current[f"{key}_programme"] = prog
    missing = [c for c in REGION_ORDER if c not in regions or "total" not in regions[c]]
    if missing:
        raise ParseError(f"dgr1: regions missing from report: {missing}")
    return {"report_date": report_date, "regions": regions, "all_india": all_india}


# --------------------------------------------------------------------------
# dgr2: station-wise detail -> per-region TYPE subtotals
# --------------------------------------------------------------------------
DGR2_TYPES = {"THERMAL": "steam", "THER (GT)": "gas", "THER (DG)": "diesel", "HYDRO": "hydro", "NUCLEAR": "nuclear"}


def parse_dgr2(content: bytes) -> dict[str, Any]:
    """Sum the ``TYPE:`` subtotal rows (actual MU, col 9) per region.

    A region block starts with the region name in col 0, immediately followed by a
    ``REGION TOTAL`` row. The Bhutan import block is reported separately.
    """
    rows = _xls_rows(content, "dgr2")
    out: dict[str, dict[str, float]] = {}
    region_totals: dict[str, float] = {}
    bhutan = 0.0
    region: str | None = None
    for i, row in enumerate(rows):
        c0 = str(row[0]).strip().upper()
        nxt = str(rows[i + 1][0]).strip().upper() if i + 1 < len(rows) else ""
        if nxt == "REGION TOTAL" and c0:
            region = DGR1_REGIONS.get(c0, "BHUTAN" if c0.startswith("BHUTAN") else None)
            continue
        if c0 == "REGION TOTAL" and region:
            value = to_num(row[9]) or 0.0
            if region == "BHUTAN":
                bhutan = value
            else:
                region_totals[region] = value
            continue
        if c0 == "TYPE:" and region in REGION_ORDER:
            kind = DGR2_TYPES.get(str(row[4]).strip().upper())
            if kind:
                bucket = out.setdefault(region, {})
                bucket[kind] = bucket.get(kind, 0.0) + (to_num(row[9]) or 0.0)
    if not out:
        raise ParseError("dgr2: no TYPE subtotal rows found")
    return {"regions": out, "region_totals": region_totals, "bhutan": bhutan}


# --------------------------------------------------------------------------
# dgr17: All-India fuel-wise (verification only)
# --------------------------------------------------------------------------
def parse_dgr17(content: bytes) -> dict[str, float]:
    rows = _xls_rows(content, "dgr17")
    names = {"COAL": "coal", "LIGNITE": "lignite", "NATURAL GAS": "gas", "DIESEL": "diesel",
             "HIGH SPEED DIESEL": "hsd", "NAPTHA": "naphtha", "TOTAL THERMAL": "thermal", "NUCLEAR": "nuclear",
             "HYDRO": "hydro", "BHUTAN IMP.": "bhutan", "TOTAL": "total"}
    out: dict[str, float] = {}
    for row in rows:
        if len(row) < 7:
            continue
        key = names.get(str(row[1]).strip().upper())
        val = to_num(row[6])
        if key and val is not None:
            out[key] = val
    if "coal" not in out:
        raise ParseError("dgr17: fuel rows not found")
    return out


# --------------------------------------------------------------------------
# gen-re: daily renewable generation report
# --------------------------------------------------------------------------
def _re_label(cell: Any) -> str:
    text = str(cell or "").strip()
    return text.split("/", 1)[1].strip() if "/" in text else text


def _parse_re_sheet(rows: list[tuple[Any, ...]]) -> dict[str, Any]:
    regions: dict[str, dict[str, float]] = {}
    states: dict[str, dict[str, dict[str, float]]] = {}
    all_india: dict[str, float] = {}
    pending: dict[str, dict[str, float]] = {}
    for row in rows[6:]:
        if not row or row[0] is None:
            continue
        label = _re_label(row[0])
        vals = [to_num(v) for v in row[1:5]]
        if all(v is None for v in vals):
            continue
        rec = {k: (v or 0.0) for k, v in zip(("wind", "solar", "other", "total"), vals)}
        code = RE_REGIONS.get(label.lower())
        if code:
            regions[code] = rec
            states[code] = pending
            pending = {}
        elif "all india" in label.lower():
            all_india = rec
        else:
            pending[label] = rec
    return {"regions": regions, "states": states, "all_india": all_india}


def _parse_isgs(rows: list[tuple[Any, ...]]) -> dict[str, float]:
    """Region subtotal rows of the ISGS (inter-state RE stations) sheet: actual MU."""
    out: dict[str, float] = {}
    for row in rows:
        if not row or row[0] is None:
            continue
        code = RE_REGIONS.get(_re_label(row[0]).lower())
        if code and len(row) > 6:
            out[code] = to_num(row[6]) or 0.0
    return out


def parse_re_report(content: bytes) -> dict[str, Any]:
    """Region + state wind/solar/other RES MU from the 'Generation' sheet (state + ISGS)."""
    rows = _xlsx_rows(content, "Generation", "gen-re")
    report_date = None
    for row in rows[:6]:
        for cell in row:
            if cell is not None and report_date is None:
                if isinstance(cell, datetime):
                    report_date = cell.date()
                else:
                    report_date = _find_date(str(cell))
    parsed = _parse_re_sheet(rows)
    missing = [c for c in REGION_ORDER if c not in parsed["regions"]]
    if missing:
        raise ParseError(f"gen-re: regions missing from report: {missing}")
    try:
        statewise = _parse_re_sheet(_xlsx_rows(content, "State-Wise", "gen-re"))["regions"]
        isgs = _parse_isgs(_xlsx_rows(content, "ISGS", "gen-re"))
    except ParseError:
        statewise, isgs = {}, {}
    return {"report_date": report_date, **parsed, "statewise_regions": statewise, "isgs_regions": isgs}


# --------------------------------------------------------------------------
# Monthly installed capacity (capacity factor plausibility)
# --------------------------------------------------------------------------
def parse_capacity1(content: bytes) -> dict[str, dict[str, float]]:
    """'Total of <Region>' rows: coal 10, lignite 12, gas 14, diesel 16, hydro 20, RES 23, nuclear 25 (MW)."""
    rows = _xls_rows(content, "capacity1")
    cols = {"coal": 10, "lignite": 12, "gas": 14, "diesel": 16, "hydro": 20, "res": 23, "nuclear": 25}
    prefixes = {"TOTAL OF NORTHERN": "NR", "TOTAL OF WESTERN": "WR", "TOTAL OF SOUTHERN": "SR",
                "TOTAL OF EASTERN": "ER", "TOTAL OF NORTH EASTERN": "NER", "TOTAL OF NORTH-EASTERN": "NER"}
    out: dict[str, dict[str, float]] = {}
    for row in rows:
        label = str(row[1]).strip().upper() if len(row) > 25 else ""
        code = next((c for p, c in prefixes.items() if label.startswith(p)), None)
        if code:
            out[code] = {k: to_num(row[i]) or 0.0 for k, i in cols.items()}
    return out


# --------------------------------------------------------------------------
# Combine -> region daily mix (MU) in the service's fuel vocabulary
# --------------------------------------------------------------------------
def build_region_mix(dgr1: dict[str, Any], dgr2: dict[str, Any] | None, re_rep: dict[str, Any]) -> dict[str, dict[str, float]]:
    """Daily energy (MU) per fuel per region.

    * coal    = dgr1 THERMAL - gas - diesel (steam units: coal + lignite)
    * gas     = dgr2 ``THER (GT)`` subtotal, oil = dgr2 ``THER (DG)`` subtotal
    * nuclear, hydro = dgr1 (hydro = large hydro > 25 MW)
    * Bhutan imports (run-of-river hydro, delivered into the Eastern grid) -> ER hydro
    * solar, wind = gen-re; biomass = gen-re "Others RES" (biomass, bagasse, small hydro, WtE)
    If dgr2 is unavailable, thermal is treated entirely as coal (conservative: higher intensity).
    """
    out: dict[str, dict[str, float]] = {}
    for code in REGION_ORDER:
        g = dgr1["regions"][code]
        split = (dgr2 or {}).get("regions", {}).get(code, {})
        thermal = g.get("thermal", 0.0)
        gas = min(split.get("gas", 0.0), thermal)
        oil = min(split.get("diesel", 0.0), thermal - gas)
        r = re_rep["regions"][code]
        mix = {
            "coal": max(thermal - gas - oil, 0.0),
            "gas": gas,
            "oil": oil,
            "nuclear": g.get("nuclear", 0.0),
            "hydro": g.get("hydro", 0.0),
            "solar": r["solar"],
            "wind": r["wind"],
            "biomass": r["other"],
            "other": 0.0,
            "imports": 0.0,
        }
        if code == "ER":
            bhutan = dgr1["all_india"].get("bhutan", (dgr2 or {}).get("bhutan", 0.0)) or 0.0
            mix["hydro"] += bhutan
        out[code] = mix
    return out


# --------------------------------------------------------------------------
# Fetcher
# --------------------------------------------------------------------------
@dataclass
class CEADayBundle:
    """Raw report bytes for one IST day plus provenance URLs."""

    day: date
    files: dict[str, bytes] = field(default_factory=dict)
    urls: dict[str, str] = field(default_factory=dict)
    errors: dict[str, str] = field(default_factory=dict)

    @property
    def complete(self) -> bool:
        return all(k in self.files for k in ("dgr1", "re"))


class CEAFetcher(HttpFetcher):
    """Downloads the official daily CEA reports (no API key required)."""

    REPORTS = ("dgr1", "dgr2", "dgr17", "re")

    def __init__(self, npp_base_url: str = NPP_BASE_URL, re_base_url: str = RE_BASE_URL, **kwargs: Any) -> None:
        super().__init__(**kwargs)
        self.npp_base_url = npp_base_url.rstrip("/")
        self.re_base_url = re_base_url.rstrip("/")

    def url_for(self, report: str, day: date) -> str:
        if report == "re":
            return f"{self.re_base_url}/Report-{day:%Y-%m-%d}.xlsx"
        return f"{self.npp_base_url}/daily/dgr/{day:%d-%m-%Y}/{report}-{day:%Y-%m-%d}.xls"

    def capacity_url(self, year: int, month: int) -> str:
        mon = date(year, month, 1).strftime("%b").upper()
        return f"{self.npp_base_url}/monthly/installcap/{year}/{mon}/capacity1-{year}-{month:02d}.xls"

    async def _download(self, url: str, label: str, magic: bytes) -> bytes | None:
        async with self._session() as client:
            for attempt in range(1, self.max_retries + 1):
                try:
                    resp = await client.get(url, headers=CEA_HEADERS, timeout=self.timeout, follow_redirects=True)
                    if resp.status_code == 404:
                        return None  # not published (yet) - not an error worth retrying
                    resp.raise_for_status()
                    if not resp.content.startswith(magic):
                        log.warning("cea_unexpected_content", source=label, url=url, head=resp.content[:32])
                        return None
                    return resp.content
                except Exception as exc:  # noqa: BLE001 - network errors of many kinds
                    log.warning("cea_fetch_error", source=label, url=url, error=str(exc), attempt=attempt)
                if attempt < self.max_retries:
                    await asyncio.sleep(self.backoff_base * 2 ** (attempt - 1))
        return None

    async def fetch_day(self, day: date, reports: tuple[str, ...] = REPORTS) -> CEADayBundle:
        bundle = CEADayBundle(day=day)

        async def one(report: str) -> None:
            url = self.url_for(report, day)
            bundle.urls[report] = url
            data = await self._download(url, f"cea:{report}", XLSX_MAGIC if report == "re" else XLS_MAGIC)
            if data is None:
                bundle.errors[report] = "not published / unreachable"
            else:
                bundle.files[report] = data

        await asyncio.gather(*(one(r) for r in reports))
        log.info("cea_day_fetched", day=day.isoformat(), files=sorted(bundle.files), missing=sorted(bundle.errors))
        return bundle

    async def fetch_capacity(self, day: date) -> tuple[dict[str, dict[str, float]] | None, str | None]:
        """Latest monthly capacity report published before ``day`` (tries 1-3 months back)."""
        y, m = day.year, day.month
        for _ in range(3):
            m -= 1
            if m == 0:
                y, m = y - 1, 12
            url = self.capacity_url(y, m)
            data = await self._download(url, "cea:capacity1", XLS_MAGIC)
            if data:
                try:
                    return parse_capacity1(data), url
                except ParseError as exc:
                    log.warning("cea_capacity_parse_failed", url=url, error=exc.message)
        return None, None


def parse_bundle(bundle: CEADayBundle) -> dict[str, Any]:
    """Parse all downloaded reports of a day. Raises ParseError if a mandatory one fails."""
    if not bundle.complete:
        raise ParseError(f"CEA reports for {bundle.day} not available: {bundle.errors}")
    parsed: dict[str, Any] = {"dgr1": parse_dgr1(bundle.files["dgr1"]), "re": parse_re_report(bundle.files["re"])}
    for name, fn in (("dgr2", parse_dgr2), ("dgr17", parse_dgr17)):
        if name in bundle.files:
            try:
                parsed[name] = fn(bundle.files[name])
            except ParseError as exc:
                log.warning("cea_optional_parse_failed", report=name, error=exc.message)
    parsed["mix_mu"] = build_region_mix(parsed["dgr1"], parsed.get("dgr2"), parsed["re"])
    return parsed
