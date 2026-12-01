"""Replay recorded Shabbatot against the pure evaluation, at many sampling rates.

The old automation failed on 24 Oct because it only worked if it happened to look at the
exact minute of havdalah. The cycle logic must reach the right verdict no matter how
sparsely it samples the world.
"""

from __future__ import annotations

import json
from datetime import datetime, timedelta
from pathlib import Path

import pytest

from custom_components.shabbat_clock.cycle import Phase, Plan, build_cycle, evaluate

from .conftest import TZ

DATA = json.loads((Path(__file__).parent / "data" / "shabbat_oct_2026.json").read_text("utf-8"))


def issur_at(shabbat: dict, moment: datetime) -> bool:
    state = "off"
    for item in shabbat["issur_melacha"]:
        if datetime.fromisoformat(item["at"]) <= moment:
            state = item["state"]
    return state == "on"


def replay(shabbat: dict, step: timedelta) -> dict:
    candle = datetime.fromisoformat(shabbat["candle_lighting"])
    havdalah = datetime.fromisoformat(shabbat["havdalah"])
    cycle = build_cycle(candle, havdalah, tz=TZ)
    cycle.plan = Plan.HOME
    now = candle - timedelta(hours=6)
    end = havdalah + timedelta(hours=12)
    entered_at = finished_at = None
    while now <= end:
        result = evaluate(
            cycle,
            now,
            issur_melacha=issur_at(shabbat, now),
            ask_hours_before=3,
            checklist_minutes_before=30,
        )
        if result.phase is Phase.ACTIVE and entered_at is None:
            entered_at = now
        if result.finished:
            finished_at = now
            break
        now += step
    return {"entered": entered_at, "finished": finished_at, "candle": candle, "havdalah": havdalah}


@pytest.mark.parametrize("shabbat", DATA["shabbatot"], ids=lambda s: s["name"][:10])
@pytest.mark.parametrize(
    "step",
    [timedelta(minutes=1), timedelta(minutes=7), timedelta(minutes=45), timedelta(hours=3)],
    ids=["1min", "7min", "45min", "3h"],
)
def test_entry_and_exit_are_found_at_any_sampling_rate(shabbat: dict, step: timedelta) -> None:
    result = replay(shabbat, step)
    assert result["entered"] is not None, "never entered"
    assert result["finished"] is not None, "never finished"
    # entry is noticed no later than one sampling step after candle lighting
    assert result["candle"] <= result["entered"] <= result["candle"] + step
    # exit is noticed no later than one step after havdalah (the missed-exit bug)
    assert result["havdalah"] <= result["finished"] <= result["havdalah"] + step


def test_exit_survives_the_sensor_flipping_to_next_week() -> None:
    """After havdalah the calendar sensors point at next week; the latched cycle must not care."""
    shabbat = DATA["shabbatot"][0]
    candle = datetime.fromisoformat(shabbat["candle_lighting"])
    havdalah = datetime.fromisoformat(shabbat["havdalah"])
    cycle = build_cycle(candle, havdalah, tz=TZ)
    cycle.plan = Plan.HOME
    # the stored record is unchanged by anything outside it
    later = havdalah + timedelta(minutes=2)
    result = evaluate(
        cycle, later, issur_melacha=False, ask_hours_before=3, checklist_minutes_before=30
    )
    assert result.finished
