# SYSTEM RPG — Phase 2: Feature Modularization (pilot)

14 Desember 2026 | R361.2 + RC4.1 + Phase 1/2 local candidate. Owner belum membuat branch/commit Phase 1 dan ingin menyelesaikan tahapan sebelum upload. Baseline cumulative: arsip `RPG-daily-R361.1-Conquest-Focus-Quality.zip` (archive commit `0bf88cc7c833829a5a21b7e40093278e225b5dae`, mencakup R361.2) ditambah RC4.1 yang owner menyatakan sudah diganti. Remote belum diverifikasi; APK/Web terpasang belum dikonfirmasi. Phase 1 patch dan RC4.1 ZIP cocok byte-for-byte terhadap worktree Phase 1. Kandidat bukan release publik.

## Scope

Ekstraksi konservatif 20 deklarasi fungsi top-level dari `app.js`, tanpa modifikasi isi fungsi. Empat file baru dimuat berurutan langsung sebelum `app.js` di dalam startup bundle marker. Deklarasi global dipertahankan untuk inline HTML handlers, caller legacy dan native contracts; bukan migrasi ES module. Tidak ada eksekusi top-level tambahan dalam empat file tersebut. Seluruh kode sisa app.js byte-identical dengan Phase 1 setelah menghapus rentang 20 deklarasi yang dipindahkan. Nama unik dalam deklarasi top-level script eksternal yang diperiksa. Jangan memindahkan initializer state/closure atau mengubah urutan eksekusi tanpa audit lanjutan.

| File baru (relatif assets) | Fungsi yang dipindah | Kontrak |
|---|---|---|
| modules/oracle-actions.js | getAllQuotesPool, pickContextualOracleIndex, renderOracle, nextOracleQuote, claimDailyOracle, openAddQuoteModal, handleAddCustomQuote | Pool, UI, reward harian, kutipan custom. Masih memakai katalog dan currentOracleIndex di app.js; gameState, v6Text, saveState, reward engine. |
| engines/relic-passives.js | syncArmoryExpirations, formatRemainingRelicTime, getEquippedRelics, getRelicPassiveBonuses, getDiscountedShopCost | Katalog dan durasi di core/state.js; gameState, getAttributePassives, syncPlayerMaxHp; siklus panggilan existing tidak diubah. |
| locales/status.js | statusLocale, statusText, updateStatusLocaleNodes | String ID/EN/JA, substitusi parameter, label DOM; v6UiLang, getStreakThresholdPct. |
| modules/hunter-identity-actions.js | openTitlesModal, selectActiveTitle, cycleActiveTitle, openEditNameModal, savePlayerName | TITLES_CATALOG, title helpers, SoundFX, renderStatus, modal, saveState, R3Evolution. |

`app.js` tetap composition root dan pemilik initializer/legacy globals. Path lain tidak berubah. `index.html` hanya ditambah empat script tags. CSS, markup UI (selain tags script), data schema, native bridge, content, balance, storage, asset dan QA RC4.1/workflow tidak berubah. Peta Phase1 tetap arsip snapshot historis; empat file di atas menggantikan lokasi fungsi pada peta tersebut. Tool verify Phase1 hanya untuk kandidat Phase1, bukan kandidat Phase2 karena app.js memang diekstraksi.

## Verifikasi aktual

- `phase2-verify.cjs`: exact source 20/20 fungsi, tidak ada statement baru di empat modul, app.js tersisa byte-exact, HTML hanya penambahan empat tags. Acorn dipakai untuk menentukan AST range, bukan rewriting kode.
- `node --check`: 63/63 JS non-vendor.
- Chromium inline startup comparison: empat konteks (Phase1 raw, Phase2 raw, Phase1 bundled, Phase2 bundled), tanpa pageerror yang tercatat. 20 handler global tersedia, perbandingan ID/EN/JA pool Oracle, label Status, harga dan waktu relic, relic expiry/unequip, passive, nama, title lock/unlock, klaim Oracle satu kali, mock save. Output empat konteks identik. HTML dan script aktual dimuat menggunakan set_content dan localStorage sintetis pada about:blank. Bukan bukti jaringan, layout, asset media, APK, native atau backup/import nyata. Navigasi HTTP/HTTPS biasa dan intercept route diblokir `ERR_BLOCKED_BY_ADMINISTRATOR`.
- Bundler deterministik 1/1; data/gameplay RC4.1 30/30; smart layout fixture 5/5; Discipline 3 profil + no bridge; Evolution 3 profil; 24 theme/mode + 18 font/scale. Semua dijalankan ulang pada kandidat.
- Web full package dibuat melalui qa/package_web.py asli; 243 file, cache hash diperbarui. Full browser QA GitHub, build APK, perangkat Android dan Netlify live belum dijalankan. Tidak ada klaim performa atau pixel-level equality.

## Tool opsional

`tools/quality/phase2-verify.cjs PHASE1_REPO PHASE2_REPO` (gunakan `ACORN_MODULE` ke Acorn 8.15.0 jika belum tersedia). `tools/quality/phase2-browser-check.py BASE_RAW CANDIDATE_RAW BASE_BUNDLE CANDIDATE_BUNDLE` (Playwright, Chromium, opsional CHROMIUM_PATH). Direktori raw adalah assets; bundle dihasilkan melalui `BundleAssets.java`. Kedua tool tidak terintegrasi ke runner/workflow. Fixture memakai data sintetis; jangan gunakan data pengguna.

## Status & lanjut

Phase2 adalah pilot, bukan penyelesaian modularisasi seluruh aplikasi. Productivity/Conquest, Discipline, Academy, Weekly Boss, PDF Reader, backup IIFE, startup state dan CSS masih belum dipisahkan. Ekstraksi closure perlu kontrak eksplisit; jangan memaksakan pemisahan mekanis. Tidak ada file dihapus. Global function declarations tersedia sedikit lebih awal dalam mode raw; bundled declarations tetap hoisted; perbedaan waktu deklarasi dan lokasi stack trace adalah risiko residual, ditangani sebagian oleh perbandingan startup fixture. Tetap perlu full regression.

ZIP cumulative menggabungkan Phase 1 dan Phase 2 terhadap baseline R361.2 + RC4.1. Owner tidak perlu menginstal ZIP ini sekarang jika ingin lanjut tahapan; simpan sebagai checkpoint, Phase 3 harus dibangun dari kandidat ini. Jangan deploy Web kandidat ke public R359. Akhir seluruh tahap: branch baru dari commit aktual RC4.1, cocokkan hash baseline, upload final cumulative sesuai path repo, jalankan RC4.1 Both Full Diagnostic, local/staging Web QA untuk kandidat, build APK dan upgrade test perangkat. Rollback dengan revert commit kandidat dan pertahankan signing/applicationId/data; jangan uninstall. Rilis publik hanya setelah owner setuju.
