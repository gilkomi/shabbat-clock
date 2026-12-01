# Writing a vendor profile

A *profile* teaches Shabbat Clock about one brand or integration, so setting up a device takes a click
instead of ten fields. It is **optional and only a suggestion**: the core never depends on a profile, and a
device with no profile works through the same forms. If your device works with the general forms, you do
not need a profile.

## What exists

`custom_components/shabbat_clock/profiles.py` maps an integration (the entity's `platform`) to a function
that looks at the entities of one appliance and returns a suggested **appliance cycle** (see "Appliance
cycles" in the README): the steps before the start, when it is ready, how to tell it started and finished.
Today there is one, for Midea dishwashers through `midea_ac_lan`.

The form shows a button when a profile fits, and the person reviews and saves like any other setup. The
suggestion also lists what it guessed (`notes`), so the form can ask the person to confirm.

## How to write one

1. **Collect the facts from a real device**, in the entity registry: for each entity its `platform`,
   `unique_id`, domain and `translation_key`. Open an issue with the *Device support* template and
   attach that list (remove names and ids that identify your home).
2. **Recognise by the integration, not by the name.** Use `entry.platform` and the `unique_id` suffixes
   the integration itself creates. Entity names and ids are renamed by users and must not be relied on.
3. **Return `None` when unsure.** If one of the entities you need is missing, give no suggestion
   rather than a wrong one.
4. **Return the same shape the form saves**: `prepare_steps`, `ready_when`, `started_when`,
   `finished_when`, `after_finish_steps` and the limits (see `normalize_cycle` in `appliance_cycle.py`).
   Entities are given as entity ids; the API turns them into registry ids.
5. **Be conservative.** Prefer more *ready* conditions to fewer. Never include the appliance's own
   delayed-start entities. Never switch something on that the person did not ask for.
6. **Add the profile to `PROFILES`**, keyed by the integration domain.
7. **Test it** the way `test_a_vendor_profile_suggests_a_cycle_for_a_known_appliance` in
   `tests/test_websocket.py` does: create registry entries with your platform and unique ids, ask for a
   suggestion, check the entities and conditions, check that it can be saved, and check that an
   unknown appliance gets no suggestion.

## What a profile is not

* It is not a place for brand rules in the engine. If the engine needs a new general capability, that is
  a change to the core: open an issue.
* It is not a promise that the appliance will work. State in the pull request what you verified on a
  real device and what you only inferred from names or documentation.

*Native Sabbath modes* (an oven's or air conditioner's own switch) are set up today with the "actions
before Shabbat" form. Profiles that pre-fill those are welcome too; open an issue first so we agree on
the shape.
