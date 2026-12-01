# Contributing

[עברית](CONTRIBUTING.he.md)

Thank you for helping. You can help in four ways, and only the last needs code:

* **Report what happened in a real home** (a Shabbat that went well or badly, a device that is not
  supported). This is the most valuable thing: open an issue and pick the template.
* **Translate** a language: [CONTRIBUTING-translations.md](CONTRIBUTING-translations.md). No code.
* **Teach it about a device or brand** with a *profile*: [CONTRIBUTING-profiles.md](CONTRIBUTING-profiles.md).
* **Change the code** (this page).

## Before you start

* For anything bigger than a small fix, open an issue first and describe what you want, so we can
  agree on the approach before you spend time on it.
* This integration runs **unattended on Shabbat**. A change that can switch something on, heat,
  open or unlock gets a closer review than any other. Say plainly in the pull request what a
  mistake could do.
* The integration is **not a safety system** and does not decide halacha (see the README). Please do
  not add text that suggests otherwise.

## Set up

Home Assistant does not run on Windows, so the backend tests run in a Linux container. On Linux or
macOS you can run `pytest` directly after `pip install -r requirements_test.txt`.

```bash
bash scripts/test.sh                          # builds the image once, then runs all backend tests
bash scripts/test.sh tests/test_devices.py -q # one file
docker run --rm -v "$(pwd):/repo" shabbat-clock-dev sh -c "ruff format . && ruff check ."
python scripts/check_translations.py
cd frontend-src && npm ci && npm test && npx tsc --noEmit && npm run build
node e2e/smoke.mjs                            # browser test; needs Chrome or Edge
```

Everything above must pass before you open a pull request. CI runs the same checks, plus
`hassfest` and the HACS validation.

## Where things are

| Path (under `custom_components/shabbat_clock/`) | What it is |
|---|---|
| `cycle.py`, `coordinator.py` | the Shabbat cycle: phases, the question, entry and exit |
| `circuit_engine.py`, `dial.py`, `zones.py` | lights: zones, the 96-pin dial, the engine that acts on it |
| `devices.py`, `device_engine.py`, `adapters.py`, `actuator.py` | other devices: windows, adapters per entity type, sending and verifying commands |
| `appliance_cycle.py`, `profiles.py` | appliance cycles (dishwasher and the like) and vendor profiles |
| `preflight.py`, `simulate.py`, `rehearsal.py` | readiness check, "what will happen", test run |
| `websocket_api.py`, `config_services.py`, `access.py` | the API the pages use, services, roles |
| `messages/`, `strings.json`, `translations/` | texts for phones, entities and Repairs |
| `frontend-src/` (repository root) | the two pages and the card (Lit and TypeScript), built into `frontend/` |
| `tests/`, `frontend-src/test/`, `frontend-src/e2e/` (repository root) | backend, front-end logic and browser tests |

## Rules of the project

* **Design for every home, not for one.** Devices are supported by what their entity reports, never
  by brand. A manufacturer-specific behaviour is an optional *profile*, never a requirement. No
  entity names, areas or ids of your own home in code, tests or docs.
* **Act on state, not on events.** What a light or device should be is a function of the time of day;
  the engines only act where it changes, and they never fight a manual change.
* **Safe by default.** Anything that can heat, open or unlock needs an explicit, recorded approval.
  An entity that cannot be read is never taken as "ready" or "safe to act on".
* **Never raise into the caller.** A device that fails must not stop the rest of Shabbat. Log it, retry
  where it makes sense, and report it after Shabbat.
* **No hard-coded texts.** Texts live in translation files. Front-end texts are generated: edit the
  table in `frontend-src/translations/build-translations.mjs` (English and Hebrew side by side), run
  `node translations/build-translations.mjs`, and never edit `en.json` or `he.json` there by hand.
* **A change needs a test.** Backend behaviour: a pytest test. A page: a unit test of the logic, and a
  line in `frontend-src/e2e/smoke.mjs` when it is about layout or touch.
* **The built front end is committed.** Run `npm run build` and commit
  `custom_components/shabbat_clock/frontend`; CI fails if it is out of date.
* **Style:** `ruff` (line length 100) for Python, strict `tsc` for TypeScript. Comments say *why*.

## Common changes

**Support a new kind of entity.** Add an adapter in `adapters.py` (what can be set, how to command it,
how to check it worked), register its domain, and list it in `frontend-src/src/device-fields.ts` so
the form shows the right fields. Add tests with a stand-in entity (see `tests/test_device_engine.py`).

**Add or loosen a safety class.** Please open an issue first; these change rarely and on purpose.

**A new setting.** Add it to `const.py` and the settings screens, give it a default that does nothing
surprising, and add its texts to every set of translations.

## Commits and pull requests

* One topic per pull request, with a short title and a description of **what** changed and **why**.
* Say how you tested it: only the tests, a simulated Shabbat (simulation mode), or a real one.
* Do not include secrets, tokens, personal names, phone numbers or ids from your own home.
* By contributing you agree that your work is released under the [MIT license](LICENSE).

Security problems: please read [SECURITY.md](SECURITY.md) and do not open a public issue.
