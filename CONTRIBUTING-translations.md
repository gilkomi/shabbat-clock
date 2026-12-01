# Adding or improving a language

No code changes are needed. There are four sets of files; English is the source of each.

| What | Source | Your copy |
|---|---|---|
| Entity names, setup, Repairs, services, errors | `custom_components/shabbat_clock/strings.json` | `translations/<lang>.json` |
| Notifications to phones | `messages/en.json` | `messages/<lang>.json` |
| The two pages and the card | `frontend/translations/en.json` | `frontend/translations/<lang>.json` |

The two pages' texts (`frontend/translations/`) are generated for English and Hebrew from one table in
`frontend-src/translations/build-translations.mjs`; do not edit those two files by hand. For any other
language, just add your own copy there as described below.

1. Copy the English file to `<lang>.json` (for example `ar.json`, `ru.json`, `pt-BR.json`).
2. Translate the **values**, never the keys.
3. Keep every `{placeholder}` exactly as it is (`{count}`, `{name}` ...). Word order may change.
4. Run `python scripts/check_translations.py`. It fails on invalid JSON and on placeholders that do
   not match English, and it prints how complete each file is. Missing keys do not fail: they show
   the English text.
5. A language fills in by itself: a regional code (`pt-BR`) falls back to the base language (`pt`),
   then to English.

Write texts that do not depend on singular or plural or on gender ("Remaining: {count}",
"Answer from {name}: home"), because the server has no plural mechanism. Translations can be about
40% longer than English; nothing in the pages has a fixed width, and the text in the middle of a
dial is kept short.

The front-end texts are generated from one table so the languages cannot drift apart:
`frontend-src/translations/build-translations.mjs`. For your own use you can also edit the JSON
files directly; they are loaded at run time, with no build step.

Right-to-left languages (Hebrew, Arabic, Persian, Urdu) flip the page automatically. The dial itself
never flips: its direction is a display preference.
