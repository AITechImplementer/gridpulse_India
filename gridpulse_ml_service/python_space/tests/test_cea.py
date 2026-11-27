"""Offline tests of the real CEA report parsers, verification and profiling (fixtures = real 29-Oct-2026 files)."""
from datetime import date
from pathlib import Path

import pytest

from app.ingestion import cea, profile, verify

F = Path(__file__).parent / "fixtures" / "cea"
DAY = date(2026, 10, 29)


@pytest.fixture(scope="module")
def parsed():
    files = {"dgr1": "dgr1-2026-10-29.xls", "dgr2": "dgr2-2026-10-29.xls", "dgr17": "dgr17-2026-10-29.xls",
             "re": "Report-2026-10-29.xlsx"}
    return cea.parse_bundle(cea.CEADayBundle(day=DAY, files={k: (F / v).read_bytes() for k, v in files.items()}))


def test_dgr1_values(parsed):
    nr = parsed["dgr1"]["regions"]["NR"]
    assert parsed["dgr1"]["report_date"] == DAY
    assert (nr["thermal"], nr["nuclear"], nr["hydro"], nr["total"]) == (766.44, 52.06, 131.36, 949.86)
    assert parsed["dgr1"]["all_india"]["total"] == 4220.59


def test_re_values(parsed):
    assert parsed["re"]["regions"]["WR"] == {"wind": 140.78, "solar": 212.39, "other": 2.6, "total": 355.77}
    assert parsed["re"]["all_india"]["total"] == 889.81


def test_mix_split(parsed):
    nr = parsed["mix_mu"]["NR"]
    assert nr["gas"] == pytest.approx(8.03) and nr["coal"] == pytest.approx(758.41)
    assert parsed["mix_mu"]["ER"]["hydro"] == pytest.approx(48.29 + 7.75)  # + Bhutan import


def test_all_checks_pass(parsed):
    cap = cea.parse_capacity1((F / "capacity1-2026-09.xls").read_bytes())
    rep = verify.verify_day(DAY, parsed, cap)
    assert rep["status"] == "pass", [c for c in rep["checks"] if c["status"] != "pass"]
    assert rep["failed"] == 0 and rep["passed"] >= 11


def test_tampered_data_fails(parsed):
    import copy
    bad = copy.deepcopy(parsed)
    bad["dgr1"]["regions"]["NR"]["thermal"] += 50
    assert verify.verify_day(DAY, bad)["status"] == "fail"
    assert verify.verify_day(date(2026, 10, 28), parsed)["status"] == "fail"  # wrong date


def test_profile_conserves_daily_energy(parsed):
    for code, mix in parsed["mix_mu"].items():
        df = profile.profile_day(code, DAY, mix)
        assert len(df) == 48
        assert df["timestamp"].iloc[0].isoformat() == "2026-10-28T18:30:00+00:00"
        for fuel, mu in mix.items():
            assert df[fuel].mean() * 24 / 1000 == pytest.approx(mu, rel=1e-9, abs=1e-9)
        assert (df[list(mix)] >= 0).all().all()


def test_corrupt_file_rejected():
    with pytest.raises(Exception):
        cea.parse_dgr1(b"<html>404</html>")
