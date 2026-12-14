# SYSTEM RPG — Automated QA RC4.1

**Current instructions:** see RC4.1 section below; RC3 section retained as historical reference.

## Arsip RC3

Pembaruan runner saja untuk Update 3A/B + Atomic Habits / Web Beta 5 RC5. Tidak mengubah aplikasi, workflow Build Android APK, data pribadi, atau deployment Netlify. `requirements.txt` dari RC1 tetap digunakan.

## Pasang melalui GitHub Web

1. Ekstrak ZIP RC3. Buka repository RPG-daily, branch Improvement.
2. Workflow `system-rpg-qa.yml` dari RC2 tetap; Ubuntu 24.04. Jangan ubah `build.yml`.
3. Upload isi `qa/` ke folder `qa` (ganti `run_qa.py`, `README.md`). Commit changes. Tidak perlu Push origin.
4. Actions > SYSTEM RPG Automated Testing > Run workflow (branch Improvement). Workflow harus tersedia di branch default. Jalankan run baru, bukan Re-run run lama.
5. Pilih target `both`, coverage `full`, evidence `light` untuk audit berikutnya. Quick = desktop saja; full = desktop EN + small mobile ID + mobile JP.
6. Setelah selesai (merah atau hijau), buka Summary > Artifacts > SYSTEM-RPG-QA-<nomor>. Download ZIP dan kirim untuk audit. Laporan HTML, JSON, screenshot JPEG resolusi viewport asli, error, pointer-checks dan layout-warnings ada di dalamnya.

## Target dan evidence

- android-assets: HTML/CSS/JS Android yang ada di commit terpilih, dibuka di Chromium lewat server HTTP lokal. Bukan APK atau Android WebView nyata.
- netlify: https://system-rpg.netlify.app/ yang sedang live saat pengujian. Tidak perlu upload source web ke GitHub.
- both: kedua target.
- light (default): semua screenshot skenario sebelumnya tetap diambil, dalam JPEG quality 78; tidak merekam trace. Laporan jauh lebih ringan, ukuran tergantung jumlah layar dan keberhasilan onboarding.
- diagnostic: laporan light yang sama + trace kegagalan dalam artifact terpisah SYSTEM-RPG-QA-TRACES-<nomor>. Trace tidak menyimpan screenshot berulang, tetapi snapshot DOM/network dapat berukuran besar. Download bila diperlukan.

## Perubahan RC2

- Runner dikunci Ubuntu 24.04 (Playwright 1.57.0 dari RC1 tidak mendukung runner 26.04).
- Netlify: dialog rekomendasi instal PWA ditutup menggunakan tombol Continue in browser sebelum fingerprint, bukan menghapus dialog via JavaScript. Screenshot dialog disimpan bila muncul.
- Shop: scroll tombol ke tengah, hit-test dengan elementFromPoint, klik pointer sungguhan hanya jika mencapai tombol. aria-disabled untuk Gold kurang tidak diubah. Tidak force-click atau memanggil handler pembelian langsung. Cek tab Shop tetap aktif, tangkap toast asli dengan MutationObserver, verifikasi saldo tidak berubah, lalu uji pembelian dengan Gold cukup.
- Audit visual: catat kandidat tombol tertutup dan overflow teks tombol pada screenshot. Panel horizontal overflow juga dicatat. Layout flags adalah indikasi, bukan bug pasti (modal/overlay yang disengaja juga bisa memicu flag). Overflow horizontal dokumen tetap assertion.
- Metadata URL/viewport, commit SHA, log, hasil pointer dan toast. PASS/FAIL/BLOCKED tetap dibedakan. Tidak menyembunyikan kegagalan. Jika onboarding gagal, skenario yang bergantung padanya tetap BLOCKED.

## Cakupan

10 skenario per profil: onboarding, navigasi, quest, dungeon start/tick, Shop/Freeze, Notes, Reader, Journal, Treasury, Settings. Browser profile baru dan fixture QA Hunter; tidak menggunakan data pribadi. Tidak menguji semua tutorial, widget, shortcut Android, native notification, hardware Back, PWA install sebenarnya, full backup/restore, audio fisik, PDF, dan reward Dungeon clear. Screenshot bukan pixel-perfect regression; perlu audit manual. Hasil full maksimal 60 skenario untuk both. Workflow manual, timeout 30 menit, artifact 7 hari.

## Validasi

Sintaks Python dan YAML diperiksa. Perubahan belum diuji di GitHub Actions pengguna. Hasil percobaan RC1 digunakan sebagai dasar koreksi; jangan anggap kegagalan RC1 sudah terbukti hilang sebelum menjalankan RC2. Pengujian browser lokal sebelumnya diblokir oleh lingkungan.

RC3: skenario Reader memeriksa header, filter bookmark, hilangnya tombol manual, fast-scroll tanpa completion, completion otomatis dengan waktu baca sintetis yang sudah tersimpan, dan resume tanpa reward ganda. Memerlukan paket aplikasi Update 3A/B pada target yang diuji.

## RC4.1 — Extended QA foundation (14 Desember 2026)

Baseline: arsip repository dengan commit `0bf88cc7c833829a5a21b7e40093278e225b5dae`, nama R361.1 dengan hotfix R361.2. Ini patch **QA saja**: `qa/run_qa.py`, `qa/layout_scan.js`, `qa/rc4_component_checks.py`, `qa/README.md`. Workflow dan aplikasi tidak diubah.

- Quick tetap 10 skenario per target. Full mempertahankan 30 skenario lama per target dan menambah onboarding + navigasi pada profil 320×640, JA, Large (32 per target). Full + android-assets/both juga menjalankan lima suite source-component sekali: classifier layout, data integrity & gameplay dengan mock storage, Discipline mock bridge, Conquest/Focus mock bridge, dan appearance matrix. Full + both menghasilkan 64 skenario full-app browser + 5 suite source-component = 69 baris hasil jika setup lengkap. Jangan mengartikan lima suite sebagai lima skenario aplikasi atau tes perangkat. Netlify-only tidak menjalankan source-component.
- Raw layout findings tetap tersimpan. `classification` membedakan `review`, `expected-background-candidate`, `expected-decoration-candidate`. Kategori expected masih kandidat untuk review, bukan bukti bebas bug; tidak meniadakan assertion pointer atau overflow dokumen. Cap 40 temuan per screenshot dihapus. `layout_scan_errors` tetap terlihat. `summary-by-target.json` memisahkan target. `entry-response.json` menyimpan hash response HTML dan ETag jika tersedia, bukan identitas semua aset Web.
- Mock data memeriksa batas tier HP, multiplier, ledger Freeze Senin/duplikasi, arsip idempotent, validasi data, write gagal, marker native, restore eksplisit. Tidak menguji backup JSON gabungan, PDF, proses upgrade atau media asli. Mock bridge tidak membuktikan OS permission/overlay/alarm benar.
- Runner menjalankan komponen existing melalui subprocess memakai Chromium Playwright yang sama; timeout/exit nonzero tidak dianggap PASS. Output log setiap suite berada di `source-components/` dalam artifact. Tidak ada perubahan algoritma aplikasi, data, build workflow maupun deployment.

### Instalasi RC4.1

Ekstrak ZIP patch; masuk branch pengembangan yang benar melalui GitHub Web, buka folder `qa`, upload **empat file di dalam folder qa**, ganti dua file lama dan tambah dua baru, lalu commit. Tidak perlu build APK, upload ulang Netlify, atau mengganti workflow. Jalankan **run baru** dari Actions > SYSTEM RPG Automated Testing, target `both`, coverage `full`, evidence `diagnostic` (atau `light` untuk rutin), release_packages OFF. Deskripsi full di UI workflow masih lama karena workflow tidak diubah; runner yang menentukan tambahan profil/suite. Unduh artifact QA utama; trace kegagalan bila diperlukan.

### Validasi RC4.1 dan backlog

Tes komponen lokal dilakukan dengan Chromium sistem, bukan GitHub Actions: data 30 assertion berlabel, layout 5, Discipline 3 profil + no-bridge, Evolution 3 profil, appearance 24 tema/mode + 18 font/scale. Percobaan quick full-app lokal: onboarding FAIL karena `ERR_BLOCKED_BY_ADMINISTRATOR`, sembilan skenario BLOCKED. Pengujian integrasi runner dengan proses asli berhasil untuk tiga suite pertama, namun batas waktu lingkungan 45 detik menghentikan percobaan sebelum dua suite terakhir; keduanya telah lulus ketika dijalankan terpisah. Simulasi status subprocess PASS/FAIL/BLOCKED dan pembuatan laporan lulus. pengujian Actions, build APK, perangkat nyata, deployment dan data upgrade masih belum dijalankan. Academy/SRS, Weekly Boss, PDF, backup/restore menyeluruh, matriks lintas fitur penuh, benchmark performa adalah fase berikutnya; jangan klaim sudah dicakup. Jika RC4 menemukan kegagalan, audit bukti dahulu; jangan mengubah aplikasi hanya untuk membuat QA hijau.
