# Known issues at the foundation checkpoint

These findings predate the refactoring. They are tracked against Modern Awakening `b6474b2`.

| Finding | Phase 0 evidence | Owner and follow-up |
| --- | --- | --- |
| Black screen on Android warm resume | Device report. Chromium could recover an injected stale cover with `R3Surfaces.resume()`. The original Android symptom remains unverified. | WebView callbacks and the surface controller. Record Activity, visibility, route, and draw events on a device before changing recovery. |
| Fresh launch through Quick Notes waits at fingerprint | Reproduced with a synthetic Android bridge. Notes awaits registration while the bridge flag also suppresses hold interaction. | Fingerprint and Quick Notes start gates. Verify on device. |
| Registration can remain covered after the save succeeds | Injected renderer exception after submit. Saved identity survived and the registration button stayed disabled. | Registration and boot. Characterize recovery without repeating writes. |
| Missing main script leaves an inert fingerprint screen | Reproduced by blocking the script in Chromium. | Entry document and boot. Add an independent failure surface in a stability update. |
| Theme can change after first paint | Reproduced with a delayed app script and a synthetic Emerald Light save. | Theme startup. Measure device frequency before changing first paint. |
| Silent restore can replace a valid low-level state | Reproduced with a synthetic bridge returning an older backup when local level was 1 and logs were empty. | Startup restore policy. Establish a verified source-of-truth rule before any change. |
| A failed restore can leave newly inserted photo bytes | Injected failure on the main commit after journal photo restore. The active progress stayed intact. | Backup controller and journal IndexedDB. Characterize compensation separately. |
| Backup scopes differ | JSON explicitly lists additional keys. Active Dungeon is excluded, original PDF files are optional, and some SFX/haptic preferences sit outside that list. | Backup format and documentation. Decide future policy separately. |
| Streak defaults differ by boot path | Fresh state is 70%. Invalid/missing legacy fields fall back to 80%. A valid existing value is retained. | Save normalization and streak engine. Preserve these contracts in foundation. |

Device verification is still due for notification and exact alarms, widget/shortcut dispatch, hardware Back, audio/vibration, Android background/resume, and native backup SAF.

Current source locations are `r3_surfaces.js` and `MainActivity.kt` for resume, `services/fingerprint.js` for Quick Notes and registration, `core/startup.js` and `index.html` for boot, `modules/settings.js` and `styles/themes.css` for first paint, `storage/persistence.js` for silent restore and legacy normalization, and `storage/backup.js` / `v85_journal.js` for backup coverage and compensation.
