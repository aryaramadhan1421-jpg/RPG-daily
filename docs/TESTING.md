# Testing SYSTEM RPG

Run from the repository root with Python 3.12, Node 20 or newer, and Playwright Chromium. Use JDK 17 for packaging and its tests.

```sh
python -m pip install -r qa/requirements.txt
python -m playwright install chromium
node --test qa/test_engines.cjs
python qa/test_bundle.py
python qa/run_qa.py --target android-assets --coverage full --evidence light
python qa/foundation_checks.py --report qa-report/foundation --visual
python qa/inventory.py > qa-report/source-inventory.json
```

Use `--browser-executable /path/to/chromium` in browser runners when comparing two local revisions with an installed browser. Use a clean separate checkout for a reference, and launch the current checks against that checkout with `foundation_checks.py --assets <reference-assets>`. The visual matrix samples all seven themes in both modes for each of desktop EN, mobile ID 320 px and mobile JA 412 px. Text scales rotate through Small, Normal and Large. Screenshots are PNG for comparison. Compare matching viewport, route, palette and scale using the same Chromium build.

The standard runner records screenshots, pointer reachability, JS/HTTP errors and heuristic layout flags. A Settings regression must fail if the modal cannot scroll to Backup controls, loses background isolation or leaves the main surface inert after closing. The focused foundation suite characterizes HP/XP and legacy streak normalization and performs a synthetic JSON export/import after removing an IndexedDB journal photo and PDF fixture. It uses the browser download and import entry points. A separate check exercises the registered global callbacks, fingerprint scan start/stop, state-save callback and modal Back using an AndroidBridge stub in Chromium.

```sh
python qa/benchmark_foundation.py <unbundled-assets> <bundled-assets> --reference <modern-awakening-assets> --samples 10
```

The benchmark alternates freshly created Chromium contexts and records first contentful paint, DOM ready, synchronous `renderAll()` timing and startup resource counts. It uses local HTTP, blocks external fetches and reports per-run times and medians. A native cold/warm start and audio/notification responsiveness require device timing.

## Web preview package

```sh
python qa/package_web.py qa-report/SYSTEM-RPG-Foundation-Web.zip
python -m zipfile -e qa-report/SYSTEM-RPG-Foundation-Web.zip qa-report/web-assets
python qa/run_qa.py --target local-web --web-root qa-report/web-assets --coverage full
python qa/foundation_checks.py --assets qa-report/web-assets --report qa-report/bundled --visual
```

Extract the ZIP and serve its root using an HTTP static server. The archive has `index.html`, the manifest, app scripts, CSS and offline assets. The manual browser QA workflow runs against the prepared shared assets extracted from the ZIP before uploading the preview and evidence. `--android-assets-root` can also point the runner at a locally generated or extracted Android asset tree. The repository does not include the currently deployed Netlify source or its cache/install pipeline.

## APK and hosted review

In `SystemRPG-Android-Project/SystemRPG-Android`, run `gradle assembleDebug -Pkotlin.jvm.target.validation.mode=warning` under Gradle 8.10.2, Java 17, and SDK 35. Gradle prepares variant assets with `:app:bundleStartupAssets` before APK merge. To inspect the generated tree after the task, use `app/build/generated/assets/bundleStartupAssets`. Use the same `VERSION_CODE`, signing setup, build type and toolchain when comparing file size. For an install over another Alpha build, check certificate compatibility and version code before providing the APK.

`SYSTEM RPG Automated Testing` is a manual GitHub Actions workflow. Select the review branch and use `android-assets`, `full`. `Build Android APK` can produce a signed review APK via manual dispatch when the repository's signing secrets are available. A successful build establishes package validity. Native behavior should be validated separately for fingerprint, background/resume, hardware Back, widgets, shortcuts, reminders, audio, PDF/SAF and process death.

Record a failure with its source revision, environment, fixture and expected result. See [KNOWN_ISSUES](KNOWN_ISSUES.md) for pre-existing failures.
