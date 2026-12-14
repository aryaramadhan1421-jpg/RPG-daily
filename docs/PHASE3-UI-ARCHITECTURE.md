# SYSTEM RPG — Phase 3: UI Architecture (cascade-preserving pilot)

14 Desember 2026 | R361.2 + RC4.1 + Phase 1–3 local candidate. Baseline Phase 2 cumulative ZIP matches all 17 entries in worktree. Owner has not committed Phase 1/2 and wants to finish the phases before upload. Original ZIP archive commit `0bf88cc7c833829a5a21b7e40093278e225b5dae`; RC4.1 baseline patch matches its four files. Remote commit / installed APK / live Web version unverified. No deployment.

## Scope & CSS ownership

Split existing `assets/styles/application.css` into six contiguous source files at existing top-level comment boundaries. No selector, declaration, property, value, specificity, important flag, token, media query, or comment was rewritten; joining all six in order reconstructs original bytes exactly. The five new files stay in the same directory to preserve relative URLs. The application.css filename remains for the first block. The original stylesheet link is replaced by six consecutive links inside the existing bundling marker. No changes to JS, HTML UI markup, theme tokens, fonts, media, data, native code, balancing or build workflow. Source version query `phase3` is shared by these six links; existing bundler derives the output hash from content. The bundler adds a newline at each file boundary, so generated CSS bytes/hash differ despite equivalent parsed rules.

| File | Scope (existing contiguous sections, not exclusive owners) | Bytes |
|---|---|---:|
| application.css | Legacy R3 shell, Status, Quest, modal, fidelity rules | 76177 |
| application-modern.css | Modern Awakening shell, shared UI, feature composition | 54579 |
| application-refinements.css | R331–R339 refinements and compatibility overrides | 84159 |
| application-reader.css | R350.2 PDF chrome and text/gesture refinements | 1436 |
| application-discipline.css | R360.1–R360.4 Discipline layout and appearance | 17363 |
| application-conquest-focus.css | R361–R361.2 Focus protection, Conquest, Detox picker | 7551 |

Do not change order: foundation-layout → feature-layout → academy-gateway → specialized-layout → themes → application → application-modern → application-refinements → application-reader → application-discipline → application-conquest-focus → component-controls. Inline first-paint CSS stays after this group. Existing theme and appearance token definitions remain authoritative (`core/appearance.js`, `styles/themes.css` and their existing overrides). Many cross-feature selectors remain, especially in modern/refinements; file names are navigation aids, not a claim of isolation. No !important removal; a rule deletion or reordering requires computed style/visual regression evidence and a separate approval. Keep specific local changes in existing owner sections; avoid additional global overrides unless justified. Never solve overflow by shrinking global font. Future extraction should preserve exact cascade first and then audit redundant rules one by one.

## QA compatibility

Three pre-existing targeted fixture files hard-code the stylesheet list: `qa/discipline/ui_smoke.py`, `qa/discipline/appearance_matrix.py`, `qa/evolution/ui_smoke.py`. Only the string list of CSS filenames was expanded at the existing application.css position. Assertions, existing fixture order (which differs from app order), runner, workflow and thresholds are unchanged. This is required so existing tests do not silently omit the extracted rules. The actual app ordering is checked separately by `tools/quality/phase3-verify.py`.

## Verification executed

- PostCSS parsing: all six split segments parse, selected boundaries are top-level comments. Total application group bytes 241265; exact concatenation equals Phase 2 original. All other pre-existing assets (except index.html link substitution) byte-identical. 63 JS files unchanged versus Phase 2. No source removed.
- Chromium inline CSSOM comparison of actual HTML markup with scripts stripped: 4 profiles (320×640 JA Large Midnight Dark; 360×800 ID Small Glacier Light; 412×915 EN Normal Royal Gold Dark; 1366×768 EN Normal Cyber Dark), four contexts each (Phase 2 raw, Phase 3 raw, Phase 2 bundled, Phase 3 bundled), 4546 parsed top-level CSSOM rules and 226 visible HTMLElement geometry/style samples per raw context. All eight paired comparisons equal. No remote media or font loading, no live dynamic UI; not pixel screenshots or full visual QA. Synthetic root attributes, splash hidden. Actual parsed rule order and selected computed style fields compared, not all computed properties.
- Phase 2 inline JS comparison rerun: 4/4 contexts identical, global handlers, locale, Oracle single claim, relic, name/title, mock save. No CSS/media in this specific startup test.
- RC4.1 component tests rerun: data/gameplay 30/30, smart layout 5/5, Discipline 3 profiles + no bridge, Evolution 3 profiles, 24 theme/mode + 18 font/scale. All PASS.
- Original bundler deterministic test PASS 1/1. Full Web packaged using original `qa/package_web.py`, 243 files, regenerated cache. ZIP CRC verification.
- Full browser QA via GitHub, actual pixel screenshots, font/media loading and native device/build/update tests NOT RUN. Earlier environment HTTP restriction remains a known blocker; this turn used inline fixtures instead. No claim of visual identity on real Android or performance gains.

## Reproduce

`python tools/quality/phase3-verify.py PHASE2_REPO PHASE3_REPO [PHASE2_BUNDLE PHASE3_BUNDLE]` (Playwright Chromium for optional comparison, CHROMIUM_PATH if required). Bundle both with existing `BundleAssets.java`. Use synthetic data only. Verify candidate on GitHub and staging before release. Keep Phase 2 as local checkpoint; cumulative package includes Phases 1–3 from R361.2 + RC4.1. RC4.1 base already applied by owner; no need to commit intermediate patch. Final package later must include prior changes and modified fixtures. Never replace live R359 Web with dev candidate without approval.

Phase 3 is a conservative pilot: no design-token migration, shared component redesign, removal of overrides, or broad style rewrite. Phase 4 requires special care with existing state/backup contracts and should not change data schema casually.
