# QA R330

## Chromium

Browser Chromium 156.0.8078.79 menjalankan runner repositori pada profil desktop Inggris, ponsel kecil Indonesia, dan ponsel Jepang. Runner mengikuti rute Gateway, drawer, dan editor Treasury yang baru. Assertion lama dipertahankan dan tiga skenario baru memeriksa modal, halaman personal serta komponen, dan click feedback. Workflow GitHub Actions dan konfigurasi build tetap sama dengan checkpoint.

| Target | Lulus | Gagal | Terblokir |
| --- | --- | --- | --- |
| Android assets | 39/39 | 0 | 0 |
| Ekstraksi ZIP Web | 39/39 | 0 | 0 |

[Hasil per skenario](qa-cases.tsv)

## Pemeriksaan tambahan

- Registrasi menutup seluruh viewport dengan background solid, menyembunyikan shell, mengunci scroll, dan mengembalikan aplikasi sesudah submit serta tutorial. Panel Settings dan Survival Guide solid. Drawer, konfirmasi sistem, serta kontrol dialog mengembalikan fokus saat ditutup.
- Navigasi utama dan subhalaman memulai dari atas. Gateway membuka Focus, Academy dan Boss. Back dari PDF melewati Focus sebelum Gateway. Browser juga menguji rute layar Habit, Analytics, Sanctuary, Journal dan Notes.
- Pada sesi baru, 45 langkah tutorial Inggris dikunjungi melalui tombol Next. Setiap langkah memiliki spotlight terlihat di area di atas panel. Runner juga memeriksa tutorial pada profil Indonesia dan Jepang. Progres tutorial lama tetap memakai storage key awal.
- Pengujian tambahan memeriksa 252 kombinasi tema Dark/Light, lebar 320–1366 px, serta profil Inggris/Normal, Indonesia/Small, dan Jepang/Large. Controller tampilan menerapkan seluruh 14 warna latar. Tombol ukuran 14,25, 15 dan 15,75 px serta pilihan bahasa diuji melalui Settings.
- Data sintetis dari Alpha 2 dibuka pada R330 tanpa registrasi ulang. Identitas, progres, Gold, streak, shield, statistik, quest dan Emerald Light bertahan. Pengujian backup mengunduh JSON, mengubah nama lalu mengimpor backup dan memeriksa hasil setelah reload.
- Timer Focus bertahan lintas tab serta reload. Memajukan jam browser setelah sesi dimulai menguji reward sekali. Continue dan surrender memeriksa HP dan pembatalan reward. PDF nyata dirender dan bookmark disimpan ke IndexedDB dengan PDF.js versi yang sama dari cache pengujian karena CDN bawaan diblokir di Cloud.
- Lofi mulai, memajukan posisi, menandai favorit, berlanjut saat tab berpindah, lalu bisa dijeda. Probe WebAudio dan vibrasi browser memeriksa satu nada dan satu haptic per interaksi, mute, volume nol, haptic nonaktif, dan render otomatis tanpa suara.
- Academy menyimpan kartu baru, mencari kartu, dan membuka feedback setelah menjawab kuis. Shop menguji pembelian Streak Freeze, pembelian serta pemasangan equipment, dan membuka kosmetik serta Avatar Evolution. Treasury menguji kalkulator, transaksi, bonus harian dan Undo.
- Audit sumber memeriksa renderer, route dan akses untuk fingerprint, registrasi, Guide, Tutorial, Briefing, Oracle, pembelian, penghapusan, editor quest, reward, level-up, Avatar, Tema, Backup, Treasury, Journal, Notes, Equipment, Appearance, Sanctuary, Shadow, Rank, Achievements, inventaris, Knowledge, PDF serta immersive reader. Galeri mencakup sampel tampilan sebelum/sesudah dan 15 layar yang dibandingkan dengan R3. Jalur khusus editor dan pertarungan tidak seluruhnya diambil sebagai pasangan gambar. [Galeri](README.md#screenshot-r329-dan-r330)

## Android dan distribusi

- **Build APK** lulus `assembleDebug` menggunakan cache Gradle Cloud. `aapt` mengonfirmasi `com.systemrpg.productivity.alpha`, SDK minimum 23, target 35, dan flag debuggable. `apksigner` memverifikasi paket dan sertifikat debug identik dengan APK R329 yang dibangun dari Cloud. Seluruh 195 assets identik antara source, APK dan ZIP Web. Kedua arsip lolos pemeriksaan integritas.
- **Emulator Android** tidak tersedia di Cloud.
- **Perangkat Android nyata** belum digunakan untuk R330. Screenshot dari pengguna memperlihatkan R329. Background registrasi yang bertumpuk berhasil direproduksi pada Chromium checkpoint, kemudian hilang pada build R330 di browser. Perilaku native fingerprint, launcher widget dan shortcut, notifikasi, audio/vibrasi serta hardware Back masih perlu pemeriksaan di perangkat. Jalur JavaScript yang dipanggil Back sudah diuji.
- **Web** tervalidasi dari hasil ekstraksi ZIP yang akan dikirim. Status deployment Netlify tetap belum dideploy.
