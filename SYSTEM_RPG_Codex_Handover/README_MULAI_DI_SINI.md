# SYSTEM RPG — Codex Handover
7 Desember 2026 | Modern Awakening | Baseline Protection + Alpha 1

## Mulai di sini
Paket referensi pengembangan, BUKAN patch rilis, BUKAN aplikasi baru. Jangan ekstrak ke folder assets atau deploy ke Netlify. Source repository GitHub tetap menjadi sumber kebenaran. Paket tidak berisi data Hunter pribadi atau kredensial.

1. Ekstrak ZIP di laptop. Folder `SYSTEM_RPG_Codex_Handover` dapat diunggah ke root branch eksperimen saja melalui GitHub Web (Add file > Upload files; periksa branch sebelum commit). Jika task Codex mendukung lampiran, file dapat diberikan melalui task sesuai kemampuan antarmuka. Jangan mengganti source aplikasi dengan folder referensi.
2. Di Codex Cloud, pilih repository dan branch eksperimen. Salin isi `PROMPT_CODEX_ALPHA1.md` sebagai task. Jangan gunakan branch stabil/backup. Tidak perlu upload ZIP baseline apabila repo sesuai.
3. Codex harus membaca `KEPUTUSAN_TERBARU.md`, `checkpoint/CHECKPOINT_README.txt`, dan referensi desain. Catatan terbaru mengatasi konflik dengan spesifikasi lama atau prototype. Prototype R3 hanya acuan tampilan, tidak untuk menyalin fungsi dummy atau data simulasi.
4. Checkpoint berupa patch incremental: `checkpoint/alpha1-checkpoint-01.patch` (opsi praktis) atau `checkpoint/SYSTEM_RPG_Alpha1_Checkpoint_01.zip` (salinan asli). Keduanya berisi perubahan yang sama. Terapkan hanya salah satu setelah verifikasi. Jangan overwrite index.html bila branch lebih baru; port perubahan secara terkontrol atau laporkan konflik. Jika sudah diterapkan, jangan terapkan ulang.
5. Periksa diff, preview aktual, hasil QA, dan PR sebelum merge. Jangan merge otomatis. Build APK pada branch eksperimen menggunakan GitHub Actions manual yang sudah ada. `build.yml` hanya auto-trigger pada main/master; workflow_dispatch tersedia, dengan syarat workflow tersedia pada default branch. Jangan mengubah workflow atau menyalin secrets.
6. Backup data nyata (JSON, PDF, foto, dll.) terpisah dari backup Git. Uji APK di perangkat pengguna sebelum merge stabil.

## Isi paket
- PROMPT_CODEX_ALPHA1.md: tugas yang disetujui, kriteria dan batas.
- KEPUTUSAN_TERBARU.md: catatan desain/feedback yang mengoreksi referensi lama.
- checkpoint/: patch, ZIP checkpoint asli dan laporan status historis.
- references/: R3 HTML/PNG, spesifikasi desain sebelumnya, screenshot checkpoint aktual dengan data uji.
- future/: Idea Bank dan lembar konsep 42 evolusi (bukan aset produksi). Baca untuk konteks saja, jangan implementasikan di Alpha 1.
- MANIFEST_SHA256.txt: integritas file.

## Verifikasi handover
Baseline ZIP asli mempunyai komentar commit e2972c398fc1860eb6eb722af331a534843237d3, 231 file. ZIP baseline dan checkpoint lulus pemeriksaan integritas. Diff checkpoint pada index.html hanya menambah link stylesheet; modern_awakening.css adalah file baru. Patch diuji `git apply --check` dan diterapkan pada salinan temporer file baseline: kedua file hasilnya identik byte-for-byte dengan checkpoint asli. Ini verifikasi paket, BUKAN full QA aplikasi. Branch GitHub aktual dan deployment Netlify belum diverifikasi dalam handover ini. Tidak ada source asli atau checkpoint yang diubah.

Catatan: lampirkan ZIP baseline asli secara terpisah jika branch tidak sesuai, sebagai referensi pembanding, bukan instruksi rollback destruktif. Jangan mengunggah ZIP baseline ke repo yang sudah memiliki source.
