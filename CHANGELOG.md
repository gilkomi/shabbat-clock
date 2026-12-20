# Changelog

Versions follow [Semantic Versioning](https://semver.org/). Before 1.0 a minor version may
change stored data; the store is migrated automatically and an export (Settings, Diagnostics)
is always possible first.

## 0.9.4

* **Security (HACS review):** the `admin` role can no longer be given to a user who is not a Home Assistant administrator (an old stored `admin` counts as `member`).
* **Import:** every imported device goes through the same checks as saving one, and imported acknowledgements are dropped. A device that needs one is skipped and reported.
* **Phones:** the `notify` value must look like `notify.<name>`, and the test message always uses the `notify` domain.
* **README:** installation starts with searching for Shabbat Clock in HACS.

## 0.9.3

* **Settings tabs on a phone:** the three rows of tabs became one row that scrolls sideways and keeps the chosen tab in view (about 45px high instead of about 250px).
* **File pickers:** "Choose file" is a button in the interface language (melody upload, settings import), instead of the browser's English control.
* **Log:** a user id in the log is shown as the user's name.

## 0.9.2

* **Editing a clock on a phone:** tapping a clock opens its editor as a full-screen sheet with a Close button at the top, instead of below the whole list. On a wide screen the editor stays beside the list as before. Esc also closes the sheet.

## 0.9.1

* **Settings on a phone:** the phones, users, checklist, clock-order and log tables turn into one small card per row on a narrow screen, so names are no longer squeezed into a letter-wide column and the buttons no longer wrap. The shown/hidden switch no longer breaks its labels.
* **Names instead of ids:** the "not home" lists and the clock cards show the friendly name of an entity (for example the light's name instead of `light.0x8c65...`), and file formats in the melody help read correctly in Hebrew.

## 0.9.0

* **One look only:** the new pages replaced the classic ones. The sidebar shows *Shabbat Clock* and *Shabbat Clock settings* again (the "(new)" pair is gone, and so are the `-next` addresses). The dashboard card keeps its name, `custom:shabbat-clock-view-card`, now with the new design.
* **New sensor:** *Failed devices this Shabbat*, the number of entities that did not take a command and are still unresolved in the current cycle, with their names in the attributes (an entity fixed by a later retry drops off the list).

## 0.8.4

* **Alert when a device fails at Shabbat entry:** after the entry pass one message lists what did not respond, and another lists devices that were unavailable. Setting "Alert if a device fails at Shabbat entry": failed and unavailable (default), failed only, or off. A failure that happens during the evaluation no longer stops the next minute's pass.

## 0.8.3

* **Help icons (new settings page):** a small ? next to the settings of the General tab, the melody, and the zone and device editors. Hover, focus or click it to read what the setting does; Esc closes it. The texts are in English and Hebrew.
* **Per-light choice moved into the zone:** in the new settings page the light-by-light table is now under *Advanced* in each light clock, showing that clock's lights and the lights that belong to no clock yet.

## 0.8.2

* **One list for all clocks (new settings page):** the zones and devices tabs are one tab, *My clocks*: lights and devices together, grouped by room or by type with a switch to choose, an Enabled/Disabled switch on every row, and a *New clock* button that first asks what you want to control. The classic page is unchanged.

## 0.8.1

* **Disable a clock for good:** an Enabled / Disabled switch right in the zones list and the devices list (both pages), so a clock you do not want does not have to be deleted or skipped every Shabbat.

## 0.8.0

* **Melody at entry and exit:** play a melody on one or more media players (speakers, TVs, cast devices), at Shabbat entry and/or exit, moved earlier or later by a number of minutes. Choose the melody per moment: a default melody ships with the integration, and you can upload your own files (mp3, wav, ogg, m4a, aac, flac). Set in Settings, General, in both the classic and the new pages.
* **Shutters:** "open" now means fully open (100%) and "closed" fully closed (0%). Before, a shutter parked at 17% reported "open", so a wanted "open" was considered done and nothing was sent. The cover form is now one choice: Open, Closed, or a percentage.

## 0.7.1

* The preview (*What will happen this Shabbat*) is also in the appliance cycle form, and it works days ahead: until the Shabbat is fixed it shows the coming one, assuming everyone is home.

## 0.7.0

* **Appliance cycles:** a new kind of device for a dishwasher, washer or dryer. One run per window,
  started only when the appliance is ready, prepared step by step, checked to have started, and
  followed to the end, without the appliance's own delayed start. Needs an explicit approval, is capped
  per Shabbat and reports a missed or overlong run after Shabbat. Includes a readiness check before
  Shabbat, entries in the preview, a settings form, a status line on the view page and a suggestion
  for Midea dishwashers (`midea_ac_lan`).

## 0.6.x

* A switch can be switched off only once it has finished working: pick a power or current sensor,
  a limit and how many minutes it must stay below it (Devices, *Switch off only when finished*).
  A sensor that cannot be read never causes a switch-off; leaving home, the end of Shabbat and a skip still switch off at once.
* The device picker shows the device name and area instead of a technical id, folds away hidden,
  configuration and diagnostic entities, and searches by name, area and integration.
* Every clock lists its schedule beside the "Active this Shabbat" switch.
* Dates and times follow the language chosen for the pages, not the Home Assistant profile.
* Times of Shabbat or the holiday on the view page: weekday, Gregorian and Hebrew date, a countdown,
  and the name of the holiday or the Torah portion. Also in kiosk mode.
* Clocks can be arranged and hidden, on the page itself or in *Clock display*.
* Every on / off choice is a visible two-way switch.
* A device clock for every device on the view page (pins or coloured arcs).

## 0.5.x

* Language per person (pages and notifications), a language picker on both pages; the language of a
  notification follows the person the phone belongs to. The per-phone language setting is gone from the UI.
* A searchable list with Add for the automations paused during Shabbat.

## 0.4.x

* Double click (double tap) on a clock opens its editor. Fixes for scrolling on a phone and for the
  bundle being loaded twice by Home Assistant. A 30 minute grid. Readiness and layout checks with a
  pseudo-language. Diagnostics, new Repairs, a translation checker, export and import that skip what
  another house lacks, README in two languages, CI for the front end.

## 0.3.x

* The view page, the settings page and the dashboard card (Lit / TypeScript, built into the
  repository). Roles (`admin`, `member`, `viewer`, `none`) enforced for the WebSocket API,
  services and entities. WebSocket API for everything the pages do.
* Admin services to create zones and devices without the UI.
* Diagnostics download without identifying data. Repairs for Simulation mode close to Shabbat and
  for rooms deleted from Home Assistant. Export leaves out phones and users; import skips rooms,
  lights and entities this house does not have and reports them.
* Hebrew names get readable ids.

## 0.2.x

* Device engine: air conditioners, shutters, fans, media players, scenes and scripts, time windows,
  compressor protection, actions before Shabbat and after it (native Sabbath modes), safety
  classes (heating is only switched off unless explicitly allowed, with a time limit).
* `simulate`, `run_zone`, `run_device`, device discovery, per-device switches.

## 0.1.0

* The Shabbat cycle, presence, the question and its synced answers, the shared checklist, zones and
  the dial, "active this Shabbat" skips, not-home handling, pausing automations, the readiness
  check and the summary when Shabbat ends.
