# Peta struktur kode

Semua path pada tabel relatif ke `SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets/`.

| Path | Tanggung jawab |
| --- | --- |
| `index.html` | Markup UI, bootstrap awal, dan urutan pemuatan source. |
| `app.js` | Penghubung classic script. Menyimpan urutan inisialisasi, state yang dipakai lintas modul, serta pemasangan listener. |
| `core/` | State awal, boot, render, perpindahan tab, penampilan, dan guard runtime. |
| `engines/` | Progression, HP, streak, dan reward. |
| `modules/` | Quest Board, Shop, Hunter Status, Weekly Boss, Academy, Archive, Journal, Treasury, dan fitur lain. |
| `ui/` | Shell navigasi, dialog, binding Settings, Sanctuary, penulisan, musik, dan tampilan evolusi Hunter. |
| `locales/` | Mesin terjemahan aplikasi dan kamus legacy yang dipertahankan. |
| `content/` | Boss Lore, materi Archive, kosakata, dan Kanji. Deklarasi tetap berupa JavaScript lokal. |
| `storage/` | Load/save, histori, dan adapter penyimpanan R342. |
| `services/` | Audio, fingerprint, Focus Dungeon, dan pengingat native/Web. |
| `styles/` | Kontrak layout lama, token tema, gaya aplikasi, dan kontrol komponen. Urutan pada `index.html` menentukan cascade. |
| `images/`, `audio/`, `fonts/` | Artwork dan media offline. Ikon instalasi PWA tetap di root sesuai manifest. |

## Batas antarbagian

- Deklarasi modul menggunakan lingkungan global classic script yang sama. ID DOM, fungsi yang dipanggil inline, simbol bridge Android, dan nama kunci tersimpan adalah kontrak kompatibilitas.
- Handler instalasi localization dan tutorial dipanggil dari posisi semula di `app.js`. Data Archive dirakit pada saat Archive dibuat, agar mutasi metadata bahasa tetap berjalan pada urutan yang sama.
- `HunterMusicService.kt` membaca audio bawaan dari `audio/lofi/`. Nilai nama file yang divalidasi oleh bridge dan ID track yang tersimpan tetap menggunakan kontrak sebelumnya.
- `tools/BundleAssets.java` menyatukan grup bertanda di `index.html`, memberi hash pada nama output, dan menghitung ulang URL CSS relatif dari root aset. Inline bootstrap dan markup di antara grup tetap pada posisi semula.
