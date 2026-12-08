# SYSTEM RPG — Automated QA RC3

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

13 skenario per profil: onboarding, navigasi, quest, Dungeon start/tick, Shop/Freeze, Notes, Reader, Journal, Treasury, Settings, surfaces/tutorial, halaman personal, dan click feedback. Browser profile baru dan fixture QA Hunter; tidak menggunakan data pribadi. Tidak menguji semua tutorial, widget, shortcut Android, native notification, hardware Back, PWA install sebenarnya, full backup/restore, audio fisik, PDF, dan reward Dungeon clear. Screenshot bukan pixel-perfect regression; perlu audit manual. Hasil full maksimal 78 skenario untuk both. Workflow manual, timeout 30 menit, artifact 7 hari.

## Validasi

Sintaks Python dan YAML diperiksa. Perubahan belum diuji di GitHub Actions pengguna. Hasil percobaan RC1 digunakan sebagai dasar koreksi; jangan anggap kegagalan RC1 sudah terbukti hilang sebelum menjalankan RC2. Pengujian browser lokal sebelumnya diblokir oleh lingkungan.

RC3: skenario Reader memeriksa header, filter bookmark, hilangnya tombol manual, fast-scroll tanpa completion, completion otomatis dengan waktu baca sintetis yang sudah tersimpan, dan resume tanpa reward ganda. Memerlukan paket aplikasi Update 3A/B pada target yang diuji.

Untuk unit tests, characterization dengan data sintetis, pembandingan visual, benchmark, dan build Android, lihat [Testing SYSTEM RPG](../docs/TESTING.md). Paket Web preview dapat dibuat dengan `python qa/package_web.py qa-report/SYSTEM-RPG-Foundation-Web.zip`.

Workflow Android assets menyiapkan bundle JS/CSS yang sama dengan build APK. Untuk memakai aset APK yang telah diekstrak secara lokal, jalankan runner dengan `--target android-assets --android-assets-root <folder-assets>`. Tanpa opsi tersebut, runner melayani source modular.
