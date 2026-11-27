"""Veracity checks for the official CEA daily reports.

Each ingested day is checked *before* it is used. The checks exploit the fact that
the reports contain redundant figures that must agree with each other, plus
physical plausibility bounds:

=============================  =====================================================
check                          what it proves
=============================  =====================================================
report_date                    the files are for the requested day (no stale cache)
completeness                   all 5 RLDC regions present, no negative values
dgr1_region_internal           THERMAL + NUCLEAR + HYDRO == region Total (dgr1)
dgr1_regions_sum_all_india     sum of regions == ALL INDIA (dgr1)
dgr2_matches_dgr1              station-level subtotals (dgr2) == region figures (dgr1)
dgr17_fuel_balance             fuel-wise all-India (dgr17) == dgr1 thermal; dgr2 gas /
                               diesel == dgr17 gas / diesel
re_states_sum_region           state rows == region row, per column (gen-re)
re_regions_sum_all_india       regions == All India (gen-re)
re_statewise_plus_isgs         'Generation' == 'State-Wise' + 'ISGS' sheets (gen-re)
capacity_factor                avg MW <= installed capacity (CF in physical range)
intensity_plausible            daily intensity within 100-1000 gCO2/kWh; all-India
                               within +/-25 % of CEA's published grid average
day_over_day                   regional generation change vs previous day < 25 %
=============================  =====================================================

Statuses: ``pass`` / ``warn`` (unusual, data still used) / ``fail`` (data rejected).
"""
from __future__ import annotations

from datetime import date
from typing import Any

from app.ingestion.cea import MU_TO_AVG_MW, REGION_ORDER
from app.services.carbon_calculator import CarbonIntensityCalculator

#: CEA CO2 Baseline Database v20.0 (Dec 2024), FY2023-24 weighted average emission
#: factor of the Indian grid incl. renewables: 0.727 tCO2/MWh = 727 gCO2/kWh.
CEA_GRID_AVG_G_PER_KWH = 727.0
ABS_TOL_MU = 0.6  # rounding of 2-decimal figures across many rows
REL_TOL = 0.005


def _close(a: float, b: float, rel: float = REL_TOL, abs_tol: float = ABS_TOL_MU) -> bool:
    return abs(a - b) <= max(abs_tol, rel * max(abs(a), abs(b)))


def _check(name: str, status: str, detail: str, **data: Any) -> dict[str, Any]:
    return {"name": name, "status": status, "detail": detail, **({"data": data} if data else {})}


def verify_day(
    day: date,
    parsed: dict[str, Any],
    capacity: dict[str, dict[str, float]] | None = None,
    previous_mix: dict[str, dict[str, float]] | None = None,
    calculator: CarbonIntensityCalculator | None = None,
) -> dict[str, Any]:
    calc = calculator or CarbonIntensityCalculator()
    dgr1, re_rep = parsed["dgr1"], parsed["re"]
    dgr2, dgr17 = parsed.get("dgr2"), parsed.get("dgr17")
    mix = parsed["mix_mu"]
    checks: list[dict[str, Any]] = []

    # 1. report dates ---------------------------------------------------------
    dates = {"dgr1": dgr1.get("report_date"), "gen-re": re_rep.get("report_date")}
    bad = {k: str(v) for k, v in dates.items() if v != day}
    checks.append(_check("report_date", "fail" if bad else "pass",
                         f"title dates differ from {day}: {bad}" if bad else f"both report titles dated {day}"))

    # 2. completeness ---------------------------------------------------------
    negatives = [f"{c}.{f}" for c in mix for f, v in mix[c].items() if v < 0]
    missing = [c for c in REGION_ORDER if c not in mix]
    checks.append(_check("completeness", "fail" if (negatives or missing) else "pass",
                         f"missing={missing} negative={negatives}" if (negatives or missing)
                         else "5/5 regions, all values >= 0"))

    # 3. dgr1 internal --------------------------------------------------------
    diffs = {}
    for c in REGION_ORDER:
        g = dgr1["regions"][c]
        s = g.get("thermal", 0) + g.get("nuclear", 0) + g.get("hydro", 0)
        if not _close(s, g.get("total", 0)):
            diffs[c] = (round(s, 2), g.get("total"))
    checks.append(_check("dgr1_region_internal", "fail" if diffs else "pass",
                         f"mismatch {diffs}" if diffs else "thermal+nuclear+hydro == Total for every region"))

    # 4. dgr1 regions -> all India -------------------------------------------
    diffs = {}
    for k in ("thermal", "nuclear", "hydro"):
        s = sum(dgr1["regions"][c].get(k, 0) for c in REGION_ORDER)
        ai = dgr1["all_india"].get(k)
        if ai is None or not _close(s, ai):
            diffs[k] = (round(s, 2), ai)
    s_total = sum(dgr1["regions"][c].get("total", 0) for c in REGION_ORDER) + dgr1["all_india"].get("bhutan", 0)
    if not _close(s_total, dgr1["all_india"].get("total", -1)):
        diffs["total"] = (round(s_total, 2), dgr1["all_india"].get("total"))
    checks.append(_check("dgr1_regions_sum_all_india", "fail" if diffs else "pass",
                         f"mismatch {diffs}" if diffs else
                         f"regions + Bhutan = {s_total:.2f} MU == All-India total"))

    # 5. dgr2 vs dgr1 ---------------------------------------------------------
    if dgr2:
        diffs = {}
        for c in REGION_ORDER:
            t = dgr2["regions"].get(c, {})
            g = dgr1["regions"][c]
            pairs = {
                "thermal": (t.get("steam", 0) + t.get("gas", 0) + t.get("diesel", 0), g.get("thermal", 0)),
                "hydro": (t.get("hydro", 0), g.get("hydro", 0)),
                "nuclear": (t.get("nuclear", 0), g.get("nuclear", 0)),
                "total": (dgr2["region_totals"].get(c, 0), g.get("total", 0)),
            }
            for k, (a, b) in pairs.items():
                if not _close(a, b):
                    diffs[f"{c}.{k}"] = (round(a, 2), b)
        checks.append(_check("dgr2_matches_dgr1", "fail" if diffs else "pass",
                             f"mismatch {diffs}" if diffs else
                             "station-level subtotals reproduce every regional figure"))
    else:
        checks.append(_check("dgr2_matches_dgr1", "warn",
                             "dgr2 unavailable: gas/diesel could not be separated, all thermal treated as coal"))

    # 6. dgr17 fuel balance ---------------------------------------------------
    if dgr17:
        fuels = sum(dgr17.get(k, 0) for k in ("coal", "lignite", "gas", "diesel", "hsd", "naphtha"))
        diffs = {}
        if not _close(fuels, dgr1["all_india"].get("thermal", 0)):
            diffs["thermal"] = (round(fuels, 2), dgr1["all_india"].get("thermal"))
        if dgr2:
            gas = sum(dgr2["regions"].get(c, {}).get("gas", 0) for c in REGION_ORDER)
            dsl = sum(dgr2["regions"].get(c, {}).get("diesel", 0) for c in REGION_ORDER)
            if not _close(gas, dgr17.get("gas", 0)):
                diffs["gas"] = (round(gas, 2), dgr17.get("gas"))
            if not _close(dsl, dgr17.get("diesel", 0) + dgr17.get("hsd", 0)):
                diffs["diesel"] = (round(dsl, 2), dgr17.get("diesel"))
        checks.append(_check("dgr17_fuel_balance", "fail" if diffs else "pass",
                             f"mismatch {diffs}" if diffs else
                             f"coal {dgr17.get('coal', 0):.2f} + lignite {dgr17.get('lignite', 0):.2f} + gas "
                             f"{dgr17.get('gas', 0):.2f} + diesel {dgr17.get('diesel', 0):.2f} == all-India thermal"))
    else:
        checks.append(_check("dgr17_fuel_balance", "warn", "dgr17 unavailable - cross-check skipped"))

    # 7. gen-re internal -----------------------------------------------------
    diffs = {}
    for c in REGION_ORDER:
        reg = re_rep["regions"][c]
        states = re_rep.get("states", {}).get(c, {})
        for k in ("wind", "solar", "other", "total"):
            s = sum(st.get(k, 0) for st in states.values())
            if states and not _close(s, reg[k]):
                diffs[f"{c}.{k}"] = (round(s, 2), reg[k])
        if not _close(reg["wind"] + reg["solar"] + reg["other"], reg["total"]):
            diffs[f"{c}.row"] = (round(reg["wind"] + reg["solar"] + reg["other"], 2), reg["total"])
    checks.append(_check("re_states_sum_region", "fail" if diffs else "pass",
                         f"mismatch {diffs}" if diffs else "state rows add up to every region row"))

    diffs = {}
    for k in ("wind", "solar", "other", "total"):
        s = sum(re_rep["regions"][c][k] for c in REGION_ORDER)
        ai = re_rep.get("all_india", {}).get(k)
        if ai is None or not _close(s, ai):
            diffs[k] = (round(s, 2), ai)
    checks.append(_check("re_regions_sum_all_india", "fail" if diffs else "pass",
                         f"mismatch {diffs}" if diffs else
                         f"regions == All India ({re_rep['all_india'].get('total', 0):.2f} MU RE)"))

    sw, isgs = re_rep.get("statewise_regions") or {}, re_rep.get("isgs_regions") or {}
    if sw:
        diffs = {}
        for c in REGION_ORDER:
            a = sw.get(c, {}).get("total", 0) + isgs.get(c, 0)
            if not _close(a, re_rep["regions"][c]["total"]):
                diffs[c] = (round(a, 2), re_rep["regions"][c]["total"])
        checks.append(_check("re_statewise_plus_isgs", "warn" if diffs else "pass",
                             f"mismatch {diffs}" if diffs else "Generation sheet == State-Wise + ISGS sheets"))

    # 8. capacity factors ----------------------------------------------------
    cf: dict[str, dict[str, float]] = {}
    problems: list[str] = []
    warnings: list[str] = []
    for c in REGION_ORDER:
        g = dgr1["regions"][c]
        cf[c] = {}
        for k in ("thermal", "nuclear", "hydro"):
            cap = g.get(f"{k}_capacity_mw")
            if cap:
                val = g.get(k, 0) * MU_TO_AVG_MW / cap
                cf[c][k] = round(val, 3)
                if val > 1.02:
                    problems.append(f"{c}.{k}={val:.2f}")
        if capacity and c in capacity and capacity[c].get("res"):
            re_total = re_rep["regions"][c]["total"]
            val = re_total * MU_TO_AVG_MW / capacity[c]["res"]
            cf[c]["res"] = round(val, 3)
            if val > 0.6:
                problems.append(f"{c}.res={val:.2f}")
            elif val > 0.45:
                warnings.append(f"{c}.res={val:.2f}")
    status = "fail" if problems else ("warn" if warnings else "pass")
    checks.append(_check("capacity_factor", status,
                         f"implausible CF: {problems or warnings}" if status != "pass"
                         else "all capacity factors physically plausible", capacity_factors=cf))

    # 9. intensity plausibility ----------------------------------------------
    intensities = {c: calc.compute(mix[c]) for c in REGION_ORDER if sum(mix[c].values()) > 0}
    all_india_mix: dict[str, float] = {}
    for c in REGION_ORDER:
        for f, v in mix[c].items():
            all_india_mix[f] = all_india_mix.get(f, 0.0) + v
    ai_intensity = calc.compute(all_india_mix)
    out_of_range = {c: v for c, v in intensities.items() if not 100 <= v <= 1000}
    rel = (ai_intensity - CEA_GRID_AVG_G_PER_KWH) / CEA_GRID_AVG_G_PER_KWH
    status = "fail" if out_of_range else ("warn" if abs(rel) > 0.25 else "pass")
    checks.append(_check(
        "intensity_plausible", status,
        f"all-India {ai_intensity:.0f} g/kWh vs CEA FY23-24 grid average {CEA_GRID_AVG_G_PER_KWH:.0f} "
        f"({rel:+.1%}); out-of-range regions: {out_of_range or 'none'}",
        daily_intensity=intensities, all_india_intensity=ai_intensity,
    ))

    # 10. day over day -------------------------------------------------------
    if previous_mix:
        jumps = {}
        for c in REGION_ORDER:
            prev = sum((previous_mix.get(c) or {}).values())
            cur = sum(mix[c].values())
            if prev > 0 and abs(cur - prev) / prev > 0.25:
                jumps[c] = f"{prev:.1f}->{cur:.1f} MU"
        checks.append(_check("day_over_day", "warn" if jumps else "pass",
                             f"large swings {jumps}" if jumps else "regional totals within 25 % of previous day"))

    statuses = [c["status"] for c in checks]
    overall = "fail" if "fail" in statuses else ("warn" if "warn" in statuses else "pass")
    return {
        "date": day.isoformat(),
        "status": overall,
        "passed": statuses.count("pass"),
        "warnings": statuses.count("warn"),
        "failed": statuses.count("fail"),
        "checks": checks,
        "daily_intensity": intensities,
        "all_india_intensity": ai_intensity,
        "mix_mu": {c: {f: round(v, 2) for f, v in m.items()} for c, m in mix.items()},
    }
