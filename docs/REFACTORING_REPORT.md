# Foundation refactoring report

## References and checkpoints

- Stable reference: `Back-Up-1.0` at `e2972c398fc1860eb6eb722af331a534843237d3`.
- Design, feature and rollback reference: `modern-awakening-full-rebuild` at `b6474b2805f7616d4fe993a18668f3ef36dc783c`.
- Review branch: `foundation-refactoring`. The signed review build and hosted QA were dispatched from application checkpoint `c048663`.

| Checkpoint | Change and gate |
| --- | --- |
| `0f05f9d` | Added parity matrix and known-issue baseline. Replaced the obsolete Settings overflow property assertion with actual scroll and control reachability. All three pre-change surface cases passed. |
| `1e3d8ff` | Separated core defaults, entry points and Back dispatch. Onboarding and navigation passed. |
| `096b222` | Separated progression, daily health and streak rules, and reward ownership. Quest and Freeze passed; characterization was added for exact engine checkpoints. |
| `be7eaf3` | Moved Quest Board, Shop, Treasury and Archive ownership into feature scripts, with offline book/deck content separated. Quest, Treasury and Reader passed. Added the source inventory and engine unit tests. |
| `0c0569b` | Separated normalization, serialization, commit and backup orchestration. Gameplay and browser JSON round-trip passed. |
| `4f74f37` | Separated render coordination, audio, Focus, fingerprint, reminders, Settings, localization, tutorial, PDF, Hunter Status and Academy. Onboarding, navigation, Focus, settings surfaces, personal pages and click feedback passed. |
| `d2b7512` | Split layout and palette CSS in the existing cascade order. All 42 visual sample combinations had zero horizontal document overflow. |
| `9151a04` | Consolidated references to the main storage and tutorial keys, removed one unreferenced private CSS string. JS and engine tests passed. |
| `30f27ac` | Replaced the browser and Android drawable logo PNGs with lossless WebP carrying the exact decoded RGBA image. Equivalent APK debug build passed. |
| `c048663` | Developer documentation, media round-trip fixture, review Web packaging and hosted QA evidence. |

## Source changes

| Original owner | New location or treatment |
| --- | --- |
| `assets/app.js` boot, defaults, Back and refresh | `core/{startup,state,navigation,rendering}.js`. `app.js` retains orchestration and live state, plus the logic still shared across multiple features. |
| `assets/app.js` XP, health, streak and reward transaction | `engines/{progression,health,streak,rewards}.js`. Existing reward values, startup sequencing and compatibility entry points are retained. |
| `assets/app.js` feature controllers | `modules/{hunter-status,quest-board,shop,treasury,hunter-academy,archive,pdf-reader,settings,tutorial}.js`. Existing modules such as raid, Notes and Journal continue to supply their original integration APIs. |
| `assets/app.js` long offline data and dictionary | `content/{knowledge-library,vocabulary}.js` and `locales/application.js`. Data stays local; no added asset service. |
| `assets/app.js` platform and timers | `services/{audio,dungeon,reminders,fingerprint}.js`. Registration functions run at the original boot points. |
| `assets/app.js` storage | `storage/{persistence,backup}.js`, using the existing `v84_history.js` adapter and original media stores. |
| `assets/modern_awakening.css` | Extracted `styles/legacy-layout.css` and `styles/themes.css`. The original component stylesheet stays last. |
| Packaged browser and Android drawable logo PNG | Lossless WebP replacements. Browser HTML paths changed; Android `R.drawable.ic_launcher` and Alpha identity are stable. Original master PNG remains outside the drawable path. |

`app.js` fell from 12,322 to 1,548 lines. The extraction keeps classic-script APIs for HTML, Kotlin and older feature integrations. It retains the global refresh sequence because that path owns side effects as well as rendering. Treasury transactions, Notes, theme Apply and other established narrow refresh paths remain targeted.

## Size and verification

Equivalent local `assembleDebug` builds used Gradle 8.10.2, Java 17, SDK 35, the same debug signing configuration and version code 394. The baseline APK was 16,775,385 bytes and the candidate was 16,337,150 bytes, a decrease of 438,235 bytes (2.61%). The Web ZIP is 12,809,335 bytes. Its 223 assets match both the source tree and the comparable APK asset entries byte for byte. The compare APK reports `com.systemrpg.productivity.alpha`, min SDK 23 and target SDK 35.

The two packaged logo copies each moved from 455,380-byte PNG to 228,738-byte WebP. Their decoded 8-bit RGBA SHA-256 is `4a269f12158064ae57c9a90082c40c9573403d395059494c1c77dd4764ff31b5`. The APK savings net out additional script and ZIP entries. Audio is about 7.8 MB in source; preserving all audio, existing artwork, fonts and browser support is the constraint on the size target. PWA icon PNGs remain available to existing browsers.

## Validation before startup bundling

| Gate | Observed result |
| --- | --- |
| Stable branch, prior Phase 0 run | 30/30 browser cases |
| Modern Awakening, corrected QA on unmodified assets | 39/39 browser cases |
| Foundation, Web ZIP extracted locally | 39/39 browser cases on Chromium 156, desktop EN, 320 px ID and 412 px JA |
| Foundation, GitHub Actions Android assets | 39/39 browser cases. Engine tests and the synthetic media round trip also passed. |
| Static and engine checks | All shipped JavaScript parsed with Node. Engine tests passed 3/3. |
| Backup media and integrity | JSON round-trip restored identity, Gold, quest IDs, appearance, journal photo bytes and PDF bytes/bookmark. The fixture removed cached media before import to establish that restore wrote it back. |
| Screenshot comparison | 42 fixed-clock pairs, with 29 pixel-identical. The other 13 pairs differed in at most 0.067% of pixels, at small edges and antialiasing regions. Maximum document overflow was 0 px. |
| Android signing | GitHub's signed baseline and Foundation use the same Alpha package and certificate. Version codes are 393 and 394. The Foundation APK passed `apksigner verify`. |

The signed APK is **15,579,407 bytes**, down from the previous signed Modern Awakening's **15,901,201 bytes**. The same-build-type and same-version-code debug comparison above controls the configuration more tightly. The signed APK SHA-256 is `1a1de5c341f7452782af62b3dbc993c4f07be7722909fcd4d50af89dd7eede4f`. The inner Web ZIP SHA-256 is `f0b02dfe8ac158f472b0c65f61830d28f8a6d7d1c4881c4f28513cea108e8a46`.

An isolated R8 debug experiment built a **14,516,677-byte** APK. The branch retains its established release/minification configuration. R8 changes the Kotlin/Java code delivered to the WebView and Android OS, so bridge, widget and service behavior needs an on-device gate before adopting that configuration. The 10–12 MB target was not reached. Fonts were retained for browser and language compatibility, and the audio tracks were retained at their existing quality.

## Previous startup benchmark

The reference and Foundation were alternated for 10 fresh Chromium 156 contexts each at 390 × 844 over local HTTP, after discarding the warm-up pair. External requests were blocked without intercepting individual local requests. The benchmark did not run alongside the build or test suite.

| Median latency | `b6474b2` | Foundation | Change |
| --- | ---: | ---: | ---: |
| First contentful paint | 620 ms | 720 ms | +100 ms |
| DOMContentLoaded | 1,222.50 ms | 1,363.25 ms | +140.75 ms |
| Synchronous `renderAll()` | 92.70 ms | 92.96 ms | +0.26 ms |

Cold Chromium startup is slower in this measurement. This is a separate review item from the pre-existing theme flash. Combining only the stylesheets in a scratch copy did not remove the delay. Combining both stylesheet and ordered startup script requests in an isolated six-pair experiment produced medians of 630 vs 684 ms for first paint and 1,249 vs 1,271 ms for DOMContentLoaded. That earlier experiment was a benchmark prototype. The version 394 review APK and ZIP used the modular loading path.

## Cold-start continuation

The implementation checkpoint is `09967ca`, relative to the approved modular checkpoint `be8e09c`. Gradle and the Web packager use the same JDK 17 generator. Source `index.html` still uses the individual inputs, with two explicit HTML marker groups. The output concatenates 27 ordered classic scripts into one JS file and three ordered stylesheets into one CSS file. Fingerprinted names derive from the generated content. The early language preflight and later feature integration tags remain in place. The checked-in game, Kotlin, UI, CSS, data and media code is unchanged by this checkpoint aside from the source HTML bundle annotations.

APK debug and the extracted local Web ZIP carry 195 byte-identical assets. The difference from 223 loose entries is explained by the two bundles. The build test validates source order, each bundled member, content hashes, deterministic output and verbatim copying of all other assets. The Web output keeps its relative paths, manifest and offline assets.

| Comparable build | Unbundled Foundation | Bundled Foundation | Savings |
| --- | ---: | ---: | ---: |
| Debug APK, version code 394 | 16,337,150 B | 16,324,991 B | 12,159 B |
| Signed Alpha APK, versions 394 and 395 | 15,579,407 B | 15,563,016 B | 16,391 B |
| Static Web ZIP | 12,809,335 B | 12,795,780 B | 13,555 B |

A lossless FFmpeg remux of the 19 top-level Ogg files retained their combined size of 7,083,961 bytes. Five PNG compression strategies were evaluated for each of the three manifest icons. The existing PNGs were smaller in every case. Playback, image and offline content bytes stay as they were. The earlier isolated R8 result remains an experiment because native compatibility was not verified. The 10–12 MB target remains open.

### Cold-start measurements after bundling

The comparison rotated the three builds in the same Chromium 156.0.8078.79 session with 10 fresh 390 × 844 contexts per build. One warm-up round was discarded. The benchmark kept real browser performance timing, used a common random seed, served files over localhost, and blocked external requests. No other builds or browser suites ran in parallel. These measurements characterize HTTP startup rather than Android WebView on-device timing.

| Median | Modern Awakening `b6474b2` | Foundation before `be8e09c` | Bundled Foundation `09967ca` |
| --- | ---: | ---: | ---: |
| First contentful paint | 658 ms | 798 ms | 678 ms |
| DOMContentLoaded | 1,307.75 ms | 1,531.25 ms | 1,307.75 ms |
| Synchronous `renderAll()` | 99.38 ms | 98.35 ms | 98.79 ms |
| Startup JS requests | 25 | 51 | 25 |
| Startup CSS requests | 1 | 3 | 1 |

Bundling recovered 120 ms of the 140 ms first-paint difference from Modern Awakening in this run. The bundled median remained 20 ms above the reference. The 90th-percentile first-paint times were 694 ms for Modern Awakening, 928 ms for unbundled Foundation and 716 ms for bundled Foundation. DOMContentLoaded recovered 223.50 ms and matched the reference median. The historical 620 → 720 ms figures came from a separate benchmark run.

### Regression and compatibility after bundling

- The extracted Web ZIP passed all 39 Chromium cases on desktop EN, 320 px ID and 412 px JA. The hosted run passed 39/39 on the prepared assets as well. All packaged JavaScript parsed, the engine checks passed 3/3, and the shared-transform test passed.
- Both packages passed the legacy streak fixture and restored the game state, journal photo, and PDF bytes/bookmark after the fixture removed its original media.
- In Chromium, an AndroidBridge stub observed one scan start and stop, a valid save callback, foreground state transitions and native Back dispatch. Kotlin bridge entry points are unchanged. The comparable debug APK has byte-identical `classes.dex`, `resources.arsc` and `AndroidManifest.xml`.
- Of 42 paired visual captures with a fixed clock and seeded random source, 27 were pixel-identical. The maximum difference was 300 pixels (0.07958%) on the 412 px JA Dungeon Gateway. Both builds had zero horizontal document overflow. Inspection of that pair found the same layout.
- Android emulator and physical-device checks were unavailable. Managed Chromium blocked the local `file://` navigation attempt. The confirmed bridge behavior uses Chromium over localhost. The Netlify proxy returned HTTP 403 on the read-only availability check, so deployed Web parity remains unverified.

### Final review artifacts

The signed Alpha 395 APK verified with `apksigner` and has the same signing certificate and package ID `com.systemrpg.productivity.alpha` as Alpha 394. The hosted Web ZIP matched the local ZIP byte for byte. All 195 shared files match the signed APK, which also carries its two existing Android-only baseline-profile entries. The runtime build is pinned to `09967ca`.

- [Signed Alpha APK v395](https://github.com/aryaramadhan1421-jpg/RPG-daily/actions/runs/48071105208/artifacts/16171798252) · SHA-256 `4c606e0fa1099bf64d5f7fc43e7b22213ace91da9911cd300f80bdb7e5a02186`
- [Bundled Web ZIP](https://github.com/aryaramadhan1421-jpg/RPG-daily/actions/runs/48071105317/artifacts/16173520100) · inner ZIP SHA-256 `d4c287c8f97415edf8233a8444626974403da9f2f4bdbccb8139b55ebf58465e`
- [Hosted QA evidence](https://github.com/aryaramadhan1421-jpg/RPG-daily/actions/runs/48071105317/artifacts/16172506813)
- [Draft PR #3](https://github.com/aryaramadhan1421-jpg/RPG-daily/pull/3)

## Review and rollback

Use the latest signed Alpha artifact from the continuation for device review. To roll back the bundling change on the draft branch, revert `09967ca` and the continuation report checkpoint while preserving the approved modular base `be8e09c`. Test fresh install separately from an upgrade, and check package signature and version code before replacing an existing Alpha APK. The stable app has a separate application ID. Export and verify a backup before an upgrade or rollback.

To inspect the unmodified runtime, use a detached worktree at `b6474b2`. To withdraw approved changes, revert dependent checkpoints in reverse order on the review branch. Avoid reset/force push, deleting the install, or copying a stable APK over the Alpha installation. A Git rollback does not restore device data.

Native lifecycle, Android WebView rendering, hardware Back, launcher widgets and shortcuts, alarms/permissions, background playback and SAF need device testing. The static Web preview is for isolated review. Netlify returned a network-policy 403 at the proxy, so live deployment parity remains unverified. See [known issues](KNOWN_ISSUES.md) for behavior deliberately preserved from the reference.
