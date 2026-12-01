"""Tests for three valued presence and the no-answer decision."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

import pytest

from custom_components.shabbat_clock.cycle import Plan
from custom_components.shabbat_clock.presence import (
    Household,
    PhonePresence,
    decide_without_answer,
    household_presence,
    phone_presence,
)

NOW = datetime(2026, 10, 30, 12, 0, tzinfo=UTC)


def presence(state, minutes_ago=60, extra=False, confirm=15) -> PhonePresence:
    return phone_presence(
        state,
        NOW - timedelta(minutes=minutes_ago),
        extra_signals_home=extra,
        now=NOW,
        away_confirm_minutes=confirm,
    )


def test_home() -> None:
    assert presence("home", 0) is PhonePresence.HOME


@pytest.mark.parametrize("state", [None, "", "unknown", "unavailable", "None"])
def test_no_data_is_unknown(state) -> None:
    assert presence(state) is PhonePresence.UNKNOWN


def test_not_home_needs_to_be_stable() -> None:
    assert presence("not_home", minutes_ago=5) is PhonePresence.UNKNOWN
    assert presence("not_home", minutes_ago=15) is PhonePresence.AWAY
    assert presence("not_home", minutes_ago=120) is PhonePresence.AWAY


def test_named_zone_counts_as_away_when_stable() -> None:
    assert presence("work", minutes_ago=60) is PhonePresence.AWAY


def test_missing_last_changed_is_unknown() -> None:
    result = phone_presence(
        "not_home", None, extra_signals_home=False, now=NOW, away_confirm_minutes=15
    )
    assert result is PhonePresence.UNKNOWN


def test_extra_signal_wins_over_tracker() -> None:
    assert presence("not_home", minutes_ago=600, extra=True) is PhonePresence.HOME
    assert presence("unavailable", extra=True) is PhonePresence.HOME


def test_household_aggregation() -> None:
    H, A, U = PhonePresence.HOME, PhonePresence.AWAY, PhonePresence.UNKNOWN
    assert household_presence([H, A]) is Household.HOME
    assert household_presence([A, A]) is Household.AWAY
    assert household_presence([A, U]) is Household.UNKNOWN
    assert household_presence([U, U]) is Household.UNKNOWN
    assert household_presence([]) is Household.UNKNOWN


def test_safe_policy_defaults_to_home() -> None:
    assert decide_without_answer("safe", Household.HOME) is Plan.HOME
    assert decide_without_answer("safe", Household.UNKNOWN) is Plan.HOME
    assert decide_without_answer("safe", Household.AWAY) is Plan.AWAY


def test_fixed_policies() -> None:
    assert decide_without_answer("home", Household.AWAY) is Plan.HOME
    assert decide_without_answer("away", Household.HOME) is Plan.AWAY
