# QA R329

Chromium 156.0.8078.79 menjalankan profil desktop Inggris, ponsel kecil Indonesia, dan ponsel Jepang. Seluruh pengujian memakai profil dan backup sintetis.

| Target | Hasil |
| --- | --- |
| Checkpoint `c2472ee`, runner bawaan | 30/30 |
| Rebuild, runner bawaan tanpa adaptasi | 15/30 |
| Android assets, melalui rute dan label R329 | 30/30 |
| Hasil ekstraksi ZIP Web, melalui rute dan label R329 | 30/30 |

Runner bawaan masih mencoba membuka Focus dan Library langsung dari tab Dungeon, mengklik tombol Notes dan Journal lama, serta memilih tipe transaksi sebelum membuka editor. Kelima skenario itu gagal pada masing-masing dari tiga profil. Pengujian lokal menjalankan suite yang sama melalui rute baru, dengan pemeriksaan tambahan untuk kalkulator, transaksi, reward keuangan, dan Undo. Uji ulang pembaca Indonesia menerima judul `Perpustakaan Pengetahuan`. File `qa/run_qa.py` dan workflow tetap mengikuti checkpoint. [Hasil per skenario](qa-cases.tsv)

## Verifikasi tambahan

- 252 kombinasi layout dari enam lebar viewport 320–1366 px, 14 pasangan tema/mode, dan tiga profil bahasa/ukuran font. Pemeriksaan melintasi kelima tab utama serta mengukur label filter waktu di Quest. Ketiga ukuran font dan pilihan bahasa juga diuji melalui tombol Settings.
- Profil baru membuka Cursed Realm Dark. UI berhasil menerapkan tujuh tema Dark dan Light. Preview tidak menulis tema sampai Apply. Browser memuat Inter lokal dan tersedia fallback Noto Sans CJK JP untuk Jepang.
- Storage Alpha 2 mempertahankan profil, level, XP, Gold, stats, streak, shield, quest yang sudah selesai, dan Emerald Light. Pengujian backup mengunduh JSON dari Settings, mengubah nama, lalu mengimpor backup serta memastikan nama dan quest kembali setelah reload.
- Focus bertahan saat berpindah tab dan reload. Jam browser dipercepat setelah memulai sesi untuk memeriksa satu kali pemberian reward. Continue dan surrender diperiksa melalui tombol konfirmasi, termasuk pengurangan HP dan tanpa pemberian reward saat menyerah.
- Rute Academy, Weekly Boss, Shadow Conquest, PDF Library, dan Back diperiksa. Format PDF uji benar-benar dirender dan bookmark ditulis ke IndexedDB. Cloud memblokir CDN PDF.js dengan HTTP 403. Uji PDF memakai versi PDF.js 3.11.174 yang sama, dari paket registry, pada request Chromium. Kebutuhan CDN di aplikasi tetap sama.
- Pembelian Streak Freeze diperiksa oleh browser QA. Aturan 1.500 Gold, batas stok 2, kuota 2 per minggu, reset Senin, dan tanpa kedaluwarsa berasal dari source yang sama. Streak target baru tetap 70%. Logika penalti Daily Habits, balancing raid, dan tabel reward tetap berada di engine asli.
- Katalog survival menampilkan tiga ramuan dalam kelompok pemulihan. Pembelian equipment diuji dari Shop, kemudian unequip dan equip kembali dari Hunter Equipment. Picker kosmetik dan tombol Avatar Evolution dibuka melalui Hunter Appearance.
- Treasury menguji kategori, aritmetika, pemakaian nominal, penyimpanan transaksi, bonus harian, daftar transaksi, dan Undo tanpa menghapus bonus.
- Quest menguji buat, cari, filter, count, selesai, reward, Undo, edit, dan menu aksi. Journal dan Notes menyimpan data. Knowledge Reader menguji bookmark, catatan, progres, kembali, dan mode baca imersif.
- Debug APK lulus build, pemeriksaan application ID, verifikasi tanda tangan, dan pencocokan 194 aset dengan source. ZIP sumber direkonstruksi menjadi 268 file Android yang cocok byte demi byte dengan commit.

## Batas verifikasi

Cloud tidak memiliki emulator atau perangkat Android yang terhubung. ADB juga terhalang oleh direktori home read-only. Widget, shortcut pindahan launcher, fingerprint native, notifikasi OS, audio/vibrasi perangkat, izin penyimpanan, serta tombol Back perangkat masih perlu verifikasi di Android. Jalur Back yang dipanggil bridge diuji dari Chromium. Build menggunakan debug signing.

Sampel browser mencakup jalur masuk Weekly Boss dan Academy. Matriks hasil pertarungan, reward Boss, quiz, dan kombinasi deck lengkap tidak disimulasikan. Bukti visual mencakup layar yang tercantum di galeri dan tampilan modul yang mempertahankan editor atau renderer aslinya. [Galeri layar](README.md#penerimaan-visual-di-chromium)
