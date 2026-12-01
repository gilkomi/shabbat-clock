"""Follow-up for commands that did not fully take (partial failures).

A command can be lost half way: a double switch without a neutral wire switches one
of its two relays and ignores the other, a Zigbee bulb misses a frame. The actuator
already retries a few times within seconds; this module remembers what is *still*
wrong afterwards so the engines can try again every few minutes for as long as
Shabbat lasts, without waiting for the next change in the schedule.

Only what was commanded and never confirmed is followed up. A light that reached the
wanted state and was then changed by hand is left alone.

The record lives in ``cycle.sent`` (so a restart does not forget it) as a single
text value: ``tries|due-time|payload``.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta

from homeassistant.util import dt as dt_util

PREFIX = "retry:"
DELAYS_MINUTES = (1, 2, 5, 10, 15)
MAX_RETRIES = 24  # about five hours with the delays above


def retry_key(key: str) -> str:
    return f"{PREFIX}{key}"


def delay_after(tries: int) -> timedelta:
    """How long to wait before the next follow-up, given how many were already made."""
    return timedelta(minutes=DELAYS_MINUTES[min(tries, len(DELAYS_MINUTES) - 1)])


@dataclass(frozen=True)
class Retry:
    tries: int
    due: datetime
    payload: str

    def encode(self) -> str:
        return f"{self.tries}|{self.due.isoformat()}|{self.payload}"

    @classmethod
    def decode(cls, text: str | None) -> Retry | None:
        if not text:
            return None
        parts = text.split("|", 2)
        if len(parts) != 3:
            return None
        due = dt_util.parse_datetime(parts[1])
        if due is None or not parts[0].isdigit():
            return None
        return cls(int(parts[0]), due, parts[2])

    @classmethod
    def first(cls, now: datetime, payload: str, tries: int = 0) -> Retry:
        return cls(tries, now + delay_after(tries), payload)
