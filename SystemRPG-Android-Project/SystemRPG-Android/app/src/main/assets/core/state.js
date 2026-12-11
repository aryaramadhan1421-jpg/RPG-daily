const STORAGE_KEY = 'system_rpg_productivity_offline_v2';

const DEFAULT_DAILY_HABITS = [
    { id: 'dh_subuh', timeSlot: 'Pagi', title: 'Shalat Subuh', category: 'Daily Quest', stat: 'WIS', xp: 25, gold: 20, completed: false },
    { id: 'dh_dzikir_pagi', timeSlot: 'Pagi', title: 'Dzikir Pagi', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, completed: false },
    { id: 'dh_quran', timeSlot: 'Pagi', title: "Baca Al-Qur'an 2 halaman beserta artinya", category: 'Daily Quest', stat: 'WIS', xp: 25, gold: 20, completed: false },
    { id: 'dh_duolingo', timeSlot: 'Pagi', title: "Latihan bahasa asing 10 menit", category: 'Daily Quest', stat: 'INT', xp: 25, gold: 20, completed: false },
    { id: 'dh_volingo', timeSlot: 'Pagi', title: "Pelajari 5 kosakata atau selesaikan 1 kuis di Hunter Academy", category: 'Daily Quest', stat: 'INT', xp: 20, gold: 15, completed: false },
    { id: 'dh_neuronation', timeSlot: 'Pagi', title: "Latihan kemampuan kognitif 5 menit", category: 'Daily Quest', stat: 'INT', xp: 20, gold: 15, completed: false },
    { id: 'dh_hiragana', timeSlot: 'Pagi', title: "Latihan 10 soal Hiragana atau Katakana di Hunter Academy", category: 'Daily Quest', stat: 'INT', xp: 25, gold: 20, completed: false },
    { id: 'dh_baca_buku', timeSlot: 'Pagi', title: "Baca buku 10 menit", category: 'Daily Quest', stat: 'INT', xp: 25, gold: 20, completed: false },
    { id: 'dh_minum_air', timeSlot: 'Fleksibel', title: 'Minum air putih', category: 'Daily Quest', stat: 'STR', xp: 20, gold: 15, trackingType: 'count', currentCount: 0, targetCount: 8, stepCount: 1, unit: 'gelas', completed: false },
    { id: 'dh_rapih', timeSlot: 'Pagi', title: "Rapikan kamar 5 menit", category: 'Daily Quest', stat: 'WIS', xp: 15, gold: 15, completed: false },
    { id: 'dh_plank_pushup', timeSlot: 'Pagi', title: 'Plank 1 menit dan Push Up 10x', category: 'Daily Quest', stat: 'STR', xp: 25, gold: 20, completed: false },
    { id: 'dh_angkat_beban_pagi', timeSlot: 'Pagi', title: "Latihan kekuatan 3 set", category: 'Daily Quest', stat: 'STR', xp: 30, gold: 25, completed: false },
    { id: 'dh_olahraga_kardio', timeSlot: 'Pagi', title: "Olahraga atau berjalan 10 menit", category: 'Daily Quest', stat: 'STR', xp: 30, gold: 25, completed: false },
    { id: 'dh_jepang_volingo', timeSlot: 'Pagi', title: "Belajar bahasa Jepang 1 materi", category: 'Daily Quest', stat: 'INT', xp: 25, gold: 20, completed: false },
    { id: 'dh_inggris_volingo', timeSlot: 'Pagi', title: "Belajar bahasa Inggris 1 materi", category: 'Daily Quest', stat: 'INT', xp: 25, gold: 20, completed: false },
    { id: 'dh_sarapan', timeSlot: 'Pagi', title: 'Sarapan', category: 'Daily Quest', stat: 'STR', xp: 15, gold: 10, completed: false },
    { id: 'dh_mandi_pagi', timeSlot: 'Pagi', title: 'Mandi pagi', category: 'Daily Quest', stat: 'CHR', xp: 15, gold: 15, completed: false },
    { id: 'dh_skincare_pagi', timeSlot: 'Pagi', title: "Skincare moisturizer dan sunscreen", category: 'Daily Quest', stat: 'CHR', xp: 20, gold: 15, completed: false },
    { id: 'dh_podcast_self', timeSlot: 'Siang', title: "Dengarkan materi pengembangan diri 10 menit", category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, completed: false },
    { id: 'dh_zuhur', timeSlot: 'Siang', title: 'Shalat Zuhur', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, activeDays: [0,1,2,3,4,6], completed: false },
    { id: 'dh_jumat', timeSlot: 'Siang', title: 'Shalat Jumat', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, activeDays: [5], completed: false },
    { id: 'dh_makan_siang', timeSlot: 'Siang', title: 'Makan siang', category: 'Daily Quest', stat: 'STR', xp: 15, gold: 10, completed: false },
    { id: 'dh_youtube_english', timeSlot: 'Siang', title: "Latihan listening bahasa Inggris 10 menit", category: 'Daily Quest', stat: 'INT', xp: 20, gold: 15, completed: false },
    { id: 'dh_brainstorm_gpt', timeSlot: 'Siang', title: "Latihan berbicara bahasa asing 5 menit", category: 'Daily Quest', stat: 'CHR', xp: 30, gold: 25, completed: false },
    { id: 'dh_belajar_karir', timeSlot: 'Siang', title: "Belajar persiapan karier 25 menit", category: 'Daily Quest', stat: 'INT', xp: 35, gold: 30, completed: false },
    { id: 'dh_ashar', timeSlot: 'Sore', title: 'Shalat Ashar', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, completed: false },
    { id: 'dh_dzikir_sore', timeSlot: 'Sore', title: 'Dzikir sore', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, completed: false },
    { id: 'dh_angkat_beban_sore', timeSlot: 'Sore', title: "Latihan kekuatan sore 3 set", category: 'Daily Quest', stat: 'STR', xp: 30, gold: 25, completed: false },
    { id: 'dh_mandi_sore', timeSlot: 'Sore', title: 'Mandi sore', category: 'Daily Quest', stat: 'CHR', xp: 15, gold: 15, completed: false },
    { id: 'dh_magrib', timeSlot: 'Malam', title: 'Shalat Magrib', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, completed: false },
    { id: 'dh_makan_malam', timeSlot: 'Malam', title: 'Makan malam', category: 'Daily Quest', stat: 'STR', xp: 15, gold: 10, completed: false },
    { id: 'dh_isya', timeSlot: 'Malam', title: 'Shalat Isya', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, completed: false },
    { id: 'dh_plank_situp', timeSlot: 'Malam', title: "Plank 30 detik dan sit-up 10 kali", category: 'Daily Quest', stat: 'STR', xp: 25, gold: 20, completed: false },
    { id: 'starter_journal', starterKey: 'journal', timeSlot: 'Malam', title: 'Tulis refleksi Hunter Journal 5 menit', category: 'Daily Quest', stat: 'WIS', xp: 20, gold: 15, trackingType: 'check', completed: false },
    { id: 'dh_skincare_malam', timeSlot: 'Malam', title: 'Gosok gigi facial wash moisturizer', category: 'Daily Quest', stat: 'CHR', xp: 20, gold: 15, completed: false }
];

const DEFAULT_RECOVERY_QUESTS = [
    { id: 'rec_walk', timeSlot: 'Sore', title: 'Jalan Santai 30 Menit', category: 'Recovery Quest', stat: 'WIS', xp: 15, gold: 10, hpHeal: 20, completed: false },
    { id: 'rec_sleep', timeSlot: 'Malam', title: 'Tidur Berkualitas 7–8 Jam', category: 'Recovery Quest', stat: 'STR', xp: 20, gold: 15, hpHeal: 25, completed: false },
    { id: 'rec_stretch', timeSlot: 'Pagi', title: 'Stretching 15 Menit', category: 'Recovery Quest', stat: 'STR', xp: 15, gold: 10, hpHeal: 15, completed: false }
];

const RELIC_DURATION_MS = 24 * 60 * 60 * 1000;

const ARMORY_RELICS_CATALOG = [
    {"id": "eq_guardian", "name": "Guardian Armor", "slot": "Tome/Tool", "cost": 650, "icon": "🛡️", "permanent": true, "buffDesc": "Penalti HP −5 poin persentase", "descriptions": ["Penalti HP −5 poin persentase", "HP penalty −5 percentage points", "HPペナルティを5ポイント軽減"], "damageReduction": 0.05},
    {"id": "eq_scholar", "name": "Scholar Robe", "slot": "Tome/Tool", "cost": 750, "icon": "🧥", "permanent": true, "buffDesc": "+5% EXP dasar", "descriptions": ["+5% EXP dasar", "+5% base EXP", "基本EXP +5%"], "xpBonus": 0.05},
    {"id": "eq_vitality", "name": "Vitality Armor", "slot": "Tome/Tool", "cost": 800, "icon": "🦺", "permanent": true, "buffDesc": "+10 Max HP (tidak menyembuhkan HP)", "descriptions": ["+10 Max HP (tidak menyembuhkan HP)", "+10 Max HP (no healing)", "最大HP +10（回復なし）"], "bonusMaxHp": 10},
    {"id": "eq_merchant", "name": "Merchant Ring", "slot": "Accessory", "cost": 600, "icon": "💍", "permanent": true, "buffDesc": "Diskon tambahan 3 poin pada Shop yang mendukung diskon", "descriptions": ["Diskon tambahan 3 poin pada Shop yang mendukung diskon", "Extra 3-point discount on eligible Shop items", "対象ショップ商品をさらに3ポイント割引"], "shopDiscount": 0.03},
    {"id": "eq_boots", "name": "Hunter Boots", "slot": "Accessory", "cost": 700, "icon": "🥾", "permanent": true, "buffDesc": "+5% Gold dasar dari aktivitas", "descriptions": ["+5% Gold dasar dari aktivitas", "+5% base Gold from activities", "活動の基本ゴールド +5%"], "goldBonus": 0.05},
    {"id": "eq_sage", "name": "Sage Necklace", "slot": "Relic", "cost": 750, "icon": "📿", "permanent": true, "buffDesc": "+5% XP untuk semua atribut", "descriptions": ["+5% XP untuk semua atribut", "+5% XP for all attributes", "全能力XP +5%"], "statBonus": {"STR": 0.05, "INT": 0.05, "WIS": 0.05, "CHR": 0.05}},
    {
        id: 'rel_chronos',
        name: 'Chronos Hourglass (24 Jam)',
        slot: 'Tome/Tool',
        cost: 900,
        durationHours: 24,
        icon: '⏳',
        buffDesc: '[24 Jam] +15% EXP & +10% INT Stat XP dari semua aktivitas',
        xpBonus: 0.15,
        goldBonus: 0,
        statBonus: { INT: 0.10 }
    },
    {
        id: 'rel_grimoire',
        name: "Scholar's Grimoire (24 Jam)",
        slot: 'Tome/Tool',
        cost: 1000,
        durationHours: 24,
        icon: '📖',
        buffDesc: '[24 Jam] +12% EXP & +15% INT/WIS Stat XP saat belajar & fokus',
        xpBonus: 0.12,
        goldBonus: 0,
        statBonus: { INT: 0.15, WIS: 0.15 }
    },
    {
        id: 'rel_dumbbell',
        name: 'Iron Dumbbell Emblem (24 Jam)',
        slot: 'Accessory',
        cost: 950,
        durationHours: 24,
        icon: '🏋️',
        buffDesc: '[24 Jam] +25% STR Stat XP & +10 Max HP Sementara',
        xpBonus: 0,
        goldBonus: 0,
        bonusMaxHp: 10,
        statBonus: { STR: 0.25 }
    },
    {
        id: 'rel_coin_pouch',
        name: "Merchant's Coin Pouch (24 Jam)",
        slot: 'Relic',
        cost: 1100,
        durationHours: 24,
        icon: '💰',
        buffDesc: '[24 Jam] +20% Gold dari semua Quest & Dungeon +15% CHR Stat XP',
        xpBonus: 0,
        goldBonus: 0.20,
        statBonus: { CHR: 0.15 }
    }
];

const CYBER_AVATARS_CATALOG = [
    {
        id: 'av_shadow_monarch',
        name: 'Shadow Monarch',
        svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="64" height="64" fill="#090d16"/><circle cx="32" cy="32" r="26" fill="url(#g1)" opacity="0.22"/><path d="M18 48 C18 38, 46 38, 46 48" fill="#1e1b4b" stroke="#38bdf8" stroke-width="2"/><circle cx="32" cy="25" r="10" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/><path d="M22 22 L32 13 L42 22" fill="none" stroke="#a855f7" stroke-width="2.2"/><circle cx="28.5" cy="25" r="1.8" fill="#00f0ff"/><circle cx="35.5" cy="25" r="1.8" fill="#00f0ff"/></svg>`
    },
    {
        id: 'av_cyber_knight',
        name: 'Cyber Paladin',
        svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="#0a111e"/><polygon points="32,8 50,18 46,44 32,56 18,44 14,18" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><path d="M22 26 H42 L39 33 H25 Z" fill="#00f0ff" opacity="0.85"/><path d="M32 12 V22 M26 17 H38" stroke="#fbbf24" stroke-width="2"/></svg>`
    },
    {
        id: 'av_arcane_sage',
        name: 'Arcane Scholar',
        svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="#120b24"/><circle cx="32" cy="32" r="24" fill="none" stroke="#c084fc" stroke-width="1.5" stroke-dasharray="4 3"/><polygon points="32,12 48,38 16,38" fill="none" stroke="#22d3ee" stroke-width="2"/><circle cx="32" cy="30" r="6" fill="#a855f7"/><circle cx="32" cy="30" r="2.5" fill="#fde047"/></svg>`
    },
    {
        id: 'av_crimson_berserker',
        name: 'Crimson Vanguard',
        svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="#180a12"/><path d="M16 16 L26 24 L20 34 Z M48 16 L38 24 L44 34 Z" fill="#f43f5e"/><circle cx="32" cy="33" r="13" fill="#0f172a" stroke="#fb7185" stroke-width="2.2"/><path d="M25 31 L30 34 L25 36 Z M39 31 L34 34 L39 36 Z" fill="#fda4af"/><path d="M26 42 H38" stroke="#f43f5e" stroke-width="2.2"/></svg>`
    },
    {
        id: 'av_emerald_ranger',
        name: 'Verdant Strider',
        svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="#071713"/><path d="M32 10 L48 26 L42 50 H22 L16 26 Z" fill="#064e3b" stroke="#34d399" stroke-width="2"/><path d="M23 28 Q32 22 41 28 Q32 34 23 28 Z" fill="#6ee7b7"/><circle cx="32" cy="28" r="2.5" fill="#022c22"/></svg>`
    },
    {
        id: 'av_golden_sovereign',
        name: 'Solar Sovereign',
        svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="#171207"/><circle cx="32" cy="32" r="22" fill="none" stroke="#fbbf24" stroke-width="2"/><path d="M18 24 L24 14 L32 21 L40 14 L46 24 Z" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/><circle cx="32" cy="36" r="10" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/><circle cx="29" cy="35" r="1.6" fill="#fde047"/><circle cx="35" cy="35" r="1.6" fill="#fde047"/></svg>`
    }
];

const DEFAULT_STATE = {
    uiTheme: 'cyber',
    r331Motion: 'smooth',
    r344Effects: 'balanced',
    r344Accent: true,
    reminders: {enabled:true, times:{}, lastFired:{}},
    player: {
        name: '',
        job: 'Shadow Monarch',
        level: 1,
        xp: 0,
        hp: 100,
        maxHp: 100,
        gold: 0,
        streak: 0,
        deathHistory: [],
        shields: 0,
        activeTitle: 't_novice',
        dungeonClears: 0,
        dungeonMinutesTotal: 0,
        longestStreak: 0,
        avatarType: 'svg',
        avatarId: 'av_shadow_monarch',
        avatarCustomDataUrl: null,
        stats: { STR: 1, INT: 1, WIS: 1, CHR: 1 },
        statXp: { STR: 0, INT: 0, WIS: 0, CHR: 0 }
    },
    progressionBalance: { statVersion: 2, highestHealedLevel: 1, highestHealedRank: 0, legacyStatTotals: {} },
    tavern: {
        activeUntil: null,
        weekKey: null,
        usedThisWeek: false
    },
    streakThresholdPct: 70,
    armory: {
        owned: [],
        expiresAt: {},
        equipped: {
            'Tome/Tool': null,
            'Accessory': null,
            'Relic': null
        }
    },
    quests: [
        ...JSON.parse(JSON.stringify(DEFAULT_DAILY_HABITS)),
        {
            id: 'q_main_1',
            timeSlot: 'Fleksibel',
            title: 'Selesaikan Modul Utama Proyek / Target Mingguan',
            category: 'Main Quest',
            stat: 'INT',
            xp: 90,
            gold: 75,
            completed: false
        },
        {
            id: 'q_boss_1',
            timeSlot: 'Fleksibel',
            title: 'Presentasi Penting / Taklukkan Tantangan Terberat Minggu Ini',
            category: 'Boss Fight',
            stat: 'CHR',
            xp: 150,
            gold: 120,
            completed: false
        }
    ],
    shop: [
        {
            id: 's1',
            title: 'Minor Health Potion (+25% Max HP)',
            cost: 250,
            type: 'potion',
            healPct: 0.25,
            desc: 'Memulihkan 25% Max HP secara instan.'
        },
        {
            id: 's_elixir',
            title: 'Elixir of Vitality (+100% Max HP)',
            cost: 650,
            type: 'elixir',
            healPct: 1.0,
            desc: 'Memulihkan HP hingga penuh (100% Max HP) dalam kondisi darurat.'
        },
        {
            id: 's3',
            title: 'Streak Freeze (Pelindung Streak • Maks 2)',
            cost: 1500,
            type: 'shield',
            desc: 'Otomatis menahan Streak saat terlewat (Maksimal stok 2 di inventori).'
        },
        {
            id: 's_snack',
            title: 'Snack / Camilan Favorit',
            cost: 350,
            type: 'reward',
            desc: 'Reward ringan untuk mengapresiasi konsistensi harian.'
        },
        {
            id: 's2',
            title: 'Kopi Favorit / Minuman Spesial',
            cost: 450,
            type: 'reward',
            desc: 'Reward dunia nyata untuk menyegarkan pikiran.'
        },
        {
            id: 's4',
            title: '1 Jam Main Game Tanpa Rasa Bersalah',
            cost: 600,
            type: 'reward',
            desc: 'Waktu santai bebas penalti setelah menuntaskan quest.'
        },
        {
            id: 's_cheatmeal',
            title: 'Makan Enak / Cheat Meal Spesial',
            cost: 1200,
            type: 'reward',
            desc: 'Hidangan spesial setelah disiplin menjaga pola makan & latihan.'
        },
        {
            id: 's_restpass',
            title: 'Half-Day Rest Pass (Santai Setengah Hari)',
            cost: 1800,
            type: 'reward',
            desc: 'Waktu istirahat total untuk memulihkan fokus & energi mental.'
        }
    ],
    history: {
        dailyCounts: {},
        logs: []
    },
    redeemHistory: [],
    customQuotes: [],
    lastOracleClaimDate: null,
    selectedDate: null,
    lastRealDate: null,
    muted: false,
    ambientMode: 'none'
};

const TITLES_CATALOG = [
    {
        id: 't_novice',
        name: 'Awakened Vessel',
        reqText: 'Gelar awal Hunter yang baru membangkitkan Sistem',
        buffText: 'Status Dasar (1.0x)',
        xpBonus: 0,
        goldBonus: 0,
        checkUnlocked: () => true
    },
    {
        id: 't_discipline',
        name: 'Dawnbreaker',
        reqText: 'Capai Streak Harian 3 Hari berturut-turut',
        buffText: '+4% Bonus XP dari semua misi',
        xpBonus: 0.04,
        goldBonus: 0,
        checkUnlocked: (state) => Math.max(state.player.streak || 0, state.player.longestStreak || 0) >= 3
    },
    {
        id: 't_wolf',
        name: 'Wolf Slayer',
        reqText: 'Capai Streak Harian 7 Hari berturut-turut',
        buffText: '+8% Bonus Gold dari semua misi',
        xpBonus: 0,
        goldBonus: 0.08,
        checkUnlocked: (state) => Math.max(state.player.streak || 0, state.player.longestStreak || 0) >= 7
    },
    {
        id: 't_iron',
        name: 'Dungeon Raider',
        reqText: 'Selesaikan minimal 5x sesi Deep Focus Dungeon',
        buffText: '+8% Bonus XP dari semua misi',
        xpBonus: 0.08,
        goldBonus: 0,
        checkUnlocked: (state) => (state.player.dungeonClears || 0) >= 5
    },
    {
        id: 't_vanguard_body',
        name: 'Iron Vanguard',
        reqText: 'Capai atribut STR Level 15 (Latihan fisik & kebugaran)',
        buffText: '+7% XP & +5% Gold',
        xpBonus: 0.07,
        goldBonus: 0.05,
        checkUnlocked: (state) => (state.player.stats?.STR || 1) >= 15
    },
    {
        id: 't_polyglot',
        name: 'Arcane Polyglot',
        reqText: 'Capai atribut INT Level 15 (Penguasaan bahasa & belajar)',
        buffText: '+10% Bonus XP dari semua misi',
        xpBonus: 0.10,
        goldBonus: 0,
        checkUnlocked: (state) => (state.player.stats?.INT || 1) >= 15
    },
    {
        id: 't_ascetic',
        name: 'Serene Sage',
        reqText: 'Capai atribut WIS Level 15 (Ibadah, dzikir & ketenangan jiwa)',
        buffText: '+8% XP & +7% Gold',
        xpBonus: 0.08,
        goldBonus: 0.07,
        checkUnlocked: (state) => (state.player.stats?.WIS || 1) >= 15
    },
    {
        id: 't_sovereign_voice',
        name: 'Silver-Tongued',
        reqText: 'Capai atribut CHR Level 15 (Komunikasi & perawatan diri)',
        buffText: '+12% Bonus Gold dari semua misi',
        xpBonus: 0,
        goldBonus: 0.12,
        checkUnlocked: (state) => (state.player.stats?.CHR || 1) >= 15
    },
    {
        id: 't_unbroken',
        name: 'Unbroken Will',
        reqText: 'Capai Streak Harian 14 Hari berturut-turut',
        buffText: '+12% Bonus XP & +8% Gold',
        xpBonus: 0.12,
        goldBonus: 0.08,
        checkUnlocked: (state) => Math.max(state.player.streak || 0, state.player.longestStreak || 0) >= 14
    },
    {
        id: 't_abyss_walker',
        name: 'Abyss Conqueror',
        reqText: 'Selesaikan 25x Dungeon atau total 10 Jam Deep Focus',
        buffText: '+14% Bonus XP Permanen',
        xpBonus: 0.14,
        goldBonus: 0,
        checkUnlocked: (state) => (state.player.dungeonClears || 0) >= 25 || (state.player.dungeonMinutesTotal || 0) >= 600
    },
    {
        id: 't_treasurer',
        name: 'Golden Sovereign',
        reqText: 'Kumpulkan saldo 3.000 Gold atau capai D-Rank (Lv.10 & Avg Stat Lv.8)',
        buffText: '+15% Bonus Gold Permanen',
        xpBonus: 0,
        goldBonus: 0.15,
        checkUnlocked: (state) => (state.player.gold || 0) >= 3000 || (state.player.level >= 10 && getAverageStatLevel(state.player.stats) >= 8)
    },
    {
        id: 't_centurion',
        name: 'Relentless Centurion',
        reqText: 'Capai Streak Harian 30 Hari berturut-turut',
        buffText: '+16% XP & +14% Gold Permanen',
        xpBonus: 0.16,
        goldBonus: 0.14,
        checkUnlocked: (state) => Math.max(state.player.streak || 0, state.player.longestStreak || 0) >= 30
    },
    {
        id: 't_grandmaster',
        name: 'Transcendent Master',
        reqText: 'Capai Rank B-Rank (Level 45 & Rata-rata Atribut Lv.32)',
        buffText: '+20% XP & +18% Gold Permanen',
        xpBonus: 0.20,
        goldBonus: 0.18,
        checkUnlocked: (state) => state.player.level >= 45 && getAverageStatLevel(state.player.stats) >= 32
    },
    {
        id: 't_monarch',
        name: 'Monarch of Shadows',
        reqText: 'Capai S-Rank Sovereign (Level 90 & Rata-rata Atribut Lv.70)',
        buffText: '+25% XP & +25% Gold Permanen',
        xpBonus: 0.25,
        goldBonus: 0.25,
        checkUnlocked: (state) => state.player.level >= 90 && getAverageStatLevel(state.player.stats) >= 70
    }
];

function inferQuestTimeSlot(quest) {
    if (quest.timeSlot) return quest.timeSlot;
    const found = DEFAULT_DAILY_HABITS.find(d => d.title === quest.title);
    if (found && found.timeSlot) return found.timeSlot;
    return quest.category === 'Daily Quest' ? 'Pagi' : 'Fleksibel';
}

function initDemoHistory(state) {
    const today = new Date();
    const todayKey = formatDateKey(today);
    state.selectedDate = todayKey;
    state.lastRealDate = todayKey;
    state.lastStreakDate = null;
    state.history = {
        dailyCounts: {},
        logs: []
    };
    return state;
}

function formatDateKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseDateKey(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function historyDateLocale() {
    const lang = typeof v6UiLang === 'function' ? v6UiLang() :
        (typeof gameState !== 'undefined' && gameState.language) || 'id';
    return lang === 'ja' ? 'ja-JP' : lang === 'en' ? 'en-US' : 'id-ID';
}

function formatReadableDate(dateStr) {
    // Format from a local date, not a UTC parse that can shift the day in Jakarta.
    const d = parseDateKey(dateStr);
    return new Intl.DateTimeFormat(historyDateLocale(), {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(d);
}

function getCurrentGameDateKey() {
    if (!gameState.selectedDate) {
        gameState.selectedDate = formatDateKey(new Date());
    }
    return gameState.selectedDate;
}

/* R344: presentation-only title labels. */
const R344_TITLE_TEXT={"Awakened Vessel": ["Wadah Terbangkit", "覚醒の器", "Initial Hunter title", "初期ハンター称号"], "Dawnbreaker": ["Pembawa Fajar", "暁の使者", "Reach a 3-day daily streak", "3日連続ストリーク"], "Wolf Slayer": ["Penakluk Serigala", "狼の討伐者", "Reach a 7-day daily streak", "7日連続ストリーク"], "Dungeon Raider": ["Penjelajah Dungeon", "ダンジョン攻略者", "Complete 5 Deep Focus Dungeon sessions", "Deep Focus Dungeonを5回完了"], "Iron Vanguard": ["Pelopor Baja", "鉄の先鋒", "Reach STR level 15", "STRレベル15に到達"], "Arcane Polyglot": ["Ahli Bahasa Arkan", "秘術の多言語使い", "Reach INT level 15", "INTレベル15に到達"], "Serene Sage": ["Resi Damai", "静寂の賢者", "Reach WIS level 15", "WISレベル15に到達"], "Silver-Tongued": ["Lidah Perak", "銀の語り手", "Reach CHR level 15", "CHRレベル15に到達"], "Unbroken Will": ["Tekad Tak Tergoyahkan", "不屈の意志", "Reach a 14-day daily streak", "14日連続ストリーク"], "Abyss Conqueror": ["Penakluk Abyss", "深淵の征服者", "Complete 25 Dungeons or 10 hours of Deep Focus", "ダンジョン25回または集中10時間"], "Golden Sovereign": ["Penguasa Emas", "黄金の君主", "Reach 3,000 Gold or D-Rank (Lv.10, avg stat Lv.8)", "3,000 GoldまたはDランク（Lv.10、平均Lv.8）"], "Relentless Centurion": ["Centurion Pantang Menyerah", "不屈の百人隊長", "Reach a 30-day daily streak", "30日連続ストリーク"], "Transcendent Master": ["Master Transenden", "超越の達人", "Reach B-Rank (Lv.45, avg stat Lv.32)", "Bランク（Lv.45、平均Lv.32）"], "Monarch of Shadows": ["Raja Bayangan", "影の君主", "Reach S-Rank Sovereign (Lv.90, avg stat Lv.70)", "Sランク（Lv.90、平均Lv.70）"]};
function r344TitleName(t){return t.name;}
function r344TitleReq(t){const a=R344_TITLE_TEXT[t.name];return a?v6Text(t.reqText,a[2],a[3]):t.reqText;}
function r344TitleBuff(t){if(!t.xpBonus&&!t.goldBonus)return v6Text(t.buffText,"Base stats (1.0x)","基本ステータス (1.0x)");const bonus=[t.xpBonus?`+${Math.round(t.xpBonus*100)}% XP`:"",t.goldBonus?`+${Math.round(t.goldBonus*100)}% Gold`:""].filter(Boolean).join(" & ");const permanent=t.buffText.includes('Permanen'),all=t.buffText.includes('semua misi');return v6Text(t.buffText,bonus+(permanent?' permanent bonus':all?' from all quests':''),bonus+(permanent?' 永続ボーナス':all?' 全クエスト':''));}
