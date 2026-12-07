# SYSTEM RPG — Modern Awakening
**Design review · 7 Desember 2026**  
New look. Same System. Evolving Hunter.

Status: paket rancangan kandidat A+C. Bukan patch aplikasi atau persetujuan final implementasi. Acuan: `RPG-daily-Improvement(1).zip`, Idea Bank 7 Desember 2026, serta prototype A+C dan enam konsep Hunter yang disukai pengguna. Source asli tidak diubah.

## 1. Sistem visual
- A: permukaan netral dan daftar quest yang tenang; C: profil Hunter, hierarki informasi, grouping menu.
- Palet contoh dark: background #101014, card #19191F, border #30303A, accent #ACA4F7, primary #6458DC, foreground #F5F4F8, secondary #A4A3B2. Reward #E8BD70, success #75C8AA, HP #CB7B89. Tiap tema harus memetakan token ke palet aslinya; tidak mengganti tema pengguna.
- Soft light kandidat: background #E7EAF2, card #F8F9FD, text #202335, accent #5143B5. Audit kontras dan kontras status; jangan sekadar invert dark.
- Outfit dan Urbanist kandidat, tidak ada pilihan final. Font lama tetap. Ukuran Small 14,25 / Normal 15 / Large 15,75 px; fallback Jepang harus diuji. Teks judul lebih natural, kapital untuk identitas rank bila perlu. Nominal panjang menggunakan angka yang mudah dibaca.
- Radius kandidat 14–19 px untuk kartu, 8–12 px untuk kontrol; avatar 1:1 dengan radius mengikuti frame. Spacing kandidat 4/8/12/16/20; tap target nyaman, tidak memotong teks. Flat UI dengan depth ringan. Tidak ada 3D wajib.
- Status boleh lebih imersif; Quest, Notes, Treasury dan Journal mengutamakan keterbacaan. Warna kategori tetap dapat dikenali melalui ikon/label, bukan seluruh permukaan kartu.

## 2. Character art production brief — 42 ilustrasi
Enam karakter kosmetik, tidak ada class perk, stat bonus, atau balancing baru. Identitas dari concept board sebelumnya; pakaian E-Rank harus lebih sederhana daripada gambar promosi. Posisi kepala-dada, wajah, warna mata, rambut, skala, sudut kamera, pencahayaan dan framing konsisten antar rank. Tidak ada frame, aura, pedang, teks, badge atau UI yang menyatu dengan aset. Background netral/transparent (uji terhadap renderer asli). Ekspor kandidat 512×512 WebP, 50–100 KB rata-rata, target aset 2,1–4,2 MB sebelum pengukuran APK. Validasi kualitas di ukuran avatar nyata. Jangan hapus avatar/foto custom lama.

| Hunter | E | D | C | B | A | S | NATIONAL |
|---|---|---|---|---|---|---|---|
| Kaze (hitam/navy, tenang) | kaus gelap dan jaket polos | jaket lapangan | kerah terstruktur dan vest | mantel taktis navy | armor ringan hitam-perak | mantel elite berornamen biru | armor legendaris midnight, ornamen perak |
| Ryujin (merah/crimson, berani) | kaus dan scarf sederhana | jaket merah gelap | vest kulit praktis | mantel crimson berstruktur | armor ringan tembaga | coat elite crimson | armor legendaris crimson-obsidian |
| Alden (pirang/amber, berwibawa) | kemeja linen beige | jaket cokelat | vest dengan detail kuningan | coat guardian berstruktur | armor perak dengan aksen amber | mantel elite emas redup | armor legendaris perak-emas |
| Shirayuki (perak/lilac, elegan) | blouse dan cardigan lilac | jaket perjalanan | coat ringan berlapis | mantle putih-abu | tailoring perak dengan bordir lilac | coat elite kristal pucat | pakaian legendaris putih-perak lilac |
| Ayame (gelap/plum, anggun) | blouse dan jaket plum | coat pendek | vest gelap dan detail jahitan | mantle plum berstruktur | armor ringan ungu gelap | coat elite obsidian-plum | pakaian legendaris obsidian dengan bordir plum |
| Mizuki (biru pucat/teal, lembut) | hoodie polos | jaket teal sederhana | kerah dan vest perjalanan | coat biru-teal berstruktur | armor ringan teal-perak | coat elite navy-teal | armor legendaris sapphire-teal |

Urutan rank E/D/C/B/A/S/NATIONAL mengikuti mesin rank lama. Rank-up memilih gambar berdasarkan ID avatar dan rank, bukan memberikan item atau stat baru. Preview rank masa depan tidak membuka reward. Aset produksi 42 file harus diperiksa satu per satu; lembar konsep tidak cukup sebagai aset final. Data lama menggunakan avatar existing/fallback, tidak dipaksa migrasi atau registrasi ulang. Equipment tetap independen, uji semua frame/aura/sword lama. Foto custom tidak berubah otomatis saat rank naik.

## 3. Arsitektur layar
Studio HTML menyertakan 29 halaman contoh, termasuk Status, Quest, Dungeon, Shop, Treasury; menu, Appearance, Evolution, rank, growth, habit, Oracle; Shadow Conquest, Academy, Flashcard, Weekly Boss, Library, Reader; Journal, Notes, Sanctuary; Theme, Settings, Backup, Fingerprint, Registration, Starter, Tutorial, Rank Up.

| Modul | Batas redesign dan kriteria penerimaan |
|---|---|
| Status | Seluruh status, Oracle, profil, title, rank, HP/EXP, STR/INT/WIS/CHR, Hunter Growth dan akses Habit/Journal/Notes. Avatar-frame-aura sejajar. Tidak ada perubahan formula. |
| Quest | Daily/Main/Boss, preset, One-Time, count, jadwal, sort, search, reward, undo, aktif/selesai. Lima filter satu baris emoji di atas teks. Centang dan feedback asli. |
| Dungeon | Focus & Grimoire default; Academy, Weekly Boss tetap. Timer, suara selesai, notif, background, audio, Shadow Conquest, aturan surrender asli. |
| Shop | Reward kustom, potion, appearance, equipment, Mystery Chest, history. Freeze 1.500 Gold, stock 2, pembelian 2/minggu, reset Senin lokal, tanpa kedaluwarsa. |
| Treasury | Input transaksi, mata uang per record, nominal, kalkulator, favorit, undo, periode/rentang, dashboard, CSV jika tersedia, trash dan riwayat. Gold tetap terpisah. |
| Journal/Notes | Tab dan editor yang ada, foto, arsip/kenangan, read/edit, checklist, undo/redo, sort, multi-select, widget dan shortcut. Hunter Notes langsung tanpa fingerprint. |
| Library/PDF | Koleksi, cover, bookmark, history, last page; immersive reader, tap/swipe, zoom, copy jika ada teks, page jump, close, hardware Back. |
| Academy | Semua mode dan kartu lama, EN/JP, listening, kanji, SRS, statistik. Kana/Mind Training tidak otomatis masuk Awakening. |
| Sanctuary | Aset, ruang, dekorasi, reward, crystals dan aturan asli. |
| Settings | Semua tema, font, bahasa, suara, haptic, mute/volume, notifikasi, tutorial, backup/restore. |
| Navigasi | Lima tab utama asli; menu tambahan dikelompokkan tanpa menghapus entry point lama. Back dan scroll position harus diuji. |

Prototype bukan inventaris operasional lengkap: tindakan produktif dibuat sebagai label visual, bukan tombol aplikasi. Seluruh fitur aktual wajib dicocokkan kembali dengan source ketika implementasi; tabel ini bukan hasil functional QA.

## 4. Motion dan onboarding
| Peristiwa | Kandidat | Batasan |
|---|---|---|
| Tab utama | instan | Tidak menahan interaksi |
| Subhalaman | fade + translate 6px, 180–220 ms | back mengikuti arah, scroll tidak hilang |
| Modal | 180–220 ms | fokus keyboard, tutup dan back |
| Dropdown | 150–200 ms | tidak mengubah ukuran global |
| Drawer | 200–250 ms | dapat ditutup, fokus kembali |
| Tema | 180–200 ms | tidak ada flash |
| Tutorial | spotlight 180–200 ms | buka target dropdown sebelum highlight, skip |
| Quest | efek asli | tanpa animasi baru |
| Level up | singkat | reward dicatat sekali |
| Rank up | 3–5 detik, skip | commit rank terlebih dahulu, tidak bergantung animasi |
| Boss/Chest | momen khusus | pertahankan reward dan efek lama |

Opsi motion kandidat Off / Smooth / Immersive; hormati reduced motion. Utamakan opacity/transform; hindari video berat, partikel terus-menerus, blur fullscreen, audio ganda. Preview hanya mendemonstrasikan transisi konten; storyboard cinematic tidak setara implementasi.

Alur pengguna baru: fingerprint asli → nama Hunter → avatar atau foto → Starter Quest Default/Simple → izin notifikasi sesuai platform → Status → tutorial per fitur. Skip tutorial tidak menghapus progres. Pengguna lama tidak melewati onboarding ulang; widget/shortcut Notes langsung ke Notes.

## 5. Tahap implementasi usulan setelah approval
0. Kunci baseline, verifikasi source APK dan Web, backup data nyata terpisah dari GitHub. Catat ukuran APK dan waktu respons sebelum perubahan.
1. Token visual dan tipografi, uji tema asli dan tiga bahasa/ukuran; perubahan terkendali tanpa refactor gameplay.
2. Status dan Quest terlebih dahulu, verifikasi layout dan centang/reward/undo/streak/HP. Pertahankan target streak 70%; 100% Daily Habits untuk bebas penalti HP sesuai tier lama.
3. Dungeon, Shop, Treasury dan menu; pertahankan fungsi lama, audio, notifikasi dan navigasi Android.
4. Journal, Notes, Library, Academy, Sanctuary, Settings, backup; parity Android dan Web.
5. Avatar, frame, aura, sword, registrasi, rank-up, tutorial, motion; pasang 42 aset final hanya setelah audit visual dan ukuran.
6. Regression gate, build APK, perangkat Android nyata, Web/Netlify; bandingkan baseline dan review pengguna. ZIP incremental APK dengan path asli; Web ZIP lengkap sesuai source deployment terverifikasi. Jangan mengubah workflow build/QA tanpa izin.

## 6. Acceptance gate
- Tidak ada kehilangan data; backup/restore mencakup penyimpanan aktual termasuk PDF/foto/IndexedDB bila digunakan. Uji dengan salinan data, bukan data pribadi langsung.
- Semua fitur lama dapat diakses dan berfungsi. Tiga bahasa; 320/360/390/412 px sampai desktop; Small/Normal/Large; nama panjang, NATIONAL, angka besar, light/dark dan tema lama.
- Uji reward, undo, reset waktu lokal, streak freeze, HP, rank, quest once/schedule, data persistence, storage failure, SFX/haptic, notification izin/selesai, shortcut/widget, hardware Back, PDF gesture.
- Bandingkan ukuran APK, startup, scroll, centang, frame render, konsumsi memori pada perangkat nyata. Tidak ada klaim speed-up tanpa pengukuran.
- Browser smoke test prototype bukan QA aplikasi. Font kandidat, 42 aset final, APK, Web parity, Android dan storage masih belum diverifikasi. Tidak ada perubahan aplikasi pada paket ini.
