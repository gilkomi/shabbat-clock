"""Stable ids from names, including names that are not written in Latin letters."""

from __future__ import annotations

import re
from collections.abc import Sequence

# A plain letter-by-letter transliteration: good enough to make a readable, stable id.
HEBREW = {
    "א": "a", "ב": "b", "ג": "g", "ד": "d", "ה": "h", "ו": "v", "ז": "z", "ח": "h",
    "ט": "t", "י": "y", "כ": "k", "ך": "k", "ל": "l", "מ": "m", "ם": "m", "נ": "n",
    "ן": "n", "ס": "s", "ע": "a", "פ": "p", "ף": "p", "צ": "ts", "ץ": "ts", "ק": "k",
    "ר": "r", "ש": "sh", "ת": "t",
}  # fmt: skip


def make_id(name: str, existing: Sequence[str], fallback: str) -> str:
    """``name`` as a lower-case id, unique among ``existing`` (``fallback`` if nothing is left)."""
    latin = "".join(HEBREW.get(char, char) for char in name.lower())
    base = re.sub(r"[^a-z0-9]+", "_", latin).strip("_") or fallback
    candidate, counter = base, 2
    while candidate in existing:
        candidate = f"{base}_{counter}"
        counter += 1
    return candidate
