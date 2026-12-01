#!/usr/bin/env python3
"""Check every translation file against its source language.

Three sets of files are checked, each against English:

* ``strings.json`` (the source) and ``translations/<lang>.json`` of the integration,
* ``messages/<lang>.json`` (notification texts),
* ``frontend/translations/<lang>.json`` (the two pages).

It **fails** only on invalid JSON and on ``{placeholder}`` names that differ from English,
because those break the program. Missing keys do not fail: they fall back to English and are
reported as a completion percentage, so a partial translation can be shared and improved.

Usage: ``python scripts/check_translations.py``
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "custom_components" / "shabbat_clock"
PLACEHOLDER = re.compile(r"\{(\w+)\}")


def flatten(data: object, prefix: str = "") -> dict[str, str]:
    """``{"a": {"b": "x"}}`` becomes ``{"a.b": "x"}``; lists are indexed."""
    result: dict[str, str] = {}
    if isinstance(data, dict):
        for key, value in data.items():
            result.update(flatten(value, f"{prefix}.{key}" if prefix else str(key)))
    elif isinstance(data, list):
        for index, value in enumerate(data):
            result.update(flatten(value, f"{prefix}[{index}]"))
    elif isinstance(data, str):
        result[prefix] = data
    return result


def placeholders(text: str) -> list[str]:
    return sorted(PLACEHOLDER.findall(text))


def load(path: Path, errors: list[str], root: Path = ROOT) -> dict[str, str] | None:
    try:
        return flatten(json.loads(path.read_text(encoding="utf-8")))
    except (OSError, json.JSONDecodeError) as err:
        errors.append(f"{path.relative_to(root)}: invalid JSON ({err})")
        return None


def compare(source: dict[str, str], other: dict[str, str], name: str, errors: list[str]) -> float:
    """Report placeholder mismatches as errors; return the completion ratio."""
    done = 0
    for key, text in source.items():
        if key not in other:
            continue
        done += 1
        if placeholders(text) != placeholders(other[key]):
            errors.append(
                f"{name}: {key}: placeholders {placeholders(other[key])} "
                f"differ from the source {placeholders(text)}"
            )
    return done / len(source) if source else 1.0


def check(root: Path = ROOT) -> tuple[list[str], dict[str, float]]:
    """Return (errors, completion per file)."""
    errors: list[str] = []
    completion: dict[str, float] = {}
    groups = [
        (root / "strings.json", sorted((root / "translations").glob("*.json"))),
        (root / "messages" / "en.json", sorted((root / "messages").glob("*.json"))),
        (
            root / "frontend" / "translations" / "en.json",
            sorted((root / "frontend" / "translations").glob("*.json")),
        ),
    ]
    for source_path, files in groups:
        if not source_path.exists():
            continue
        source = load(source_path, errors, root)
        if source is None:
            continue
        for path in files:
            if path == source_path:
                continue
            other = load(path, errors, root)
            if other is None:
                continue
            extra = sorted(set(other) - set(source))
            if extra:
                errors.append(f"{path.relative_to(root)}: keys not in the source: {extra[:5]}")
            completion[str(path.relative_to(root))] = compare(
                source, other, str(path.relative_to(root)), errors
            )
    return errors, completion


def main() -> int:
    errors, completion = check()
    for name, ratio in sorted(completion.items()):
        print(f"{ratio:6.1%}  {name}")
    for error in errors:
        print(f"ERROR {error}", file=sys.stderr)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
