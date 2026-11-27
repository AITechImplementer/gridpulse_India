"""Tests for the Grid-India / Open-Meteo parsers."""
from __future__ import annotations

import pytest

from app.ingestion.parser import normalise_fuel, parse_current_weather, parse_generation, weather_payload_to_frame
from app.utils.exceptions import ParseError


def test_normalise_fuel_aliases() -> None:
    assert normalise_fuel("Thermal (Coal)") == "coal"
    assert normalise_fuel("Solar") == "solar"
    assert normalise_fuel("Wind Power") == "wind"


def test_parse_flat_payload() -> None:
    mix = parse_generation({"coal": "1,200", "solar": 300, "wind": 100}, "SR").as_dict()
    assert mix["coal"] == pytest.approx(1200)
    assert mix["solar"] == pytest.approx(300)


def test_parse_records_payload() -> None:
    raw = {"data": [{"fuel": "Coal", "value": 500}, {"fuel": "Hydro", "value": 200}]}
    mix = parse_generation(raw, "NR").as_dict()
    assert mix["coal"] == pytest.approx(500) and mix["hydro"] == pytest.approx(200)


def test_html_payload_raises() -> None:
    with pytest.raises(ParseError):
        parse_generation("<html><body>Access denied</body></html>", "NR")


def test_empty_payload_raises() -> None:
    with pytest.raises(ParseError):
        parse_generation(None, "NR")


def test_weather_parsing() -> None:
    payload = {
        "current": {"temperature_2m": 31.5, "wind_speed_10m": 12, "shortwave_radiation": 640, "cloud_cover": 20},
        "hourly": {
            "time": ["2026-10-30T00:00", "2026-10-30T01:00", "2026-10-30T02:00"],
            "temperature_2m": [25, 26, 27],
            "wind_speed_10m": [5, 6, 7],
            "shortwave_radiation": [0, 0, 10],
            "cloud_cover": [10, 20, 30],
        },
    }
    obs = parse_current_weather(payload)
    assert obs is not None and obs.temperature == pytest.approx(31.5)
    frame = weather_payload_to_frame(payload)
    assert len(frame) >= 5  # hourly -> 30-min
    assert {"temperature", "wind_speed", "radiation", "cloud_cover"}.issubset(frame.columns)
