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
- The timeline is one board, not a pile of cards: a shared scale on top (candle lighting and havdalah at the two edges,
  the hours or the names of the days under them) and a row per clock, all on the same scale so they can be compared.
  Behind every row is the sky of the block (day, night and twilight) taken from Home Assistant's `sun.sun`; the "on"
  ranges are lit amber bars on it. Without a sun entity the sky is left out. Each row has a name, one sentence
  ("On now · until 01:00"), a real switch for "active this Shabbat" and a chevron for the details.
- The dial, the list of time ranges and the rooms open with "Details". Nothing is repeated.
- A switch above the cards, **Timeline | Clock**, shows every card either as the thin timeline or as the round 24 hour
  clock (opened without a click). The choice is remembered in the browser.
- The timeline spans the whole block, not a fixed day: a holiday of two or three days in a row is a longer strip
  with a line at each midnight and the weekday names under it. A clock is one daily pattern that the integration
  applies on every day of the block, so the strip repeats it on each day, and the hero says "2 days in a row, the
  same schedule repeats on every day". Before Shabbat starts the strip already shows the next block.
- Language and rarely used things moved into the "⋯" menu. The simulation warning is a slim bar.

Settings page
- The nine tabs are always on screen in one row, under three small captions: My home (clocks and zones, devices,
  phones), Shabbat (not home, checklist, clock display) and Advanced (users, general, diagnostics). Choosing a tab
  changes nothing in the menu.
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

## Side by side, then the switch

Both looks run at the same time in Home Assistant, so they can be compared:

| | classic | new look |
|---|---|---|
| sidebar | Shabbat Clock, Shabbat Clock settings | Shabbat Clock (new), Shabbat Clock settings (new) |
| address | `/shabbat-clock`, `/shabbat-clock-settings` | `/shabbat-clock-next`, `/shabbat-clock-settings-next` |
| static folder | `frontend/` | `frontend_next/` |
| element names | `shabbat-...` | `shabbatx-...` (so the two bundles never collide in one page) |

Both talk to the same data, so a change in one shows in the other. `panels.py` registers the new pair next to the
classic pair (and only when `frontend_next/` is part of the install). The dashboard card exists only in the classic bundle.

When you decide for the new look:
1. In `frontend-next/src` change the element prefix back (`shabbatx-` to `shabbat-`) and `SETTINGS_PATH` in `edit-link.ts`
   to `/shabbat-clock-settings`; put the card back in `index.ts` if you want it.
2. Replace `frontend-src/` with `frontend-next/`, build into `.../frontend`, delete `frontend_next/`.
3. In `panels.py` remove `_register_next_panels` and its constants and test, then update `.gitignore`, `ci.yml`.
