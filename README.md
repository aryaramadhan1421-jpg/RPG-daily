# SYSTEM RPG

SYSTEM RPG adalah aplikasi RPG produktivitas offline. Android WebView dan Web menggunakan HTML, JavaScript, CSS, serta media dari satu pohon aset.

- [Peta kode](docs/STRUCTURE.md)
- [Panduan maintenance, pengujian, dan rollback](docs/MAINTENANCE.md)

## Menjalankan source

Jalankan dari root repositori, lalu buka `http://127.0.0.1:8765/`.

```sh
python -m http.server 8765 --bind 127.0.0.1 \
  --directory SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets
```

## Build

Gunakan Java 17, Gradle 8.10.2, dan Android SDK 35 untuk APK. Tugas Gradle menghasilkan aset biner dari source yang sama dengan generator ZIP Web.

```sh
gradle -p SystemRPG-Android-Project/SystemRPG-Android \
  assembleDebug -Pkotlin.jvm.target.validation.mode=warning
python qa/package_web.py /tmp/system-rpg-web.zip
```

ZIP Web memakai `index.html` di root. Ekstrak ZIP ke folder staging untuk publikasi statis. APK Android tetap membuka `file:///android_asset/index.html`.
