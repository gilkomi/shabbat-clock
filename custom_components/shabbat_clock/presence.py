"""Three valued presence (pure logic, spec section 7.1).

A phone is HOME, AWAY (positively and stably not home) or UNKNOWN. Only a positive,
stable AWAY from *every* counting phone makes the household "away"; anything else
resolves to the safe answer, "home" (spec principle 7).
"""

from __future__ import annotations

from collections.abc import Iterable
from datetime import datetime, timedelta
from enum import StrEnum

from .cycle import Plan

NO_DATA_STATES = frozenset({"unknown", "unavailable", "none", ""})


class PhonePresence(StrEnum):
    """Presence of one phone."""

    HOME = "home"
    AWAY = "away"
    UNKNOWN = "unknown"


class Household(StrEnum):
    """Aggregated presence. UNKNOWN is never interpreted as away."""

    HOME = "on"
    AWAY = "off"
    UNKNOWN = "unknown"


def phone_presence(
    tracker_state: str | None,
    tracker_last_changed: datetime | None,
    *,
    extra_signals_home: bool = False,
    now: datetime,
    away_confirm_minutes: int,
) -> PhonePresence:
    """Classify one phone.

    ``tracker_state`` is the raw ``device_tracker`` state: ``home``, ``not_home`` or a
    zone name. Any non-home zone name counts as away. Extra signals (for example the
    home Wi-Fi SSID) that say "home" win over the tracker.
    """
    if extra_signals_home:
        return PhonePresence.HOME

    state = (tracker_state or "").strip().lower()
    if state == "home":
        return PhonePresence.HOME
    if state in NO_DATA_STATES:
        return PhonePresence.UNKNOWN

    # not_home or a named zone: away, but only once it has been stable long enough.
    if tracker_last_changed is None:
        return PhonePresence.UNKNOWN
    if now - tracker_last_changed >= timedelta(minutes=away_confirm_minutes):
        return PhonePresence.AWAY
    return PhonePresence.UNKNOWN


def household_presence(phones: Iterable[PhonePresence]) -> Household:
    """Aggregate the phones that count for presence."""
    values = list(phones)
    if any(value is PhonePresence.HOME for value in values):
        return Household.HOME
    if values and all(value is PhonePresence.AWAY for value in values):
        return Household.AWAY
    return Household.UNKNOWN


def decide_without_answer(policy: str, household: Household) -> Plan:
    """Resolve the plan when nobody answered the question (spec section 7.4).

    ``safe`` (default): home unless every counting phone is positively away.
    ``home`` / ``away``: fixed answers.
    """
    if policy == "home":
        return Plan.HOME
    if policy == "away":
        return Plan.AWAY
    return Plan.AWAY if household is Household.AWAY else Plan.HOME
