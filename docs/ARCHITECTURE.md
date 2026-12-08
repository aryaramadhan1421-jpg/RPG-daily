# Architecture

The Android Activity loads the shared HTML from `file:///android_asset/index.html`. A browser can serve the same asset tree over HTTP. The Kotlin layer owns OS capabilities including widgets, shortcuts, audio focus, notification alarms and Android Storage Access Framework (SAF) access.

## Script order and startup

1. The HTML loads the layout contract, theme palettes, and final component CSS in that order. The markup retains existing element IDs, ARIA roles, surface portals, and inline control handlers.
2. SystemDialog, V8Core, V84History and the original calculator/quality helpers load first. The inline language preflight reads the save before the larger UI loads.
3. Core, engine, content, feature and service scripts declare the APIs consumed by the entry script. These remain classic scripts to preserve references from markup and native `evaluateJavascript` strings. Functions named `install…` run at the corresponding points in `app.js`, which preserves listener registration and first-render order.
4. `app.js` owns the live `gameState` binding and calls `loadState()`. Startup checks calendar rollover, initializes Treasury, renders, synchronizes reminders, and installs the existing fingerprint, localization, Archive, backup and Quick Notes paths. The trailing modules then install integrations such as raid, Notes, radio, Journal, Academy, surfaces and route adapters.
5. `MainActivity.onResume` hands foreground state to the fingerprint bridge and requests DOM surface reconciliation. `core/navigation.js` owns the Back dispatcher, while `r3_surfaces.js` and `r3_navigation.js` own surface stacking and route history.

## Shared delivery build

The source asset tree stays runnable in modular order. Its entry document has two marked groups for build-time concatenation. The script group begins after the language preflight and stability helpers, and ends at `app.js`. Earlier inline scripts and later integration scripts stay in their original positions. The style group merges the layout contracts, theme tokens and final component rules in cascade order. CSS URLs from subdirectories are rebased to the bundle's root.

Gradle's `bundleStartupAssets` and `qa/package_web.py` both use the Java 17 source launcher with `SystemRPG-Android-Project/SystemRPG-Android/tools/BundleAssets.java`. Both ship a generated tree with content-fingerprinted JS/CSS names and the same `index.html` entry path. JavaScript is concatenated as a classic script with entry separators. The build copies assets outside the marked groups byte for byte. It applies no minification, runtime loader or platform-specific changes to shared logic.

Keep separate documents, module scripts, `async`/`defer` integrations, per-file strict directives and code that reads its own script URL outside the marked group. Apply source changes to the individual modules and verify the generated package with the regression workflow.


## State and ownership

| Layer | Source | Responsibility |
| --- | --- | --- |
| Bootstrap & shared UI | `app.js`, `core/startup.js`, `core/navigation.js`, `core/rendering.js` | Load sequencing, app-wide refresh order, and navigation coordination |
| Game state | `core/state.js`, live binding in `app.js`, `storage/persistence.js` | Catalog defaults, normalization, protected commit and compatibility |
| Gameplay | `engines` and existing `v7_raid.js`, `v7_growth.js` | Progression, HP, daily tiers, streak, reward mutations, raid-specific rules |
| Features | `modules` plus `rpg_unified.js`, `v85_journal.js`, `v86_treasury.js`, `v87_treasury.js` | Controllers and rendering close to the relevant screen |
| Timed/platform services | `services`, `v8_ui.js`, Kotlin bridges | Timers, audio and haptics, reminders, native reconciliation and delivery |
| Data/content | `storage`, `v84_history.js`, `content`, `locales` | Storage transactions, backup, offline text, and translation |
| Design | `styles/legacy-layout.css` → `styles/themes.css` → `modern_awakening.css` | Layout and state contracts, palette tokens, final components and responsive variants |

A UI action calls its owning controller. Gameplay mutations preserve the existing persistence contract. `serializeGameStateForSave()` prepares state and validates quests. `V84History.write()` commits persisted state before post-commit back-up and widget work. Temporary state such as overlay stacks, drag state, drafts and playback handles stays with the relevant controller.

`renderAll()` retains its established order, including derived state preparation. Local transactions use their existing targeted render paths where present, such as Treasury, Notes and theme application. The script split is a compatibility boundary. Shared globals and some cross-feature rendering calls remain until their behavior can be characterized independently.

## Offline and deployment

Library articles and vocabulary are offline script resources. The library and audio media remain local. The PDF viewer retains its existing PDF.js loading behavior. The branch can produce a bundled static Web preview from the same assets. The source of the currently deployed Netlify application could not be verified from this environment, so validate that project's build and install/cache behavior independently before any production upload.
