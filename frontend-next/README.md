# frontend-next: the new look of Shabbat Clock

A complete copy of `frontend-src/` with the new design. Nothing in `frontend-src/` or in
`custom_components/shabbat_clock/frontend/` was changed: both looks live side by side until you choose.

| | classic | new |
|---|---|---|
| sources | `frontend-src/` | `frontend-next/` |
| built into | `custom_components/shabbat_clock/frontend/` | `custom_components/shabbat_clock/frontend_next/` |

## What is different

View page
- Shabbat times large at the top, with the home / away answer right under them. Nothing else competes with it.
- One calm card per clock: a name, one sentence ("On now · until 01:00", "Next: cool 23° at 22:00"), a real switch for
  "active this Shabbat", and a thin 24 hour strip that starts at the start of Shabbat. The strip shows the Shabbat
  band, the "on" ranges and a marker for now.
- The dial, the list of time ranges and the rooms open with "Details". Nothing is repeated.
- Language and rarely used things moved into the "⋯" menu. The simulation warning is a slim bar.

Settings page
- Nine tabs became three groups of three: My home (clocks and zones, devices, phones), Shabbat (not home, checklist,
  clock display) and Advanced (users, general, diagnostics).
- A device (and a zone) shows only the name, the state and the time windows. The five behaviours (start of Shabbat,
  end, not home, skipped, outside the windows), the actions before and after, the guards and the safety class are
  under "Advanced behavior", folded. It opens by itself when the safety class is heating, water or access.
- General settings are a list (the words on one side, the control on the other) in two named sections.

Everything uses Home Assistant's own colour variables, so light and dark themes follow, and right-to-left works as before.

## Build, test, look

```
cd frontend-next
npm run build         # writes custom_components/shabbat_clock/frontend_next/
npm test              # 57 tests, includes strip.test.ts and the translation checks
node translations/build-translations.mjs   # after editing the translation table
node e2e/smoke.mjs    # real browser against a mock Home Assistant, screenshots in e2e/shots/
```

## The switch (when you decide)

The integration serves one folder, named in `custom_components/shabbat_clock/panels.py`:

```python
FRONTEND_DIR = Path(__file__).parent / "frontend"
```

To use the new look change that one line to `"frontend_next"`, raise the version in `manifest.json` (so browsers
fetch the new bundle), deploy as usual and restart Home Assistant. To go back, change it back.

To make the move final (one look only) after a few real Shabbatot:
1. replace `frontend-src/` with `frontend-next/` (and delete the old output folder `custom_components/shabbat_clock/frontend/`),
2. in `frontend-next/build.mjs` change the output to `.../frontend`, rename the folder to `frontend-src`,
3. put `FRONTEND_DIR` back to `"frontend"`, update `.gitignore` and the paths in `ci.yml` and `e2e/smoke.mjs`.
