# Security

Shabbat Clock can switch lights, heating and other devices in a home, so please report
problems privately.

* **How:** open a private security advisory on GitHub (Security tab, *Report a vulnerability*) or
  write to the maintainer listed in `manifest.json`. Please do not post details in a public issue.
* **What to include:** the version, what you did, what happened, and whether a device could be
  operated by someone who should not be able to (for example a user with the `viewer` role).
* **What to expect:** an acknowledgement within a few days and a fix or a clear answer afterwards.

## What is protected

* Every change goes through one permission check (roles `admin`, `member`, `viewer`, `none`),
  whichever way it arrives: the pages, the services or the integration's entities.
* The settings page is registered as administrator-only in Home Assistant.
* The diagnostics download removes names, entity ids, phone details and user ids.

## What is not

* The integration is **not a safety system.** If Home Assistant stops, nothing can be switched off.
* The role `none` blocks pages and actions, not the *state* of entities that Home Assistant itself
  shows to every user.
* The uploaded melodies are served **without sign-in** at `/shabbat_clock_music` (and the built-in one
  at `/shabbat_clock_default_music`), because a speaker or TV has to fetch them and cannot log in.
  Anyone on your network who guesses a file name can download it. Do not upload anything private.
  Uploading, listing and deleting are administrator-only.
