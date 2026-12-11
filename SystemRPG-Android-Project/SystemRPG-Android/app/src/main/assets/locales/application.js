function installApplicationLocalization() {
    'use strict';

    const LANG_KEY_PRIMARY = 'system_rpg_lang';
    const LANG_KEY_LEGACY = 'sysrpg_lang';

    const DICTIONARY = {
        en: {
            // Splash, Header & Nav
            '[ TAP FINGERPRINT UNTUK AWAKENING ]': '[ TAP FINGERPRINT FOR AWAKENING ]',
            '[ TAP & TAHAN FINGERPRINT UNTUK AWAKENING ]': '[ TOUCH AND HOLD THE FINGERPRINT TO AWAKEN ]',
            '[ MEMINDAI BIOMETRIK... TAHAN ]': '[ SCANNING BIOMETRICS... KEEP HOLDING ]',
            '[ AWAKENING CONFIRMED ]': '[ AWAKENING CONFIRMED ]',
            'Jangan lepaskan sidik jari hingga verifikasi selesai': 'Keep holding your finger until verification is complete',
            'Pemindaian dibatalkan — tahan lagi untuk masuk': 'Scan cancelled — touch and hold again to enter',
            'Memuat antarmuka Hunter...': 'Loading Hunter interface...',
            'Memasuki antarmuka SYSTEM RPG...': 'Entering the SYSTEM RPG interface...',
            'Autentikasi Hunter diperlukan sebelum masuk ke Sistem': 'Hunter authentication required before entering the System',
            'MEMINDAI BIOMETRIK HUNTER...': 'SCANNING HUNTER BIOMETRICS...',
            '✓ AKSES DITERIMA • WELCOME, HUNTER': '✓ ACCESS GRANTED • WELCOME, HUNTER',
            'Sinkronisasi Status & Quest Board...': 'Synchronizing Status & Quest Board...',
            'Hunter Interface': 'Hunter Interface',
            'Status': 'Status',
            'Quests': 'Quests',
            'Dungeon': 'Dungeon',
            'Shop': 'Shop',
            'Treasury': 'Treasury',

            // Oracle & Status
            '+ Kutipan': '+ Quote',
            '✨ Terima Petuah (+5 XP / +5 G)': '✨ Receive Wisdom (+5 XP / +5 G)',
            '✓ Petuah Diterima Hari Ini': '✓ Wisdom Claimed Today',
            'Ganti Title': 'Switch Title',
            'Lihat Semua': 'View All',
            'Filter Tanggal Ini': 'Filter This Date',
            'Status Atribut': 'Attribute Status',
            'Distribusi Atribut Hunter': 'Hunter Attribute Distribution',
            'Distribusi Level Atribut': 'Attribute Level Distribution',
            'Distribusi Level Atribut (All-Time)': 'Attribute Level Distribution (All-Time)',
            'Skala Tier: 100': 'Tier Scale: 100',
            'Habit Tracker & Riwayat': 'Habit Tracker & History',
            'Tanggal Aktif Sistem': 'System Active Date',
            'Hari Ini': 'Today',
            'Klik kotak tanggal untuk cek riwayat': 'Click a date box to check history',
            'Log Aktivitas Tanggal Ini': 'Activity Log for This Date',
            'Kontrol Sistem & Evaluasi Harian': 'System Control & Daily Evaluation',
            '🎯 Target Minimal Streak Harian': '🎯 Minimum Daily Streak Target',
            'Atur persentase minimal Daily Quest selesai': 'Set minimum percentage of completed Daily Quests',
            'Evaluasi & Lanjut Hari': 'Evaluate & Advance Day',
            'Reminder Notifikasi Layar HP': 'Mobile Lockscreen Notification Reminder',
            'NONAKTIF': 'INACTIVE',
            'AKTIF': 'ACTIVE',
            'Munculkan notifikasi pop-up di layar atas HP jika masih ada Daily Quest yang belum dikerjakan atau lupa buka SYSTEM RPG.': 'Show pop-up notifications on your phone screen if Daily Quests are still unfinished or you forgot to open SYSTEM RPG.',
            '🌅 Pagi': '🌅 Morning',
            '☀️ Siang': '☀️ Afternoon',
            '🌇 Sore': '🌇 Evening',
            '🌙 Malam': '🌙 Night',
            '⚡ Fleksibel': '⚡ Flexible',
            '🔔 Aktifkan Notifikasi': '🔔 Enable Notifications',
            '🔕 Matikan Notifikasi': '🔕 Disable Notifications',
            'Tes Pop-up': 'Test Pop-up',

            // Quests & Default Habits
            'Centang misi selesai (klik ulang untuk batalkan/undo)': 'Check completed quests (click again to undo)',
            'Preset Habit': 'Habit Preset',
            'Quest Baru': 'New Quest',
            'Buat Misi Baru': 'Create New Quest',
            'Nama Misi / Tugas': 'Quest / Task Name',
            'Kategori': 'Category',
            'Waktu': 'Time',
            'Atribut': 'Attribute',
            'Jadwal Hari Aktif': 'Active Days Schedule',
            'Semua': 'All',
            'Sen': 'Mon', 'Sel': 'Tue', 'Rab': 'Wed', 'Kam': 'Thu', 'Jum': 'Fri', 'Sab': 'Sat', 'Min': 'Sun',
            'Tipe Progres Misi': 'Quest Progress Type',
            '☑️ Ceklis Biasa (Sekali Selesai)': '☑️ Standard Checkbox (One-time)',
            '🔢 Count / Hitungan (Contoh: 20 Hal, 8 Gelas)': '🔢 Counter (e.g., 20 Pages, 8 Glasses)',
            'Target Angka': 'Target Count',
            'Satuan': 'Unit',
            'Hadiah XP': 'XP Reward',
            'Hadiah Gold': 'Gold Reward',
            'TAMBAHKAN KE QUEST BOARD': 'ADD TO QUEST BOARD',
            '🕒 Semua Waktu': '🕒 All Times',
            'Aktif (Belum)': 'Active (Incomplete)',
            'Selesai': 'Completed',
            '📅 Jadwal Hari Ini': "📅 Today's Schedule",
            '🗓️ Semua Jadwal': '🗓️ All Schedules',
            'Shalat Subuh': 'Fajr Prayer',
            'Dzikir Pagi': 'Morning Dhikr',
            "Baca Al-Qur'an 2 halaman beserta artinya": "Read 2 Quran pages with translation",
            "Latihan bahasa asing 10 menit": "Practise a foreign language for 10 minutes",
            "Pelajari 5 kosakata atau selesaikan 1 kuis di Hunter Academy": "Learn 5 words or complete 1 quiz in Hunter Academy",
            "Latihan kemampuan kognitif 5 menit": "Cognitive practice for 5 minutes",
            "Latihan 10 soal Hiragana atau Katakana di Hunter Academy": "Complete 10 Hiragana or Katakana questions in Hunter Academy",
            "Baca buku 10 menit": "Read a book for 10 minutes",
            "Rapikan kamar 5 menit": "Tidy your room for 5 minutes",
            "Latihan kekuatan 3 set": "Strength training: 3 sets",
            "Olahraga atau berjalan 10 menit": "Exercise or walk for 10 minutes",
            "Belajar bahasa Jepang 1 materi": "Study 1 Japanese lesson",
            "Belajar bahasa Inggris 1 materi": "Study 1 English lesson",
            "Dengarkan materi pengembangan diri 10 menit": "Listen to personal growth material for 10 minutes",
            "Latihan listening bahasa Inggris 10 menit": "English listening practice for 10 minutes",
            "Latihan berbicara bahasa asing 5 menit": "Foreign language speaking practice for 5 minutes",
            "Belajar persiapan karier 25 menit": "Career preparation for 25 minutes",
            "Latihan kekuatan sore 3 set": "Evening strength training: 3 sets",
            "Plank 30 detik dan sit-up 10 kali": "30-second plank and 10 sit-ups",
            "Tulis refleksi Hunter Journal 5 menit": "Write in Hunter Journal for 5 minutes",
            "Skincare moisturizer dan sunscreen": "Moisturizer and sunscreen",
            "Shalat Jumat": "Friday prayer",
            'Baca Alquran dan Artinya': 'Read Quran & Translation',
            'Tulis latihan hiragana katakan': 'Practice Writing Hiragana & Katakana',
            'Baca buku': 'Read a Book',
            'Minum air putih': 'Drink Water',
            'Rapih rapih': 'Tidy Up Room',
            'Plank 1 menit dan Push Up 10x': '1-Min Plank & 10x Push-Ups',
            'Angkat beban': 'Weightlifting',
            'Olahraga, senam, jalan atau aktivitas yang mengeluarkan keringat minimal 10 menit': 'Exercise, workout, or brisk walk (min. 10 mins)',
            'Belajar bahasa jepang 1 bab volingo': 'Study Japanese (1 Chapter Volingo)',
            'Belajar bahasa inggris 1 bab volingo': 'Study English (1 Chapter Volingo)',
            'Sarapan': 'Breakfast',
            'Mandi pagi': 'Morning Shower',
            'Skincare mosturizer dan sunscreen': 'Morning Skincare (Moisturizer & Sunscreen)',
            'Podcast self improvement': 'Self-Improvement Podcast',
            'Shalat Zuhur': 'Dhuhr Prayer',
            'Makan siang': 'Lunch',
            'YouTube podcast english': 'English YouTube Podcast',
            'Brainstorm dengan chatgpt, latihan berbicara bahasa inggris atau jepang': 'Speaking Practice in English/Japanese with ChatGPT',
            'Belajar persiapan karir': 'Career Preparation Study',
            'Shalat Ashar': 'Asr Prayer',
            'Dzikir sore': 'Evening Dhikr',
            'Angkat beban sore': 'Evening Weightlifting',
            'Mandi sore': 'Evening Shower',
            'Shalat Magrib': 'Maghrib Prayer',
            'Makan malam': 'Dinner',
            'Shalat Isya': 'Isha Prayer',
            'No sugar': 'No Sugar',
            'Plank sit-up': 'Plank & Sit-Ups',
            'Gosok gigi facial wash moisturizer': 'Brush Teeth, Facial Wash & Moisturizer',
            'Selesaikan Modul Utama Proyek / Target Mingguan': 'Complete Main Project Module / Weekly Target',
            'Presentasi Penting / Taklukkan Tantangan Terberat Minggu Ini': 'Key Presentation / Conquer Hardest Weekly Challenge',

            // Dungeon & Grimoire
            'MASUKI DUNGEON': 'ENTER DUNGEON',
            'MENYERAH (-10 HP)': 'SURRENDER (-10 HP)',
            'Set Waktu': 'Set Time',
            '🎯 Tautkan Quest Fokus (Opsional — Auto-Selesai saat Clear)': '🎯 Link Focus Quest (Optional — Auto-Complete on Clear)',
            '-- Fokus Umum (+INT saja) --': '-- General Focus (+INT only) --',
            'Ambient Fokus': 'Focus Ambient',
            'Mode: Hening': 'Mode: Silent',
            'Mode: Dark Synth': 'Mode: Dark Synth',
            'Mode: Suara Hujan': 'Mode: Rain Sound',
            '🔇 Hening': '🔇 Silent',
            '🌧️ Suara Hujan': '🌧️ Rain Sound',
            'Baca PDF materi belajar/buku sambil Dungeon Raid berjalan': 'Read study material/book PDFs while Dungeon Raid is active',
            '📂 Buka PDF': '📂 Open PDF',
            'ANIME LOFI RADIO': 'ANIME LOFI RADIO',
            'Siap menemani fokus Dungeon • Offline Synth': 'Ready to accompany Dungeon focus • Offline Synth',
            '▶ Putar Anime Lofi': '▶ Play Anime Lofi',
            '⏸ Jeda Anime Lofi': '⏸ Pause Anime Lofi',
            '🎵 MP3 HP': '🎵 Phone MP3',
            '＋ Impor Musik MP3': '＋ Import MP3 Music',
            'ANCIENT GRIMOIRE // PDF READER': 'ANCIENT GRIMOIRE // PDF READER',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan 🔖 Tandai Hal Ini.': 'Select a .PDF file from your phone to read while the focus timer runs. The last page is saved automatically when you press 🔖 Bookmark Page.',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan 🔖 Tandai Hal Ini.': 'Select a .PDF file from your phone to read while the focus timer runs. The last page is saved automatically when you press 🔖 Bookmark Page.',

            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan': '',
            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan': '',

            // Shop, Relics & Titles
            'Tukarkan Gold dengan Potion atau Reward Dunia Nyata': 'Exchange Gold for Potions or Real-World Rewards',
            'Item Baru': 'New Item',
            'Tambah Item / Reward': 'Add Item / Reward',
            'Nama Item / Reward': 'Item / Reward Name',
            'Harga (Gold)': 'Price (Gold)',
            'Efek Item': 'Item Effect',
            'SIMPAN KE SHOP': 'SAVE TO SHOP',
            'ARMORY / TEMPORARY RELICS': 'ARMORY / TEMPORARY RELICS',
            'Slot Kosong': 'Empty Slot',
            '🎁 Potion & Real-World Rewards': '🎁 Potions & Real-World Rewards',
            'Konsumsi & Hadiah Nyata': 'Consumables & Real Rewards',
            'Relic bersifat sementara (aktif 24 jam sejak dibeli) • Maks 3 slot aktif': 'Relics are temporary (active 24h upon purchase) • Max 3 active slots',
            'Belum ada Relic terpasang. Pasang Relic di bawah untuk mengaktifkan efek pasif!': 'No Relic equipped yet. Equip a Relic below to activate passive effects!',
            'Belum ada Relic aktif. Beli Relic (durasi 24 jam) di bawah untuk mengaktifkan efek sementara!': 'No active Relic. Buy a Relic (24h duration) below to activate temporary buffs!',
            'Uji keberuntungan: XP, HP, Streak Shield, atau Jackpot Gold!': 'Test your luck: XP, HP, Streak Shield, or Gold Jackpot!',
            '🎲 BUKA PETI MISTERI (100 GOLD)': '🎲 OPEN MYSTERY CHEST (100 GOLD)',
            'Riwayat Redeem': 'Redeem History',
            'Belum ada reward yang di-redeem.': 'No rewards redeemed yet.',
            'Hapus Semua': 'Clear All',
            'Beli': 'Buy',
            'MAKS': 'MAX',
            'Aktif': 'Active',
            'Pakai': 'Equip',
            'Terkunci': 'Locked',
            'Memulihkan 25% Max HP secara instan.': 'Instantly restores 25% of Max HP.',
            'Memulihkan HP hingga penuh (100% Max HP) dalam kondisi darurat.': 'Restores HP to full (100% Max HP) in emergencies.',
            'Reward dunia nyata untuk menyegarkan pikiran.': 'Real-world reward to refresh your mind.',
            'Otomatis menahan Streak saat terlewat (Maksimal stok 2 di inventori).': 'Automatically protects your Streak if missed (Max 2 in inventory).',
            'Waktu santai bebas penalti setelah bekerja keras.': 'Penalty-free leisure time after hard work.',
            '[24 Jam] +15% EXP & +10% INT Stat XP dari semua aktivitas': '[24h] +15% EXP & +10% INT Stat XP from all activities',
            '[24 Jam] +12% EXP & +15% INT/WIS Stat XP saat belajar & fokus': '[24h] +12% EXP & +15% INT/WIS Stat XP while studying & focusing',
            '[24 Jam] +25% STR Stat XP & +10 Max HP Sementara': '[24h] +25% STR Stat XP & +10 Temporary Max HP',
            '[24 Jam] +20% Gold dari semua Quest & Dungeon +15% CHR Stat XP': '[24h] +20% Gold from all Quests & Dungeons +15% CHR Stat XP',

            // Treasury
            'Catat arus kas & kalkulator jajan (+10 XP & +10 WIS XP, maks 3x/hari)': 'Record cashflow & snack calculator (+10 XP & +10 WIS XP, max 3x/day)',
            '🧮 Kalkulator Jajan & Belanja': '🧮 Snack & Shopping Calculator',
            '✓ PAKAI NOMINAL': '✓ USE AMOUNT',
            '💸 Catat Transaksi Keuangan': '💸 Record Financial Transaction',
            'Jenis Arus Kas': 'Cashflow Type',
            '📤 Pengeluaran (-)': '📤 Expense (-)',
            '📥 Pemasukan (+)': '📥 Income (+)',
            '💼 Gaji / Honor': '💼 Salary / Wages',
            '🎁 Bonus / Hadiah': '🎁 Bonus / Gift',
            '📈 Usaha / Freelance': '📈 Business / Freelance',
            '💰 Pemasukan Lain': '💰 Other Income',
            'Tanggal': 'Date',
            'Nominal (Rp)': 'Amount (Rp)',
            'Catatan / Keterangan': 'Notes / Description',
            'SIMPAN TRANSAKSI (+10 XP & +10 WIS)': 'SAVE TRANSACTION (+10 XP & +10 WIS)',
            '📊 Dashboard Arus Kas': '📊 Cashflow Dashboard',
            'Harian': 'Daily',
            'Bulanan': 'Monthly',
            'Tahunan': 'Yearly',
            'Filter Tanggal:': 'Filter Date:',
            'Filter Bulan:': 'Filter Month:',
            'Filter Tahun:': 'Filter Year:',
            'Pemasukan': 'Income',
            'Pengeluaran': 'Expense',
            'Selisih Bersih': 'Net Difference',
            'Rincian Pengeluaran per Kategori': 'Expense Breakdown by Category',
            'Belum ada pengeluaran pada periode ini.': 'No expenses in this period.',
            'Daftar Transaksi Periode Ini': 'Transactions in This Period',
            'Tidak ada transaksi pada periode ini.': 'No transactions in this period.',

            // Modals & Settings
            'Membuka Peti...': 'Opening Chest...',
            'Membuka Peti Misteri...': 'Opening Mystery Chest...',
            'Sistem sedang mengacak hadiah keberuntunganmu...': 'The System is randomizing your lucky reward...',
            'KLAIM HADIAH': 'CLAIM REWARD',
            'TERIMA KEKUATAN': 'ACCEPT POWER',
            'LAPORAN HARIAN': 'DAILY REPORT',
            'MENGERTI': 'UNDERSTOOD',
            'Pilih 6 Avatar Cyber-Fantasy atau unggah foto dari galeri HP': 'Choose from 6 Cyber-Fantasy Avatars or upload a photo from your gallery',
            '📷 Foto Pribadi / Galeri HP': '📷 Personal Photo / Phone Gallery',
            'Otomatis dikompres (160×160px) agar ringan di localStorage': 'Automatically compressed (160×160px) for lightweight localStorage',
            '📁 Pilih Foto dari Galeri': '📁 Choose Photo from Gallery',
            'SELESAI': 'DONE',
            'PROFIL HUNTER': 'HUNTER PROFILE',
            'Nama Hunter': 'Hunter Name',
            'Batal': 'Cancel',
            'Simpan': 'Save',
            'RESET DATA SISTEM?': 'RESET SYSTEM DATA?',
            'Semua progres akan di-reset bersih ke awal (Level 1, 0 XP, 0 Gold, 0 Streak).': 'All progress will be reset cleanly to the beginning (Level 1, 0 XP, 0 Gold, 0 Streak).',
            'Nama Misi': 'Quest Name',
            'Tipe Progres': 'Progress Type',
            '☑️ Ceklis Biasa': '☑️ Standard Checkbox',
            '🔢 Count / Hitungan': '🔢 Counter',
            'Tipe Item': 'Item Type',
            'Deskripsi Singkat': 'Short Description',
            'TAMBAH KUTIPAN ORACLE': 'ADD ORACLE QUOTE',
            'Isi Kata Motivasi / Prinsip': 'Motivational Quote / Principle',
            'Nama Tokoh / Sumber': 'Author / Source Name',
            'GELAR & ACHIEVEMENT': 'TITLES & ACHIEVEMENTS',
            'Pilih gelar aktif untuk mendapatkan bonus pasif permanen:': 'Select an active title to gain permanent passive bonuses:',
            'TUTUP ROADMAP': 'CLOSE ROADMAP',
            'Lewati & Lanjut': 'Skip & Advance',
            'Simpan (+15 WIS)': 'Save (+15 WIS)',
            'PENGATURAN FONT': 'FONT SETTINGS',
            '✕ Tutup': '✕ Close',
            'Ukuran Teks Aplikasi': 'App Text Size',
            'Kecil': 'Small',
            'Normal': 'Normal',
            'Besar': 'Large',
            'Gaya Huruf Judul (RPG Style)': 'Heading Font Style (RPG Style)',
            'Tegas': 'Bold Tactical',
            '🌐 Bahasa Antarmuka (Language)': '🌐 Interface Language',
            'Daily Habit (Target Streak)': 'Daily Habits (Streak Goal)',
            'Rasio Masuk:': 'Income Ratio:',
            'Keluar:': 'Outflow:',
            'Job / Class Hunter': 'Hunter Job / Class',
            'Contoh: Shadow Monarch': 'Example: Shadow Monarch',
            '1. Hal yang disyukuri / pencapaian hari ini:': '1. What I am grateful for / today\'s achievement:',
            '2. Fokus evaluasi untuk besok:': '2. Focus for tomorrow\'s review:',
            'HUNTER PORTRAIT': 'HUNTER PORTRAIT',
            'HUNTER RANK ROADMAP': 'HUNTER RANK ROADMAP',
            '🇬🇧 English (Bahasa Inggris)': '🇬🇧 English',
            '🇯🇵 Japanese (Bahasa Jepang)': '🇯🇵 Japanese',
            'HUNTER BIOMETRIC GATE': 'HUNTER BIOMETRIC GATE',
            'Target': 'Goal',
            '🎲 BUKA PETI MISTERI (150 GOLD)': '🎲 OPEN MYSTERY CHEST (150 GOLD)'
        },
        ja: {
            '[ TAP FINGERPRINT UNTUK AWAKENING ]': '[ 指紋をタップして覚醒する ]',
            '[ TAP & TAHAN FINGERPRINT UNTUK AWAKENING ]': '[ 指紋を長押しして覚醒する ]',
            '[ MEMINDAI BIOMETRIK... TAHAN ]': '[ 生体認証中...そのまま押し続けてください ]',
            '[ AWAKENING CONFIRMED ]': '[ 覚醒を確認しました ]',
            'Jangan lepaskan sidik jari hingga verifikasi selesai': '認証が完了するまで指を離さないでください',
            'Pemindaian dibatalkan — tahan lagi untuk masuk': 'スキャンがキャンセルされました。もう一度長押ししてください',
            'Memuat antarmuka Hunter...': 'ハンターインターフェースを読み込んでいます...',
            'Memasuki antarmuka SYSTEM RPG...': 'SYSTEM RPGの画面に移動しています...',
            'Autentikasi Hunter diperlukan sebelum masuk ke Sistem': 'システムに入る前にハンター認証が必要です',
            'MEMINDAI BIOMETRIK HUNTER...': 'ハンター生体認証をスキャン中...',
            '✓ AKSES DITERIMA • WELCOME, HUNTER': '✓ アクセス承認 • ようこそ、ハンター',
            'Sinkronisasi Status & Quest Board...': 'ステータスとクエストボードを同期中...',
            'Hunter Interface': 'ハンターインターフェース',
            'Status': 'ステータス',
            'Quests': 'クエスト',
            'Dungeon': 'ダンジョン',
            'Shop': 'ショップ',
            'Treasury': '財務庫',
            '+ Kutipan': '+ 名言追加',
            '✨ Terima Petuah (+5 XP / +5 G)': '✨ 託宣を受け取る (+5 XP / +5 G)',
            '✓ Petuah Diterima Hari Ini': '✓ 本日の託宣は受取済み',
            'Ganti Title': '称号変更',
            'Lihat Semua': 'すべて見る',
            'Filter Tanggal Ini': 'この日付のみ表示',
            'Status Atribut': 'ステータス能力値',
            'Distribusi Atribut Hunter': 'ハンター能力値分布',
            'Distribusi Level Atribut': '能力値レベル分布',
            'Distribusi Level Atribut (All-Time)': '能力値レベル分布 (全期間)',
            'Skala Tier: 100': 'ティア基準: 100',
            'Habit Tracker & Riwayat': '習慣トラッカー＆履歴',
            'Tanggal Aktif Sistem': 'システム現在日付',
            'Hari Ini': '今日',
            'Klik kotak tanggal untuk cek riwayat': '日付マスをタップして履歴を確認',
            'Log Aktivitas Tanggal Ini': '本日のアクティビティログ',
            'Kontrol Sistem & Evaluasi Harian': 'システム制御＆日次評価',
            '🎯 Target Minimal Streak Harian': '🎯 毎日の最小ストリーク目標',
            'Atur persentase minimal Daily Quest selesai': 'デイリークエストの最小達成率を設定',
            'Evaluasi & Lanjut Hari': '評価して次の日へ',
            'Reminder Notifikasi Layar HP': 'スマホロック画面通知リマインダー',
            'NONAKTIF': '無効',
            'AKTIF': '有効',
            'Munculkan notifikasi pop-up di layar atas HP jika masih ada Daily Quest yang belum dikerjakan atau lupa buka SYSTEM RPG.': '未完了のデイリークエストがある場合やアプリを開き忘れた際に、スマホ画面上部にポップアップ通知を表示します。',
            '🌅 Pagi': '🌅 朝',
            '☀️ Siang': '☀️ 昼',
            '🌇 Sore': '🌇 夕方',
            '🌙 Malam': '🌙 夜',
            '⚡ Fleksibel': '⚡ いつでも',
            '🔔 Aktifkan Notifikasi': '🔔 通知を有効化',
            '🔕 Matikan Notifikasi': '🔕 通知をオフにする',
            'Tes Pop-up': 'ポップアップテスト',
            'Centang misi selesai (klik ulang untuk batalkan/undo)': '完了したクエストにチェック（再タップで取り消し）',
            'Preset Habit': '習慣プリセット',
            'Quest Baru': '新規クエスト',
            'Buat Misi Baru': '新規クエスト作成',
            'Nama Misi / Tugas': 'クエスト・タスク名',
            'Kategori': 'カテゴリー',
            'Waktu': '時間帯',
            'Atribut': '能力値',
            'Jadwal Hari Aktif': '実行曜日スケジュール',
            'Semua': 'すべて',
            'Sen': '月', 'Sel': '火', 'Rab': '水', 'Kam': '木', 'Jum': '金', 'Sab': '土', 'Min': '日',
            'Tipe Progres Misi': '進捗タイプ',
            '☑️ Ceklis Biasa (Sekali Selesai)': '☑️ 通常チェック（1回で完了）',
            '🔢 Count / Hitungan (Contoh: 20 Hal, 8 Gelas)': '🔢 カウント形式（例: 20ページ、水8杯）',
            'Target Angka': '目標回数',
            'Satuan': '単位',
            'Hadiah XP': '報酬XP',
            'Hadiah Gold': '報酬ゴールド',
            'TAMBAHKAN KE QUEST BOARD': 'クエストボードに追加',
            '🕒 Semua Waktu': '🕒 全時間帯',
            'Aktif (Belum)': '進行中（未完了）',
            'Selesai': '完了',
            '📅 Jadwal Hari Ini': '📅 今日の予定',
            '🗓️ Semua Jadwal': '🗓️ 全スケジュール',
            'MASUKI DUNGEON': 'ダンジョンに入る',
            'MENYERAH (-10 HP)': '諦める (-10 HP)',
            'Set Waktu': '時間設定',
            '🎯 Tautkan Quest Fokus (Opsional — Auto-Selesai saat Clear)': '🎯 集中クエスト連携（任意 — クリア時に自動完了）',
            '-- Fokus Umum (+INT saja) --': '-- 通常集中 (+INTのみ) --',
            'Ambient Fokus': '集中環境音',
            'Mode: Hening': 'モード: 無音',
            'Mode: Dark Synth': 'モード: ダークシンセ',
            'Mode: Suara Hujan': 'モード: 雨音',
            '🔇 Hening': '🔇 無音',
            '🌧️ Suara Hujan': '🌧️ 雨音',
            'Baca PDF materi belajar/buku sambil Dungeon Raid berjalan': 'ダンジョン攻略中に学習教材や書籍のPDFを閲覧',
            '📂 Buka PDF': '📂 PDFを開く',
            'ANIME LOFI RADIO': 'アニメ Lo-Fi ラジオ',
            'Siap menemani fokus Dungeon • Offline Synth': 'ダンジョン集中をサポート • オフライン音源',
            '▶ Putar Anime Lofi': '▶ アニメLo-Fi再生',
            '⏸ Jeda Anime Lofi': '⏸ アニメLo-Fi一時停止',
            "Shalat Subuh": "ファジュル礼拝",
            "Dzikir Pagi": "朝のズィクル",
            "Baca Al-Qur'an 2 halaman beserta artinya": "クルアーンを訳とともに2ページ読む",
            "Latihan bahasa asing 10 menit": "外国語を10分練習する",
            "Pelajari 5 kosakata atau selesaikan 1 kuis di Hunter Academy": "Hunter Academyで単語5つまたはクイズ1回",
            "Latihan kemampuan kognitif 5 menit": "認知トレーニングを5分行う",
            "Latihan 10 soal Hiragana atau Katakana di Hunter Academy": "Hunter Academyでひらがな・カタカナを10問練習する",
            "Baca buku 10 menit": "本を10分読む",
            "Rapikan kamar 5 menit": "部屋を5分片付ける",
            "Latihan kekuatan 3 set": "筋力トレーニング3セット",
            "Olahraga atau berjalan 10 menit": "運動または散歩を10分行う",
            "Belajar bahasa Jepang 1 materi": "日本語を1課学ぶ",
            "Belajar bahasa Inggris 1 materi": "英語を1課学ぶ",
            "Dengarkan materi pengembangan diri 10 menit": "自己成長の教材を10分聞く",
            "Latihan listening bahasa Inggris 10 menit": "英語の聞き取りを10分練習する",
            "Latihan berbicara bahasa asing 5 menit": "外国語の会話を5分練習する",
            "Belajar persiapan karier 25 menit": "キャリア準備を25分行う",
            "Latihan kekuatan sore 3 set": "夕方の筋力トレーニング3セット",
            "Plank 30 detik dan sit-up 10 kali": "プランク30秒と腹筋10回",
            "Tulis refleksi Hunter Journal 5 menit": "Hunter Journalで5分振り返る",
            "Skincare moisturizer dan sunscreen": "保湿剤と日焼け止め",
            "Shalat Jumat": "金曜礼拝",
            "Baca Alquran dan Artinya": "クルアーンとその意味を読む",
            "Duolingo, Airlearn, Elevate": "Duolingo、Airlearn、Elevateで学習",
            "Volingo": "Volingoで学習",
            "Neuronation": "Neuronationで脳トレ",
            "Tulis latihan hiragana katakan": "ひらがな・カタカナの書き取り練習",
            "Baca buku": "読書",
            "Minum air putih": "水を飲む",
            "Rapih rapih": "部屋を片付ける",
            "Plank 1 menit dan Push Up 10x": "プランク1分・腕立て伏せ10回",
            "Angkat beban": "筋力トレーニング",
            "Olahraga, senam, jalan atau aktivitas yang mengeluarkan keringat minimal 10 menit": "運動・体操・散歩など、汗をかく活動を最低10分行う",
            "Belajar bahasa jepang 1 bab volingo": "Volingoで日本語を1課勉強する",
            "Belajar bahasa inggris 1 bab volingo": "Volingoで英語を1課勉強する",
            "Sarapan": "朝食",
            "Mandi pagi": "朝のシャワー",
            "Skincare mosturizer dan sunscreen": "朝のスキンケア（保湿・日焼け止め）",
            "Podcast self improvement": "自己啓発のポッドキャストを聴く",
            "Shalat Zuhur": "ズフル礼拝",
            "Makan siang": "昼食",
            "YouTube podcast english": "YouTubeで英語のポッドキャストを聴く",
            "Brainstorm dengan chatgpt, latihan berbicara bahasa inggris atau jepang": "ChatGPTとアイデアを出し合い、英語または日本語の会話を練習する",
            "Belajar persiapan karir": "キャリアに向けた学習",
            "Shalat Ashar": "アスル礼拝",
            "Dzikir sore": "夕方のズィクル",
            "Angkat beban sore": "夕方の筋力トレーニング",
            "Mandi sore": "夕方のシャワー",
            "Shalat Magrib": "マグリブ礼拝",
            "Makan malam": "夕食",
            "Shalat Isya": "イシャー礼拝",
            "No sugar": "砂糖を控える",
            "Plank sit-up": "プランク・腹筋運動",
            "Gosok gigi facial wash moisturizer": "歯磨き・洗顔・保湿",
            '🎵 MP3 HP': '🎵 端末MP3',
            '＋ Impor Musik MP3': '＋ MP3音楽を追加',
            'ANCIENT GRIMOIRE // PDF READER': '古代の魔導書 // PDFリーダー',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan 🔖 Tandai Hal Ini.': '端末から .PDF ファイルを選択して集中タイマー中に閲覧できます。🔖 このページを保存 を押すと最後のページが自動保存されます。',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan 🔖 Tandai Hal Ini.': '端末から .PDF ファイルを選択して集中タイマー中に閲覧できます。🔖 このページを保存 を押すと最後のページが自動保存されます。',

            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan': '',
            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan': '',
            'Belum ada file PDF dibuka': 'PDFファイルがまだ開かれていません',
            'Ketuk tombol "Buka PDF" di atas untuk memilih materi bacaan': '上の「PDFを開く」をタップして教材を選択してください',
            '🔖 Bookmark Tersimpan (Per Judul File)': '🔖 保存済みブックマーク（ファイル別）',
            'Belum ada bookmark tersimpan.': '保存されたブックマークはありません。',
            '🔖 Tandai Hal Ini': '🔖 このページを保存',
            'Tukarkan Gold dengan Potion atau Reward Dunia Nyata': 'ゴールドをポーションや現実のご褒美と交換',
            'Item Baru': '新規アイテム',
            'Tambah Item / Reward': 'アイテム・報酬追加',
            'Nama Item / Reward': 'アイテム・報酬名',
            'Harga (Gold)': '価格 (ゴールド)',
            'Efek Item': 'アイテム効果',
            'SIMPAN KE SHOP': 'ショップに保存',
            'ARMORY / TEMPORARY RELICS': 'アーモリー / 一時レリック',
            'Slot Kosong': '空きスロット',
            '🎁 Potion & Real-World Rewards': '🎁 ポーション＆現実の報酬',
            'Konsumsi & Hadiah Nyata': '消費アイテム＆現実のご褒美',
            'Relic bersifat sementara (aktif 24 jam sejak dibeli) • Maks 3 slot aktif': 'レリックは一時効果（購入から24時間有効）• 最大3スロット装備可能',
            'Belum ada Relic terpasang. Pasang Relic di bawah untuk mengaktifkan efek pasif!': 'レリック未装備。下のレリックを装備してパッシブ効果を発動しよう！',
            'Belum ada Relic aktif. Beli Relic (durasi 24 jam) di bawah untuk mengaktifkan efek sementara!': '有効なレリックはありません。下でレリック（24時間有効）を購入してバフを発動！',
            '[24 Jam] +15% EXP & +10% INT Stat XP dari semua aktivitas': '[24時間] 全アクティビティの獲得EXP +15% & INT経験値 +10%',
            '[24 Jam] +12% EXP & +15% INT/WIS Stat XP saat belajar & fokus': '[24時間] 学習・集中時の獲得EXP +12% & INT/WIS経験値 +15%',
            '[24 Jam] +25% STR Stat XP & +10 Max HP Sementara': '[24時間] STR経験値 +25% & 一時的な最大HP +10',
            '[24 Jam] +20% Gold dari semua Quest & Dungeon +15% CHR Stat XP': '[24時間] 全クエスト＆ダンジョンの獲得ゴールド +20% & CHR経験値 +15%',
            'Uji keberuntungan: XP, HP, Streak Shield, atau Jackpot Gold!': '運試し：XP、HP、ストリークシールド、またはゴールド大当たり！',
            '🎲 BUKA PETI MISTERI (100 GOLD)': '🎲 ミステリーチェストを開ける (100 GOLD)',
            'Riwayat Redeem': '交換履歴',
            'Belum ada reward yang di-redeem.': 'まだ交換された報酬はありません。',
            'Hapus Semua': 'すべて削除',
            'Beli': '購入',
            'MAKS': '上限',
            'Aktif': '装備中',
            'Pakai': '装備する',
            'Terkunci': '未開放',
            'Catat arus kas & kalkulator jajan (+10 XP & +10 WIS XP, maks 3x/hari)': '収支記録＆お小遣い電卓（+10 XP & +10 WIS XP、1日3回まで）',
            '🧮 Kalkulator Jajan & Belanja': '🧮 買い物・出費電卓',
            '✓ PAKAI NOMINAL': '✓ 金額を反映',
            '💸 Catat Transaksi Keuangan': '💸 収支取引を記録',
            'Jenis Arus Kas': '収支タイプ',
            '📤 Pengeluaran (-)': '📤 支出 (-)',
            '📥 Pemasukan (+)': '📥 収入 (+)',
            '💼 Gaji / Honor': '💼 給与・報酬',
            '🎁 Bonus / Hadiah': '🎁 ボーナス・賞与',
            '📈 Usaha / Freelance': '📈 事業・フリーランス',
            '💰 Pemasukan Lain': '💰 その他の収入',
            'Tanggal': '日付',
            'Nominal (Rp)': '金額 (Rp)',
            'Catatan / Keterangan': 'メモ・詳細',
            'SIMPAN TRANSAKSI (+10 XP & +10 WIS)': '取引を保存 (+10 XP & +10 WIS)',
            '📊 Dashboard Arus Kas': '📊 キャッシュフローダッシュボード',
            'Harian': '日次',
            'Bulanan': '月次',
            'Tahunan': '年次',
            'Filter Tanggal:': '日付フィルター:',
            'Filter Bulan:': '月フィルター:',
            'Filter Tahun:': '年フィルター:',
            'Pemasukan': '収入',
            'Pengeluaran': '支出',
            'Selisih Bersih': '純収支差額',
            'Rincian Pengeluaran per Kategori': 'カテゴリー別支出内訳',
            'Belum ada pengeluaran pada periode ini.': 'この期間の支出はありません。',
            'Daftar Transaksi Periode Ini': 'この期間の取引一覧',
            'Tidak ada transaksi pada periode ini.': 'この期間の取引はありません。',
            'Membuka Peti...': 'チェスト開封中...',
            'Membuka Peti Misteri...': 'ミステリーチェスト開封中...',
            'Sistem sedang mengacak hadiah keberuntunganmu...': 'システムが幸運の報酬を抽選中...',
            'KLAIM HADIAH': '報酬を受け取る',
            'TERIMA KEKUATAN': '力を受け入れる',
            'LAPORAN HARIAN': '日次レポート',
            'MENGERTI': '了解',
            'Pilih 6 Avatar Cyber-Fantasy atau unggah foto dari galeri HP': '6種類のサイバーファンタジーアバターから選択、または端末から写真をアップロード',
            '📷 Foto Pribadi / Galeri HP': '📷 個人写真 / スマホギャラリー',
            'Otomatis dikompres (160×160px) agar ringan di localStorage': '保存容量を節約するため自動圧縮 (160×160px)',
            '📁 Pilih Foto dari Galeri': '📁 ギャラリーから写真を選択',
            'SELESAI': '完了',
            'PROFIL HUNTER': 'ハンタープロフィール',
            'Nama Hunter': 'ハンター名',
            'Batal': 'キャンセル',
            'Simpan': '保存',
            'RESET DATA SISTEM?': 'システムデータを初期化しますか？',
            'Semua progres akan di-reset bersih ke awal (Level 1, 0 XP, 0 Gold, 0 Streak).': 'すべての進行状況が初期状態（レベル1、0 XP、0 Gold、0 ストリーク）にリセットされます。',
            'Nama Misi': 'クエスト名',
            'Tipe Progres': '進捗タイプ',
            '☑️ Ceklis Biasa': '☑️ 通常チェック',
            '🔢 Count / Hitungan': '🔢 カウント形式',
            'Tipe Item': 'アイテムタイプ',
            'Deskripsi Singkat': '簡単な説明',
            'TAMBAH KUTIPAN ORACLE': '託宣の名言を追加',
            'Isi Kata Motivasi / Prinsip': 'モチベーション・格言の内容',
            'Nama Tokoh / Sumber': '著者・出典名',
            'GELAR & ACHIEVEMENT': '称号＆実績',
            'Pilih gelar aktif untuk mendapatkan bonus pasif permanen:': '有効な称号を選択して永続パッシブボーナスを獲得：',
            'TUTUP ROADMAP': 'ロードマップを閉じる',
            'Lewati & Lanjut': 'スキップして次へ',
            'Simpan (+15 WIS)': '保存 (+15 WIS)',
            'PENGATURAN FONT': 'フォント設定',
            '✕ Tutup': '✕ 閉じる',
            'Ukuran Teks Aplikasi': 'アプリ文字サイズ',
            'Kecil': '小',
            'Normal': '標準',
            'Besar': '大',
            'Gaya Huruf Judul (RPG Style)': '見出しフォントスタイル',
            'Tegas': 'ボールド',
            '🌐 Bahasa Antarmuka (Language)': '🌐 表示言語 (Language)',
            'Daily Habit (Target Streak)': '毎日の習慣（ストリーク目標）',
            'Rasio Masuk:': '収入比率:',
            'Keluar:': '支出:',
            'Job / Class Hunter': 'ハンターの職業／クラス',
            'Contoh: Shadow Monarch': '例：シャドウ・モナーク',
            '1. Hal yang disyukuri / pencapaian hari ini:': '1. 感謝したこと／今日の達成:',
            '2. Fokus evaluasi untuk besok:': '2. 明日の振り返りポイント:',
            'HUNTER PORTRAIT': 'ハンターポートレート',
            'HUNTER RANK ROADMAP': 'ハンターランク進行表',
            '🇬🇧 English (Bahasa Inggris)': '🇬🇧 英語',
            '🇯🇵 Japanese (Bahasa Jepang)': '🇯🇵 日本語',
            'HUNTER BIOMETRIC GATE': 'ハンター生体認証ゲート',
            'Target': '目標',
            '🎲 BUKA PETI MISTERI (150 GOLD)': '🎲 ミステリーチェストを開く (150 GOLD)'
        }
    };

    const HTML_BLOCK_RULES = {
        en: [
            {
                match: 'Riwayat (',
                getHtml: (el) => {
                    const count = el.querySelector('#header-redeem-count')?.textContent || '0';
                    return `History (<span id="header-redeem-count">${count}</span>)`;
                }
            },
            {
                match: '✦ Buff Sementara Aktif:',
                getHtml: (el) => {
                    const rest = el.innerHTML.replace(/^[\s\S]*?<\/span>/i, '');
                    return `<span style="color: #34d399; font-weight: 700;">✦ Active Temporary Buffs:</span>${rest}`;
                }
            },
            {
                match: 'Ganti Title (',
                getHtml: (el) => {
                    const count = el.querySelector('#unlocked-titles-count')?.textContent || '1';
                    const total = el.querySelector('#total-titles-count')?.textContent || String(TITLES_CATALOG.length);
                    return `Switch Title (<span id="unlocked-titles-count">${count}</span>/<span id="total-titles-count">${total}</span>)`;
                }
            },
            {
                match: 'Evaluasi misi pada tanggal terpilih lalu lanjut ke hari berikutnya.',
                getHtml: (el) => {
                    const pct = el.querySelector('#eval-threshold-label')?.textContent || '80% Daily Quest';
                    return `Evaluate quests on the selected date and advance to the next day. Safe target is at least <span id="eval-threshold-label" style="color: #67e8f9; font-weight: 700;">${pct}</span> completed. If below target, HP decreases &amp; Streak resets (unless protected by a Shield)!`;
                }
            },
            {
                match: 'Masuki gerbang fokus. Layar otomatis tetap menyala',
                html: 'Enter the focus gate. Screen automatically stays awake &amp; do not surrender before time runs out to claim <span style="color: #67e8f9;">+INT</span>, <span style="color: #67e8f9;">XP</span>, and <span style="color: #fcd34d;">Gold</span>!'
            },
            {
                match: 'Pilih file',
                subMatch: 'timer fokus berjalan',
                html: 'Select a <span style="color: #d8b4fe; font-weight: 700;">.PDF</span> file from your phone to read while the focus timer runs. The last page is saved automatically when you tap <span style="color: #fcd34d; font-weight: 700;">🔖 Bookmark Page</span>.'
            },
            {
                match: 'Common (50%):',
                subMatch: 'Legendary (5%):',
                html: '<span style="color: #94a3b8; font-weight: 700;">Common (50%):</span> +35 XP / +20% HP • <span style="color: #38bdf8; font-weight: 700;">Rare (30%):</span> +80 XP / +120 G • <span style="color: #c084fc; font-weight: 700;">Epic (15%):</span> +1 Streak Shield • <span style="color: #fbbf24; font-weight: 700;">Legendary (5%):</span> Jackpot 300 G + Full HP!'
            },
            {
                match: 'Isi refleksi singkat sebelum menutup hari',
                html: 'Write a short reflection before closing the day to earn a bonus <span style="color: #c084fc; font-weight: 700;">+15 WIS XP</span> (optional):'
            },
            {
                match: 'Naikkan Level Hunter untuk membuka tingkatan Rank baru',
                html: 'Increase your Hunter Level to unlock new Rank tiers and automatically gain <span style="color: #fcd34d; font-weight: 600;">Passive Multiplier Bonuses</span>:'
            }
        ],
        ja: [
            {
                match: 'Riwayat (',
                getHtml: (el) => {
                    const count = el.querySelector('#header-redeem-count')?.textContent || '0';
                    return `履歴 (<span id="header-redeem-count">${count}</span>)`;
                }
            },
            {
                match: '✦ Buff Sementara Aktif:',
                getHtml: (el) => {
                    const rest = el.innerHTML.replace(/^[\s\S]*?<\/span>/i, '');
                    return `<span style="color: #34d399; font-weight: 700;">✦ 有効な一時バフ:</span>${rest}`;
                }
            },
            {
                match: 'Ganti Title (',
                getHtml: (el) => {
                    const count = el.querySelector('#unlocked-titles-count')?.textContent || '1';
                    const total = el.querySelector('#total-titles-count')?.textContent || String(TITLES_CATALOG.length);
                    return `称号変更 (<span id="unlocked-titles-count">${count}</span>/<span id="total-titles-count">${total}</span>)`;
                }
            },
            {
                match: 'Evaluasi misi pada tanggal terpilih lalu lanjut ke hari berikutnya.',
                getHtml: (el) => {
                    const pct = el.querySelector('#eval-threshold-label')?.textContent || '80% Daily Quest';
                    return `選択した日付のクエストを評価し、次の日へ進みます。安全ラインは <span id="eval-threshold-label" style="color: #67e8f9; font-weight: 700;">${pct}</span> 以上の完了です。目標未満の場合、シールドがない限りHPが減少しストリークがリセットされます！`;
                }
            },
            {
                match: 'Masuki gerbang fokus. Layar otomatis tetap menyala',
                html: '集中のゲートへ入ろう。画面は自動的に点灯し続けます。時間切れ前に諦めずにクリアして <span style="color: #67e8f9;">+INT</span>、<span style="color: #67e8f9;">XP</span>、<span style="color: #fcd34d;">ゴールド</span> を獲得しよう！'
            },
            {
                match: 'Pilih file',
                subMatch: 'timer fokus berjalan',
                html: '端末から <span style="color: #d8b4fe; font-weight: 700;">.PDF</span> ファイルを選択して集中タイマー中に閲覧できます。<span style="color: #fcd34d; font-weight: 700;">🔖 このページを保存</span> を押すと最後のページが自動保存されます。'
            },
            {
                match: 'Common (50%):',
                subMatch: 'Legendary (5%):',
                html: '<span style="color: #94a3b8; font-weight: 700;">コモン (50%):</span> +35 XP / +20% HP • <span style="color: #38bdf8; font-weight: 700;">レア (30%):</span> +80 XP / +120 G • <span style="color: #c084fc; font-weight: 700;">エピック (15%):</span> +1 シールド • <span style="color: #fbbf24; font-weight: 700;">レジェンド (5%):</span> 大当たり 300 G + HP全快！'
            },
            {
                match: 'Isi refleksi singkat sebelum menutup hari',
                html: '1日を締めくくる前に短い振り返りを記入すると、ボーナス <span style="color: #c084fc; font-weight: 700;">+15 WIS XP</span> を獲得できます（任意）：'
            },
            {
                match: 'Naikkan Level Hunter untuk membuka tingkatan Rank baru',
                html: 'ハンターレベルを上げて新しいランクを開放し、<span style="color: #fcd34d; font-weight: 600;">パッシブ倍率ボーナス</span> を自動獲得しよう：'
            }
        ]
    };

 const PATTERN_RULES = {
        en: [
            { regex: /\((\d+)\s*Jam\)/gi, replace: '($1h)' },
            { regex: /(\d+)\s*G\s*\/\s*24j/gi, replace: '$1 G / 24h' },
            { regex: /⏳\s*Sisa\s*(\d+)j\s*(\d+)m/gi, replace: '⏳ $1h $2m left' },
            { regex: /⏳\s*Sisa\s*(\d+)m/gi, replace: '⏳ $1m left' },
            { regex: /Aktif\s*\((\d+)j\s*(\d+)m\)/gi, replace: 'Active ($1h $2m)' },
            { regex: /Aktif\s*\((\d+)m\)/gi, replace: 'Active ($1m)' },
            { regex: /Pasang\s*\((\d+)j\s*(\d+)m\)/gi, replace: 'Equip ($1h $2m)' },
            { regex: /Pasang\s*\((\d+)m\)/gi, replace: 'Equip ($1m)' },
            { regex: /(\d+)\s*\/\s*3\s*Slot/gi, replace: '$1 / 3 Slots' },
            { regex: /Distribusi Level Atribut \(All-Time\)/gi, replace: 'Attribute Level Distribution (All-Time)' },
            { regex: /Distribusi Level Atribut/gi, replace: 'Attribute Level Distribution' },
            { regex: /Distribusi Atribut Hunter/gi, replace: 'Hunter Attribute Distribution' },
            { regex: /Evaluasi\s*(&|dan)\s*Lanjut Hari/gi, replace: 'Evaluate $1 Advance Day' },
            { regex: /Matikan Notifikasi/gi, replace: 'Disable Notifications' },
            { regex: /Aktifkan Notifikasi/gi, replace: 'Enable Notifications' },
            { regex: /Dashboard Arus Kas/gi, replace: 'Cashflow Dashboard' },
            { regex: /Kategori Pengeluaran/gi, replace: 'Expense Category' },
            { regex: /Kategori Pemasukan/gi, replace: 'Income Category' },
            { regex: /Selisih Bersih/gi, replace: 'Net Difference' },
            { regex: /Rasio Masuk:/gi, replace: 'Income Ratio:' },
            { regex: /Keluar:/gi, replace: 'Expense:' },
            { regex: /Bonus RPG:\s*(\d+\/\d+)\s*Hari Ini/gi, replace: 'RPG Bonus: $1 Today' },
            { regex: /(\d+)\s*Level lagi menuju/gi, replace: '$1 Levels left until' },
            { regex: /Daily Habit \(Target Streak\s*([≥>=]+)\s*(\d+%)\)/gi, replace: 'Daily Habit (Streak Target $1 $2)' },
            { regex: /Riwayat\s*\((\d+)\)/gi, replace: 'History ($1)' },
            { regex: /(\d+)x\s*Klaim/gi, replace: '$1x Claimed' },
            { regex: /(\d+)\s*Selesai/gi, replace: '$1 Completed' },
            { regex: /(\d+)\s*Hari\b/gi, replace: '$1 Days' },
            { regex: /(\d+(?:\.\d+)?)\s*Jam\b/gi, replace: '$1 Hours' },
            { regex: /Rate Minggu Ini/gi, replace: 'This Week Rate' },
            { regex: /Pasif:\s*\+(\d+)\s*Max HP\s*\(Fisik & Vitality\)/gi, replace: 'Passive: +$1 Max HP (Physical & Vitality)' },
            { regex: /Pasif:\s*\+(\d+(?:\.\d+)?%)\s*XP\s*\(Belajar & Fokus\)/gi, replace: 'Passive: +$1 XP (Study & Focus)' },
            { regex: /Pasif:\s*-(\d+(?:\.\d+)?%)\s*Damage Penalti\s*\(Mindfulness\)/gi, replace: 'Passive: -$1 Penalty Damage (Mindfulness)' },
            { regex: /Pasif:\s*Diskon Shop\s*(\d+%)\s*\(Relasi & Sosial\)/gi, replace: 'Passive: $1 Shop Discount (Relations & Social)' },
            { regex: /Ganti Title\s*\(/gi, replace: 'Switch Title (' },
            { regex: /📊 Progres:/gi, replace: '📊 Progress:' },
            { regex: /Syarat:/gi, replace: 'Requirement:' },
            { regex: /Efek:/gi, replace: 'Effect:' },
            { regex: /\bSemua\b/g, replace: 'All' },
            { regex: /\bPemasukan\b/g, replace: 'Income' },
            { regex: /\bPengeluaran\b/g, replace: 'Expense' },
            { regex: /\bNominal\b/g, replace: 'Amount' },

            // --- TAMBAHAN BARU: TREASURY & PDF READER ---
            { regex: /Makan & Jajan/g, replace: 'Food & Snacks' },
            { regex: /Transportasi/g, replace: 'Transportation' },
            { regex: /Belanja & Kebutuhan/g, replace: 'Shopping & Essentials' },
            { regex: /Tagihan & Kuota/g, replace: 'Bills & Mobile Data' },
            { regex: /Edukasi & Buku/g, replace: 'Education & Books' },
            { regex: /Hiburan/g, replace: 'Entertainment' },
            { regex: /Kesehatan/g, replace: 'Health' },
            { regex: /Lainnya/g, replace: 'Others' },
            { regex: /Gaji \/ Honor/g, replace: 'Salary / Wages' },
            { regex: /Bonus \/ Hadiah/g, replace: 'Bonus / Gift' },
            { regex: /Usaha \/ Freelance/g, replace: 'Business / Freelance' },
            { regex: /Pemasukan Lain/g, replace: 'Other Income' },
            { regex: /Filter Tanggal:/g, replace: 'Filter Date:' },
            { regex: /Filter Bulan:/g, replace: 'Filter Month:' },
            { regex: /Filter Tahun:/g, replace: 'Filter Year:' },
            { regex: /Belum ada pengeluaran pada periode ini\./g, replace: 'No expenses in this period yet.' },
            { regex: /Tidak ada transaksi pada periode ini\./g, replace: 'No transactions in this period.' },
            { regex: /Belum ada file PDF dibuka/g, replace: 'No PDF file opened yet' },
            { regex: /Ketuk tombol "Buka PDF" di atas untuk memilih materi bacaan/g, replace: 'Tap "Open PDF" above to select reading material' },
            { regex: /\bHal\s+(\d+)\s*\/\s*(\d+)/gi, replace: 'Page $1 / $2' }
        ],
        ja: [
            { regex: /\((\d+)\s*Jam\)/gi, replace: '($1時間)' },
            { regex: /(\d+)\s*G\s*\/\s*24j/gi, replace: '$1 G / 24時間' },
            { regex: /⏳\s*Sisa\s*(\d+)j\s*(\d+)m/gi, replace: '⏳ 残り $1時間$2分' },
            { regex: /⏳\s*Sisa\s*(\d+)m/gi, replace: '⏳ 残り $1分' },
            { regex: /Aktif\s*\((\d+)j\s*(\d+)m\)/gi, replace: '装備中 ($1時間$2分)' },
            { regex: /Aktif\s*\((\d+)m\)/gi, replace: '装備中 ($1分)' },
            { regex: /Pasang\s*\((\d+)j\s*(\d+)m\)/gi, replace: '装備する ($1時間$2分)' },
            { regex: /Pasang\s*\((\d+)m\)/gi, replace: '装備する ($1分)' },
            { regex: /(\d+)\s*\/\s*3\s*Slot/gi, replace: '$1 / 3 スロット' },
            { regex: /Distribusi Level Atribut \(All-Time\)/gi, replace: '能力値レベル分布 (全期間)' },
            { regex: /Distribusi Level Atribut/gi, replace: '能力値レベル分布' },
            { regex: /Distribusi Atribut Hunter/gi, replace: 'ハンター能力値分布' },
            { regex: /Evaluasi\s*(&|dan)\s*Lanjut Hari/gi, replace: '評価して次の日へ' },
            { regex: /Matikan Notifikasi/gi, replace: '通知をオフにする' },
            { regex: /Aktifkan Notifikasi/gi, replace: '通知を有効化' },
            { regex: /Dashboard Arus Kas/gi, replace: 'キャッシュフローダッシュボード' },
            { regex: /Kategori Pengeluaran/gi, replace: '支出カテゴリー' },
            { regex: /Kategori Pemasukan/gi, replace: '収入カテゴリー' },
            { regex: /Selisih Bersih/gi, replace: '純収支差額' },
            { regex: /Rasio Masuk:/gi, replace: '収入比率:' },
            { regex: /Keluar:/gi, replace: '支出:' },
            { regex: /Bonus RPG:\s*(\d+\/\d+)\s*Hari Ini/gi, replace: 'RPGボーナス: 本日 $1' },
            { regex: /(\d+)\s*Level lagi menuju/gi, replace: '次のランクまであと $1 レベル' },
            { regex: /Daily Habit \(Target Streak\s*([≥>=]+)\s*(\d+%)\)/gi, replace: 'デイリー習慣 (ストリーク目標 $1 $2)' },
            { regex: /Riwayat\s*\((\d+)\)/gi, replace: '履歴 ($1)' },
            { regex: /(\d+)x\s*Klaim/gi, replace: '$1回 交換済み' },
            { regex: /(\d+)\s*Selesai/gi, replace: '$1件 完了' },
            { regex: /(\d+)\s*Hari\b/gi, replace: '$1日' },
            { regex: /(\d+(?:\.\d+)?)\s*Jam\b/gi, replace: '$1時間' },
            { regex: /Rate Minggu Ini/gi, replace: '今週の達成率' },
            { regex: /Pasif:\s*\+(\d+)\s*Max HP\s*\(Fisik & Vitality\)/gi, replace: 'パッシブ: 最大HP +$1 (体力・生命力)' },
            { regex: /Pasif:\s*\+(\d+(?:\.\d+)?%)\s*XP\s*\(Belajar & Fokus\)/gi, replace: 'パッシブ: 獲得XP +$1 (学習・集中)' },
            { regex: /Pasif:\s*-(\d+(?:\.\d+)?%)\s*Damage Penalti\s*\(Mindfulness\)/gi, replace: 'パッシブ: ペナルティ軽減 -$1 (精神・規律)' },
            { regex: /Pasif:\s*Diskon Shop\s*(\d+%)\s*\(Relasi & Sosial\)/gi, replace: 'パッシブ: ショップ割引 $1 (社交・魅力)' },
            { regex: /Ganti Title\s*\(/gi, replace: '称号変更 (' },
            { regex: /📊 Progres:/gi, replace: '📊 進捗:' },
            { regex: /Syarat:/gi, replace: '条件:' },
            { regex: /Efek:/gi, replace: '効果:' },
            { regex: /\bSemua\b/g, replace: 'すべて' },
            { regex: /\bPemasukan\b/g, replace: '収入' },
            { regex: /\bPengeluaran\b/g, replace: '支出' },
            { regex: /\bNominal\b/g, replace: '金額' },

            // --- TAMBAHAN BARU: TREASURY & PDF READER ---
            { regex: /Makan & Jajan/g, replace: '食事・おやつ' },
            { regex: /Transportasi/g, replace: '交通費' },
            { regex: /Belanja & Kebutuhan/g, replace: '買い物・日用品' },
            { regex: /Tagihan & Kuota/g, replace: '公共料金・通信費' },
            { regex: /Edukasi & Buku/g, replace: '教育・書籍' },
            { regex: /Hiburan/g, replace: '娯楽・エンタメ' },
            { regex: /Kesehatan/g, replace: '健康・医療' },
            { regex: /Lainnya/g, replace: 'その他' },
            { regex: /Gaji \/ Honor/g, replace: '給与・報酬' },
            { regex: /Bonus \/ Hadiah/g, replace: 'ボーナス・賞与' },
            { regex: /Usaha \/ Freelance/g, replace: '事業・フリーランス' },
            { regex: /Pemasukan Lain/g, replace: 'その他の収入' },
            { regex: /Filter Tanggal:/g, replace: '日付フィルター:' },
            { regex: /Filter Bulan:/g, replace: '月フィルター:' },
            { regex: /Filter Tahun:/g, replace: '年フィルター:' },
            { regex: /Belum ada pengeluaran pada periode ini\./g, replace: 'この期間の支出はまだありません。' },
            { regex: /Tidak ada transaksi pada periode ini\./g, replace: 'この期間の取引はありません。' },
            { regex: /Belum ada file PDF dibuka/g, replace: 'PDFファイルがまだ開かれていません' },
            { regex: /Ketuk tombol "Buka PDF" di atas untuk memilih materi bacaan/g, replace: '上の「PDFを開く」をタップして教材を選択してください' },
            { regex: /\bHal\s+(\d+)\s*\/\s*(\d+)/gi, replace: '$1 / $2 ページ' }
        ]
    };
    const REVERSE_MAP = {};
    Object.entries(DICTIONARY).forEach(([lang, entries]) => {
        Object.entries(entries).forEach(([idText, translatedText]) => {
            REVERSE_MAP[translatedText] = idText;
            REVERSE_MAP[idText] = idText;
        });
    });

    const SORTED_DICT_KEYS = {
        en: Object.keys(DICTIONARY.en).sort((a, b) => b.length - a.length),
        ja: Object.keys(DICTIONARY.ja).sort((a, b) => b.length - a.length)
    };

    const ORIGINAL_TEXT_MAP = new WeakMap();
    const TRANSLATED_CACHE = {
        id: new Map(),
        en: new Map(),
        ja: new Map()
    };
    const NO_LETTER_RE = /^[^A-Za-z\u3040-\u30ff\u4e00-\u9faf]+$/;

    function getCurrentLang() {
        const stored = localStorage.getItem(LANG_KEY_PRIMARY) || localStorage.getItem(LANG_KEY_LEGACY) || (typeof gameState !== 'undefined' && gameState.language) || 'en';
        return ['id', 'en', 'ja'].includes(stored) ? stored : 'id';
    }

    function translateString(rawText, targetLang) {
        if (!rawText || typeof rawText !== 'string') return rawText;
        if (rawText.length > 600) return rawText;
        const trimmed = rawText.trim();
        if (!trimmed || NO_LETTER_RE.test(trimmed)) return rawText;

        const cache = TRANSLATED_CACHE[targetLang];
        if (cache && cache.has(rawText)) {
            return cache.get(rawText);
        }

        const baseIdKey = REVERSE_MAP[trimmed];
        if (baseIdKey) {
            const translated = targetLang === 'id'
                ? baseIdKey
                : (DICTIONARY[targetLang] && DICTIONARY[targetLang][baseIdKey]) || baseIdKey;
            const out = rawText.replace(trimmed, translated);
            if (cache) cache.set(rawText, out);
            return out;
        }

        if (targetLang === 'id') {
            if (cache) cache.set(rawText, rawText);
            return rawText;
        }

        let result = rawText;
        const rules = PATTERN_RULES[targetLang] || [];
        for (let i = 0; i < rules.length; i++) {
            const rule = rules[i];
            if (rule.regex.test(result)) {
                rule.regex.lastIndex = 0;
                result = result.replace(rule.regex, rule.replace);
            }
        }

        if (DICTIONARY[targetLang] && SORTED_DICT_KEYS[targetLang]) {
            const keys = SORTED_DICT_KEYS[targetLang];
            for (let i = 0; i < keys.length; i++) {
                const idPhrase = keys[i];
                if (idPhrase.length >= 4 && result.indexOf(idPhrase) !== -1) {
                    result = result.split(idPhrase).join(DICTIONARY[targetLang][idPhrase]);
                }
            }
        }

        if (cache) cache.set(rawText, result);
        return result;
    }

    function translateMixedHtmlBlocks(rootElement, targetLang) {
        if (!rootElement || !rootElement.querySelectorAll) return;
        const blocks = rootElement.querySelectorAll('p, button');
        blocks.forEach((el) => {
            if (el.closest && el.closest('#tutorial-modal,.v6-chapter-text,#grimoire-reader-workspace,#grimoire-recent,[translate="no"],#v89-academy-panel')) return;
            if (el.children.length === 0) return;
            if (el.querySelector('button, input, select, textarea, section, form, nav')) return;
            const text = el.textContent || '';
            if (text.includes('Riwayat (') || text.includes('✦ Buff Sementara Aktif:')) {
                el.dataset.origInnerHtml = el.innerHTML;
            } else if (!el.dataset.origInnerHtml) {
                const isMatch = (HTML_BLOCK_RULES.en || []).some(
                    (r) => text.includes(r.match) && (!r.subMatch || text.includes(r.subMatch))
                );
                if (isMatch) {
                    el.dataset.origInnerHtml = el.innerHTML;
                }
            }
            if (el.dataset.origInnerHtml) {
                if (targetLang === 'id') {
                    if (el.innerHTML !== el.dataset.origInnerHtml) {
                        el.innerHTML = el.dataset.origInnerHtml;
                    }
                } else {
                    const rules = HTML_BLOCK_RULES[targetLang] || [];
                    const found = rules.find(
                        (r) => el.dataset.origInnerHtml.includes(r.match) && (!r.subMatch || el.dataset.origInnerHtml.includes(r.subMatch))
                    );
                    if (found) {
                        const nextHtml = found.getHtml ? found.getHtml(el) : found.html;
                        if (nextHtml && el.innerHTML !== nextHtml) {
                            el.innerHTML = nextHtml;
                        }
                    }
                }
            }
        });
    }

    function translateNode(node, targetLang) {
        if (!node) return;
        if((node.nodeType===Node.ELEMENT_NODE?node:node.parentElement)?.closest('[data-fixed-quest-label]'))return;
        // PDF text is source content, not UI: never translate or mutate selectable words.
        const owner=node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
        if(owner?.closest('[translate="no"],#v89-academy-panel,#grimoire-empty-hint,#oracle-quote-text,#oracle-quote-author,#oracle-context-tag,#btn-claim-oracle,#grimoire-reader-workspace,#grimoire-recent,#v6-header-back,[data-user-quest-title],.v6-chapter-text'))return;

        if (node.nodeType === Node.TEXT_NODE) {
            if (!ORIGINAL_TEXT_MAP.has(node)) {
                ORIGINAL_TEXT_MAP.set(node, node.nodeValue);
            }
            const sourceText = ORIGINAL_TEXT_MAP.get(node);
            const nextVal = targetLang === 'id' ? sourceText : translateString(sourceText, targetLang);
            if (node.nodeValue !== nextVal) {
                node.nodeValue = nextVal;
            }
            return;
        }

        if (node.nodeType === Node.ELEMENT_NODE) {
            if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'CANVAS'].includes(node.tagName)) return;
            if (node.id === 'tutorial-modal') return;

            if (['TEXTAREA', 'INPUT'].includes(node.tagName)) {
                if (node.hasAttribute('placeholder')) {
                    if (!node.dataset.origPlaceholder) {
                        node.dataset.origPlaceholder = node.getAttribute('placeholder');
                    }
                    const origPh = node.dataset.origPlaceholder;
                    const nextPh = targetLang === 'id' ? origPh : translateString(origPh, targetLang);
                    if (node.getAttribute('placeholder') !== nextPh) {
                        node.setAttribute('placeholder', nextPh);
                    }
                }
                return;
            }

            if (node.hasAttribute('title')) {
                if (!node.dataset.origTitle) {
                    node.dataset.origTitle = node.getAttribute('title');
                }
                const origTi = node.dataset.origTitle;
                const nextTi = targetLang === 'id' ? origTi : translateString(origTi, targetLang);
                if (node.getAttribute('title') !== nextTi) {
                    node.setAttribute('title', nextTi);
                }
            }

            const children = node.childNodes;
            for (let i = 0; i < children.length; i++) {
                translateNode(children[i], targetLang);
            }
        }
    }

    function updateLangButtonsHighlight(lang) {
        document.querySelectorAll('.app-lang-btn').forEach(b=>{b.style.removeProperty('background');b.style.removeProperty('color');b.style.removeProperty('border');b.setAttribute('aria-pressed',String(b.id===`lang-btn-${lang}`));});
    }

    let isApplying = false;
    let observerStarted = false;

    const observer = new MutationObserver((mutations) => {
        if (isApplying) return;
        const lang = getCurrentLang();
        if (lang === 'id') return;
        isApplying = true;
        try {
            observer.disconnect();
            for (let i = 0; i < mutations.length; i++) {
                const mutation = mutations[i];
                if(mutation.target.nodeType===Node.ELEMENT_NODE && mutation.target.closest('#grimoire-text-layer,#grimoire-gesture-hint,#grimoire-text-hint'))continue;
                if (mutation.type === 'childList') {
                    for (let j = 0; j < mutation.addedNodes.length; j++) {
                        const added = mutation.addedNodes[j];
                        if (added.nodeType === Node.ELEMENT_NODE && added.id !== 'tutorial-modal') {
                            translateMixedHtmlBlocks(added, lang);
                            translateNode(added, lang);
                        } else if (added.nodeType === Node.TEXT_NODE) {
                            translateNode(added, lang);
                        }
                    }
                }
            }
        } finally {
            isApplying = false;
            if (observerStarted && document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        }
    });

    function applyAppLanguage(forcedLang) {
        if (isApplying) return;
        const lang = ['id', 'en', 'ja'].includes(forcedLang) ? forcedLang : getCurrentLang();
        isApplying = true;
        try {
            if (observerStarted) observer.disconnect();
            try {
                localStorage.setItem(LANG_KEY_PRIMARY, lang);
                localStorage.setItem(LANG_KEY_LEGACY, lang);
            } catch (_e) {}
            document.documentElement.lang = lang;
            window.__v6ActiveLanguage = lang;
            updateLangButtonsHighlight(lang);
            localizeQuestSearch();
            if(questSearchQuery&&!document.getElementById('tab-quests')?.classList.contains('hidden'))renderQuests(true);

            if (document.body) {
                translateMixedHtmlBlocks(document.body, lang);
                translateNode(document.body, lang);
            }
            updateStatusLocaleNodes();
            // Rendered status/history strings use locale-aware templates on the next render.
            if (typeof renderHistory === 'function') renderHistory();
            if (typeof renderStatus === 'function') renderStatus();
            updateStatusLocaleNodes();
            localizeQuickAccessLabels(lang);
            window.AndroidBridge?.setAppLanguage?.(lang);
        } finally {
            isApplying = false;
            if (observerStarted && document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        }
    }

    let lastLangSwitchTs = 0;
    let lastLangSwitchVal = '';

    function setAppLanguage(lang, silent = false) {
        const validLang = ['id', 'en', 'ja'].includes(lang) ? lang : 'id';
        const now = Date.now();
        if (validLang === lastLangSwitchVal && (now - lastLangSwitchTs) < 250) {
            return;
        }
        lastLangSwitchVal = validLang;
        lastLangSwitchTs = now;

        try {
            localStorage.setItem(LANG_KEY_PRIMARY, validLang);
            localStorage.setItem(LANG_KEY_LEGACY, validLang);
        } catch (_e) {}
        // Locale-aware templates must see the new language before rendering.
        document.documentElement.lang = validLang;
        window.__v6ActiveLanguage = validLang;
        if (typeof gameState !== 'undefined') {
            gameState.language = validLang;
            if (typeof saveState === 'function') saveState();
        }
        if (typeof renderAll === 'function') renderAll();
        applyAppLanguage(validLang);

        if (!silent && typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
        if (!silent && typeof spawnFloatingReward === 'function') {
            const names = { id: 'Bahasa Indonesia', en: 'English', ja: '日本語 (Japanese)' };
            spawnFloatingReward(`🌐 ${names[validLang] || validLang}`);
        }
        window.dispatchEvent(new CustomEvent('system-language-changed', { detail: { lang: validLang } }));
        if (typeof V6 !== 'undefined' && V6.refreshLanguage) V6.refreshLanguage();
    }

    window.applyAppLanguage = applyAppLanguage;
    window.setAppLanguage = setAppLanguage;
    window.setSystemLanguage = setAppLanguage;
    window.t = function (key) {
        return translateString(key, getCurrentLang());
    };

    if (typeof window.renderAll === 'function') {
        const _origRenderAll = window.renderAll;
        window.renderAll = function () {
            if (V8Core.batch) return;
            _origRenderAll.apply(this, arguments);
            applyAppLanguage(getCurrentLang());
        };
    }

    function initI18nObserver() {
        applyAppLanguage(getCurrentLang());
        if (document.body && !observerStarted) {
            observerStarted = true;
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initI18nObserver);
    } else {
        initI18nObserver();
    }
}
