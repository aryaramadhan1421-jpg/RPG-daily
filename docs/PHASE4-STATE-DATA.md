# Phase 4 — State & Data Architecture (conservative pilot)

14 December 2026. Baseline: local Phase 3 cumulative candidate, applied over original R361.1 archive containing the R361.2 hotfix and RC4.1 QA patch. Owner has not committed Phases 1–3. No remote verification, build, device install or deployment.

## Ownership and contracts

| File (assets/storage/) | Responsibility |
|---|---|
| `persistence.js` | Load, parse, existing recovery policy, archive, active-day snapshot, prepare and commit save, silent auto-restore. Public handlers remain unchanged. |
| `state-migrations.js` | Existing field-normalization block extracted into `normalizeLoadedState(parsed, realToday)`. Mutates the same loaded object. No new schema or migration. |
| `post-commit.js` | Existing optional Android backup, external backup, widget and reminder callbacks extracted into `notifyStateCommitted(storageMode, serialized)`. Called only after successful `V84History.write`. |
| `history.js` | Existing archive and storage adapter, validation, local/native marker and protection; unchanged byte-for-byte. |

Preserve script order: history before startup locale bootstrap; the two new helpers immediately before persistence, inside existing script bundle. The original bodies are identical except leading indentation; call sites preserve operation ordering. `loadState`, `saveState`, `captureActiveDaySnapshot`, `runSilentAutoRestore`, V84History API, keys, markers, field names, serialized values, defaults, migration conditions, error handling and bridge ordering are unchanged. No new save version, runtime library, transaction API, or data rewrite. The original 80% invalid legacy threshold fallback remains, despite fresh profiles using 70%; changing it requires separate approval. Existing auto-restore heuristics and batch-save semantics are intentionally preserved, not declared ideal. Full backup implementation in app.js, Notes/PDF binary storage, native stores and actual reward transactions are not migrated in this pilot.

## Tests actually executed

- Exact extracted body comparison ignoring leading indentation: 2/2.
- `node tools/quality/phase4-state-check.cjs BASELINE_REPO CANDIDATE_REPO`: 31/31 comparison scenarios using real persistence/history scripts in separate Node VM contexts with synthetic storage, date and globals. Compare return values, serialized state, native buffer, protection status, tutorial flag, state and call trace. Includes independent assertions for selected outcomes. Covers fresh/legacy, unknown fields, unsupported archive, broken JSON, native marker, local/native write failure, pointer failure, post-commit bridge exception, batching, active day snapshot, and silent recovery. Not full backup import/export UI or real Android storage.
- JS syntax: all non-vendor JS (65 files). Existing deterministic bundler test PASS. Web full packaging 243 files, cache regenerated.
- Existing Phase 2 browser fixture: 4/4 raw/bundled Phase 3/4 contexts; same startup, handlers, locale, Oracle claim, relic, title, name, synthetic save. No HTTP, CSS/media or native bridge in that fixture.
- RC4.1 component tests: data/gameplay 30/30; smart layout 5/5; Discipline 3 profiles + no bridge; Evolution 3 profiles; theme/mode 24/24 and font/scale 18/18. Runner/workflow/assertions unchanged.
- Full application browser via actual origin, full backup/import UI including PDF files, real Android native store/upgrade/reboot, build APK and live Netlify NOT RUN. Previous local HTTP navigation restriction remains; no new attempt this turn. No security audit or claim of data-loss impossibility.

## Remaining risks and next steps

The architecture remains classic shared-global JavaScript. Save preparation still mutates in-memory state before the storage commit, and caller-specific rollback is not guaranteed by this refactoring. Batch saves can return success before committing; existing restore heuristic can replace a level-one no-log profile; a failed pointer update can leave a newly written native buffer unreferenced. These are pre-existing behavior/risk candidates, not new defects proven on real user data. Audit separately with approval and end-to-end evidence before altering semantics. Never reset user's data or overwrite backup. Use synthetic fixtures. Retain Phase 3 checkpoint, original baseline and QA RC4.1. Keep public R359 Web unchanged; candidate full Web for staging only.
