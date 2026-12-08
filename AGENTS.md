# SYSTEM RPG development instructions

## Scope and approval

- Audit the current branch, exact commit, user-facing request, working tree and baseline before implementing an update. Read the feature map and known issues first.
- Use a dedicated branch and small, validated checkpoints. Treat authorization for a particular update as limited to that update.
- Ask the owner before a destructive action, incompatible data migration, gameplay balance change, redesign, release, production deployment, or major architecture change outside the request.
- For any visual change, present an interactive HTML/CSS/JavaScript prototype and get owner approval before changing the application. Match the current screenshots when the task is internal.
- Keep unrelated features, build workflows, delivery targets and assets outside a change unless the requested behavior depends on them. Keep `Back-Up-1.0` and `modern-awakening-full-rebuild` as reference branches.

## Where to work

- Shared app entry is `SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets/index.html`. Its classic scripts share the browser global environment. Preserve inline HTML and Android bridge entry points while extracting a module. Keep the marked startup script and stylesheet groups in source order. Update the modular originals, since Android and the Web ZIP generate their runtime bundles during build.
- Look in `assets/core` for boot, state definitions, refresh order and tab/Back wiring. Feature owners are under `assets/modules` and in the feature files listed in [FEATURE_MAP](docs/FEATURE_MAP.md).
- Make pure calculations in `assets/engines`, native-facing services in `assets/services`, and save/backup changes in `assets/storage`. Use the established V84 storage adapter.
- Keep common HTML, CSS, JavaScript, localization and gameplay synchronized between Android and Web. Check the current deployed Web source before claiming deployment parity. Maintain offline fallbacks and locally bundled assets.

## Protected behavior

- Fresh Streak target is 70%. Preserve valid saved targets, legacy fallback behavior and the day-locked threshold. Preserve HP penalty tiers 0/5/10/15/20/25 at the existing boundaries, before mitigation.
- Preserve the Freeze purchase limit, stock limit and pricing (two per local week, two held, 1,500 base Gold), Monday restock, existing reward sources and current consume behavior.
- Preserve EXP, Gold, HP, progress, raid odds, reward idempotency, offline capability, languages en/id/ja and the seven Dark/Light palettes. Normal text is 15 CSS px.
- Preserve Alpha package identity `com.systemrpg.productivity.alpha`, private storage, file origins, native bridge names and compatible backup formats.

## Test, backup and recovery

- Use synthetic data, a fixed clock/local timezone where timing matters, and isolated contexts. Run Node checks, focused Chromium cases, and full browser QA. Distinguish APK build, browser, emulator, and real-device checks.
- Verify export/import and rollback before changing persistence. Treat LocalStorage, IndexedDB, the native marker and SAF as distinct failure domains. Keep a verified reference commit, a compatible APK/backup and evidence of the original storage data.
- Roll back approved source changes by reverting their checkpoint commits on the review branch. Preserve installed app data and use a compatible application ID, signing certificate and version code when replacing an Alpha APK.
- See [TESTING](docs/TESTING.md) for commands and [DATA_SCHEMA](docs/DATA_SCHEMA.md) for compatibility contracts.
