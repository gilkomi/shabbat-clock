# Shabbat Clock

[עברית](README.he.md)

A Home Assistant integration that runs your home through Shabbat and Yom Tov.

![The view page, timeline mode: every clock on one shared axis, over day and night](docs/screenshots/view-timeline.png)

The same page in *Clock* mode:

![The view page, clock mode: a dial for every light zone and device](docs/screenshots/view-page.png)

*(Screenshots show sample data, in Hebrew and English.)*

## What it does

* **Asks the household** whether you are home, hours before Shabbat, on every phone. The first
  answer wins and every phone is updated. If nobody answers, a safe default applies and a
  correction is always possible.
* **Sends a shared checklist** a little before Shabbat, kept in step on all phones, and resets it
  silently when Shabbat ends.
* **Drives the lights from a Shabbat-timer style dial.** Rooms are grouped into *zones*; each zone
  has one 24-hour dial of 96 pins (a pressed pin means "on"). A zone can also be *on all Shabbat*.
* **Drives other devices** (air conditioners, shutters, fans, TVs, scenes, scripts, plain switches)
  with time windows, each window with its own settings (mode, temperature, position...), and
  prepares appliances that have their own Sabbath mode.
* **Runs appliance cycles** (dishwasher, washer, dryer) inside a time window, only when the appliance
  is ready and without its own delayed start. See *Appliance cycles* below.
* **Does the right thing when you are away:** everything configured is switched off.
* **Pauses the automations you choose** while Shabbat is in effect and gives them back afterwards.
* **Does not depend on a sensor edge** to end Shabbat: the end is *evaluated*, with a watchdog.
  That is the failure that started this project.
* **Plays a melody** at entry and exit on any media players (a default one is included, or upload your own).
* **Tells you what failed:** one message after the entry pass lists devices that did not respond, and a sensor counts them.
* **Checks itself** before Shabbat (readiness check), tells you only if something needs attention,
  and sends one summary when Shabbat ends.

## All the features

**The cycle**
* Shabbat, Yom Tov, a holiday that follows Shabbat and multi-day holidays are one *block*; the end is
  evaluated (with a watchdog) and extended while the Jewish Calendar says melacha is still forbidden.
* Entry and exit offsets (minutes), so lights and devices can start earlier or finish later.
* A restart of Home Assistant in the middle of Shabbat keeps what was done (or re-applies it, your choice).

**Deciding whether you are home**
* A question on every phone hours before entry; the first answer wins; a reminder; the answer can be
  corrected until entry.
* Presence from phones is used as a hint. If nobody answers, a safe default applies (safe, home or away).
* *Not home:* everything configured is switched off, with a list of lights to leave out and a choice of
  doing it at entry or at the decision.
* **Skip this Shabbat** for any single zone or device; it resets by itself afterwards.

**Lights (zones)**
* Rooms are grouped into zones, each room in one zone; one 24-hour dial of 96 pins per zone, or
  *on all Shabbat*. A single light can be moved to another zone.
* What a zone does at entry (follow the dial, on, off) and at exit.

**Other devices**
* Switches, fans, air conditioners, shutters and covers, media players, scenes and scripts, each with
  time windows and its own settings, checked against what the entity supports.
* Compressor protection for air conditioners; a device that is switched off only when it has finished
  working (a power sensor stays below a limit); verified commands with retries.
* **Appliance cycles** (dishwasher, washer, dryer): a run started inside a window only when ready,
  prepared step by step, checked to have started, followed to the end, never with the appliance's own
  delayed start. A vendor profile pre-fills it for known appliances.
* Actions before Shabbat (an appliance's own Sabbath mode) and after it (retried until they work, with
  restoring the previous state).
* Safety classes (heating, water, access): switch-off only unless you approve otherwise, with a
  recorded approval and a time limit.

**Before and after**
* A shared **checklist** on all phones. A **readiness check** before entry that tells you only if
  something needs attention. A **preview** of everything that will happen. **Simulation mode** that logs
  without operating anything. A **test cycle** on a weekday that really operates only the entities you
  name, with pacing and fault injection.
* One summary message when Shabbat ends; quiet during Shabbat itself.
* Pauses the automations you choose, and gives them back afterwards.

**Pages and people**
* A view page and a settings page in the sidebar, a card for dashboards and a wall-tablet mode;
  clocks can be arranged and hidden; dates, Hebrew date, holiday and Torah portion.
* Roles (administrator, member, viewer, none) enforced everywhere; each person picks their own language
  for the pages and the notifications; Hebrew and English are included and a language is a file.
* Repairs for problems it finds, Diagnostics, events for your own automations, services for everything
  the pages do.

## The view page

Everyone allowed in sees **all the clocks at once**, no tabs and no selector. A *Timeline | Clock* switch picks the layout: a timeline puts every clock on one shared axis (Shabbat entry to exit, with day and night behind it) so you can compare them at a glance; *Clock* shows a dial per clock. Written for the person who does not know Home Assistant: plain words, one sentence per clock, nothing to configure.

* **Shabbat or the holiday, with times:** the name (with the Torah portion or the holiday), the
  entry and exit with the weekday, the **Gregorian and the Hebrew date**, and a countdown. The Hebrew
  date of the end of Shabbat is the one of the day that has just begun.
* **A clock for every light zone and every device.** Pins for plain on / off; coloured arcs for
  devices with several settings, each arc labelled (for example "cool 24°") and drawn with a
  different line style, not only a different colour. The current moment is marked, and so are the
  evening of Shabbat and the day of Shabbat.
* **The schedule of every clock, written out** beside the switch: the ranges in which a light zone is
  on, or each window of a device with its settings ("20:00–23:00 cool 24°"), with the current one in
  bold and, for devices, a dot in the colour of its arc.
* **"Active this Shabbat"** on every clock: a visible *Active | Skipped* switch that skips a clock
  for this Shabbat only and comes back by itself.
* **Home / away** buttons for those allowed to decide, the household's presence, and the shared
  checklist.
* **Double click (double tap) on a clock opens its editor** for administrators, and there is also a
  ✎ button.
* **Phone friendly:** it scrolls normally (a clock never blocks a swipe), has the menu button, and
  was checked with a pseudo-language 40% longer than English so nothing is pushed off a 360 px screen.

![The view page on a phone](docs/screenshots/view-phone.png)

### Arranging the page

Administrators can rearrange the page right on it: **↕ Arrange** adds arrows to every clock and a
**Shown | Hidden** switch, so the page is not crowded. A hidden clock keeps working; it is only
left out of the page. The same list is in *Settings, Clock display*.

![Arranging the clocks](docs/screenshots/view-arrange.png)

### A wall tablet

The card `custom:shabbat-clock-view-card` (with `kiosk: true` to hide everything but the times and
the clocks) shows the same page in a dashboard view. Use a view with the *panel* layout.

## The settings page

For administrators only (Home Assistant itself refuses it to anyone else, even by address).

| Tab | What you do |
|---|---|
| **My clocks** | Lights and devices in one list (grouped by room or by type), an Enabled / Disabled switch on every row, *New clock*. Create zones, paint the dial with a finger or a mouse (a quick touch or a drag, also over midnight), pick presets (all on, all off, invert, off 01:00-09:00, evening until midnight), assign rooms (each room in one zone) and give a single light its own zone |
| **Clock display** | Order of the clocks and which are shown; where 00:00 is, the direction, and a 15 or 30 minute step |
| **Phones** | Companion App phones, notifications and presence, test message |
| **Devices** | Add any supported entity, windows with a ring editor, the entry / exit / away / skipped behaviour, actions before and after Shabbat, safety |
| **Not home** | Preview of what would be switched off, and when |
| **Checklist** | Edit, reorder, reset |
| **Users and permissions** | Role and language per person |
| **General** | When to ask, offsets for entry and exit, what to do when nobody answers, quiet mode, and the **list of automations to pause during Shabbat** |
| **Diagnostics** | Readiness check, Simulation mode, the log, export and import |

![Clocks and zones](docs/screenshots/settings-zones.png)

Every on / off choice is a **visible two-way switch** (*On | Off*, *Yes | No*, *Enabled | Disabled*),
never a bare tick box.

![Devices](docs/screenshots/settings-devices.png)

### Pausing automations during Shabbat

*General* has a list of automations with **Add** and a **search** over every automation in your
house. They are switched off when Shabbat starts and switched back on when it ends; one that was
already off stays off, and nothing is switched on that you switched on by hand. (An automation
that runs *before* Shabbat starts cannot be stopped this way.)

![General settings](docs/screenshots/settings-general.png)

![Order and visibility of the clocks](docs/screenshots/settings-order.png)

## Devices and safety

Devices are supported **by what their entity reports, never by brand**: switches, fans, climate,
covers, media players, scenes and scripts. Settings are checked against what the entity supports.

* Time windows can pass midnight; adjacent windows go straight from one setting to the next (an air
  conditioner changes temperature without switching off in between).
* **Entry** always sends a command; later only the moments where the wanted state changes. A change
  you make by hand is not fought.
* **Compressor protection** for air conditioners (minimum off / on time).
* **Actions before Shabbat** (for example an appliance's own Sabbath mode) run in the minutes before
  entry, never after, report a failure at once, and can pause the windows meanwhile. **Actions after**
  are retried until they work and can restore the previous state. The page suggests entities on the
  same appliance that look like a Sabbath mode.
* **Safety classes:** heating devices are only ever switched off unless you explicitly allow
  switching on, with a recorded approval and a time limit; opening and unlocking classes are
  protected the same way. Switch-offs of risky devices are tried up to five times.

### Appliance cycles (dishwasher, washer, dryer)

Some appliances run a program instead of holding a state. Add one as an **appliance cycle**: pick its
start button (or a switch or script) and give each window a time range, and a program if the appliance
has several. The integration starts one run per window, **without using the appliance's own delayed
start** (which, on some appliances, makes the door beep at every opening).

* **Ready to run:** every condition you list (for example *door closed*, *not running*) must be true.
  Otherwise it tries again every few minutes until the window ends. An entity that cannot be read is
  never taken as ready.
* **Preparation:** steps done in order before the start, each one checked (switch the appliance on,
  choose the program from the window).
* **Started / finished:** optional checks. A start that does not take is tried again; a run that
  lasts far too long is reported after Shabbat.
* **Safety:** it needs your explicit approval (recorded), is capped to a few runs per Shabbat, only
  logs in simulation mode, never starts when you are away or when the device is skipped this Shabbat,
  and never stops a run that is in progress.
* **Before Shabbat** the check tells you if the appliance is not ready or an entity does not answer,
  while there is still time to fix it. The preview lists each run that may start.
* A **vendor profile** can fill the form in for a known integration (currently Midea dishwashers
  through `midea_ac_lan`); it is only a suggestion to review.

This integration is **not a safety system.** If Home Assistant stops or loses its connection, nothing
can be switched off. A hardware timer or heat guard is recommended. The integration does not decide
halacha: the settings and the responsibility are yours.

## Roles and languages

| Role | Can |
|---|---|
| `admin` | everything (every Home Assistant administrator, always) |
| `member` | say home / away, skip a clock for this Shabbat, use the checklist |
| `viewer` | look |
| `none` | nothing (pages and actions are blocked; entity *states* stay readable in Home Assistant itself) |

The same rule is enforced for the pages, for the services and for changes made to the integration's
entities from anywhere.

![Users, roles and languages](docs/screenshots/settings-users.png)

**A language belongs to a person, not to a device.** Each person picks the language of these pages
(*Language* at the top of each page, or an administrator sets it under *Users*); the default is the
language of their Home Assistant profile. Notifications to a phone are written in the language of the
person who signed in to the Companion App on it. English and Hebrew are included; see
[CONTRIBUTING-translations.md](CONTRIBUTING-translations.md) to add one without touching code.

## Simulation mode, readiness and the preview

* **Simulation mode** runs everything and writes it to the log, but operates **no light or device**.
  Turn it on first. A repair reminds you if it is still on close to Shabbat.
* **Readiness check** (an hour before entry, or on demand): lights not responding, phones that
  cannot be reached, unknown Shabbat times, missing rooms or automations.
* **What will happen this Shabbat** (`shabbat_clock.simulate`): every planned change in time order,
  with skips, "not home" and the start of each appliance cycle taken into account. Before the Shabbat
  is fixed (about a day ahead) it shows the coming one, assuming everyone is home.

## Requirements and install

* Home Assistant 2026.10 or newer.
* The **Jewish Calendar** integration set up, with *Upcoming candle lighting*, *Upcoming Havdalah*
  and *Issur Melacha in effect* enabled. (The holiday and Torah portion sensors, if enabled, give the
  page its title.)
* The Home Assistant Companion App on the phones that should be asked and notified (optional).

**With HACS:** open HACS, search for **Shabbat Clock**, install it and restart Home Assistant. Until it appears in the HACS catalog, add it as a custom repository first: HACS, three dots, *Custom repositories*, add `https://github.com/gilkomi/shabbat-clock` as category *Integration*. **By hand:** copy
`custom_components/shabbat_clock` into `<config>/custom_components/` and restart. Then: Settings,
Devices & services, Add integration, **Shabbat Clock**.

## Services and events

For everyone allowed: `set_plan`, `skip_circuit`, `skip_device`, `simulate`, `send_question_now`,
`send_checklist_now`. For administrators: `run_preflight`, `run_zone`, `run_device`,
`discover_devices`, `suggest_native_actions`, `reset_checklist`, `save_zone`, `delete_zone`,
`set_light_zone`, `save_device`, `delete_device`, `list_config`, `start_test_cycle`,
`stop_test_cycle`. Events: `shabbat_clock_entered`,
`shabbat_clock_exited`, `shabbat_clock_plan_changed`. Diagnostics can be downloaded from the
integration page (names, entity ids and user ids are removed).

## Status

Version 0.9. Tested with 408 backend tests, 76 front-end tests and a browser test (layout, touch,
languages, permissions). It is running in a real home; the first public release is being prepared,
so expect rough edges and please report them as issues.

## Development

Home Assistant does not run on Windows, so the backend tests run in a Linux container:

```bash
scripts/test.sh                      # builds the image on first use, then runs pytest
python scripts/check_translations.py
cd frontend-src && npm ci && npm test && npm run build
node e2e/smoke.mjs                   # browser test (needs Chrome or Edge); also refreshes the screenshots
```

The built front end is committed under `custom_components/shabbat_clock/frontend`, so installing
needs no npm. CI fails if it is out of date. See [CONTRIBUTING.md](CONTRIBUTING.md) (how to contribute),
[CONTRIBUTING-profiles.md](CONTRIBUTING-profiles.md) (vendor profiles), [SECURITY.md](SECURITY.md)
and [CHANGELOG.md](CHANGELOG.md).
