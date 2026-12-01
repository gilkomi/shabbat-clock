# Contributing

Thank you for helping. Three kinds of contribution are welcome: code, translations
([CONTRIBUTING-translations.md](CONTRIBUTING-translations.md)) and reports from real homes.

## Set up

Home Assistant does not run on Windows, so the backend tests run in a Linux container:

```bash
scripts/test.sh                      # builds the image once, then runs pytest
docker run ... ruff format . && ruff check .          # see scripts/test.sh for the image name
python scripts/check_translations.py
cd frontend-src && npm ci && npm test && npx tsc --noEmit && npm run build
node e2e/smoke.mjs                   # browser test; needs Chrome or Edge
```

## Rules of the project

* **Design for every home, not for one.** Devices are supported by what their entity reports, never
  by brand. A manufacturer-specific behaviour is an optional profile, never a requirement.
* **Act on state, not on events.** What a light or device should be is a function of the time of day;
  the engines only act where it changes, and they never fight a manual change.
* **Safe by default.** Anything that can heat, open or unlock needs an explicit, recorded approval.
* **No hard-coded texts.** Texts live in translation files (three sets, see the translations guide).
* **A change needs a test.** Backend behaviour: a pytest test. A page: a unit test of the logic, and a
  line in `frontend-src/e2e/smoke.mjs` when it is about layout or touch.
* **The built front end is committed.** Run `npm run build` and commit
  `custom_components/shabbat_clock/frontend`; CI fails if it is out of date.

## Pull requests

Describe what changed and why, and say how you tested it (a real home, a real Shabbat, or only the
tests). Please keep unrelated changes out of the same pull request.
