# SYSTEM RPG Modern Awakening R330

Source implementasi adalah `7d6ac993ac0ce6828c16c44766c298f3ad2e3a10` di `modern-awakening-full-rebuild`. Checkpoint awal dan titik rollback adalah `ed76cd49bbb88c8a93334cea4e3f49a3595a33f0`. [Draft PR #2](https://github.com/aryaramadhan1421-jpg/RPG-daily/pull/2)

## Perbaikan yang mengikuti hasil uji Android

| Area | Temuan dan perubahan |
| --- | --- |
| Registrasi, fingerprint, modal | Di R329, container registrasi sudah memenuhi layar, tetapi kehilangan deklarasi background. R330 memberi permukaan tema solid, mengunci scroll dan interaksi aplikasi, serta menyembunyikan header dan navigasi selama fullscreen. Dialog biasa memakai panel solid yang bisa di-scroll. Drawer dan dialog sistem mengembalikan fokus setelah ditutup. |
| Status dan atribut | Status berfokus pada Oracle, profil, progres, radar, dan Growth. Akronim dan XP memakai kolom yang terpisah dari deskripsi pasif. Habit & History, Analytics, Sanctuary, Journal, dan Notes tetap dapat diakses dari Side Menu. Pengingat serta evaluasi harian pindah ke Settings. |
| Riwayat, analitik, dan Sanctuary | Riwayat memiliki tanggal lokal yang bisa membungkus, heatmap, filter terpisah dari kolom pencarian, dan tombol Today serta View All. Analitik mempertahankan Habit dan Weekly & Archive. Sanctuary merender kamar dan kontrol dekorasi langsung pada halaman tersendiri. |
| Navigasi dan scroll | Perpindahan tab dan subhalaman mereset dokumen serta container aplikasi. Jalur Back mempertahankan langkah PDF Library → Focus → Gateway dan riwayat tab. Reader, draft, sesi fokus, dan progres musik tetap memakai controller masing-masing. Perbaikan grid header juga mencegah logo menutupi tombol drawer pada desktop. |
| Tutorial dan Survival Guide | Spotlight, indikator langkah, dan panel menggunakan token tema. Target mengikuti panel aktif dan membuka disclosure bila diperlukan. Untuk pengaturan atau kalkulator yang berada dalam modal lain, spotlight menunjuk tombol masuk yang terlihat. Tiga bahasa memakai rute yang sama. |
| Click feedback | Handler click dan perubahan select yang berasal dari pengguna memakai satu jalur SFX dan haptic. Umpan balik dari reward dan jawaban tetap menggunakan audio aslinya. Render otomatis tidak memicu click feedback. |
| Dungeon dan Anime Lofi | Ketiga pintu Gateway tetap terpisah. Ilustrasi asli Gateway tampil utuh dengan judul di sampingnya. Referensi R3 menempatkan judul di atas ilustrasi yang dibuat memenuhi area. Focus memakai ring lebih ringkas. Lofi menampilkan ikon Play/Pause, menghapus ruang visualizer kosong, dan memakai accent tema. |
| Academy dan Shop | Navigasi mode, deck, tindakan latihan, statistik, dan pencarian Academy memakai hierarki yang sama. Shop memakai chevron yang konsisten serta submenu kosmetik yang lebih rapat tanpa saldo berulang. Harga, diskon, stok, reward odds, dan mekanisme pembelian tetap berasal dari source Alpha. |
| Editor dan modul lain | Audit mencakup quest, dialog pembelian/penghapusan, briefing, reward, level-up, Avatar, Tema, Backup, Treasury, Notes, Journal, reader, Sanctuary, Shadow, serta inventaris. Editor dan engine modul yang masih diperlukan memakai renderer aslinya di bawah design system tunggal. |

Satu salinan lengkap prompt R330 berhasil dibaca. Empat pointer lampiran teks lain tidak dapat diunduh. Implementasi menggunakan prompt lengkap tersebut serta enam screenshot perangkat yang tampil di percakapan.

[Daftar perubahan source](files.tsv) · [Laporan QA dan batas verifikasi](QA.md)

## Screenshot R329 dan R330

Setiap pasangan memakai Chromium dengan viewport 390 × 790, tema Cursed Realm Dark, bahasa Inggris, dan profil sintetis. R329 ada di kiri. R330 ada di kanan. Screenshot pengujian Android yang dikirim pengguna dipakai sebagai acuan masalah, sementara gambar di repositori berasal dari Chromium.

[Registrasi](before-after/registration.jpg) · [Status](before-after/status.jpg) · [Atribut](before-after/attributes.jpg) · [Riwayat](before-after/history.jpg) · [Gateway](before-after/gateway.jpg) · [Focus](before-after/focus.jpg) · [Lofi](before-after/radio.jpg) · [Academy](before-after/academy.jpg) · [Shop](before-after/shop.jpg) · [Survival Guide](before-after/guide.jpg)

## Perbandingan dengan prototype R3

R3 asli ada di kiri dan R330 aktual di kanan. Setiap sisi berukuran 390 × 790. Semua pasangan memakai profil contoh yang sebanding, Inter, bahasa Inggris, dan Cursed Realm dalam mode yang sama. Nilai, tombol, roster, dan katalog R330 berasal dari aplikasi.

| Halaman | Dark | Light |
| --- | --- | --- |
| Status | [Dark](r3-comparison/status-dark.jpg) | [Light](r3-comparison/status-light.jpg) |
| Quest | [Dark](r3-comparison/quest-dark.jpg) | [Light](r3-comparison/quest-light.jpg) |
| Gateway | [Dark](r3-comparison/dungeon-dark.jpg) | [Light](r3-comparison/dungeon-light.jpg) |
| Focus & Grimoire | [Dark](r3-comparison/focus-dark.jpg) | [Light](r3-comparison/focus-light.jpg) |
| Academy | [Dark](r3-comparison/academy-dark.jpg) | [Light](r3-comparison/academy-light.jpg) |
| Weekly Boss | [Dark](r3-comparison/boss-dark.jpg) | [Light](r3-comparison/boss-light.jpg) |
| PDF Library | [Dark](r3-comparison/pdflibrary-dark.jpg) | [Light](r3-comparison/pdflibrary-light.jpg) |
| Shop | [Dark](r3-comparison/shop-dark.jpg) | [Light](r3-comparison/shop-light.jpg) |
| Equipment | [Dark](r3-comparison/equipment-dark.jpg) | [Light](r3-comparison/equipment-light.jpg) |
| Appearance | [Dark](r3-comparison/appearance-dark.jpg) | [Light](r3-comparison/appearance-light.jpg) |
| Treasury | [Dark](r3-comparison/treasury-dark.jpg) | [Light](r3-comparison/treasury-light.jpg) |
| Editor Treasury | [Dark](r3-comparison/transaction-dark.jpg) | [Light](r3-comparison/transaction-light.jpg) |
| Drawer | [Dark](r3-comparison/menu-dark.jpg) | [Light](r3-comparison/menu-light.jpg) |
| Settings | [Dark](r3-comparison/settings-dark.jpg) | [Light](r3-comparison/settings-light.jpg) |
| Tema | [Dark](r3-comparison/theme-dark.jpg) | [Light](r3-comparison/theme-light.jpg) |

## Paket dan rollback

File `SYSTEM_RPG_R330_Alpha_Debug.apk`, `SYSTEM_RPG_R330_Web_Netlify.zip`, dan `SYSTEM_RPG_R330_Visual_QA.zip` tersedia di folder Downloads Cloud `/workspace/shared/downloads`. APK dan Web berasal dari source yang sama. Seluruh 195 aset cocok byte demi byte. APK memakai application ID `com.systemrpg.productivity.alpha` dan sertifikat debug yang sama dengan APK R329 dari Cloud. ZIP Web memuat `index.html` dan manifest pada root. Deployment Netlify belum dilakukan. [Checksum](checksums.sha256)

Checkpoint lokal `rollback/modern-awakening-r330` menunjuk ke `ed76cd4`. Untuk meninjau R329 secara terpisah, buat worktree dari SHA tersebut.

```bash
git worktree add --detach ../system-rpg-r329-rollback ed76cd49bbb88c8a93334cea4e3f49a3595a33f0
```

Untuk mengembalikan source pada branch rebuild, revert commit `7d6ac99` dengan mempertahankan histori Git. Untuk perangkat, simpan backup sebelum berpindah build. Pemasangan di atas aplikasi lama mensyaratkan application ID dan sertifikat tanda tangan yang cocok.
