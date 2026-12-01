"""Wall-clock time helpers (pure; spec section 6.5).

Dials and schedules are expressed in local wall-clock time ("23:30") while the engine
works in UTC. Daylight saving time makes two cases tricky, and both are resolved the
same predictable way everywhere:

* a time that does **not exist** (spring forward) is shifted forward by the gap;
* a time that happens **twice** (fall back) resolves to its first occurrence.

This is exactly PEP 495's ``fold=0`` behaviour, wrapped in named functions so the rule
is stated once and tested.
"""

from __future__ import annotations

from datetime import UTC, date, datetime, time, timedelta, tzinfo

MINUTES_PER_DAY = 1440


def wall_clock_to_utc(day: date, minute_of_day: int, tz: tzinfo) -> datetime:
    """Return the UTC instant for ``minute_of_day`` (0..1440) on local date ``day``."""
    if not 0 <= minute_of_day <= MINUTES_PER_DAY:
        raise ValueError(f"minute_of_day out of range: {minute_of_day}")
    if minute_of_day == MINUTES_PER_DAY:
        day += timedelta(days=1)
        minute_of_day = 0
    hours, minutes = divmod(minute_of_day, 60)
    local = datetime.combine(day, time(hours, minutes), tzinfo=tz)  # fold=0
    return local.astimezone(UTC)


def is_nonexistent(day: date, minute_of_day: int, tz: tzinfo) -> bool:
    """True if this wall-clock time falls in a spring-forward gap."""
    hours, minutes = divmod(minute_of_day % MINUTES_PER_DAY, 60)
    naive = datetime.combine(day, time(hours, minutes))
    round_trip = naive.replace(tzinfo=tz).astimezone(UTC).astimezone(tz).replace(tzinfo=None)
    return round_trip != naive


def is_ambiguous(day: date, minute_of_day: int, tz: tzinfo) -> bool:
    """True if this wall-clock time happens twice (fall-back overlap)."""
    hours, minutes = divmod(minute_of_day % MINUTES_PER_DAY, 60)
    naive = datetime.combine(day, time(hours, minutes))
    first = naive.replace(tzinfo=tz, fold=0).utcoffset()
    second = naive.replace(tzinfo=tz, fold=1).utcoffset()
    return first != second
