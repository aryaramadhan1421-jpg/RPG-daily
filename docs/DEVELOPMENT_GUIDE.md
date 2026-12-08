# Development guide

Start with the [feature map](FEATURE_MAP.md), check the requested route on the reference commit, and run its focused characterization before editing.

- **Quest:** begin in `assets/modules/quest-board.js`. Follow reward commits into `engines/rewards.js` and the day-locked target into `engines/streak.js`. Check active and completed states, undo, persisted reward ledger, and a repeated input.
- **Treasury:** begin in `assets/modules/treasury.js`. The transaction and trash controller is `v86_treasury.js`, and the calculator is `v87_treasury.js`. Confirm transaction round-trip, Undo, currency formatting and native CSV.
- **Theme:** palette values live in `assets/styles/themes.css`, component overrides in `modern_awakening.css`, and Apply/preview/font state in `modules/settings.js`. Exercise the seven palettes, modes, languages and text scales before changing CSS. Show a prototype for any requested visual change.
- **Dungeon notification:** start in `assets/services/dungeon.js` for session IDs, start/stop and settlement. Check `BackgroundBridge.kt` and its `FocusNotification` object for OS delivery, then test Home, permission transitions and process death with a device.
- **Reader or Journal:** `modules/archive.js` owns the common overlay, with `content/knowledge-library.js` providing offline articles. Journal editing and photos are in `v85_journal.js`. PDF state and IndexedDB are in `modules/pdf-reader.js`.
- **New feature:** document an owner and route, define DOM/state/modality boundaries, identify the existing engine and persistence APIs, and specify locale strings in EN/ID/JA. Include shelf-life rules for keys and check old save and export/import paths before adding data. Add characterization for success, a failed write, and transitions to and from existing screens.

Use `qa/inventory.py` to locate markup handlers, literal event listeners, literal keys/aliases, platform calls and declared native bridge endpoints. Review dynamic invocations, computed event names, file paths and native callbacks directly before removing an apparent orphan. When an issue belongs to an unrelated subsystem, record it against the correct owner and keep the requested change confined.
