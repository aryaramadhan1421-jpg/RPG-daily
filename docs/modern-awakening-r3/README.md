# SYSTEM RPG Modern Awakening R3

Branch `modern-awakening-full-rebuild` dibangun dari `origin/modern-awekening-2` pada `79d71025f2cb8ce81f48a79ee535bf2714062318`. Checkpoint lokal `rollback/modern-awakening-full-rebuild` menunjuk commit baseline tersebut. Commit aplikasi yang diuji dan dikemas di APK adalah `829f7c37dc12aee45b16f9d867eb6d79e42e0062`.

## Perbandingan Chromium

Lampiran R3 dibuka langsung sebagai HTML asli. SHA-256 lampiran `8ed182f5cb924ab3f939e4337d6538f8e993f1556c7d73202fa407f0c25ef598` sama dengan referensi Codex Handover. Chromium 156.0.8078.79 menghasilkan setiap pasangan dalam bahasa Inggris, pada area 370 × 790 px, dengan tema Cursed Realm dalam mode Dark dan Light. Prototype di kiri dan aplikasi aktual di kanan. Aplikasi berjalan dengan profil QA terisolasi yang mengisi nilai dan judul quest pembanding. Reward, urutan quest, art portrait, angka HP/EXP, dan status fitur dihitung oleh aplikasi.

- [Status Hunter dan System Oracle](status.png)
- [Quest Board dengan filter All](quest.png)
- [Quest Board dengan filter Completed](quest-completed.png)
- [Side drawer](menu.png)
- [Rank Roadmap](rank.png)
- [Pemilih tema](theme.png)
- [Detail riwayat quest](questdetail.png)

Setelah render awal, gaya lama yang mewarnai seluruh baris quest dan mengecilkan portrait dihapus. Layout filter waktu dipastikan tetap satu baris hingga 320 px. Tombol klaim Oracle, tools quest, rank/bonus, serta pengaturan tambahan tetap dapat diakses. Drawer memakai satu jalur pengaturan umum di header. Menu Themes dan Backup membuka bagian terkait dalam pengaturan yang sama. Implementasi memetakan tujuh ID tema yang disimpan Alpha 2. Evening pada prototype tidak mempunyai ID tema di Alpha 2. Pada perbandingan All, aplikasi menempatkan quest aktif sebelum quest selesai sesuai aturan pengurutan Alpha.

## QA

Baseline dan rebuild masing-masing lulus **30 dari 30 skenario**. Runner juga mencatat 1.554 indikasi pusat elemen tertutup pada baseline dan 1.622 pada rebuild. Indikasi ini mencakup kontrol di belakang overlay. Pemeriksaan pointer pada skenario yang dijalankan lulus dan seluruh lima tab melaporkan 0 px overflow horizontal pada ketiga profil QA. [Hasil per skenario](qa-results.json)

- Runner `qa/run_qa.py` asli, target `android-assets`, cakupan `full`, evidence `light`, dan Chromium dari environment. Profil desktop EN, 320 px ID, dan 412 px JA mencakup onboarding, navigasi semua tab, quest, Dungeon start/tick, Shop dan Freeze, Notes, Reader, Journal, Treasury, dan Settings.
- Pemeriksaan tambahan melalui browser mencakup fokus dan Escape drawer, Rank Roadmap, pencapaian dan radar, pergantian Oracle dan klaim sekali, quest count/reward/undo, search, edit, filter kategori/waktu/status/jadwal, detail habit, dan dropdown bulk actions. Drag and drop mengubah urutan tersimpan. Main Quest one-time berpindah ke arsip setelah selesai, kembali ke daftar setelah undo, lalu berhasil dihapus. Preset Habit memulihkan katalog.
- Uji 252 kombinasi memakai 7 palet × 2 mode × 6 lebar (320, 360, 390, 412, 768, 1366 px) × 3 profil bahasa/ukuran (ID/Small, EN/Normal, JA/Large). Status dan Quest Board diperiksa untuk overflow, serta filter waktu untuk posisi satu baris dan label terpotong. Pembacaan storage selama pemilihan tema mengonfirmasi draft baru disimpan oleh Apply.
- Backup JSON diekspor dari UI, disimpan sebagai file, kemudian dipulihkan melalui konfirmasi UI. Reload menampilkan kembali identitas Hunter dan quest dari backup dalam profil browser terisolasi. Profil sintetis yang dibuat di Alpha 2 juga berhasil dibuka oleh rebuild tanpa registrasi ulang. Identitas, progres, quest selesai, serta tema dan mode tersimpan cocok dengan baseline.

## Build dan Web

APK `SYSTEM-RPG-Alpha-R3-debug.apk` berukuran 16.170.323 byte dan dibuat setelah perbandingan Chromium. SHA-256 `ae4a40bb821a11637aae0569b4552acb1cc121f96a8a90e03f070832aecb2075`. Manifest mengonfirmasi `com.systemrpg.productivity.alpha`, label SYSTEM RPG Alpha, versi `1.0.1-alpha-debug`, dan target SDK 35. Signature APK terverifikasi dan aset UI di dalam APK identik dengan checkout. File debug tersedia di Downloads bersama pada environment.

Build memakai cache SDK/Gradle yang sudah ada dan `assembleDebug --offline -Pkotlin.jvm.target.validation.mode=warning`. Percobaan tanpa flag gagal karena Java 1.8 dan Kotlin 17 pada konfigurasi baseline. Flag tersebut sudah dipakai workflow build. Workflow dan konfigurasi aplikasi tidak diubah.

Web assets lulus uji HTTP lokal di Chromium. Netlify live tidak diterbitkan ulang. Proxy environment menolak permintaan Netlify dengan HTTP 403, sehingga parity dengan deployment live belum terverifikasi. Perangkat atau emulator Android yang dapat diuji tidak tersedia pada sesi ini. Widget, notifikasi OS, hardware Back, backup SAF/PDF native, dan audio perangkat belum diuji secara langsung. APK ini menggunakan tanda tangan debug dan memerlukan tanda tangan yang kompatibel untuk upgrade di tempat.

## Perubahan source

Semua path aplikasi berikut relatif ke `SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets`.

| Aksi | File |
| --- | --- |
| Tambah | `r3_design.css`, `r3_navigation.js` |
| Ubah | `index.html`, `app.js`, `rpg_unified.css`, `style.css`, `v7_raid.js` |
| Hapus | `modern_awakening.css`, `modern_awakening.js`, `modern_awakening_alpha2.css` |
| Bukti | `docs/modern-awakening-r3/` |

## Rollback

Buat worktree terpisah untuk baseline. Cara ini mempertahankan worktree rebuild dan file data pengguna.

```sh
git worktree add --detach ../RPG-daily-alpha2 79d71025f2cb8ce81f48a79ee535bf2714062318
```

PR dapat ditutup tanpa merge. Untuk kembali ke APK Alpha 2 pada perangkat, simpan backup terlebih dahulu dan gunakan APK Alpha 2 dengan application ID serta tanda tangan yang kompatibel. Git rollback hanya memulihkan source aplikasi.
