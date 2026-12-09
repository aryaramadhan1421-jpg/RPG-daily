# Maintenance

## Menentukan tempat perubahan

1. Mulai dari [peta struktur](STRUCTURE.md). Cari handler atau selector dengan `rg`, lalu ikuti owner-nya. Simpan konten panjang di `content/`, logika UI di modul/komponen, dan panggilan native di services atau adapter Android.
2. Ubah source di `app/src/main/assets/`. Bundle dibuat saat build. Saat menambah script ke grup, pertahankan urutan dependensinya dan jalankan mode source serta build.
3. Pada perubahan CSS, periksa posisi aturan, specificity, variabel, dan URL relatif. Jangan pindahkan aturan melintasi file dalam cascade tanpa memeriksa dampaknya.
4. Pertahankan ID fitur/item/track, nama fungsi yang dipanggil dari HTML atau Android, storage key, dan format backup. Untuk penambahan aset lokal periksa baik URL Web maupun path yang dibuka Android.

## Verifikasi

Jalankan dari root repositori.

```sh
python qa/test_bundle.py
python qa/run_qa.py --target android-assets --coverage full
python qa/package_web.py /tmp/system-rpg-web.zip
unzip -q /tmp/system-rpg-web.zip -d /tmp/system-rpg-web
python qa/run_qa.py --target local-web --web-root /tmp/system-rpg-web --coverage full
```

Untuk pengujian terarah pada server lokal dari README, jalankan `python qa/r342_visual.py http://127.0.0.1:8765/`. Runner browser membutuhkan dependensi di `qa/requirements.txt` dan Chromium Playwright. Gunakan profil sintetis untuk membandingkan snapshot. Build APK memeriksa kompilasi dan paket aset; widget, pemutaran native, notifikasi OS, dan upgrade diuji pada perangkat Android.

## Rollback R343

Baseline adalah `07810aaad9228bc7232dddd851adbf0d785ef62c` pada `R342-Visual-Polish-Integration`. Bila perlu membatalkan perubahan, revert commit R343 dari yang terbaru agar referensi aset dan konfigurasi bundler kembali bersama. Untuk rollback yang sudah dirilis, paketkan ulang baseline dengan aset R342. APK pengganti harus memakai ID `com.systemrpg.productivity.alpha`, sertifikat yang sama, dan versionCode yang sesuai untuk upgrade. Jangan hapus data aplikasi.
