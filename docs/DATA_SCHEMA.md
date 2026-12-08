# Data schema and compatibility

Data lives in the current origin, private Android package, or explicitly selected backup folder. Retain key names, document origins, IndexedDB names/versions and the Alpha package ID when changing a controller. A static Web preview on a different origin has a separate browser profile.

## Main game state

`system_rpg_productivity_offline_v2` contains a JSON object, or the V84 pointer `{"systemRpgNativeState":1}`. Defaults are in `assets/core/state.js`. `loadState()` in `assets/storage/persistence.js` hydrates legacy defaults, normalizes old quests and progression, and keeps dates in the local calendar.

| Field family | Information and invariants |
| --- | --- |
| `player` | Hunter name, level, XP, Gold, HP and max HP, stats/stat XP, streak/shields, rank/title, portrait and progression milestones |
| `quests`, `shop`, `armory` | Stable quest and item IDs, scheduling, completion, undo metadata, catalog, purchase history and equipment |
| `history` | Activity and growth logs, daily counts/evaluations, journals, combo ledger; version-1 permanent archive groups historical entries by local YYYY-MM |
| `lastRealDate`, `selectedDate`, `lastStreakDate`, `dailyScheduleSnapshots` | Rollover cursor, local-day snapshots and duplicate-reward guards |
| `streakThresholdPct`, `activeDayThresholdPct`, `v97Freeze` | Saved target, day-locked target, weekly purchases and dated consumption |
| `treasury`, `v88Dungeon`, raid and growth fields | Transactions/trash, live Focus session, weekly/boss progress, rewards and milestone ledgers |
| `uiTheme`, `uiMode`, `language`, `fontScale`, `fontFamily`, `r331Motion` | Appearance and localization settings; legacy preference aliases are still read where applicable |

V84 reads native state through the bridge when the pointer is present. A failed read can block future writes to protect the existing state. Native fallback writes the private file before setting the local pointer. Android files include `system_rpg_autobackup.json` and `system_rpg_manual_slot_<index>.json`. Their writer uses `AtomicFile`.

## Additional keys included in the v6 JSON bundle

- Notes and writing appearance, `system_rpg_notes_v1` and `system_rpg_writing_appearance_v1`.
- Flashcard progress, `system_rpg_flashcards_v1`.
- Tutorial, language and legacy font aliases, `sysrpg_tutorial_v2`, `system_rpg_lang`, `sysrpg_zoom_key` and `sysrpg_ffam_key`.
- Journal, drafts and reward ledger, `system_rpg_v6_journal`, `system_rpg_v85_journal_drafts`, `system_rpg_v6_journal_rewards`.
- Library and reward ledger, `system_rpg_v6_library` and `system_rpg_v6_read_rewards`.

The exact export allowlist is `EXTRA` in `storage/backup.js`. Other local settings include `sysrpg_theme`, `system_rpg_haptic_enabled`, prefixed `rpg8_` audio values and derived widget/reminder snapshots. Do not infer membership from the key prefix. Use `python qa/inventory.py` for the current literal key and alias index.

## Binary data and Android preferences

- `system-rpg-journal-v85`, store `photos`, holds journal photos keyed by media ID. Journal and draft records reference IDs.
- `system-rpg-grimoire-v1`, stores `books` and `files`, holds PDF metadata and optional cached bytes. Matching metadata uses the existing key and page contract.
- Local custom music uses IndexedDB in `v8_ui.js`; Android may use separate URI permissions and position preferences. The music library is outside the v6 JSON bundle.
- Private Android preferences mirror quest/widget presentation, reminder settings, Focus notification state, playback positions and external SAF folder access. The bridge invokes `MainActivity`, `WidgetBridge`, `BackgroundBridge`, `HunterMusicService` and `LegacyBackup`.

## Backup and restore order

`system-rpg-v6-backup` version 1 carries `createdAt`, a `storage` map of JSON strings, optional `journalMedia`, and optional `grimoireMedia`. The main state excludes live `v88Dungeon`. Original PDF bytes are optional for JSON export. The PDF SAF adapter can recover missing cached bytes from the selected Alpha folder under the existing policy. Local slots use `system_rpg_manual_save_slot_v2_<index>`.

Restore validates the main state and supported extras, stages media through their owner, writes recognized keys, commits the main state and reloads. The existing compensating path restores prior LocalStorage values and PDF writes when the later commit throws. Journal photos use a separate transaction. See [KNOWN_ISSUES](KNOWN_ISSUES.md) for partial restore and silent recovery behavior observed before refactoring.
