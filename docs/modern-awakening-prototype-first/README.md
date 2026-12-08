# SYSTEM RPG Modern Awakening R329

Tanggal verifikasi 8 Desember 2026, WIB. Source yang diuji ada di commit `9929930ec9718b3794a0d87b32b6261e86f575b1`. Pekerjaan melanjutkan branch `modern-awakening-full-rebuild` dari checkpoint `c2472ee`, di atas Alpha 2 `79d7102`. [Draft PR #2](https://github.com/aryaramadhan1421-jpg/RPG-daily/pull/2)

## Source dan arsitektur

Handover, Design Specification, dan KEPUTUSAN_TERBARU dibaca bersama prototype. SHA-256 HTML R329 adalah `8ed182f5cb924ab3f939e4337d6538f8e993f1556c7d73202fa407f0c25ef598`. Isinya sama dengan R3 asli yang sebelumnya diberikan. ZIP APK dan Web lolos pemeriksaan arsip. File Evolution, Growth, Raid, dan ilustrasi di patch dibandingkan dengan HEAD sebelum rekonsiliasi. Hasil Android tetap memakai Avatar Evolution dan Hunter Awakening dari checkpoint.

- `index.html` dan renderer memuat struktur R3 untuk Status, Quest, Drawer, Dungeon, Shop, Equipment, Appearance, Treasury, dan kelompok Settings. Dungeon dan Treasury mengendalikan panel yang berbeda dengan navigasi Kembali melalui UI serta rute JavaScript yang dipanggil Android.
- `modern_awakening.css` menjadi satu stylesheet eksternal aplikasi. Sembilan stylesheet lama dihapus. Aturan yang masih dibutuhkan untuk fokus, keadaan komponen, renderer reader, animasi pertarungan, dan modul yang tetap aktif dipindahkan ke stylesheet tunggal. `ma_clean.css` sudah tidak ada pada checkpoint.
- Font Inter Variable v4.1 dibundel dengan SIL Open Font License. Fallback Jepang menggunakan Noto Sans CJK JP, Noto Sans JP, dan sans-serif sistem. Ukuran dasar Small, Normal, dan Large masing-masing 14,25, 15, dan 15,75 px. Cursed Realm Dark berlaku pada profil baru. Save lama tetap membaca preferensi tema yang tersimpan.
- Entity, penyimpanan, katalog, kalkulator, reward, dan handler transaksi menggunakan source Alpha. Seluruh file native Android dan workflow build serta QA sama dengan checkpoint.

Perubahan source mencakup 3 file ditambah, 5 diubah, dan 9 dihapus. Lampiran patch kumulatif memiliki daftar perubahan dari Alpha 2, termasuk perubahan sebelum checkpoint ini. [Daftar perubahan sejak checkpoint](files.tsv)

## Penerimaan visual di Chromium

Setiap pasangan memperlihatkan HTML R329 asli di kiri dan aplikasi aktual di kanan. Keduanya memakai area 390 × 790 piksel, Cursed Realm, bahasa Inggris, ukuran Normal, dan data QA sebanding. Chromium 156.0.8078.79 merender keduanya dan memastikan Inter tersedia secara lokal pada aplikasi. Gambar asli berukuran 390 × 790 pada setiap sisi.

| Halaman | Dark | Light |
| --- | --- | --- |
| Hunter Status | [Dark](screenshots/status-dark.jpg) | [Light](screenshots/status-light.jpg) |
| Quest Board | [Dark](screenshots/quest-dark.jpg) | [Light](screenshots/quest-light.jpg) |
| Dungeon Gateway | [Dark](screenshots/dungeon-dark.jpg) | [Light](screenshots/dungeon-light.jpg) |
| Focus & Grimoire | [Dark](screenshots/focus-dark.jpg) | [Light](screenshots/focus-light.jpg) |
| Hunter Academy | [Dark](screenshots/academy-dark.jpg) | [Light](screenshots/academy-light.jpg) |
| Weekly Boss | [Dark](screenshots/boss-dark.jpg) | [Light](screenshots/boss-light.jpg) |
| PDF Library | [Dark](screenshots/pdflibrary-dark.jpg) | [Light](screenshots/pdflibrary-light.jpg) |
| System Shop | [Dark](screenshots/shop-dark.jpg) | [Light](screenshots/shop-light.jpg) |
| Hunter Equipment | [Dark](screenshots/equipment-dark.jpg) | [Light](screenshots/equipment-light.jpg) |
| Hunter Appearance | [Dark](screenshots/appearance-dark.jpg) | [Light](screenshots/appearance-light.jpg) |
| Treasury Vault | [Dark](screenshots/treasury-dark.jpg) | [Light](screenshots/treasury-light.jpg) |
| Record Transaction | [Dark](screenshots/transaction-dark.jpg) | [Light](screenshots/transaction-light.jpg) |
| Side Menu | [Dark](screenshots/menu-dark.jpg) | [Light](screenshots/menu-light.jpg) |
| Settings | [Dark](screenshots/settings-dark.jpg) | [Light](screenshots/settings-light.jpg) |
| Theme Gallery | [Dark](screenshots/theme-dark.jpg) | [Light](screenshots/theme-light.jpg) |

Perbandingan dipakai untuk memperbaiki komposisi Gateway, urutan kontrol Focus, kepadatan Status dan Quest, susunan kategori Shop, formulir Treasury, dan profil Appearance. Ada perbedaan visual yang berasal dari fungsi aktual. Status menghitung HP, EXP, title, dan rank dari progres Hunter. Quest memakai pengurutan dan status dari filter aktif. Shop menampilkan harga, diskon, kuota, dan inventaris. Treasury mengikuti angka serta format mata uang yang dipilih. Academy dan Weekly Boss menampilkan roster, kondisi buka, dan kontrol permainan yang berlaku. Perbandingan ini mencakup 15 layar dan 30 pasangan. Detail layar khusus seperti Rank Up, editor lanjutan, dan reader tidak memiliki pasangan visual tersendiri di galeri ini.

## Inventaris prototype dan alur aktual

| Area | Layar yang diaudit | Implementasi dan rute aktual |
| --- | --- | --- |
| Utama | Status, Side Menu, System Oracle, Quest Board, Quest History | Profil, statistik, navigasi, dan papan quest memakai struktur R3. Oracle membuka aksi kutipan dan klaim. Quest History, jadwal, preset, pencarian, editor, dan undo memakai handler aktual. |
| Hunter | Hunter Appearance, Avatar Evolution, Rank & Achievements, Hunter Titles, Hunter Growth, Rank Up | Appearance memakai profil dan daftar slot tersendiri. Picker Avatar Evolution, roadmap, titles, promotion, dan gallery pertumbuhan memakai progres aktual dan renderer modul yang sudah ada. |
| Kegiatan | Habit Tracker & History, Hunter Journal, Hunter Notes, Sanctuary | Habit dan History dibuka dari Status. Journal dan Knowledge Library berbagi header arsip baru. Editor Journal, editor Notes, shortcut Notes, dan Sanctuary memakai mekanisme asli dengan design system tunggal. |
| Dungeon | Dungeon Gateway, Focus & Grimoire, Hunter Academy, Flashcard Arena, Academy Quiz, Weekly Boss, Shadow Conquest | Dungeon dimulai dari Gateway. Ketiga pintu membuka halaman terpisah, dan Back dari ketiganya kembali ke Gateway. Shadow berada di Personal. Isi Academy, Flashcard, Quiz, Boss, dan Conquest memakai mesin aslinya. |
| Reading | PDF Library, PDF Reader, Knowledge Library, Knowledge Book | Focus membuka PDF Library atau Knowledge Library melalui pintu berbeda. PDF Library kembali ke Focus. PDF Reader, isi buku, catatan, bookmark, dan progres membaca memakai format simpan yang sama. |
| Pembelian | System Shop, Hunter Equipment | Saldo Gold dan Raid Crystals, Survival, Personal Rewards, Equipment Shop, Cosmetics & Luxury, Mystery Chest, dan Purchase History tersedia. Equip dan Appearance dibuka dari halaman tersendiri. Satu kelompok Recovery Potions memuat tiga ramuan asli. |
| Keuangan | Treasury, Record Transaction, kalkulator | Ringkasan diikuti transaksi dan arus kas. Editor dan kalkulator memiliki permukaan terpisah dengan kategori, tanggal, mata uang, favorit, undo, dan filter aktual. |
| Aplikasi | Settings, Theme Gallery, Backup & Restore, Fingerprint, Hunter Registration, Starter Quest, Tutorial | Settings memakai kelompok tindakan baru. Registrasi dan tutorial asli tetap bekerja dengan jalur save yang ada. Starter mengikuti paket aktual. Mode Simple pada prototype masih berupa usulan di HTML. |

Laporan hasil runner, pengujian perangkat, dan cakupan regresi tersedia di [QA R329](QA.md).

## Paket dan status Web

File APK dan ZIP ada di folder Downloads Cloud `/workspace/shared/downloads`. SHA-256 dan nama lengkap tercantum di [checksums.sha256](checksums.sha256).

- `SYSTEM_RPG_R329_Alpha_Debug.apk` dibangun setelah perbandingan visual dan pemeriksaan fitur. `aapt` mengonfirmasi application ID `com.systemrpg.productivity.alpha`, versi `1.0.1-alpha-debug`, serta flag debuggable. `apksigner` memverifikasi tanda tangan APK. Seluruh 194 assets di paket cocok dengan source.
- `SYSTEM_RPG_R329_Web_Netlify.zip` berisi situs statis lengkap dengan `index.html` dan manifest pada root ZIP. QA memakai isi ZIP yang diekstrak. Paket siap diunggah ke situs Netlify baru. Deployment Netlify belum dilakukan.
- `SYSTEM_RPG_R329_APK_Source_Cumulative.zip` memakai path asli dari root repo dan memuat `DELETE_PATHS.txt`. Menerapkan isi patch pada salinan Alpha 2 `79d7102` menghasilkan 268 file Android yang cocok byte demi byte dengan commit hasil.
- `SYSTEM_RPG_R329_Visual_QA.zip` berisi laporan, screenshot, inventaris, dan panduan ini.

## Rollback

Checkpoint di Cloud bernama `rollback/modern-awakening-prototype-first` dan menunjuk ke `c2472ee71bad591442631bda27be9785532087c9`. SHA tersebut dapat dipakai untuk membuat checkout terpisah tanpa mengubah branch aktif.

```bash
git worktree add --detach ../rpg-r329-rollback c2472ee71bad591442631bda27be9785532087c9
```

Untuk membatalkan perubahan source pada branch rebuild sambil mempertahankan sejarah Git, buat commit revert untuk `9929930`. Untuk APK perangkat, ekspor backup dari aplikasi yang terpasang sebelum mengganti paket. Android hanya menerima pemasangan di atas versi yang menggunakan signing key kompatibel. Paket debug Cloud menggunakan debug signing.
