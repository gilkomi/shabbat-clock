"""The translation checker, and the real files it guards."""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location(
    "check_translations", REPO / "scripts" / "check_translations.py"
)
checker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checker)


def test_the_real_translations_are_consistent_and_complete():
    errors, completion = checker.check()
    assert errors == []
    assert completion  # something was checked
    for name, ratio in completion.items():
        assert ratio == 1.0, f"{name} is {ratio:.0%} complete"


def write(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data), encoding="utf-8")


def test_placeholder_mismatches_and_bad_json_fail_but_missing_keys_do_not(tmp_path):
    write(
        tmp_path / "strings.json", {"a": "Hello {name}", "b": "Plain", "c": {"d": "{count} items"}}
    )
    write(
        tmp_path / "translations" / "en.json",
        {"a": "Hello {name}", "b": "Plain", "c": {"d": "{count} items"}},
    )
    write(tmp_path / "translations" / "he.json", {"a": "שלום {name}"})  # partial: fine
    errors, completion = checker.check(tmp_path)
    assert errors == []
    assert round(completion["translations/he.json"], 2) == 0.33

    write(tmp_path / "translations" / "fr.json", {"a": "Bonjour {nom}", "zzz": "unknown"})
    (tmp_path / "translations" / "xx.json").write_text("{not json", encoding="utf-8")
    errors, _ = checker.check(tmp_path)
    text = "\n".join(errors)
    assert "fr.json: a: placeholders" in text
    assert "keys not in the source" in text
    assert "xx.json: invalid JSON" in text


def test_lists_are_compared_item_by_item():
    flat = checker.flatten({"x": ["a {n}", "b"], "y": {"z": "1"}})
    assert flat == {"x[0]": "a {n}", "x[1]": "b", "y.z": "1"}
