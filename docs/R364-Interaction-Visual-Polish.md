# R364 — Interaction & Visual Polish (candidate)

## Scope and baseline
- R362 uploaded repository snapshot + cumulative R363B (R363A retained). No commits assumed after R362. No source deletion, no remote change or deployment.
- Targeted selected state for Academy (existing aria-pressed buttons) and Conquest motivation choices. Uses current feature accent token or main theme when disabled; no persistent selected state for navigation. Other screens retain their existing controls; not an exhaustive selected-state audit.
- Existing Visual Effects, Interface Transitions and Battle Animation Quality settings are distinguished with short ID/EN/JA descriptions; no new setting or change to defaults. Motion timing refined for existing transitions only, respects Off and prefers-reduced-motion; no changes to battle choreography.
- Hunter Notes list heading moved to own row using Journal pattern. When exiting edit through Done or Back, read mode approximates previous relative scroll position, including long textarea scroll. Successful changed edit shows a localized top-layer toast for 1.8 seconds; unchanged content does not show toast. Existing retry prevents exit on write failure, old storage retained. No schema/key changes. Exact paragraph preservation, checklist scroll and real Android keyboard behavior not verified.
- Android Quest widget title SYSTEM RPG QUEST (localized JA), clearer outline and current filter accessibility label. Title gets its own row; filter and count share the next row to avoid clipping. Existing cycling/filter actions, preferences, list and widget IDs unchanged. Preview layout XML updated; static legacy preview bitmap not regenerated. Launcher rendering and signed APK build not tested.
- No changes to rewards, SRS, data schema, workflow, app ID, signing, combat logic, R365+ or public Web.

## Actual verification
- Chromium actual source inlined with synthetic localStorage: Notes list heading 320 px, successful edit saved + scroll retained + toast, unchanged edit no toast, write failure blocks exit and retry succeeds. Kana active border and overflow check 12 combinations (320 JA / 360 ID / 412 EN, Large, dark/light, accent on/off). Conquest motivation selected/deselected on actual Custom form with accent on/off. English visual description checked. No page errors in this test. Notes preview from actual candidate; inline test not APK. No comprehensive settings translation/overflow matrix, Kanji visual matrix, reduced motion OS test or all-feature audit.
- R363B 10/10 session-recovery regression including reward once after resume, no page errors. RC4.1 data 30/30, layout classifier 5/5. Other RC4.1 suites not rerun. JS syntax 66/66. 3 widget XML parsed; no Android resource compilation or native runtime proof. Deterministic bundler 1/1; Web full ZIP 243 files. No full browser QA, APK build, Android device or live Web deploy.
- Test: `python tools/quality/r364-polish-check.py <actual assets path>` with Chromium/Playwright. Existing QA runner/workflow unchanged.

## Installation
Use cumulative package on exact R362 when ready (not necessary to commit intermediate steps). Keep R362 rollback. Run full QA, test candidate Web staging and signed APK update without uninstall, verify Notes keyboard/scroll and widget sizes and filter on launcher. Preserve public Web R359 until approved.
