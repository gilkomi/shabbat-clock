"""Pure helpers for the Shabbat dial: 96 pins of 15 minutes each.

A pressed pin means "on", a released pin means "off". Ranges are stored as
``{"from": "HH:MM", "to": "HH:MM"}`` wall-clock times; a range whose ``to`` is
earlier than ``from`` wraps around midnight. The whole day is the canonical
``00:00`` to ``24:00`` range and an empty dial is an empty list.

Nothing in this module imports Home Assistant, so it is trivial to test.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence

SLOT_MINUTES = 15
SLOTS_PER_DAY = 96
MINUTES_PER_DAY = 1440

FULL_DAY: list[dict[str, str]] = [{"from": "00:00", "to": "24:00"}]


def parse_hhmm(value: str) -> int:
    """Parse ``HH:MM`` (``24:00`` is allowed) into minutes since midnight."""
    try:
        hours_text, minutes_text = value.split(":")
        hours, minutes = int(hours_text), int(minutes_text)
    except (AttributeError, ValueError) as err:
        raise ValueError(f"Invalid time {value!r}") from err
    if not 0 <= minutes < 60 or not 0 <= hours <= 24 or (hours == 24 and minutes != 0):
        raise ValueError(f"Invalid time {value!r}")
    return hours * 60 + minutes


def format_hhmm(minutes: int) -> str:
    """Format minutes since midnight as ``HH:MM`` (wraps modulo one day)."""
    minutes %= MINUTES_PER_DAY
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def _to_slot(minutes: int) -> int:
    """Round minutes to the nearest 15 minute slot boundary (ties round up)."""
    return (minutes + SLOT_MINUTES // 2) // SLOT_MINUTES


def ranges_to_pins(ranges: Sequence[Mapping[str, str]]) -> list[bool]:
    """Convert stored ranges to 96 pins. Times are rounded to the nearest pin."""
    pins = [False] * SLOTS_PER_DAY
    for item in ranges:
        start = parse_hhmm(item["from"])
        end = parse_hhmm(item["to"])
        if start == 0 and end == MINUTES_PER_DAY:
            return [True] * SLOTS_PER_DAY
        first = _to_slot(start) % SLOTS_PER_DAY
        stop = _to_slot(end) % SLOTS_PER_DAY
        if first == stop:
            continue  # empty after rounding
        index = first
        while index != stop:
            pins[index] = True
            index = (index + 1) % SLOTS_PER_DAY
    return pins


def pins_to_ranges(pins: Sequence[bool]) -> list[dict[str, str]]:
    """Convert 96 pins to canonical ranges (merged, wrap-around aware)."""
    if len(pins) != SLOTS_PER_DAY:
        raise ValueError(f"Expected {SLOTS_PER_DAY} pins, got {len(pins)}")
    if all(pins):
        return [dict(item) for item in FULL_DAY]
    if not any(pins):
        return []

    anchor = pins.index(False)  # start scanning at a released pin so runs never wrap
    runs: list[tuple[int, int]] = []
    run_start: int | None = None
    for step in range(1, SLOTS_PER_DAY + 1):
        index = (anchor + step) % SLOTS_PER_DAY
        if pins[index]:
            if run_start is None:
                run_start = index
        elif run_start is not None:
            runs.append((run_start, index))
            run_start = None

    runs.sort()
    return [
        {
            "from": format_hhmm(first * SLOT_MINUTES),
            "to": format_hhmm(stop * SLOT_MINUTES),
        }
        for first, stop in runs
    ]


def pin_at(pins: Sequence[bool], minute_of_day: int) -> bool:
    """Return whether the pin covering ``minute_of_day`` is pressed."""
    return pins[(minute_of_day % MINUTES_PER_DAY) // SLOT_MINUTES]


def minutes_to_next_change(pins: Sequence[bool], minute_of_day: int) -> int | None:
    """Minutes until the pin state changes, or None if it never changes."""
    minute = minute_of_day % MINUTES_PER_DAY
    slot = minute // SLOT_MINUTES
    current = pins[slot]
    for step in range(1, SLOTS_PER_DAY + 1):
        if pins[(slot + step) % SLOTS_PER_DAY] != current:
            return step * SLOT_MINUTES - (minute % SLOT_MINUTES)
    return None


def changed_between(pins: Sequence[bool], start_minute_of_day: int, elapsed_minutes: float) -> bool:
    """True if the pin state changed anywhere in the last ``elapsed_minutes``.

    The walk starts at the pin holding ``start_minute_of_day`` and covers at most one
    lap of the dial, so a long gap (Home Assistant was down) still answers sensibly.
    """
    if elapsed_minutes <= 0:
        return False
    start = start_minute_of_day % MINUTES_PER_DAY
    slot = start // SLOT_MINUTES
    steps = min(int((start % SLOT_MINUTES + elapsed_minutes) // SLOT_MINUTES), SLOTS_PER_DAY)
    previous = pins[slot]
    for step in range(1, steps + 1):
        current = pins[(slot + step) % SLOTS_PER_DAY]
        if current != previous:
            return True
        previous = current
    return False


def changed_between_minutes(
    pins: Sequence[bool], start_minute_of_day: int, end_minute_of_day: int, elapsed_minutes: float
) -> bool:
    """True if the pin state differs anywhere between two looks, however they fall.

    Unlike :func:`changed_between` this compares the pins under the two *wall-clock
    minutes* directly, so a look at 16:59:20 followed by a look at 17:00:00 sees the
    17:00 boundary (the elapsed time alone is shorter than the distance to the pin).
    A gap of a whole lap or more checks every pin.
    """
    if elapsed_minutes <= 0:
        return False
    first = (start_minute_of_day % MINUTES_PER_DAY) // SLOT_MINUTES
    last = (end_minute_of_day % MINUTES_PER_DAY) // SLOT_MINUTES
    steps = (last - first) % SLOTS_PER_DAY
    if steps == 0 and elapsed_minutes >= SLOT_MINUTES:
        steps = SLOTS_PER_DAY  # same pin again, but a full lap went by
    elif elapsed_minutes >= MINUTES_PER_DAY:
        steps = SLOTS_PER_DAY
    previous = pins[first]
    for step in range(1, steps + 1):
        current = pins[(first + step) % SLOTS_PER_DAY]
        if current != previous:
            return True
        previous = current
    return False


def normalize_ranges(ranges: Sequence[Mapping[str, str]]) -> list[dict[str, str]]:
    """Round, merge and canonicalize stored ranges."""
    return pins_to_ranges(ranges_to_pins(ranges))
