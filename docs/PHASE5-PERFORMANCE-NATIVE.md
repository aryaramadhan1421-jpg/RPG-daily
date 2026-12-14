# Phase 5 — Performance & Native Architecture (pilot)

14 December 2026. Baseline: original R361.1 ZIP containing R361.2 hotfix, QA RC4.1 and Phase 4 cumulative candidate (35/35 archive entries reconstructed exactly). Owner has applied RC4.1 but reports no Phase 1–4 commit. Do not assume remote or installed version verified.

## Implemented
- Four shared PNG files (three root PWA icons and branding logo): recompress only IDAT using zlib/Zopfli, retain all non-IDAT chunks and identical decompressed filtered scanlines. 862,878 → 840,576 bytes (22,302 bytes saved, 2.58% of these PNGs). Dimensions, pixels, colors, names and transparency unchanged. No audio, WebP, fonts or artwork removed or converted. Full packaged Web 13,834,572 → 13,812,856 bytes (21,716 bytes saved; 0.157%). No APK size measurement.
- Extract three pure localized export result expressions from MainActivity.kt to NativeExportMessages.kt (PNG, backup, CSV). Keep Activity toast durations, launchers, bridge names, lifecycle, storage, permissions, TTS, shortcuts, notifications, and all other code unchanged. Preserve intentionally different fallback language of PNG vs backup/CSV.
- Optional independent tools: phase5-png-check.py (stdlib verification; optional zopfli for optimization), phase5-native-check.py (kotlinc/Java). No runtime dependency or workflow changes. Neither tool automatically runs in RC4.1.

## Actual verification
- Four PNG CRC/non-IDAT/filtered-scanline comparisons, independent Pillow RGBA equality; all pass.
- Native pure Kotlin helper compiled with extracted actual baseline expressions; 36/36 comparisons (six locale inputs × two outcomes × three functions). MainActivity remainder identical. Not an Android build or UI toast test.
- All 65 JS syntax checks; 31/31 state equivalence Phase 4/5; 30 data/gameplay and five layout component checks; Discipline three profiles + no bridge; Evolution three profiles; 24 theme/mode and 18 font/scale pairs; deterministic bundle test and Web packaging pass. No modifications to shared JavaScript/CSS/HTML or QA in Phase 5.
- Full-app candidate browser, native Gradle build/real-device upgrade, startup timing, memory/FPS/battery benchmarks, live Netlify, actual notification/widget/permission behavior NOT RUN. Source/asset bytes are not performance measurements. Prior phases' historical results remain distinct.

## Next gate and outstanding scope
The five phases are conservative pilots, not a complete architecture rewrite. Keep public R359 Web unchanged. Use a new branch based on original source + RC4.1. Apply one cumulative final archive, not each checkpoint, preserving repo paths. Run GitHub QA Both Full Diagnostic (live Web target still tests its deployed version); test candidate packaged Web separately on staging; build signed APK with same applicationId/signing and appropriate versionCode; test upgrade with synthetic backup and real Android devices before release. Retain original branch and Phase 1–4 checkpoints. Use git revert/rollback branch; do not uninstall or clear user data. No remote write or deployment performed here.

Potential later improvements (not implemented): profiling startup (eager knowledge-library ~1.7 MB and shared script bundle), memory/animation/audio, larger native bridge ownership, lazy loading with offline guarantees, linting, deeper modularization, CSS override cleanup, storage transaction/restore risks documented in Phase 4. Most images already WebP and audio OGG/MP3; no lossy recompression or removal without measured benefit and approval.
