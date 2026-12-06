# SYSTEM RPG — Automated QA RC1

Paket terpisah untuk **Update 2 / Immersive Reader RC1** dan **Web Beta 5 RC4**. Tidak mengganti file aplikasi, tidak memerlukan keystore, tidak menjalankan Gradle, dan tidak melakukan deploy Netlify.

## Pasang satu kali

1. Ekstrak ZIP di root repository (folder yang berisi `.github` dan `SystemRPG-Android-Project`). Pastikan folder tersembunyi `.github` ikut tersalin. Jangan ekstrak ke `app/src/main/assets`.
2. Di GitHub Desktop, commit dan push empat file baru ke branch default (misalnya `stability-testing`). Jangan menimpa workflow `build.yml`.
3. Buka repository pada situs GitHub > Actions > SYSTEM RPG Automated Testing > Run workflow. Pilih branch yang ingin diuji. Workflow manual harus sudah ada di branch default agar tombol Run workflow muncul.
4. Pilih target `android-assets` dan coverage `quick` untuk percobaan pertama. Setelah itu `netlify` atau `both`, dan `full` bila ingin menguji tiga profil.
5. Buka run yang selesai (hijau atau merah) > Summary > Artifacts > SYSTEM-RPG-QA-<nomor>. Download ZIP, kirim kepada ChatGPT. Bisa juga ekstrak dan buka `index.html` di browser; semua tautan bukti relatif terhadap folder laporan.

## Target

- `android-assets`: antarmuka HTML/JS/CSS dari source Android pada commit yang dipilih, dijalankan melalui HTTP lokal pada runner GitHub. **Bukan APK / WebView Android nyata**; bridge native tidak disimulasikan.
- `netlify`: https://system-rpg.netlify.app/ versi yang sedang dipublikasikan saat tes, bukan otomatis versi terbaru di repository. Untuk menguji RC4, RC4 harus sudah dipublikasikan; tidak perlu deploy hanya untuk menjalankan `android-assets`.
- `both`: menjalankan kedua target secara berurutan.

Quick = desktop 1366×768 (EN, medium); Full = desktop + 320×640 (ID, small) + 412×915 (JP, large). Ini simulasi viewport Chromium, bukan HP asli. Pengujian settings secara terpisah juga menekan semua pilihan font dan bahasa. Setiap skenario menggunakan context browser baru dengan data sintetik QA Hunter, bukan data pengguna. Registrasi awal dilakukan dengan UI nyata; setelah itu fixture mengatur bahasa, font dan status tutorial supaya tes fungsi tidak terhalang tutorial. Tidak menguji setiap langkah tutorial.

## Cakupan awal (10 skenario per profil)

Onboarding (tahan fingerprint dan registrasi; screenshot tutorial jika muncul), navigasi 5 tab utama dan overflow horizontal, tambah/cari/centang Quest, mulai Dungeon dan periksa timer berjalan, Streak Freeze (Gold kurang dengan toast asli lalu pembelian dengan Gold uji), Notes (popup tidak menggeser isi, simpan, warna dan pin), Knowledge Library (Next tidak mengubah progres, daftar isi, bookmark, catatan, immersive, resume), Journal (edit dan simpan), Treasury (transaksi), Settings (font dan bahasa). Skenario merupakan pemeriksaan regresi dasar, bukan audit lengkap. Screenshot diambil pada langkah yang ditentukan, bukan seluruh panjang setiap halaman.

## Membaca hasil

PASS = skenario lulus sesuai assertions. FAIL = fungsi, selector, akses browser atau error lain menghambat; perlu diagnosis dari screenshot/log/trace. BLOCKED = skenario belum dijalankan karena onboarding tidak berhasil. Browser error dan HTTP >=400 dari origin aplikasi ikut dicatat; warning eksternal hanya dicatat. `index.html` adalah laporan HTML sederhana; `results.json`, screenshot PNG, `browser-log.json`, serta `trace.zip` untuk tes gagal tersedia di subfolder. Trace dapat dibuka lokal dengan `python -m playwright show-trace path/to/trace.zip`. Jangan anggap FAIL pasti bug aplikasi; bisa karena perubahan selector, deployment lama, atau runner. Jangan anggap PASS berarti semua fitur bebas bug.

Belum mencakup widget Android, pinned shortcut, native notification, Back hardware, audio yang benar-benar terdengar, PWA install, backup/restore lengkap, pembacaan PDF, seluruh tutorial, reward Dungeon selesai, atau pixel-perfect visual regression. Tidak ada pengubahan gameplay. Workflow hanya manual, timeout 30 menit, artifact disimpan 7 hari. GitHub Actions dapat menggunakan kuota akun; jalankan Quick dahulu.

## Opsional: menjalankan di komputer sendiri

Dari root repo, dengan Python 3.12:

```
python -m pip install -r qa/requirements.txt
python -m playwright install chromium
python qa/run_qa.py --target android-assets --coverage quick
```

Untuk Web ZIP yang sudah diekstrak ke folder terpisah tanpa deploy:

```
python qa/run_qa.py --target local-web --web-root "C:/path/to/extracted-web" --coverage quick
```

Hasil lokal berada di `qa-report/`. Jangan commit folder hasil laporan atau trace. Gunakan `.git/info/exclude` bila perlu mengabaikan hasil lokal tanpa mengubah `.gitignore` aplikasi.

## Validasi paket

Python syntax dan struktur YAML diverifikasi. Percobaan menjalankan Web RC4 secara lokal menghasilkan `net::ERR_BLOCKED_BY_ADMINISTRATOR`; runner menghasilkan laporan FAIL/BLOCKED sebagaimana dirancang. Belum dijalankan di GitHub Actions pengguna dan belum ada klaim skenario aplikasi lulus. Jalankan workflow pertama, lalu gunakan hasilnya untuk menyempurnakan selector dan menemukan bug nyata.
