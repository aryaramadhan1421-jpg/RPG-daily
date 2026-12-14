# SYSTEM RPG — Phase 1: Code Quality Foundation (pilot)

Tanggal: 14 Desember 2026. Nama kandidat: R361.2-Phase1-Code-Quality. Baseline: ZIP `RPG-daily-R361.1-Conquest-Focus-Quality.zip` (commit arsip `0bf88cc7c833829a5a21b7e40093278e225b5dae`, R361.2 hotfix 6/6 sebelumnya cocok) + empat file RC4.1 dari ZIP yang owner mengonfirmasi telah di-commit. Commit remote sesudah RC4.1 belum diverifikasi; bukan versi publik baru. R359 Web tetap jalur publik sampai keputusan owner.

## Scope dan alasan

- Pilot pemformatan konservatif empat file (app.js, Productivity, Discipline, Academy Library). Hanya whitespace antartoken pada batas statement/block/object tertentu. Tidak mengganti parser runtime, framework, logika, penamaan, CSS, HTML, konten, native, penyimpanan, atau urutan script. Tidak mengubah workflow maupun runner RC4.1.
- Acorn 8.15.0 dipakai untuk menentukan batas aman dan membandingkan AST (tanpa lokasi), urutan serta teks mentah setiap token dan komentar. String, template raw, regex, identifier, literal dan semicolon tetap. Bukan formatter penuh: beberapa baris panjang (template/literal atau ekspresi) dan indentasi legacy sengaja dipertahankan. Posisi baris stack trace berubah; source function stringification secara teori dapat berubah dengan whitespace. Scan tidak menemukan pola eksplisit Function.prototype.toString atau document.currentScript pada source non-vendor; bukan bukti tidak ada introspeksi dinamis.
- Tambahkan peta urutan script, inventaris identifier global dan indeks deklarasi fungsi; bukan dependency graph yang lengkap atau analisis scope. Jangan melakukan rename, penghapusan kode, pemindahan fungsi atau CSS berdasarkan peta ini saja.
- Linting tahap ini adalah pemeriksaan sintaks parser/Node, bukan ESLint rules. Prettier/ESLint belum dipasang karena belum mengadopsi konfigurasi dependency dan aturan legacy; jangan auto-fix. Tidak ada package.json baru, perubahan CI, maupun dependency runtime. Acorn hanya alat developer opsional.

## Metrik format

| File | Baris sebelum → sesudah | Baris terpanjang sebelum → sesudah | Baris >240 char sebelum → sesudah | AST & token |
|---|---:|---:|---:|---|
| `app.js` | 2360 → 3980 | 9674 → 1333 | 69 → 28 | PASS |
| `modules/productivity.js` | 142 → 1241 | 9196 → 4920 | 62 → 37 | PASS |
| `modules/hunter-discipline.js` | 68 → 1132 | 9694 → 2462 | 45 → 46 | PASS |
| `modules/academy-library.js` | 107 → 1175 | 8167 → 4211 | 44 → 20 | PASS |

## SOP kode baru

- Gunakan file owner fitur; pecah statement dan blok yang terlalu padat; prioritaskan nama deskriptif untuk fungsi baru. Jangan rename kontrak lama. Komentar menjelaskan alasan, invariant, side effect, dan fallback; tidak mengulang setiap baris. Tambah JSDoc pada API baru/yang disetujui; dokumentasi fungsi lama dipetakan lebih dulu.
- Jangan memecah literal HTML/translation secara mekanis, ubah escaping, merapikan CSS cascade, mengganti storage key, atau menambah dependensi runtime sebagai bagian formatting. Jangan menyentuh vendor dan file konten besar tanpa audit.
- Cek `docs/STRUCTURE.md` dan `docs/PHASE1-DEPENDENCY-MAP.md`. Untuk Phase 2 audit call sites, public handler, native bridge, DOM selector dan state contract sebelum ekstraksi. Tambah contract test; perubahan kecil satu modul per commit. Jangan menghapus kode yang tampak redundant sebelum bukti runtime dan keputusan owner.

## Tool opsional (tidak dibutuhkan untuk build/QA biasa)

Node 22.16.0 dan Acorn 8.15.0 dipakai lokal. Untuk reproduksi, instal parser secara terpisah (mis. npm install --prefix /tmp/rpg-quality acorn@8.15.0), lalu set ACORN_MODULE ke path module tersebut, atau sediakan Acorn pada Node module path. Jalankan dari root repo. Contoh POSIX:

```sh
ACORN_MODULE=/tmp/rpg-quality/node_modules/acorn node tools/quality/phase1-audit.cjs inventory .
ACORN_MODULE=/tmp/rpg-quality/node_modules/acorn node tools/quality/phase1-audit.cjs verify . /path/to/pre-phase1-repo
```

Mode `format` menulis ulang empat file pilot setelah pemeriksaan equivalence per file. Gunakan hanya di branch bersih dan cek diff. Bukan hook otomatis. `inventory`/`verify` read-only. Untuk proyek Windows, set environment variable ACORN_MODULE sesuai shell. Jangan jalankan formatter ulang untuk memasang patch ini; file sudah diproses.

## QA aktual kandidat

| Tes | Hasil |
|---|---|
| Acorn AST & raw token/comment equality | PASS 4/4 |
| Node --check non-vendor | PASS 59/59 |
| Deterministic bundle test | PASS 1/1 |
| RC4.1 data/gameplay synthetic storage | PASS 30/30 |
| RC4.1 layout classifier fixture | PASS 5/5 |
| Discipline mock bridge | PASS 3 profil + no bridge |
| Evolution (Conquest/Detox/Focus) | PASS 3 profil |
| Discipline theme & font | PASS 24/24 + 18/18 |
| Web full packaging + bundle syntax/hash + CRC | PASS, 243 entries |
| Full browser, build APK, real Android, live deployment | NOT RUN pada kandidat |

Tes komponen dijalankan pada Chromium lokal dengan fixture. Tidak menjamin fungsi penuh, tampilan pixel-identical, atau kompatibilitas native secara menyeluruh. Tidak ada preview visual baru karena tidak ada perubahan desain; gunakan screenshot QA kandidat bila tersedia. Tidak mengklaim performance atau ukuran APK lebih baik.

## Instalasi / rollback

- Buat branch dari commit pengembangan yang sudah memuat RC4.1; jangan dari R359 public tag. Pastikan hash file lama sesuai manifest Phase1 sebelum timpa, terutama jika ada commit lain sejak RC4.1. ZIP incremental berisi path repo; upload file ke direktori asli dan commit perubahan sebagai batch. Tidak perlu menjalankan tool formatter atau mengubah workflow.
- Manifest R361/R361.1/R361.2 adalah bukti snapshot historis; hash source yang sengaja diformat dapat berubah. Jangan memodifikasi manifest historis; gunakan `R361.2-PHASE1-MANIFEST.json` untuk kandidat baru.
- Jalankan RC4.1 Both + Full + Diagnostic di GitHub. Netlify target menguji deployment yang sedang live, bukan paket Web kandidat. Untuk QA kandidat Web, gunakan paket lokal (local-web) atau deploy terpisah/staging yang tidak mengganti origin publik. Deploy ke production hanya setelah disetujui. Build APK kandidat dan uji upgrade di perangkat tes; tidak perlu menghapus data.
- Rollback dengan revert commit Phase1 saja; pertahankan RC4.1 dan baseline sebelum Phase1. Jika APK sudah terpasang, build rollback menggunakan applicationId, signing certificate dan versionCode upgrade-compatible. Jangan uninstall untuk rollback.
- Phase 1 pilot belum menuntaskan formatter/linter menyeluruh. Phase 1 lanjutan: review hasil QA kandidat, setujui style/lint non-blocking dan pilih file berikutnya. Phase 2 belum dimulai. Jangan mengubah balancing, data, atau desain.
