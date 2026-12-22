/* SYSTEM RPG V7 — Offline Weekly Boss / Codex / Cosmetics (no external dependencies)
 * All gameplay state lives inside gameState.v7Raid, alongside the existing V6 save.
 * Raid logic is deterministic and never changes Hunter HP, XP or streak.
 */
(function () {
    'use strict';
    const LEGACY_HIT = 10;
    const DAILY_POTENTIAL = 100;
    const DAMAGE_SCALE = 1000000;
    const ROSTER = Object.freeze([
        {id:'fenrir',name:'Fenrir Shade',epithet:'The Forgotten Beast',epithets:{"id":"Sang Binatang yang Terlupakan","en":"The Forgotten Beast","ja":"忘れられた獣"},tier:0,motif:{id:'sumpah yang terlupakan di bawah cahaya bulan',en:'a forgotten oath beneath the moon',ja:'月光の下に忘れられた誓い'}},
        {id:'golem',name:'Runebound Golem',epithet:'The Silent Sentinel',epithets:{"id":"Penjaga Sunyi","en":"The Silent Sentinel","ja":"静かなる番人"},tier:0,motif:{id:'rune yang menjaga gerbang sunyi',en:'runes guarding a silent gate',ja:'静かな門を守る古代のルーン'}},
        {id:'hollow',name:'Hollow Knight',epithet:'The Fallen Oathkeeper',epithets:{"id":"Penjaga Sumpah yang Jatuh","en":"The Fallen Oathkeeper","ja":"堕ちた誓いの守護者"},tier:1,motif:{id:'zirah dari janji yang telah dikhianati',en:'the armor of a broken promise',ja:'破られた約束の鎧'}},
        {id:'raven',name:'Raven Oracle',epithet:'The Keeper of Lost Prophecies',epithets:{"id":"Penjaga Ramalan yang Hilang","en":"The Keeper of Lost Prophecies","ja":"失われた予言の番人"},tier:1,motif:{id:'ramalan yang tersebar bersama bulu gagak',en:'prophecies scattered among black feathers',ja:'黒い羽根に散った予言'}},
        {id:'dragon',name:'Abyss Dragon',epithet:'The Devourer of Light',epithets:{"id":"Pemangsa Cahaya","en":"The Devourer of Light","ja":"光を喰らう者"},tier:2,motif:{id:'api yang menelan cahaya bintang',en:'a flame that consumes starlight',ja:'星明かりを飲み込む炎'}},
        {id:'warden',name:'Abyssal Warden',epithet:'The Eternal Jailer',epithets:{"id":"Sipir Abadi","en":"The Eternal Jailer","ja":"永遠の看守"},tier:2,motif:{id:'penjara tanpa jalan keluar',en:'a prison without an exit',ja:'出口のない監獄'}},
        {id:'queen',name:'Nocturne Queen',epithet:'The Sovereign of Silence',epithets:{"id":"Penguasa Keheningan","en":"The Sovereign of Silence","ja":"静寂の女王"},tier:3,motif:{id:'kerajaan yang telah melupakan nyanyiannya',en:'a kingdom that has forgotten its songs',ja:'歌を忘れた王国'}},
        {id:'seraph',name:'Eclipse Seraph',epithet:'The Fallen Light',epithets:{"id":"Cahaya yang Jatuh","en":"The Fallen Light","ja":"堕ちた光"},tier:3,motif:{id:'sayap yang menutupi fajar terakhir',en:'wings eclipsing the final dawn',ja:'最後の夜明けを覆う翼'}},
        {id:'void',name:'Void Sovereign',epithet:'The King Beyond the Veil',epithets:{"id":"Raja di Balik Tabir","en":"The King Beyond the Veil","ja":"帳の向こうの王"},tier:4,motif:{id:'takhta di luar cakrawala terakhir',en:'a throne beyond the last horizon',ja:'最後の地平線の向こうの玉座'}},
        {id:'architect',name:'The First Architect',epithet:'The Origin of the System',epithets:{"id":"Asal Mula SYSTEM","en":"The Origin of the System","ja":"SYSTEMの起源"},tier:4,motif:{id:'rancangan yang lebih tua dari SYSTEM itu sendiri',en:'blueprints older than the System itself',ja:'SYSTEMよりも古い設計図'}},
        {"id":"scorpion","name":"Crimson Scorpion","epithet":"Guardian of the Red Spring","epithets":{"id":"Penjaga Mata Air Merah","en":"Guardian of the Red Spring","ja":"赤い泉の守護者"},"tier":0,"color":"#f97366"},
        {"id":"frostrevenant","name":"Frost Revenant","epithet":"Keeper of the Frozen Road","epithets":{"id":"Penjaga Jalan Beku","en":"Keeper of the Frozen Road","ja":"凍った道の番人"},"tier":0,"color":"#7dd3fc"},
        {"id":"graveborn","name":"Graveborn Guardian","epithet":"Keeper of Lost Names","epithets":{"id":"Penjaga Nama yang Hilang","en":"Keeper of Lost Names","ja":"失われた名の守護者"},"tier":0,"color":"#a3e635"},
        {"id":"executioner","name":"Phantom Executioner","epithet":"Judge Without a Verdict","epithets":{"id":"Hakim Tanpa Putusan","en":"Judge Without a Verdict","ja":"判決なき裁き手"},"tier":1,"color":"#94a3b8"},
        {"id":"marionette","name":"Cursed Marionette","epithet":"Dancer of Broken Strings","epithets":{"id":"Penari Benang Patah","en":"Dancer of Broken Strings","ja":"切れた糸の踊り手"},"tier":1,"color":"#f0abfc"},
        {"id":"minotaur","name":"Dread Minotaur","epithet":"Guardian of the Broken Maze","epithets":{"id":"Penjaga Labirin Retak","en":"Guardian of the Broken Maze","ja":"壊れた迷宮の番人"},"tier":1,"color":"#fb923c"},
        {"id":"leviathan","name":"Leviathan","epithet":"Keeper of the Sunken City","epithets":{"id":"Penjaga Kota Tenggelam","en":"Keeper of the Sunken City","ja":"沈んだ街の守護者"},"tier":2,"color":"#22d3ee"},
        {"id":"hydra","name":"Obsidian Hydra","epithet":"Three Voices, One Memory","epithets":{"id":"Tiga Suara Satu Ingatan","en":"Three Voices, One Memory","ja":"三つの声、一つの記憶"},"tier":2,"color":"#a78bfa"},
        {"id":"devourer","name":"Soul Devourer","epithet":"Collector of Echoes","epithets":{"id":"Pengumpul Gema","en":"Collector of Echoes","ja":"残響の収集者"},"tier":2,"color":"#c084fc"},
        {"id":"behemoth","name":"Astral Behemoth","epithet":"Bearer of the Sky","epithets":{"id":"Pemikul Langit","en":"Bearer of the Sky","ja":"空を背負う者"},"tier":3,"color":"#818cf8"},
        {"id":"archangel","name":"Fallen Archangel","epithet":"Wings of the Dissenter","epithets":{"id":"Sayap Sang Pembangkang","en":"Wings of the Dissenter","ja":"異議を唱えた翼"},"tier":3,"color":"#fde68a"},
        {"id":"chronos","name":"Chronos Keeper","epithet":"Keeper of the Last Clock","epithets":{"id":"Penjaga Jam Terakhir","en":"Keeper of the Last Clock","ja":"最後の時計の守り手"},"tier":3,"color":"#5eead4"},
        {"id":"chaos","name":"Primordial Chaos","epithet":"Rift Before Dawn","epithets":{"id":"Retakan Sebelum Fajar","en":"Rift Before Dawn","ja":"夜明け以前の裂け目"},"tier":4,"color":"#f472b6"},
        {"id":"monarch","name":"Eternal Monarch","epithet":"Crown Without an Heir","epithets":{"id":"Mahkota Tanpa Pewaris","en":"Crown Without an Heir","ja":"継承者なき王冠"},"tier":4,"color":"#fbbf24"},
        {"id":"nameless","name":"The Nameless God","epithet":"The Unnamed Witness","epithets":{"id":"Saksi Tanpa Nama","en":"The Unnamed Witness","ja":"名もなき証人"},"tier":4,"color":"#e2e8f0"}
    ]);
    // Milestone frames cannot be purchased: earned from Hunter Rank alone.
    // E/D = Awakened, C/B = Arcane, A = Royal, S/National = Sovereign.
    const RANK_FRAMES = Object.freeze([
    {
        "id": "frame_rank_awakened",
        "kind": "frames",
        "name": "Novice Frame",
        "css": "#94a3b8",
        "source": "rank",
        "minRankIndex": 0,
        "rankLabel": "E",
        "sigil": "✧"
    },
    {
        "id": "frame_rank_d",
        "kind": "frames",
        "name": "Awakened Frame",
        "css": "#60a5fa",
        "source": "rank",
        "minRankIndex": 1,
        "rankLabel": "D",
        "sigil": "◇"
    },
    {
        "id": "frame_rank_arcane",
        "kind": "frames",
        "name": "Vanguard Frame",
        "css": "#34d399",
        "source": "rank",
        "minRankIndex": 2,
        "rankLabel": "C",
        "sigil": "✦"
    },
    {
        "id": "frame_rank_b",
        "kind": "frames",
        "name": "Strategist Frame",
        "css": "#22d3ee",
        "source": "rank",
        "minRankIndex": 3,
        "rankLabel": "B",
        "sigil": "⟡"
    },
    {
        "id": "frame_rank_royal",
        "kind": "frames",
        "name": "Royal Hunter Frame",
        "css": "#c084fc",
        "source": "rank",
        "minRankIndex": 4,
        "rankLabel": "A",
        "sigil": "◆"
    },
    {
        "id": "frame_rank_sovereign",
        "kind": "frames",
        "name": "Sovereign Frame",
        "css": "#fbbf24",
        "source": "rank",
        "minRankIndex": 5,
        "rankLabel": "S",
        "sigil": "♛"
    },
    {
        "id": "frame_rank_national",
        "kind": "frames",
        "name": "Shadow Monarch Frame",
        "css": "#fb7185",
        "source": "rank",
        "minRankIndex": 6,
        "rankLabel": "National",
        "sigil": "♜"
    }
]);
    const EXCHANGE = Object.freeze([
        {id:'frame_moon',kind:'frames',name:'Moonlit Frame',cost:18,css:'#22d3ee'},
        {id:'frame_eclipse',kind:'frames',name:'Eclipse Frame',cost:35,css:'#c084fc'},
        {id:'aura_shadow',kind:'auras',name:'Shadow Aura',cost:20,css:'#22d3ee'},
        {id:'aura_crimson',kind:'auras',name:'Crimson Aura',cost:30,css:'#fb7185'},
        {id:'aura_eclipse',kind:'auras',name:'Eclipse Aura',cost:0,css:'#c084fc',challengeOnly:true},
        {"id":"v871_raid_frames_0","kind":"frames","name":"Jade Sentinel","cost":22,"css":"#34d399","sigil":"◇"},
        {"id":"v871_raid_frames_1","kind":"frames","name":"Starlit Frame","cost":28,"css":"#93c5fd","sigil":"✦"},
        {"id":"v871_raid_frames_2","kind":"frames","name":"Frozen Citadel","cost":42,"css":"#67e8f9","sigil":"❄"},
        {"id":"v871_raid_frames_3","kind":"frames","name":"Abyssal Seal","cost":50,"css":"#a78bfa","sigil":"◆"},
        {"id":"v871_raid_frames_4","kind":"frames","name":"Phoenix Crest","cost":60,"css":"#fb923c","sigil":"☀"},
        {"id":"v871_raid_auras_0","kind":"auras","name":"Jade Tempest","cost":24,"css":"#34d399","sigil":"◇"},
        {"id":"v871_raid_auras_1","kind":"auras","name":"Starlight Aura","cost":32,"css":"#93c5fd","sigil":"✦"},
        {"id":"v871_raid_auras_2","kind":"auras","name":"Frost Warden","cost":40,"css":"#67e8f9","sigil":"❄"},
        {"id":"v871_raid_auras_3","kind":"auras","name":"Abyssal Vortex","cost":55,"css":"#a78bfa","sigil":"◆"},
        {"id":"v871_raid_auras_4","kind":"auras","name":"Phoenix Ascendant","cost":65,"css":"#fb923c","sigil":"☀"},
        {"id":"identity_frost_seal","kind":"fingerprints","name":"Frost Seal","cost":15,"css":"#7dd3fc","designIndex":0,"profile":"frost"},
        {"id":"identity_bloodmoon_gate","kind":"fingerprints","name":"Bloodmoon Gate","cost":25,"css":"#f43f5e","designIndex":7,"profile":"bloodmoon"},
        {"id":"identity_celestial_rune","kind":"fingerprints","name":"Celestial Rune","cost":35,"css":"#fbbf24","designIndex":8,"profile":"celestial"},
        {"id":"identity_abyssal_scanner","kind":"fingerprints","name":"Abyssal Scanner","cost":50,"css":"#a78bfa","designIndex":5,"profile":"abyss"},
        {"id":"identity_monarch_awakening","kind":"fingerprints","name":"Monarch Awakening","cost":80,"css":"#e0e7ff","designIndex":1,"profile":"monarch"},
        {"id":"identity_raid_frost","kind":"weapons","name":"Frost Reaver","cost":22,"css":"#38bdf8","designIndex":0,"profile":"frost"},
        {"id":"identity_raid_eclipse","kind":"weapons","name":"Eclipse Reaver","cost":36,"css":"#a78bfa","designIndex":0,"profile":"monarch"},
        {"id":"identity_raid_solar","kind":"weapons","name":"Celestial Glaive","cost":55,"css":"#fde68a","designIndex":0,"profile":"sunfire"},
        {"id":"identity_raid_crimson","kind":"weapons","name":"Blood Oath","cost":75,"css":"#f43f5e","designIndex":0,"profile":"bloodmoon"},
        {"id":"identity_raid_royal","kind":"auras","name":"Royal Aura","cost":25,"css":"#fbbf24","designIndex":12,"profile":"royal"},
        {"id":"identity_raid_storm","kind":"auras","name":"Thunder Dominion","cost":45,"css":"#60a5fa","designIndex":14,"profile":"storm"},
        {"id":"identity_raid_monarch","kind":"auras","name":"Monarch Halo","cost":70,"css":"#e0e7ff","designIndex":19,"profile":"monarch"},
        {"id":"identity_raid_sigil","kind":"frames","name":"Runic Bastion","cost":20,"css":"#5eead4","designIndex":11,"profile":"rune"},
        {"id":"identity_raid_moon","kind":"frames","name":"Bloodmoon Crest","cost":40,"css":"#f43f5e","designIndex":23,"profile":"blood"},
        {"id":"identity_raid_monarch_frame","kind":"frames","name":"Monarch Diadem","cost":75,"css":"#fde68a","designIndex":25,"profile":"monarch"}
    ]);
    // Permanent Gold cosmetics; independent of 24-hour relics and Raid Crystal rewards.
    const GOLD_COLLECTION=Object.freeze([
        {id:'weapon_iron',kind:'weapons',name:'Iron Blade',cost:1500,css:'#d1d5db',shape:'M61 57 89 6 84 1 50 52Z'},
        {id:'weapon_frost',kind:'weapons',name:'Frost Fang',cost:3500,css:'#7dd3fc',shape:'M52 53 58 38 73 24 70 19 90 2 86 25 78 29 69 48 61 59Z'},
        {id:'weapon_crimson',kind:'weapons',name:'Crimson Fang',cost:7500,css:'#fb7185',shape:'M50 53 59 35 65 39 70 17 77 22 89 0 91 19 83 35 75 31 69 52 61 59Z'},
        {id:'weapon_monarch',kind:'weapons',name:"Monarch’s Blade",cost:15000,css:'#c084fc',shape:'M49 53 56 35 62 38 64 22 77 18 89 0 91 21 82 30 77 47 69 44 61 60Z'},
        {id:'frame_gold_luxury',kind:'frames',name:'Luxury Frame',cost:5000,css:'#fbbf24',sigil:'♛'},
        {id:'frame_gold_celestial',kind:'frames',name:'Celestial Frame',cost:12000,css:'#93c5fd',sigil:'✦'},
        {id:'aura_gold_ember',kind:'auras',name:'Solar Ember Aura',cost:7500,css:'#fb923c'},
        {id:'aura_gold_aurora',kind:'auras',name:'Aurora Veil',cost:16000,css:'#34d399'},
        {id:'fp_gold_rune',kind:'fingerprints',name:'Rune Scanner',cost:2500,css:'#a78bfa',sigil:'✧'},
        {id:'fp_gold_royal',kind:'fingerprints',name:'Royal Scanner',cost:20000,css:'#fbbf24',sigil:'♛'},
        {"id":"v871_gold_weapons_0","kind":"weapons","name":"Verdant Edge","cost":4500,"css":"#34d399","shape":"M50 53 57 38 63 40 86 3 92 8 75 44 61 59Z"},
        {"id":"v871_gold_weapons_1","kind":"weapons","name":"Sakura Katana","cost":5500,"css":"#f9a8d4","shape":"M49 54 59 37 74 31 79 15 94 1 90 31 71 50 62 60Z"},
        {"id":"v871_gold_weapons_2","kind":"weapons","name":"Glacial Saber","cost":9000,"css":"#7dd3fc","shape":"M51 53 55 34 74 21 86 0 93 8 90 34 70 48 61 59Z"},
        {"id":"v871_gold_weapons_3","kind":"weapons","name":"Obsidian Blade","cost":18000,"css":"#a78bfa","shape":"M50 53 62 32 68 35 71 19 89 3 96 14 84 37 75 40 62 59Z"},
        {"id":"v871_gold_weapons_4","kind":"weapons","name":"Ember Cleaver","cost":6500,"css":"#fb923c","shape":"M49 53 57 36 69 34 80 10 90 1 93 22 86 34 70 49 62 60Z"},
        {"id":"v871_gold_weapons_5","kind":"weapons","name":"Steel Sentinel","cost":2800,"css":"#94a3b8","shape":"M50 53 59 37 65 40 68 24 84 18 91 0 94 24 80 41 61 59Z"},
        {"id":"v871_gold_weapons_6","kind":"weapons","name":"Sunfire Greatsword","cost":24000,"css":"#fbbf24","shape":"M50 54 58 35 65 38 80 6 89 0 92 14 85 38 71 49 61 60Z"},
        {"id":"v871_gold_weapons_7","kind":"weapons","name":"Bloodmoon Fang","cost":30000,"css":"#fb7185","shape":"M49 53 55 36 63 40 69 23 79 22 92 1 96 15 84 32 77 43 62 59Z"},
        {"id":"v871_gold_frames_0","kind":"frames","name":"Verdant Frame","cost":4000,"css":"#34d399","sigil":"✦"},
        {"id":"v871_gold_frames_1","kind":"frames","name":"Sakura Frame","cost":5500,"css":"#f9a8d4","sigil":"◇"},
        {"id":"v871_gold_frames_2","kind":"frames","name":"Glacial Frame","cost":8000,"css":"#7dd3fc","sigil":"❄"},
        {"id":"v871_gold_frames_3","kind":"frames","name":"Void Frame","cost":18000,"css":"#a78bfa","sigil":"◆"},
        {"id":"v871_gold_frames_4","kind":"frames","name":"Ember Frame","cost":6500,"css":"#fb923c","sigil":"☀"},
        {"id":"v871_gold_frames_5","kind":"frames","name":"Silver Crest","cost":3000,"css":"#94a3b8","sigil":"✧"},
        {"id":"v871_gold_frames_6","kind":"frames","name":"Astral Crown","cost":28000,"css":"#fbbf24","sigil":"♛"},
        {"id":"v871_gold_frames_7","kind":"frames","name":"Bloodmoon Frame","cost":22000,"css":"#fb7185","sigil":"☾"},
        {"id":"v871_gold_auras_0","kind":"auras","name":"Forest Veil","cost":5000,"css":"#34d399","sigil":"✦"},
        {"id":"v871_gold_auras_1","kind":"auras","name":"Sakura Mist","cost":7500,"css":"#f9a8d4","sigil":"◇"},
        {"id":"v871_gold_auras_2","kind":"auras","name":"Glacial Halo","cost":6000,"css":"#7dd3fc","sigil":"❄"},
        {"id":"v871_gold_auras_3","kind":"auras","name":"Void Emperor","cost":25000,"css":"#a78bfa","sigil":"◆"},
        {"id":"v871_gold_auras_4","kind":"auras","name":"Ember Storm","cost":12000,"css":"#fb923c","sigil":"☀"},
        {"id":"v871_gold_auras_5","kind":"auras","name":"Silver Mist","cost":3500,"css":"#94a3b8","sigil":"✧"},
        {"id":"v871_gold_auras_6","kind":"auras","name":"Solar Crown","cost":28000,"css":"#fbbf24","sigil":"♛"},
        {"id":"v871_gold_auras_7","kind":"auras","name":"Bloodmoon Aura","cost":20000,"css":"#fb7185","sigil":"☾"},
        {"id":"v871_gold_fingerprints_0","kind":"fingerprints","name":"Verdant Scanner","cost":3500,"css":"#34d399","sigil":"✦"},
        {"id":"v871_gold_fingerprints_1","kind":"fingerprints","name":"Sakura Scanner","cost":5500,"css":"#f9a8d4","sigil":"◇"},
        {"id":"v871_gold_fingerprints_2","kind":"fingerprints","name":"Neural Scanner","cost":4000,"css":"#7dd3fc","sigil":"❄"},
        {"id":"v871_gold_fingerprints_3","kind":"fingerprints","name":"Void Scanner","cost":16000,"css":"#a78bfa","sigil":"◆"},
        {"id":"v871_gold_fingerprints_4","kind":"fingerprints","name":"Ember Scanner","cost":7000,"css":"#fb923c","sigil":"☀"},
        {"id":"v871_gold_fingerprints_5","kind":"fingerprints","name":"Phantom Scanner","cost":14000,"css":"#fb7185","sigil":"✧"},
        {"id":"identity_gold_novice","kind":"weapons","name":"Silver Apprentice","cost":500,"css":"#cbd5e1","designIndex":0,"profile":"iron"},
        {"id":"identity_gold_tide","kind":"weapons","name":"Tidal Blade","cost":1000,"css":"#38bdf8","designIndex":0,"profile":"frost"},
        {"id":"identity_gold_jade","kind":"weapons","name":"Jade Scimitar","cost":1400,"css":"#4ade80","designIndex":0,"profile":"verdant"},
        {"id":"identity_gold_dawn","kind":"weapons","name":"Dawn Saber","cost":4500,"css":"#fbbf24","designIndex":0,"profile":"sunfire"},
        {"id":"identity_gold_mist","kind":"auras","name":"Azure Mist","cost":500,"css":"#38bdf8","designIndex":11,"profile":"mist"},
        {"id":"identity_gold_leaf","kind":"auras","name":"Emerald Breeze","cost":750,"css":"#4ade80","designIndex":10,"profile":"leaf"},
        {"id":"identity_gold_rose","kind":"auras","name":"Rose Halo","cost":1000,"css":"#f9a8d4","designIndex":12,"profile":"halo"},
        {"id":"identity_gold_violet","kind":"auras","name":"Violet Pulse","cost":1500,"css":"#a78bfa","designIndex":13,"profile":"pulse"},
        {"id":"identity_gold_royal","kind":"auras","name":"Golden Ascension","cost":6500,"css":"#fbbf24","designIndex":16,"profile":"solar"},
        {"id":"identity_gold_silver","kind":"frames","name":"Silver Circuit","cost":500,"css":"#cbd5e1","designIndex":3,"profile":"circuit"},
        {"id":"identity_gold_ocean","kind":"frames","name":"Ocean Crest","cost":800,"css":"#38bdf8","designIndex":8,"profile":"ocean"},
        {"id":"identity_gold_rose_frame","kind":"frames","name":"Rose Emblem","cost":1200,"css":"#f9a8d4","designIndex":17,"profile":"petal"},
        {"id":"identity_gold_topaz","kind":"frames","name":"Topaz Guard","cost":1500,"css":"#fbbf24","designIndex":12,"profile":"seal"},
        {"id":"identity_gold_azure","kind":"fingerprints","name":"Azure Seal","cost":600,"css":"#38bdf8","designIndex":4,"profile":"circuit"},
        {"id":"identity_gold_jade_scanner","kind":"fingerprints","name":"Jade Rune","cost":900,"css":"#4ade80","designIndex":2,"profile":"verdant"},
        {"id":"identity_gold_rose_scanner","kind":"fingerprints","name":"Rose Sigil","cost":1200,"css":"#f9a8d4","designIndex":3,"profile":"petal"},
        {"id":"identity_gold_sun","kind":"fingerprints","name":"Solar Gate","cost":1500,"css":"#fbbf24","designIndex":6,"profile":"solar"}
    ]);
    const STREAK_COLLECTION=Object.freeze([
        {id:'v94_streak_frame30',kind:'frames',name:'Unbroken Will',css:'#fbbf24',sigil:'✦'},
        {id:'v94_streak_aura100',kind:'auras',name:'Relentless Flame',css:'#fb923c',sigil:'☀'},
        {id:'v94_streak_weapon180',kind:'weapons',name:'Eternal Flame',css:'#fca5a5',shape:'M49 53 57 34 65 39 83 5 92 0 95 12 81 42 66 52 61 60Z'},
        {id:'v94_streak_frame365',kind:'frames',name:'Legendary Monarch',css:'#fde68a',sigil:'♛'},
        {id:'v94_streak_aura365',kind:'auras',name:'Ascendant Halo',css:'#c4b5fd',sigil:'✦'},
        {id:'v94_streak_fp365',kind:'fingerprints',name:'Legendary Seal',css:'#fbbf24',sigil:'♛'}
    ]);
    // R351: standalone cosmetic starter weapons; no purchase, damage or stat modifier.
    const R351_ART={"characters":{"kaze":[277,460,[[0.9491525423728814,0.5],[0.27796610169491526,0.4959183673469388]]],"ryujin":[286,460,[[0.9411764705882353,0.5],[0.26143790849673204,0.4959349593495935]]],"alden":[289,460,[[0.9025974025974026,0.5],[0.2435064935064935,0.5]]],"shirayuki":[302,460,[[0.9395770392749244,0.4633663366336634],[0.2930513595166163,0.4772277227722772]]],"ayame":[286,460,[[0.9463722397476341,0.4725490196078431],[0.24921135646687698,0.4745098039215686]]],"mizuki":[290,460,[[0.9177215189873418,0.45708582834331335],[0.2626582278481013,0.4630738522954092]]]},"weapons":{"dagger":[140,460,[[0.49645390070921985,0.20689655172413793]]],"greatsword":[170,460,[[0.5459459459459459,0.146]]],"holy":[177,460,[[0.5,0.17124735729386892]]],"staff":[172,460,[[0.5025641025641026,0.5988483685220729]]],"book":[288,340,[[0.5034722222222222,0.5176470588235295]]],"spear":[141,460,[[0.4968553459119497,0.6061776061776062]]]}};
    const R351_CHARACTERS=Object.freeze([['kaze','Kaze · Shadow Assassin'],['ryujin','Ryujin · Dragon Knight'],['alden','Alden · Holy Paladin'],['shirayuki','Shirayuki · Frost Mage'],['ayame','Ayame · Arcane Sorceress'],['mizuki','Mizuki · Spirit Guardian']]);
    const R351_STARTERS=Object.freeze([
        {id:'r351_shadow_daggers',name:'Shadow Daggers',art:'dagger',family:'dagger',css:'#c084fc',element:['Bayangan','Shadow','影'],symbol:'✦'},
        {id:'r351_dragon_greatsword',name:'Dragon Greatsword',art:'greatsword',family:'blade',css:'#fb7185',element:['Api naga','Dragon fire','竜炎'],symbol:'✶'},
        {id:'r351_holy_sword',name:'Holy Sword',art:'holy',family:'blade',css:'#fde68a',element:['Cahaya suci','Holy light','聖光'],symbol:'✧'},
        {id:'r351_frost_staff',name:'Frost Staff',art:'staff',family:'magic',css:'#7dd3fc',element:['Es','Frost','氷'],symbol:'❄'},
        {id:'r351_arcane_grimoire',name:'Arcane Grimoire',art:'book',family:'magic',css:'#a78bfa',element:['Arcane','Arcane','秘術'],symbol:'✷'},
        {id:'r351_spirit_spear',name:'Spirit Spear',art:'spear',family:'polearm',css:'#6ee7b7',element:['Roh','Spirit','精霊'],symbol:'◇'}
    ].map(x=>Object.freeze({...x,kind:'weapons',starter:true})));
    const R351_NEW=new Set(R351_CHARACTERS.map(x=>x[0]));
    const R351_LOADOUT=Object.freeze(Object.fromEntries(R351_CHARACTERS.map(([id],i)=>[id,R351_STARTERS[i].id])));
    // Called only by an explicit portrait commit (registration or avatar picker).
    // No save/render/reward here: caller commits portrait + character + weapon once.
    function applyAvatarLoadout(id){
        if(!R351_NEW.has(id)||activeBattle) return null;
        const v=state(), c=v.cosmetics, oldOwned=c.owned.weapons.slice(),oldWeapon=c.equipped.weapon;
        const had=Object.prototype.hasOwnProperty.call(gameState,'v351BattleCharacter'),oldChar=gameState.v351BattleCharacter;
        const weapon=R351_LOADOUT[id];
        if(!c.owned.weapons.includes(weapon)) c.owned.weapons.push(weapon);
        c.equipped.weapon=weapon;gameState.v351BattleCharacter=id;
        return ()=>{c.owned.weapons=oldOwned;c.equipped.weapon=oldWeapon;if(had)gameState.v351BattleCharacter=oldChar;else delete gameState.v351BattleCharacter;};
    }
    function avatarLoadoutMatches(id){return R351_NEW.has(id)&&hunterStyle()===id&&gameState.v7Raid?.cosmetics?.equipped?.weapon===R351_LOADOUT[id]&&gameState.v7Raid?.cosmetics?.owned?.weapons?.includes(R351_LOADOUT[id]);}
    const R351_LEGACY=['classic','illustrated','female'];
    const COSMETIC_ITEMS=Object.freeze([...RANK_FRAMES,...EXCHANGE,...GOLD_COLLECTION,...STREAK_COLLECTION,...R351_STARTERS]);
    const SLOT_BY_KIND={frames:'frame',auras:'aura',weapons:'weapon',fingerprints:'fingerprint'};
    const goldCost=item=>typeof getDiscountedShopCost==='function'?getDiscountedShopCost(item.cost):item.cost;
    const goldBalance=()=>Number(gameState.player?.gold);
    const goldLabel=n=>Number(n).toLocaleString(typeof v6UiLang==='function'&&v6UiLang()==='id'?'id-ID':typeof v6UiLang==='function'&&v6UiLang()==='ja'?'ja-JP':'en-US');
    const RANK_ORDER=['E-RANK','D-RANK','C-RANK','B-RANK','A-RANK','S-RANK','NATIONAL'];
    const getCosmetic=id=>COSMETIC_ITEMS.find(x=>x.id===id);
    const A = (value) => Array.isArray(value) ? value : [];
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const t = (id,en,ja) => typeof v6Text === 'function' ? v6Text(id,en,ja) : id;
    const localDate = (key) => { const a=String(key).split('-').map(Number); return new Date(a[0],a[1]-1,a[2],12); };
    const keyOf = (d) => typeof formatDateKey === 'function' ? formatDateKey(d) : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const plusDays = (key,n) => {const d=localDate(key);d.setDate(d.getDate()+n);return keyOf(d);};
    function weekKey(dateKey) { const d=localDate(dateKey); d.setDate(d.getDate()-((d.getDay()+6)%7));return keyOf(d); }
    function tierForRank() {
        try {const code=getPlayerRank(gameState.player.level,gameState.player.stats).rankCode;
            return code==='NATIONAL'||code==='S-RANK'?4:code==='A-RANK'?3:code==='B-RANK'?2:code==='C-RANK'?1:0;
        } catch(_) {return 0;}
    }
    function rankIndex() {
        try {
            const player=gameState&&gameState.player;
            const rank=getPlayerRank(player.level,player.stats).rankCode;
            return Math.max(0,RANK_ORDER.indexOf(rank));
        } catch (_) {return 0;}
    }
    // Idempotent migration and on-rank-up grant. Never sell or revoke rank frames.
    // Commit the owned items and the equipped frame in one save transaction.
    function syncRankFrames() {
        const v=state(),highest=Math.max(rankIndex(),Math.min(6,Number(gameState.progressionBalance?.highestHealedRank)||0),...RANK_FRAMES.filter(item=>v.cosmetics.owned.frames.includes(item.id)).map(item=>item.minRankIndex)),eligible=RANK_FRAMES.filter(item=>highest>=item.minRankIndex);
        const previous=v.cosmetics.owned.frames;
        const newItems=eligible.filter(item=>!previous.includes(item.id));
        if(!newItems.length)return false;
        const oldOwned=previous.slice(),oldEquipped=v.cosmetics.equipped.frame;
        v.cosmetics.owned.frames=[...new Set([...previous,...newItems.map(x=>x.id)])];
        // Equip the newest milestone unless a Shop frame was intentionally selected.
        const wasRankFrame=RANK_FRAMES.some(item=>item.id===oldEquipped);
        if(!oldEquipped||wasRankFrame) v.cosmetics.equipped.frame=eligible[eligible.length-1].id;
        if(typeof saveState!=='function'||saveState()!==true){
            v.cosmetics.owned.frames=oldOwned;
            v.cosmetics.equipped.frame=oldEquipped;
            return false;
        }
        return true;
    }
    function initialState() {return {version:1, defaultMode:'normal', raidCrystals:0, active:null, archive:{},
        lastBossId:null, seenBosses:[], questHitLedger:{}, cosmetics:{owned:{frames:[],auras:[]},equipped:{frame:null,aura:null}}, effects:'simple'};}
    function state() {
        if (!gameState.v7Raid || typeof gameState.v7Raid !== 'object' || Array.isArray(gameState.v7Raid)) gameState.v7Raid=initialState();
        const v=gameState.v7Raid;
        // Legacy defaultMode is retained for backup compatibility, not used for new raids.
        if (!v.archive || typeof v.archive!=='object' || Array.isArray(v.archive)) v.archive={};
        v.seenBosses=A(v.seenBosses);
        if(!v.questHitLedger || typeof v.questHitLedger!=='object' || Array.isArray(v.questHitLedger)) v.questHitLedger={};
        // Migrate recorded hits from older versions without granting a second attack.
        if(v.active && v.active.hits && typeof v.active.hits==='object')
            for(const key of Object.keys(v.active.hits)) v.questHitLedger[key]=v.active.week;
        if (!v.cosmetics || typeof v.cosmetics!=='object') v.cosmetics={owned:{frames:[],auras:[]},equipped:{frame:null,aura:null}};
        if (!v.cosmetics.owned) v.cosmetics.owned={frames:[],auras:[]};
        if (!v.cosmetics.equipped) v.cosmetics.equipped={frame:null,aura:null};
        v.cosmetics.owned.frames=A(v.cosmetics.owned.frames);
        v.cosmetics.owned.auras=A(v.cosmetics.owned.auras);
        for(const kind of ['weapons','fingerprints']){
            v.cosmetics.owned[kind]=A(v.cosmetics.owned[kind]);
            const slot=SLOT_BY_KIND[kind];
            if(!v.cosmetics.owned[kind].includes(v.cosmetics.equipped[slot])||getCosmetic(v.cosmetics.equipped[slot])?.kind!==kind)v.cosmetics.equipped[slot]=null;
        }
        v.raidCrystals=Math.max(0,Math.floor(Number(v.raidCrystals)||0));
        return v;
    }
    // Adaptive raid v2: each active calendar day offers up to 100 damage,
    // independent of how many Daily Quests are scheduled for that day.
    function planForDay(day) {
        const ids = [...new Set(A(gameState.quests)
            .filter(q => q && q.id != null && q.category === 'Daily Quest' && isQuestActiveOnDate(q,day))
            .map(q => String(q.id)))].sort();
        return {questIds:ids};
    }
    function plansForWeek(start) {
        const plans={};
        for(let i=0;i<7;i++) {
            const day=plusDays(start,i);
            plans[day]=planForDay(day);
        }
        return plans;
    }
    function raidPotential(plans) {
        return Object.values(plans||{}).filter(p=>p && Array.isArray(p.questIds) && p.questIds.length>0).length * DAILY_POTENTIAL;
    }
    function updateAdaptiveTargets(w) {
        if(!w || w.balanceVersion!==2)return false;
        // The weekly Boss HP/targets are locked at creation; future Quest edits
        // only change how the next day's 100 potential damage is distributed.
        // This prevents shrinking the weekly target by deleting Habits.
        w.projectedPotential=raidPotential(w.dayPlans);
        return false;
    }
    function refreshFuturePlans(dateKey) {
        const w=state().active;
        if(!w || w.closed || w.balanceVersion!==2 || w.week!==weekKey(dateKey))return false;
        let changed=false;
        // Today and previous dates are immutable. Edits affect TOMORROW onward.
        for(let i=0;i<7;i++) {
            const day=plusDays(w.week,i);
            if(day<=dateKey)continue;
            const next=planForDay(day),old=w.dayPlans[day];
            if(!old || JSON.stringify(old.questIds)!==JSON.stringify(next.questIds)) {
                w.dayPlans[day]=next;changed=true;
            }
        }
        return updateAdaptiveTargets(w) || changed;
    }
    function prepareSave() {
        // Called before app.js serializes gameState, not from raid saveState():
        // schedule edits are committed atomically with recalculated future capacity.
        return refreshFuturePlans(keyOf(new Date()));
    }
    // Today's unspent allocation follows the current schedule, while recorded attacks stay immutable.
    function adaptiveAllocation(w,dateKey,id) {
        const plan=w.dayPlans?.[dateKey], oldIds=Array.isArray(plan?.questIds)?plan.questIds:[];
        const prefix=dateKey+'|', hits=Object.entries(w.hits||{}).filter(([k])=>k.startsWith(prefix));
        const prior=w.dayAllocationUnits?.[dateKey];
        // Older saves did not track allocation; reserve original shares, even for partial hits.
        const total=DAILY_POTENTIAL*DAMAGE_SCALE;
        const legacySpent=hits.reduce((sum,[k,value])=>{
            const i=oldIds.indexOf(k.slice(prefix.length));
            const share=i>=0?Math.floor(total/oldIds.length)+(i<total%oldIds.length?1:0):0;
            return sum+Math.max(share,Math.round((Number(value)||0)*DAMAGE_SCALE));
        },0);
        const spent=Math.min(total,Math.max(0,Number.isFinite(prior)?prior:legacySpent));
        const ids=planForDay(dateKey).questIds.filter(k=>!Object.prototype.hasOwnProperty.call(w.hits||{},prefix+k)&&!Object.prototype.hasOwnProperty.call(state().questHitLedger,prefix+k));
        const index=ids.indexOf(String(id)),remaining=total-spent;
        if(index<0||!remaining)return {units:0,spent};
        return {units:Math.floor(remaining/ids.length)+(index<remaining%ids.length?1:0),spent};
    }
    function initializeEmptyRaid(w,dateKey){
        if(w.maxDamage>0||w.rewardClaimed||w.closed||Object.keys(w.hits||{}).length)return;
        const plans=plansForWeek(w.week);for(const day of Object.keys(plans))if(day<dateKey)plans[day]=w.dayPlans?.[day]||{questIds:[]};
        const potential=raidPotential(plans);if(!potential)return;
        w.dayPlans=plans;w.weekPotential=potential;w.maxDamage=Math.ceil(potential*.60);w.normalTarget=Math.ceil(potential*.40);w.challengeTarget=w.maxDamage;
    }
    function countsByBoss(v) {
        const counts={};
        for(const r of Object.values(v.archive)) if(r&&r.won) counts[r.bossId]=(counts[r.bossId]||0)+1;
        return counts;
    }
    function chooseBoss(v,week) {
        const tier=tierForRank();
        const ordinal=Math.floor(localDate(week).getTime()/604800000);
        const eligible=ROSTER.filter(b=>tier>0&&ordinal%5===0?b.tier<tier:b.tier===tier);
        const counts=countsByBoss(v);
        const alternatives=eligible.length>1?eligible.filter(b=>b.id!==v.lastBossId):eligible;
        const pool=alternatives.length?alternatives:eligible;
        // Prefer undiscovered / uncompleted stories; every qualified boss stays eligible.
        const unseen=pool.filter(b=>!v.seenBosses.includes(b.id)&&!Object.values(v.archive).some(r=>r&&r.bossId===b.id));
        const candidates=unseen.length?unseen:pool;
        const best=Math.min(...candidates.map(b=>counts[b.id]||0));
        const tie=candidates.filter(b=>(counts[b.id]||0)===best);
        const number=Array.from(week).reduce((x,ch)=>x*31+ch.charCodeAt(0),0);
        return tie[Math.abs(number)%tie.length];
    }
    function createWeek(v,key) {
        const b=chooseBoss(v,key);
        const dayPlans=plansForWeek(key);
        const potential=raidPotential(dayPlans);
        const maxDamage=Math.ceil(potential*.60);
        const w={week:key,bossId:b.id,rankTier:b.tier,balanceVersion:2,dayPlans,weekPotential:potential,
            maxDamage,normalTarget:Math.ceil(potential*.40),
            challengeTarget:maxDamage,mode:'adaptive',damage:0,hits:{},battleView:{seenHitKeys:[]},seen:false,closed:false};
        v.active=w;v.lastBossId=b.id;
        return w;
    }
    // Actual ledger determines eligibility, independently of optional animation.
    function normalCleared(w, damage=w.damage) { return w.maxDamage>0 && damage+1e-6>=w.normalTarget; }
    function modeCleared(w, damage=w.damage) { return w.maxDamage>0 && damage+1e-6>=w.challengeTarget; }
    function claimedTier(w) { return w.rewardTier || (w.mode==='challenge'?'challenge':'normal'); }
    function challengeClaimed(w){return !!(w.rewardClaimed&&claimedTier(w)==='challenge');}
    function normalPaid(w){return !!(w.rewardClaimed&&claimedTier(w)==='normal');}
    function activeClaimable(v,w) {
        return !!(w && !w.closed && !v.archive[w.week] && !challengeClaimed(w) && normalCleared(w) && (!normalPaid(w)||modeCleared(w)));
    }
    function finalizeWeek(v) {
        const w=v.active;
        if(!w||w.closed||v.archive[w.week]) return false;
        const won=w.maxDamage>0&&w.damage+1e-6>=w.normalTarget;
        const challenge=won&&(challengeClaimed(w)||modeCleared(w));
        const upgrade=challenge&&normalPaid(w);
        const paid=!!w.rewardClaimed&&!upgrade;
        // Reward stays pending until user claims it. No changes to Hunter HP/streak.
        const dayDamage={};
        for(const [hitKey,raw] of Object.entries(w.hits||{})) {
            const day=hitKey.split('|')[0];
            if(!/^\d{4}-\d{2}-\d{2}$/.test(day))continue;
            dayDamage[day]=Math.round(((dayDamage[day]||0)+Math.max(0,Number(raw)||0))*100)/100;
        }
        v.archive[w.week]={week:w.week,bossId:w.bossId,mode:w.mode,damage:w.damage,
            maxDamage:w.maxDamage,normalTarget:w.normalTarget,won,challenge,claimed:!won||paid,
            gold:won?(upgrade?0:120):0,crystals:won?(upgrade?4:challenge?10:6):0,
            ...(upgrade?{normalPaid:true}:{}),
            hits:Object.keys(w.hits||{}).length,
            // Snapshot purely for historical statistics; never used in rewards.
            dayDamage,daysContributed:Object.keys(dayDamage).filter(k=>dayDamage[k]>0).length};
        w.closed=true;
        return true;
    }
    function advance(dateKey) {
        const v=state(),week=weekKey(dateKey||keyOf(new Date()));
        if (v.active && week < v.active.week) return false; // Device clock moved backwards.
        if (v.active && v.active.week===week) return refreshFuturePlans(dateKey||keyOf(new Date()));
        if (v.active) finalizeWeek(v);
        createWeek(v,week);
        return true;
    }
    function recordQuest(q,dateKey,credit=1) {
        if(!q ||q.category!=='Daily Quest'||!q.completed||q.id == null) return false;
        const today=keyOf(new Date());
        // The quest event must belong to today; no rewards for backdated edits.
        if(dateKey!==today || !isQuestActiveOnDate(q,dateKey)) return false;
        const v=state();advance(dateKey);
        const w=v.active;
        if(!w||w.week!==weekKey(dateKey)||w.closed) return false;
        if(w.balanceVersion===2)initializeEmptyRaid(w,dateKey);
        if(w.maxDamage<=0)return false;
        const hitKey=dateKey+'|'+String(q.id);
        // Two independent persistent guards protect against toggle/recheck, reordering,
        // reloading the app, and a partially migrated combat record.
        if (Object.prototype.hasOwnProperty.call(w.hits,hitKey) ||
            Object.prototype.hasOwnProperty.call(v.questHitLedger,hitKey)) return false;
        // If the weekly maximum was reached, don't create zero-damage queued attacks.
        if(challengeClaimed(w)||modeCleared(w))return false;
        const allocation=w.balanceVersion===2?adaptiveAllocation(w,dateKey,q.id):null;
        const hit=(allocation?allocation.units/DAMAGE_SCALE:LEGACY_HIT)*Math.max(0,Math.min(1,Number(credit)||0));
        if(hit<=0)return false;
        battleView(w); // Capture old hits as displayed BEFORE adding a new pending hit.
        const limit=w.maxDamage;
        const awarded=Math.max(0,Math.min(hit,limit-w.damage));
        w.hits[hitKey]=Math.round(awarded*DAMAGE_SCALE)/DAMAGE_SCALE;
        w.damage=Math.round(Math.min(limit,w.damage+awarded)*DAMAGE_SCALE)/DAMAGE_SCALE;
        v.questHitLedger[hitKey]=w.week;
        if(allocation){w.dayAllocationUnits=w.dayAllocationUnits||{};w.dayAllocationUnits[dateKey]=allocation.spent+allocation.units;}
        return true;
    }
    // Display-only progression. The authoritative combat ledger remains w.hits / w.damage.
    // Migration: Beta 05 already showed all existing HP reductions immediately, so
    // previously-recorded hits are treated as already displayed to avoid rewinding HP.
    function battleView(w) {
        if (!w || !w.hits || typeof w.hits !== 'object') return {seenHitKeys:[]};
        const allKeys=Object.keys(w.hits);
        if (!w.battleView || typeof w.battleView!=='object' || !Array.isArray(w.battleView.seenHitKeys))
            w.battleView={seenHitKeys:allKeys.slice()};
        const valid=new Set(allKeys), distinct=new Set();
        w.battleView.seenHitKeys=w.battleView.seenHitKeys.filter(key=>{
            if(typeof key!=='string'||!valid.has(key)||distinct.has(key))return false;
            distinct.add(key);return true;
        });
        return w.battleView;
    }
    function battleProgress(w) {
        const viewed=new Set(battleView(w).seenHitKeys);
        const max=Math.max(0,Number(w.maxDamage)||0);
        const recorded=Math.max(0,Math.min(max,Number(w.damage)||0));
        const pending=[];
        let tally=0;
        for(const [key,raw] of Object.entries(w.hits||{})) {
            const amount=Math.max(0,Number(raw)||0);
            const effective=Math.min(amount,Math.max(0,max-tally));
            tally+=effective;
            if(!viewed.has(key))pending.push({key,amount:effective});
        }
        const pendingDamage=pending.reduce((sum,h)=>sum+h.amount,0);
        const displayedDamage=Math.max(0,recorded-pendingDamage);
        return {pending,displayedDamage,recorded,max};
    }
    function commitSeenHits(w,keys) {
        // Save only the presentation checkpoint; never change w.damage, hits, rewards or HP.
        if(!w||w!==state().active)return false;
        const view=battleView(w),before=view.seenHitKeys.slice();
        const valid=new Set(Object.keys(w.hits||{}));
        for(const key of keys)if(valid.has(key)&&!view.seenHitKeys.includes(key))view.seenHitKeys.push(key);
        if(saveState()===false) {view.seenHitKeys=before;return false;}
        return true;
    }
    let activeBattle=null;
    let battleTimer=null;
    function cancelBattle() {
        window.R3512Combat?.stop();
        if(battleTimer!==null){clearTimeout(battleTimer);battleTimer=null;}
        activeBattle=null;
        const arena=document.querySelector('.v7-replay-stage');
        if(arena)arena.classList.remove('v7-replay-active','v7-move-shadow','v7-move-phantom','v7-move-abyss','v7-visual-only-active','v7-final-blow');
        const action=document.getElementById('v7-watch-battle');if(action)action.disabled=false;
        const again=document.getElementById('v7-visual-replay');if(again)again.disabled=false;
    }
    function scheduleBattle(fn,ms){battleTimer=setTimeout(()=>{battleTimer=null;fn();},ms);}

function renderVictory(w,p) {
    if(!w || !p || !normalCleared(w,p.displayedDamage))return '';
    const challenge=challengeClaimed(w)||modeCleared(w,p.displayedDamage);
    const b=ROSTER.find(x=>x.id===w.bossId);
    const label=challenge?t('✦ CHALLENGE CLEAR · BOSS DEFEATED!','✦ CHALLENGE CLEAR · BOSS DEFEATED!','✦ チャレンジ達成 · ボス撃破！'):
        t('⚔ NORMAL CLEAR','⚔ NORMAL CLEAR','⚔ 通常クリア');
    const desc=challenge?t('Boss berhasil dikalahkan sepenuhnya!','The Boss is fully defeated!','ボスを完全撃破！'):
        normalPaid(w)?t('Hadiah Normal diterima. Lanjutkan untuk 4 Kristal tambahan.','Normal claimed. Continue for 4 additional Crystals.','通常報酬受取済み。追加4クリスタルを目指そう。'):
        t('Klaim sekarang atau lanjutkan sampai HP Boss habis.','Claim now or continue until the Boss HP reaches zero.','今すぐ受け取るか、HPがゼロになるまで続けよう。');
    const gold=normalPaid(w)?0:120,crystals=normalPaid(w)?(challenge?4:0):challenge?10:6;
    const bonus=challenge?`<div class="v7-victory-bonus">✨ ${esc(t('Eclipse Aura permanen saat Challenge Clear pertama.','Permanent Eclipse Aura on your first Challenge Clear.','初回達成でエクリプスオーラ。'))}</div>`:'';
    const provisional=p.pending.length>0?`<small class="v7-victory-pending">${esc(t('Masih ada serangan menunggu ditampilkan.','More queued attacks remain.','未再生の攻撃あり。'))}</small>`:'';
    return `<div class="v7-victory-card ${challenge?'v7-victory-challenge':''}" role="status" aria-live="polite">
      <div class="v7-victory-kicker">🏆 ${esc(t('HASIL RAID MINGGUAN','WEEKLY RAID RESULT','週間レイド結果'))}</div>
      <h3>${esc(label)}</h3>
      <div class="v7-victory-boss">${b?`<img src="images/bosses/${esc(b.id)}.webp" alt="" loading="lazy">`:''}<span>${esc(b?b.name:'Boss')}<small>${esc(desc)}</small></span></div>
      <div class="v7-victory-rewards">
        <div><strong>🪙 +${gold}</strong><small>Gold</small></div>
        <div><strong>💠 +${crystals}</strong><small>${esc(t('Kristal Raid','Raid Crystals','レイドクリスタル'))}</small></div>
      </div>${bonus}${provisional}
      <p class="v7-victory-info">${esc(t('Total hadiah mingguan maksimal 120 Gold dan 10 Kristal. Normal dapat ditingkatkan ke Challenge.','Weekly maximum: 120 Gold and 10 Crystals. Normal can be upgraded to Challenge.','週の報酬上限：120ゴールドと10クリスタル。通常からチャレンジへ更新可能。'))}</p>
    </div>`;
}
function paintVictory(w,p) {
    const slot=document.getElementById('v7-victory-slot');
    if(slot)slot.innerHTML=renderVictory(w,p);
}
    function damageLabel(n) {
        const value=Math.round((Number(n)||0)*100)/100;
        return Number.isInteger(value)?String(value):value.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
    }
    function paintBattleHP(w) {
        if(!w.maxDamage)return hunterSelector()+`<div class="v7-raid-panel"><h3>${esc(t('RAID SIAGA','RAID STANDBY','レイド待機中'))}</h3><p>${esc(t('Buat dan selesaikan Daily Quest untuk memulai.','Create and complete a Daily Quest to begin.','デイリークエストを作成して完了しましょう。'))}</p></div>`;
        const p=battleProgress(w),remaining=p.max-p.displayedDamage;
        const label=document.getElementById('v7-boss-hp-number');
        const track=document.getElementById('v7-boss-hp-track');
        const bar=document.getElementById('v7-boss-hp-fill');
        const pending=document.getElementById('v7-pending-hits');
        if(label)label.textContent=damageLabel(remaining)+' / '+damageLabel(p.max);
        if(track)track.setAttribute('aria-valuenow',String(remaining));
        if(bar)bar.style.width=(p.max?100*remaining/p.max:0)+'%';
        if(pending)pending.textContent=p.pending.length+' '+t('serangan menunggu','attacks queued','未再生の攻撃');
        const arena=document.querySelector('.v7-boss-card');
        if(arena) {
            arena.classList.toggle('v7-enraged',normalCleared(w,p.displayedDamage)&&!challengeClaimed(w)&&!modeCleared(w,p.displayedDamage));
            arena.classList.toggle('v7-defeated',modeCleared(w,p.displayedDamage));
        }
        paintVictory(w,p); // visual-only: never finalizes rewards or changes actual raid HP.
        return p;
    }
    function battleFrames(hits) {
        // 1-5: individual attacks; 6-15: compact combos; 16+: short montage.
        if(hits.length<=5)return hits.map(h=>[h]);
        const groups=hits.length<=15?5:6;
        const chunk=Math.ceil(hits.length/groups),frames=[];
        for(let i=0;i<hits.length;i+=chunk)frames.push(hits.slice(i,i+chunk));
        return frames;
    }
    const ATTACKS=[
        {name:()=>t('TEBASAN BAYANGAN','SHADOW SLASH','シャドウスラッシュ'),style:'v7-move-shadow'},
        {name:()=>t('SERANGAN BAYANGAN','PHANTOM STRIKE','ファントムストライク'),style:'v7-move-phantom'},
        {name:()=>t('PENGHANCUR JURANG','ABYSS BREAKER','アビスブレイカー'),style:'v7-move-abyss'}
    ];
    const RPG98_WEAPON_FX=Object.freeze({"default":["cyan","#67e8f9","✦","Energi biru","Azure energy","蒼いエネルギー",6,125],"weapon_iron":["iron","#d1d5db","✧","Baja","Steel","鋼",3,106],"weapon_frost":["frost","#7dd3fc","❄","Es","Frost","氷",8,122],"weapon_crimson":["crimson","#fb7185","✶","Bara merah","Crimson","紅炎",6,132],"weapon_monarch":["monarch","#c084fc","✷","Raja bayangan","Monarch","影の王",10,145],"v871_gold_weapons_0":["verdant","#34d399","✿","Alam","Verdant","緑",6,114],"v871_gold_weapons_1":["sakura","#f9a8d4","❀","Sakura","Sakura","桜",3,144],"v871_gold_weapons_2":["glacial","#7dd3fc","◇","Kristal es","Glacial","氷晶",11,135],"v871_gold_weapons_3":["obsidian","#a78bfa","◆","Obsidian","Obsidian","黒曜石",12,120],"v871_gold_weapons_4":["ember","#fb923c","✺","Api","Ember","炎",9,125],"v871_gold_weapons_5":["sentinel","#94a3b8","✚","Penjaga","Sentinel","守護",5,115],"v871_gold_weapons_6":["sunfire","#fbbf24","☀","Cahaya surya","Sunfire","太陽",12,150],"v871_gold_weapons_7":["bloodmoon","#fb7185","☾","Bulan merah","Bloodmoon","血月",7,138],"v94_streak_weapon180":["eternal","#fca5a5","✹","Api abadi","Eternal Flame","永遠の炎",8,148],"identity_raid_frost":["frost","#38bdf8","❅","Es","Frost","氷",10,137],"identity_raid_eclipse":["monarch","#a78bfa","✷","Raja bayangan","Monarch","影の王",13,151],"identity_raid_solar":["sunfire","#fde68a","✺","Cahaya surya","Sunfire","太陽",9,158],"identity_raid_crimson":["bloodmoon","#f43f5e","☾","Bulan merah","Bloodmoon","血月",10,146],"identity_gold_novice":["iron","#cbd5e1","✧","Baja","Steel","鋼",3,92],"identity_gold_tide":["frost","#38bdf8","≋","Es","Frost","氷",6,119],"identity_gold_jade":["verdant","#4ade80","✿","Alam","Verdant","緑",5,128],"identity_gold_dawn":["sunfire","#fbbf24","☼","Cahaya surya","Sunfire","太陽",8,140]});
    function weaponFx(id){const item=R351_STARTERS.find(x=>x.id===id);return item?[item.art,item.css,item.symbol,...item.element,8,132]:RPG98_WEAPON_FX[id]||RPG98_WEAPON_FX.default;}
    function r351Family(id){return R351_STARTERS.find(x=>x.id===id)?.family||'legacy';}
    function r351ComboName(id,index){const names={dagger:[['Tebas cepat','Quick Slash','高速斬撃'],['Tebas silang','Cross Slash','交差斬り'],['Serangan bayangan','Shadow Burst','影の一撃']],blade:[['Tebasan','Slash','斬撃'],['Tebasan silang','Cross Slash','交差斬り'],['Benturan energi','Impact Burst','衝撃波']],magic:[['Proyektil','Magic Bolt','魔法弾'],['Ledakan area','Area Burst','範囲魔法'],['Sihir pamungkas','Arcane Burst','秘術解放']],polearm:[['Tusukan','Thrust','突き'],['Sapuan','Sweep','薙ぎ払い'],['Gelombang roh','Spirit Impact','精霊波']]};const n=names[r351Family(id)]?.[index%3];return n?t(...n):ATTACKS[index%3].name();}
    function applyWeaponFx(stage,id){if(!stage)return;const f=weaponFx(id);stage.dataset.weaponFx=f[0];stage.dataset.r351Family=r351Family(id);stage.style.setProperty('--rpg98-fx',f[1]);stage.style.setProperty('--rpg98-slash-height',f[6]+'px');stage.style.setProperty('--rpg98-slash-width',f[7]+'px');const impact=stage.querySelector('.v7-replay-impact');if(impact)impact.textContent=f[2];}
    function attackFxName(id,index){const f=weaponFx(id);return t(f[3],f[4],f[5])+' · '+r351ComboName(id,index);}
    function playBattleFrame(session) {
        if(activeBattle!==session)return;
        const stage=document.querySelector('.v7-replay-stage');
        if(!stage || !stage.isConnected || document.hidden) {cancelBattle();return;}
        if(session.step>=session.frames.length) {
            cancelBattle();
            render(); // Final state and buttons; nothing further is charged.
            return;
        }
        const frame=session.frames[session.step];
        const move=ATTACKS[session.step%ATTACKS.length];
        stage.classList.remove('v7-replay-active','v7-move-shadow','v7-move-phantom','v7-move-abyss');
        void stage.offsetWidth; // restart CSS-only animations
        const name=document.getElementById('v7-attack-name');
        const impact=document.getElementById('v7-damage-float');
        applyWeaponFx(stage,session.weapon);
        if(name)name.textContent=attackFxName(session.weapon,session.step)+(frame.length>1?'  ×'+frame.length:'');
        if(impact)impact.textContent='';
        stage.classList.add('v7-replay-active',move.style);
        if(!session.reduced&&r3512Visual(stage,session.weapon,session.step%3,true)){
            const slot=window.R3512Combat?.visualSlot(),visual=window.R3512Combat?.visualName();
            if(Number.isInteger(slot)&&slot<3){stage.classList.remove(...ATTACKS.map(a=>a.style));stage.classList.add(ATTACKS[slot].style);}
            if(name&&(visual||Number.isInteger(slot)&&slot<3))name.textContent=(visual?t(...visual):attackFxName(session.weapon,slot))+(frame.length>1?'  ×'+frame.length:'');
        }
        stage.classList.toggle('v7-visual-only-active',session.visualOnly);
        // Only decorative audio. The damage ledger is never touched by SoundFX.
        try { if(typeof SoundFX!=='undefined' && SoundFX.playBattleAttack) SoundFX.playBattleAttack(session.step%ATTACKS.length,'windup',r351Family(session.weapon)); } catch (_) {}
        // The HP bar changes at impact, not on Quest completion or on button press.
        scheduleBattle(()=>{
            if(activeBattle!==session || document.hidden || !stage.isConnected){cancelBattle();return;}
            // Capture display progress for audio cues only. Raid math stays untouched.
            const beforeSoundProgress = battleProgress(session.week);
            if(!session.visualOnly && !commitSeenHits(session.week,frame.map(h=>h.key))){
                cancelBattle();render();return; // no lost or duplicate damage on save failure
            }
            const total=frame.reduce((sum,h)=>sum+h.amount,0);
            if(impact)impact.textContent=total>0?'−'+damageLabel(total):'';
            if(!session.visualOnly){
                const after=paintBattleHP(session.week);
                if(!modeCleared(session.week,beforeSoundProgress.displayedDamage)&&modeCleared(session.week,after.displayedDamage))stage.classList.add('v7-final-blow');
            }else if(session.step===session.frames.length-1&&modeCleared(session.week,battleProgress(session.week).displayedDamage)){stage.classList.add('v7-final-blow');}
            // SFX plays at the precise frame of visual HP impact; replay is still free.
            try { if(typeof SoundFX!=='undefined' && SoundFX.playBattleAttack) SoundFX.playBattleAttack(session.step%ATTACKS.length,'impact',r351Family(session.weapon)); } catch (_) {}
            // Sound does NOT mutate game progress and is also available in free Replay.
            try {
                if(typeof SoundFX!=='undefined' && SoundFX.playBossReaction) {
                    const afterSoundProgress = session.visualOnly ? null : battleProgress(session.week);
                    const target = session.week.challengeTarget;
                    const crossedVictory = afterSoundProgress && beforeSoundProgress.displayedDamage < target && afterSoundProgress.displayedDamage >= target;
                    SoundFX.playBossReaction(session.week.bossId, crossedVictory ? 'defeat' : 'hit');
                }
            } catch (_) {}
            session.step++;
            scheduleBattle(()=>playBattleFrame(session),session.reduced?110:stage.classList.contains('v7-final-blow')?1150:760);
        },session.reduced?0:440);
    }
    function focusBattleArena(){
        const arena=document.querySelector('.v7-battle-arena');if(!arena)return;
        const rect=arena.getBoundingClientRect(), top=document.querySelector('header.hunter-hud')?.getBoundingClientRect().bottom||0;
        const nav=document.querySelector('nav'), bottom=Math.min(window.innerHeight,nav?.getBoundingClientRect().top||window.innerHeight);
        if(rect.top<top+8||rect.bottom>bottom-8){
            arena.scrollIntoView({block:'start',behavior:'instant'});
            // Account for the fixed HUD, independent of the current font setting.
            const delta=arena.getBoundingClientRect().top-top-8;
            if(Math.abs(delta)>4){let parent=arena.parentElement;while(parent&&parent!==document.body&&parent!==document.documentElement){if(/(auto|scroll)/.test(getComputedStyle(parent).overflowY)&&parent.scrollHeight>parent.clientHeight+4)break;parent=parent.parentElement;}if(!parent||parent===document.body||parent===document.documentElement)window.scrollBy(0,delta);else parent.scrollTop+=delta;}
        }
    }
    function replay() {
        if(activeBattle)return false;
        const w=state().active;if(!w)return false;
        const progress=battleProgress(w);
        if(state().effects==='off')return progress.pending.length>0?skipBattle():false;
        const visualOnly=progress.pending.length===0;
        // Rewatch is visual-only. It never changes the viewed checkpoint or actual HP.
        const hits=visualOnly ? Object.entries(w.hits||{}).slice(-3).map(([key,amount])=>({key,amount:Number(amount)||0})) : progress.pending;
        if(!hits.length)return false;
        const reduced=state().effects==='off'||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
        const session={week:w,frames:battleFrames(hits),step:0,visualOnly,reduced,weapon:state().cosmetics.equipped.weapon};
        activeBattle=session;
        const btn=document.getElementById('v7-watch-battle');if(btn)btn.disabled=true;
        focusBattleArena();
        playBattleFrame(session);
        return true;
    }
    function replayVisual() {
        if(activeBattle || state().effects==='off')return false;
        const w=state().active;if(!w)return false;
        const alreadySeen=new Set(battleView(w).seenHitKeys);
        const hits=Object.entries(w.hits||{}).filter(([key])=>alreadySeen.has(key))
            .slice(-5).map(([key,amount])=>({key,amount:Number(amount)||0}));
        if(!hits.length)return false;
        const reduced=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        const session={week:w,frames:battleFrames(hits),step:0,visualOnly:true,reduced,weapon:state().cosmetics.equipped.weapon};
        activeBattle=session;
        const btn=document.getElementById('v7-visual-replay');if(btn)btn.disabled=true;
        focusBattleArena();
        playBattleFrame(session);
        return true;
    }
    function skipBattle() {
        const w=state().active;if(!w)return false;
        const pending=battleProgress(w).pending;
        if(!pending.length)return false;
        cancelBattle();
        if(!commitSeenHits(w,pending.map(h=>h.key)))return false;
        render();return true;
    }
    function pendingRewards() {return Object.values(state().archive).filter(r=>r&&r.won&&!r.claimed).sort((a,b)=>a.week.localeCompare(b.week));}
    function claim(week) {
        const v=state(), archived=v.archive[week], w=v.active;
        const live=!archived && w && w.week===week && activeClaimable(v,w);
        const full=live&&modeCleared(w);
        const upgrade=live&&full&&normalPaid(w);
        const r=live?{won:true,claimed:false,gold:upgrade?0:120,crystals:upgrade?4:full?10:6,challenge:full,bossId:w.bossId}:archived;
        if(activeBattle||!r||!r.won||r.claimed) return false;
        // No XP, streak, rank or battle buffs; gold and crystals only.
        if(!gameState.player||!Number.isFinite(Number(gameState.player.gold))) return false;
        const oldGold=gameState.player.gold,oldCrystals=v.raidCrystals;
        const hadAura=v.cosmetics.owned.auras.includes('aura_eclipse');
        r.claimed=true;
        const oldTier=live?w.rewardTier:undefined,oldClaimed=live?w.rewardClaimed:undefined;
        if(live){w.rewardClaimed=true;w.rewardTier=r.challenge?'challenge':'normal';}
        gameState.player.gold=Number(gameState.player.gold)+r.gold;
        const oldReport=JSON.stringify(gameState.v8Report||null);
        V8Core.recordGold(gameState,r.gold);
        v.raidCrystals+=r.crystals;
        if(r.challenge && !hadAura) v.cosmetics.owned.auras.push('aura_eclipse');
        if(saveState() !== true) {
            gameState.v8Report=JSON.parse(oldReport);
            r.claimed=false;if(live){if(oldClaimed===undefined)delete w.rewardClaimed;else w.rewardClaimed=oldClaimed;if(oldTier===undefined)delete w.rewardTier;else w.rewardTier=oldTier;}gameState.player.gold=oldGold;v.raidCrystals=oldCrystals;
            if(!hadAura)v.cosmetics.owned.auras=v.cosmetics.owned.auras.filter(id=>id!=='aura_eclipse');
            return false;
        }
        try{renderAll();render();}catch(e){console.error('Raid reward saved; refresh failed',e);}
        showClaimReward(r,r.challenge&&!hadAura);return true;
    }
    // Normal may be claimed early; a later Challenge pays only the difference.
    function closeClaimDialog() {
        const el=document.getElementById('v7-claim-overlay');
        if(el){el.remove();const btn=document.querySelector('.v7-live-claim button, .v7-archive-reward-row button');if(btn)btn.focus();}
    }
    function claimDialog(html, reward=false) {
        closeClaimDialog();
        const el=document.createElement('div');el.id='v7-claim-overlay';el.className='v7-claim-overlay';
        el.innerHTML=`<section class="v7-claim-modal ${reward?'v7-claim-reveal':''}" role="dialog" aria-modal="true" aria-labelledby="v7-claim-title">${html}</section>`;
        document.body.appendChild(el);
        el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeClaimDialog();}else if(e.key==='Tab'){const buttons=Array.from(el.querySelectorAll('button'));if(!buttons.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
        const btn=el.querySelector('button');if(btn)btn.focus();
    }
    function requestClaim(week) {
        const v=state(),w=v.active;
        if(v.archive[week])return claim(week);
        if(!w||w.week!==week||!activeClaimable(v,w)||activeBattle)return false;
        if(modeCleared(w))return claim(week);
        return claim(week);
    }
    function confirmClaim(week){closeClaimDialog();return claim(week);}
    function showClaimReward(r,newAura) {
        const b=ROSTER.find(x=>x.id===r.bossId);
        claimDialog(`<span class="v7-claim-tag">${r.challenge?'✦ CHALLENGE CLEAR ✦':'⚔ NORMAL CLEAR'}</span><div class="v7-claim-chest" aria-hidden="true"><img class="r333-chest-art" src="images/shop/mystery-chest.svg" width="112" height="84" alt=""></div><div class="v7-claim-loot"><h3 id="v7-claim-title">${esc(t('HADIAH RAID DIPEROLEH!','RAID REWARD ACQUIRED!','レイド報酬獲得！'))}</h3>${b?`<p>${esc(b.name)}</p>`:''}<div class="v7-claim-items"><div>${r345CurrencyIcon('gold')} <strong>+${r.gold}</strong><small>Gold</small></div><div>${r345CurrencyIcon('crystal')} <strong>+${r.crystals}</strong><small>${esc(t('Kristal Raid','Raid Crystals','レイドクリスタル'))}</small></div></div>${newAura?`<p class="v7-claim-aura">✨ Eclipse Aura · ${esc(t('Terbuka permanen!','Permanently unlocked!','永久解放！'))}</p>`:''}<p>${esc((r.challenge?t('Hadiah tersimpan. Boss baru muncul Senin.','Reward saved. New Boss arrives Monday.','報酬を保存しました。次のボスは月曜日。'):t('Hadiah tersimpan. Lanjutkan Challenge bila Raid masih aktif.','Reward saved. Continue Challenge if the Raid is still active.','報酬保存済み。レイド開催中ならチャレンジを続けられます。')))}</p></div><button type="button" class="v7-raid-btn v7-claim-btn" onclick="V7Raid.closeClaimDialog()">${esc(t('Terima','Continue','閉じる'))}</button>`,true);
        try{if(typeof SoundFX!=='undefined')SoundFX.playLevelUp();}catch(_){}
    }
    function unlock(itemId) {
        const v=state(),item=EXCHANGE.find(x=>x.id===itemId);
        if(!item||item.challengeOnly||v.cosmetics.owned[item.kind].includes(itemId))return false;
        if(!window.RPGStability.requireBalance(v.raidCrystals,item.cost,'crystals'))return false;
        v.raidCrystals-=item.cost;v.cosmetics.owned[item.kind].push(itemId);
        let committed=false;try{committed=saveState()===true;}catch(e){console.error(e);}
        if(!committed){v.raidCrystals+=item.cost;v.cosmetics.owned[item.kind]=v.cosmetics.owned[item.kind].filter(id=>id!==itemId);window.RPGStability.purchaseFailed();return false;}
        render();spawnFloatingReward(t('Kosmetik dibuka','Cosmetic unlocked','外観を入手しました'));return true;
    }
    function requestGoldPurchase(id){
        const item=GOLD_COLLECTION.find(x=>x.id===id),v=state();
        if(!item||v.cosmetics.owned[item.kind].includes(id))return false;
        if(!window.RPGStability.requireBalance(goldBalance(),goldCost(item)))return false;
        const cost=goldCost(item);
        claimDialog(`<span class="v7-claim-tag">HUNTER COLLECTION</span><h3 id="v7-claim-title">${esc(item.name)}</h3>${cosmeticArt(item)}<p>${esc(t('Beli permanen dengan Gold? Tidak menambah Stat atau damage.','Purchase permanently with Gold? No stat or damage bonuses.','ゴールドで永久購入しますか？能力値・ダメージは増えません。'))}</p><p>🪙 ${goldLabel(cost)}</p><button type="button" class="v7-raid-btn" onclick="V7Raid.closeClaimDialog()">${esc(t('Batal','Cancel','キャンセル'))}</button><button type="button" class="v7-raid-btn v7-claim-btn" onclick="V7Raid.buyGold('${id}',${cost})">${esc(t('Beli','Buy','購入'))}</button>`);
        return true;
    }
    function buyGold(id,quotedCost){
        const item=GOLD_COLLECTION.find(x=>x.id===id),v=state();
        if(!item||v.cosmetics.owned[item.kind].includes(id))return false;
        const cost=goldCost(item),balance=goldBalance();
        if(!window.RPGStability.requireBalance(balance,cost)){closeClaimDialog();renderShopExchange();return false;}
        if(!Number.isSafeInteger(cost)||cost<=0||cost!==quotedCost){closeClaimDialog();renderShopExchange();spawnFloatingReward(t('Harga berubah. Coba lagi.','Price changed. Try again.','価格が変更されました。再試行してください。'));return false;}
        const previousGold=gameState.player.gold,previousOwned=v.cosmetics.owned[item.kind].slice(),previousHistory=Array.isArray(gameState.redeemHistory)?gameState.redeemHistory.slice():gameState.redeemHistory;
        gameState.player.gold=balance-cost;v.cosmetics.owned[item.kind].push(id);
        if(typeof recordRedeemHistory==='function')recordRedeemHistory(item.name,cost,'cosmetic','Hunter Collection');
        let committed=false;
        try{committed=saveState()===true;}catch(e){console.error(e);}
        if(!committed){gameState.player.gold=previousGold;v.cosmetics.owned[item.kind]=previousOwned;gameState.redeemHistory=previousHistory;closeClaimDialog();if(typeof spawnFloatingReward==='function')spawnFloatingReward(t('Gagal menyimpan. Gold tidak dipotong.','Save failed. Gold was not deducted.','保存に失敗しました。ゴールドは消費されていません。'));return false;}
        try{renderAll();}catch(e){console.error('Cosmetic saved; refresh failed',e);}
        claimDialog(`<span class="v7-claim-tag">✦ HUNTER COLLECTION ✦</span><div class="v7-claim-loot"><h3 id="v7-claim-title">${esc(t('KOLEKSI BARU!','NEW COLLECTION ITEM!','新しいコレクション！'))}</h3>${cosmeticArt(item)}<p>${esc(item.name)}</p><p>${esc(t('Dimiliki permanen','Permanently owned','永久所持'))}</p></div><button type="button" class="v7-raid-btn v7-claim-btn" onclick="V7Raid.equipPurchased('${id}')">${esc(t('Pakai sekarang','Equip now','今すぐ装備'))}</button><button type="button" class="v7-raid-btn" onclick="V7Raid.closeClaimDialog()">${esc(t('Nanti','Later','後で'))}</button>`,true);
        try{if(typeof SoundFX!=='undefined')SoundFX.playLevelUp();}catch(_){}
        return true;
    }
    function claimStarter(id){
        if(activeBattle)return false;
        const item=R351_STARTERS.find(x=>x.id===id),v=state();
        if(!item||v.cosmetics.owned.weapons.includes(id))return false;
        const old=v.cosmetics.owned.weapons.slice();v.cosmetics.owned.weapons.push(id);
        let ok=false;try{ok=saveState()===true;}catch(e){console.error(e);}
        if(!ok){v.cosmetics.owned.weapons=old;window.RPGStability?.purchaseFailed();return false;}
        try{SoundFX.playQuestComplete();}catch(_){}render();spawnFloatingReward(t('Senjata dimiliki','Weapon acquired','武器を入手'));return true;
    }
    function equipPurchased(id){if(equip(id)){closeClaimDialog();return true;}return false;}
    function equip(itemId) {
        const v=state(),old={...v.cosmetics.equipped};
        if(itemId===null){v.cosmetics.equipped.frame=null;v.cosmetics.equipped.aura=null;}
        else {const item=getCosmetic(itemId); if(!item||!v.cosmetics.owned[item.kind].includes(itemId))return false;
            v.cosmetics.equipped[SLOT_BY_KIND[item.kind]]=itemId;}
        if(saveState()!==true){v.cosmetics.equipped=old;return false;}
        render();applyCosmetics();return true;
    }
    function unequip(slot) {
        if(!Object.values(SLOT_BY_KIND).includes(slot)) return false;
        const v=state(),old=v.cosmetics.equipped[slot];
        if(old===null) return false;
        v.cosmetics.equipped[slot]=null;
        if(saveState()!==true){v.cosmetics.equipped[slot]=old;return false;}
        render();return true;
    }
function openAppearance() {
    syncRankFrames();
    window.R3Navigation?.openShopPage('appearance');
    renderShopExchange();
}

function collapseAppearance() {
    window.R3Navigation?.openShopPage('store');
}

    // V9.7.2: a shared, purely visual weapon renderer. The grip is at (0,0).
    // Item IDs, prices, ownership, combat timing and damage remain unchanged.
    const v972SwordDesigns=Object.freeze({
        shadow:['M-5 -11L-6 -50 0 -68 6 -50 5 -11Z','M-12 -9L-7 -15 0 -10 7 -15 12 -9 7 -5 0 -7 -7 -5Z','M0 -58V-16',1],
        weapon_iron:['M-5 -11L-5 -57 0 -67 5 -57 5 -11Z','M-11 -10H11V-5H-11Z','M0 -55V-15',0],
        weapon_frost:['M-7 -11L-10 -28 -5 -34 -10 -44 -3 -49 1 -69 8 -50 5 -43 11 -30 6 -11Z','M-15 -12L-7 -20 -4 -9 0 -13 5 -9 9 -20 15 -12 7 -4 -7 -4Z','M0 -59L-3 -43 3 -30 0 -15',2],
        weapon_crimson:['M-7 -11L-9 -25 -4 -32 -10 -42 -5 -49 0 -67 7 -53 5 -44 11 -32 7 -25 7 -11Z','M-15 -7L-11 -18 -4 -10 0 -13 4 -10 11 -18 15 -7 7 -4 -7 -4Z','M0 -57L3 -43 -2 -31 0 -14',2],
        weapon_monarch:['M-8 -11L-12 -27 -6 -29 -10 -43 -4 -46 0 -71 6 -51 10 -43 6 -29 12 -27 8 -11Z','M-18 -13L-14 -22 -8 -11 -3 -17 0 -12 3 -17 8 -11 14 -22 18 -13 10 -4 -10 -4Z','M0 -61V-17',3],
        v871_gold_weapons_0:['M-5 -11Q-13 -26 -7 -42Q-4 -55 3 -68Q12 -43 6 -25L5 -11Z','M-13 -8Q-8 -20 -2 -10L0 -7 2 -10Q8 -20 13 -8L7 -4H-7Z','M1 -58Q-5 -36 0 -15',1],
        v871_gold_weapons_1:['M-4 -11Q-9 -36 2 -67L8 -70Q1 -37 4 -11Z','M-13 -9Q-13 -14 -5 -14H5Q13 -14 13 -9Q13 -4 5 -4H-5Q-13 -4 -13 -9Z','M2 -60Q-4 -34 0 -15',1],
        v871_gold_weapons_2:['M-6 -11L-12 -29 -8 -44 0 -69 8 -54 12 -29 6 -11Z','M-15 -8L-10 -19 -4 -13 0 -8 4 -13 10 -19 15 -8 6 -3H-6Z','M0 -60L-5 -32 0 -16',2],
        v871_gold_weapons_3:['M-8 -11L-13 -26 -7 -31 -11 -47 -1 -51 3 -70 11 -52 6 -40 13 -31 8 -11Z','M-17 -7L-9 -22 -6 -10 0 -15 6 -10 9 -22 17 -7 9 -3 -9 -3Z','M2 -61L-4 -44 4 -31 0 -16',3],
        v871_gold_weapons_4:['M-9 -11L-11 -42 -5 -60 6 -68 13 -50 10 -21 7 -11Z','M-15 -10L-10 -16 -3 -12 3 -12 10 -16 15 -10 8 -5H-8Z','M2 -57L-3 -39 3 -27 0 -14',2],
        v871_gold_weapons_5:['M-7 -11L-7 -49 -4 -57 0 -68 4 -57 7 -49 7 -11Z','M-15 -11L-10 -15 -4 -10 4 -10 10 -15 15 -11 10 -4 -10 -4Z','M0 -56V-16',0],
        v871_gold_weapons_6:['M-11 -11L-13 -48 -7 -57 0 -71 7 -57 13 -48 11 -11Z','M-19 -10L-14 -22 -7 -13 0 -17 7 -13 14 -22 19 -10 10 -3 -10 -3Z','M0 -61V-16',3],
        v871_gold_weapons_7:['M-8 -11L-12 -23 -5 -29 -12 -39 -4 -44 -7 -56 2 -71 10 -57 7 -47 14 -35 6 -29 12 -20 8 -11Z','M-18 -7L-15 -24 -7 -13 0 -17 7 -13 15 -24 18 -7 9 -3 -9 -3Z','M1 -61L-3 -49 4 -36 -3 -25 0 -15',3],
        v94_streak_weapon180:['M-8 -11Q-14 -26 -4 -36L-9 -46Q-4 -56 3 -71Q15 -51 7 -42L12 -30Q7 -24 7 -11Z','M-18 -8L-13 -20 -5 -11 0 -15 5 -11 13 -20 18 -8 10 -3 -10 -3Z','M2 -60Q-6 -48 1 -38T0 -16',3],
        "identity_raid_frost":["M-8 -11L-9 -31 -4 -41 -7 -56 0 -72 8 -54 6 -41 11 -28 6 -11Z","M-15 -9L-9 -19 0 -11 9 -19 15 -9 8 -4H-8Z","M0 -62L-3 -43 3 -28 0 -15",2],
        "identity_raid_eclipse":["M-8 -11L-12 -43 -6 -50 -10 -58 0 -74 10 -58 6 -50 12 -43 8 -11Z","M-18 -8L-13 -20 0 -13 13 -20 18 -8 7 -4H-7Z","M0 -64V-15",3],
        "identity_raid_solar":["M-5 -11L-6 -32 -12 -43 0 -75 13 -43 6 -32 5 -11Z","M-18 -10L-10 -21 0 -12 10 -21 18 -10 10 -4H-10Z","M0 -63L-4 -43 0 -17",3],
        "identity_raid_crimson":["M-7 -11L-11 -31 -5 -42 -9 -54 4 -72 12 -53 6 -41 12 -30 7 -11Z","M-17 -9L-13 -23 -4 -11 0 -16 4 -11 13 -23 17 -9 8 -4H-8Z","M3 -62L-2 -44 3 -30 0 -16",3],
        "identity_gold_novice":["M-4 -11L-4 -52 0 -63 4 -52 4 -11Z","M-10 -9H10V-5H-10Z","M0 -51V-15",0],
        "identity_gold_tide":["M-6 -11Q-12 -42 1 -68Q14 -44 6 -11Z","M-12 -10Q-8 -20 0 -10Q8 -20 12 -10L8 -5H-8Z","M1 -58Q-4 -32 0 -15",1],
        "identity_gold_jade":["M-4 -11Q-15 -41 4 -70Q17 -49 7 -31L4 -11Z","M-14 -10L-8 -18 0 -10 8 -15 14 -8 6 -4H-6Z","M3 -58Q-5 -37 0 -15",1],
        "identity_gold_dawn":["M-7 -11L-9 -51 0 -70 9 -51 7 -11Z","M-17 -10L-9 -16 0 -12 9 -16 17 -10 7 -5H-7Z","M0 -60V-15",2]
    });
    let v972SwordSerial=0;
    function v972SwordArt(item, fallbackColor='#67e8f9'){
        const id=item?.id||'shadow', [blade,guard,fuller,tier]=v972SwordDesigns[id]||v972SwordDesigns.shadow;
        const raw=item?.css||fallbackColor,c=/^#[0-9a-f]{6}$/i.test(raw)?raw:'#67e8f9';
        const p='v972s'+(++v972SwordSerial), metal=tier===0?'#aab8cb':tier===3?'#e8ce91':'#aabbd0';
        const base=tier===0?'#526176':'#19243a';
        const ornaments=tier>=2?`<path d="M0 -39L3 -34 0 -29 -3 -34Z M0 -24L2 -21 0 -18 -2 -21Z" fill="${c}" stroke="#fff" stroke-width=".35"/>`:'';
        return `<g class="v972-sword-art" data-weapon-design="${esc(id)}" stroke="none"><defs>
          <linearGradient id="${p}b" x1="0%" y1="0%" x2="100%" y2="0%"><stop stop-color="#eaf3ff"/><stop offset=".16" stop-color="${metal}"/><stop offset=".42" stop-color="${base}"/><stop offset=".52" stop-color="${c}"/><stop offset=".72" stop-color="#334155"/><stop offset=".9" stop-color="${c}"/><stop offset="1" stop-color="#f1f5f9"/></linearGradient>
          <linearGradient id="${p}g" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#f0f4fa"/><stop offset=".35" stop-color="${metal}"/><stop offset="1" stop-color="#293348"/></linearGradient>
          <clipPath id="${p}c"><path d="${blade}"/></clipPath></defs>
          <path d="${blade}" fill="url(#${p}b)" stroke="#090f1d" stroke-width="1.6" stroke-linejoin="round"/>
          <path class="v7-sword-blade" d="${blade}" fill="none" stroke="${c}" stroke-width=".95" stroke-linejoin="round"/>
          <g clip-path="url(#${p}c)"><path d="${fuller}" fill="none" stroke="#0b1220" stroke-width="2.8" stroke-linecap="round"/><path d="${fuller}" fill="none" stroke="${c}" stroke-width="1.15" stroke-linecap="round"/>${ornaments}</g>
          <rect x="-3.4" y="-7" width="6.8" height="18" rx="1.8" fill="#101827" stroke="#9ba9bc" stroke-width=".7"/>
          <path d="M-3 -3L3 0M-3 1L3 4M-3 5L3 8" stroke="#69768b" stroke-width=".9"/>
          <path d="${guard}" fill="url(#${p}g)" stroke="#111827" stroke-width="1" stroke-linejoin="round"/>
          <path d="M-4 -8L0 -12 4 -8 0 -4Z" fill="${tier===0?metal:c}" stroke="#edf6ff" stroke-width=".7"/>
          <path d="M-4 10L4 10 5 14 0 17 -5 14Z" fill="url(#${p}g)" stroke="#101827" stroke-width=".8"/>
          ${tier===3?`<path d="M-13 -12L-10 -9 -13 -6 -16 -9Z M13 -12L16 -9 13 -6 10 -9Z" fill="${c}" stroke="#f8fafc" stroke-width=".4"/>`:''}</g>`;
    }
function applyCosmetics() {
    const v=state(),frame=getCosmetic(v.cosmetics.equipped.frame);
    const portrait=document.getElementById('player-portrait-btn');
    const awakening=document.getElementById('btn-fingerprint-auth');
    const logo=document.querySelector('#system-splash-screen .launcher-icon-box');
    if(portrait){
        portrait.style.setProperty('--v7-frame-color',v973Color(frame));
        v973Overlay(portrait,frame,'frame');
    }
    // The brand logo is independent of equipment. Remove legacy cosmetics as well.
    if(logo){logo.classList.remove('v7-equipped-frame');v973Overlay(logo,null,'frame');for(const k of ['v7Frame','v7FrameOrigin','v97Tier'])delete logo.dataset[k];logo.style.removeProperty('--v7-frame-color');}
    const aura=getCosmetic(v.cosmetics.equipped.aura),weapon=getCosmetic(v.cosmetics.equipped.weapon),fingerprint=getCosmetic(v.cosmetics.equipped.fingerprint);
    if(awakening)v976PaintPad(awakening,fingerprint);
    v973PaintHunter(document.getElementById('v7-hunter-silhouette'),aura,weapon);applyWeaponFx(document.querySelector('#v7-raid-content .v7-replay-stage'),weapon?.id);
}
// V9.7.7: four direct equipment selectors. No simulated purchases or save changes.
function v977Slots(){return [
    ['frames','frame',t('Frame','Frame','フレーム'),t('Tanpa Frame','No Frame','フレームなし')],
    ['auras','aura',t('Aura','Aura','オーラ'),t('Tanpa Aura','No Aura','オーラなし')],
    ['weapons','weapon',t('Senjata','Weapon','武器'),t('Shadow Sword bawaan','Default Shadow Sword','標準シャドウソード')],
    ['fingerprints','fingerprint',t('Fingerprint','Fingerprint','指紋'),t('Fingerprint bawaan','Default Fingerprint','標準指紋')]
];}
function v977OpenPicker(slot){
    if(slot==='weapon'&&activeBattle)return false;
    const spec=v977Slots().find(x=>x[1]===slot);if(!spec)return false;
    const [kind,,title,defaultName]=spec,v=state(),current=v.cosmetics.equipped[slot];
    const owned=COSMETIC_ITEMS.filter(i=>i.kind===kind&&v.cosmetics.owned[kind].includes(i.id));
    const rewards=[...RANK_FRAMES,...STREAK_COLLECTION,...EXCHANGE.filter(i=>i.challengeOnly)].filter(i=>i.kind===kind&&!v.cosmetics.owned[kind].includes(i.id));
    const activeLabel=t('Dipakai','Equipped','装備中'),chooseLabel=t('Pakai','Equip','装備');
    const row=(item)=>{const id=item?.id||'',active=item?current===id:!current;
      return `<div class="v977-pick-row ${active?'is-active':''}">${item?cosmeticArt(item):slot==='weapon'?`<div class="v72-art v973-shop-art v35111-default-weapon" aria-hidden="true"><svg viewBox="0 0 100 100"><g transform="translate(32 78) rotate(35)">${v972SwordArt(null)}</g></svg></div>`:'<span class="v977-default-icon" aria-hidden="true">—</span>'}<div class="v977-pick-name"><strong>${esc(item?.name||defaultName)}</strong>${item?.rankLabel?`<small>${esc(item.rankLabel)}</small>`:''}</div><button type="button" class="v7-raid-btn v977-equip" data-v977-equip="${esc(id)}" aria-label="${esc((active?activeLabel:chooseLabel)+' '+(item?.name||defaultName))}" ${active?'disabled':''}>${esc(active?'✓ '+activeLabel:chooseLabel)}</button></div>`;};
    const locked=rewards.map(i=>`<div class="v977-pick-row v977-locked-row">${cosmeticArt(i)}<div class="v977-pick-name"><strong>${esc(i.name)}</strong><small>🔒 ${esc(i.rankLabel|| (i.challengeOnly?t('Reward Challenge','Challenge reward','チャレンジ報酬'):t('Hadiah milestone','Milestone reward','達成報酬')))}</small></div><button type="button" class="v7-raid-btn" data-v977-reward="${esc(i.id)}">${esc(slot==='weapon'?t('Coba','Try on','試着'):t('Coba Gratis','Try on free','無料試着'))}</button></div>`).join('');
    const overlay=v973Modal(t('Pilih ','Choose ','選択：')+title,`<div class="v977-picker ${slot==='weapon'?'v35111-weapon-picker':''}"><p>${esc(t('Koleksi dimiliki','Owned collection','所持コレクション'))} · ${owned.length}</p><div class="v977-pick-list">${row(null)}${owned.map(row).join('')}</div>${!owned.length?`<p>${esc(t('Belum ada item tambahan. Koleksi tersedia di Shop dan hadiah pencapaian.','No additional items yet. Find cosmetics in Shop and achievement rewards.','追加アイテムはまだありません。ショップや達成報酬で入手できます。'))}</p>`:''}<p class="v977-error" role="status"></p>${locked?`<h4>${esc(t('Hadiah belum terbuka','Locked rewards','未解放報酬'))}</h4>${kind==='frames'?`<p>${esc(t('Rank sekarang','Current rank','現在のランク'))}: ${esc(RANK_ORDER[rankIndex()])} · ${esc(t('Bingkai Rank terbuka saat syarat Level dan Stat tercapai.','Rank frames unlock at the required level and stats.','必要なレベルと能力値でランクフレームが解放されます。'))}</p>`:''}<div class="v977-pick-list">${locked}</div>`:''}</div>`);
    if(slot==='weapon')overlay.querySelector('.v973-modal').classList.add('v35111-weapon-modal');
    overlay.querySelectorAll('[data-v977-equip]').forEach(btn=>btn.onclick=()=>{
        if(slot==='weapon'&&activeBattle)return;
        const id=btn.dataset.v977Equip;let ok=false;
        try{ok=id?equip(id):unequip(slot);}catch(e){console.error(e);}
        if(ok){closeCosmeticPreview();renderAppearance();const target=document.querySelector(`[data-v977-slot="${slot}"]`);const raidWeapon=document.querySelector('.v35111-raid-weapon');(target?.getClientRects().length?target:slot==='weapon'?raidWeapon:target)?.focus({preventScroll:true});}
        else overlay.querySelector('.v977-error').textContent=t('Gagal menyimpan pilihan. Coba lagi.','Could not save selection. Try again.','装備を保存できませんでした。もう一度お試しください。');
    });
    overlay.querySelectorAll('[data-v977-reward]').forEach(btn=>btn.onclick=()=>{if(!previewCosmetic(btn.dataset.v977Reward))return;const modal=document.querySelector('#v7-cosmetic-preview-overlay .v973-modal, #v7-cosmetic-preview-overlay.identity-gate-trial');if(!modal)return;const back=document.createElement('button');back.type='button';back.className='v7-raid-btn';back.textContent=t('← Kembali ke koleksi','← Back to collection','← コレクションに戻る');back.onclick=()=>v977OpenPicker(slot);modal.appendChild(back);});
    return true;
}
function renderAppearance() {
    syncRankFrames();
    const root = document.getElementById('v7-hunter-appearance');
    if (!root) return;
    const equipped = state().cosmetics.equipped;
    const frame = getCosmetic(equipped.frame);
    const aura = getCosmetic(equipped.aura);
    const rank = document.getElementById('player-rank-badge');
    const portraitName = document.querySelector('#player-portrait-render .r3-evolution-status-img')?.alt.split(' · ')[0];
    const name = portraitName || gameState.player.name;
    const icons = { frame: 'shield', aura: 'star', weapon: 'sword', fingerprint: 'shield' };
    const icon = (kind, size = 18) => `<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="#r3-icon-${kind}"/></svg>`;
    const rows = v977Slots().map(([, slot, title, defaultName]) => {
        const item = getCosmetic(equipped[slot]);
        return `<button type="button" class="ma-link-row" data-v977-card="${slot}" data-v977-slot="${slot}" aria-haspopup="dialog">${icon(icons[slot])}<span><strong>${esc(title)}</strong><small>${esc(item?.name || defaultName)}</small></span>${icon('chevron', 14)}</button>`;
    }).join('');
    root.innerHTML = `<section class="r3-surface ma-appearance-profile">
        <h3>${t('Profil status','Status profile','ステータスプロフィール')}</h3>
        ${v973Portrait(frame)}
        <div class="ma-appearance-caption"><strong>${esc(name)}</strong><small>${esc(rank?.dataset.fullRank || rank?.textContent.trim() || '')}</small></div>
        <button type="button" class="ma-page-back" onclick="openAvatarModal()">${t('Pilih avatar & evolusi','Choose avatar & evolution','アバターと進化を選ぶ')}</button>
        <button type="button" class="ma-link-row" onclick="document.getElementById('avatar-upload-input').click()">${icon('person')}<span>${t('Unggah foto','Upload photo','写真をアップロード')}</span>${icon('chevron', 14)}</button>
    </section>
    <section class="r3-surface ma-appearance-cosmetics">
        <h3>${t('Kosmetik','Cosmetics','装飾')}</h3>
        ${rows}
        <details class="ma-appearance-style"><summary>${t('Karakter pertarungan','Battle Character','戦闘キャラクター')}</summary>${hunterSelector()}</details>
    </section>`;
    v973FillPortrait(root);
    root.querySelector('.v973-portrait > .v973-layer-aura')?.remove();
    root.onclick = event => {
        const card = event.target.closest('[data-v977-card]');
        if (card) v977OpenPicker(card.dataset.v977Card);
    };
}
    function lore(b,i) {
        const lang = typeof v6UiLang === 'function' ? v6UiLang() : 'id';
        const chapters = window.V7Lore && window.V7Lore.chapters && window.V7Lore.chapters[b.id];
        if (chapters && chapters[i]) return chapters[i][lang === 'en' ? 1 : lang === 'ja' ? 2 : 0];
        return t('Fragmen cerita belum tersedia.','Story chapter is unavailable.','物語を読み込めません。');
    }
    let openStoryBossId = null,storyRenderKey=null;
    function closeBossStory() {
        openStoryBossId = null;storyRenderKey=null;
        const overlay=document.getElementById('v7-story-overlay');
        if(overlay)overlay.remove();
    }
    function openBossStory(id) {
        const b=ROSTER.find(x=>x.id===id);
        if(!b || typeof document==='undefined')return false;
        const v=state(),progress=bossProgress(b,v);
        if(!progress.met)return false; // Never reveal an undiscovered Boss.
        openStoryBossId=id;
        const old=document.getElementById('v7-story-overlay');
        const renderKey=JSON.stringify([id,progress.victories,typeof v6UiLang==='function'?v6UiLang():'id']);
        if(old&&storyRenderKey===renderKey)return true;
        const scroll=old?.querySelector('.v7-story-scroll')?.scrollTop||0;
        if(old)old.remove();storyRenderKey=renderKey;
        const overlay=document.createElement('div');
        overlay.id='v7-story-overlay';overlay.className='v7-story-overlay';
        overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
        overlay.setAttribute('aria-label',t('Kisah Boss','Boss Story','ボスの物語'));
        const titles=[t('Pertemuan Pertama','First Encounter','初遭遇'),t('Sumpah yang Terungkap','First Victory','最初の勝利'),t('Ingatan yang Terkubur','Two Victories','二度の勝利'),t('Kebenaran Terakhir','Three Victories','三度の勝利')];
        const open=[true,progress.victories>=1,progress.victories>=2,progress.victories>=3];
        const chapters=titles.map((title,i)=>`<section class="v7-story-chapter ${open[i]?'':'v7-story-locked'}">
          <div class="v7-story-chapter-title"><h4>${i+1}. ${esc(title)}</h4><span aria-hidden="true">${open[i]?'📖':'🔒'}</span></div>
          ${open[i]?`${lore(b,i).split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}`:`<p>${esc(t('Fragmen ini terbuka setelah','Unlock after','解放条件：'))} ${i===1?'1':i===2?'2':'3'} ${esc(t('kemenangan melawan Boss ini.','victories against this Boss.','回の勝利。'))}</p>`}
          </section>`).join('');
        overlay.innerHTML=`<div class="v7-story-reader" role="document">
          <header class="v7-story-reader-head"><div><small>${esc(t('ABYSS CODEX · ARSIP KISAH','ABYSS CODEX · STORY ARCHIVE','ABYSS CODEX · 物語の記録'))}</small>
            <h3>${esc(b.name)}</h3><span>${esc(b.epithets?t(b.epithets.id,b.epithets.en,b.epithets.ja):b.epithet)}</span></div>
            <button type="button" class="v7-story-close" aria-label="${esc(t('Tutup kisah','Close story','物語を閉じる'))}" onclick="V7Raid.closeBossStory()">✕</button></header>
          <div class="v7-story-scroll"><img src="images/bosses/${esc(b.id)}.webp" alt="${esc(b.name)}" class="v7-story-cover" loading="lazy">
          <p class="v7-story-intro">${esc(t('Kisah terbuka saat target Normal tercapai, tanpa menunggu Senin. Satu kemenangan per Boss per minggu. Fragmen berikutnya membutuhkan 2 dan 3 kemenangan.','Chapters unlock when the Normal target is reached, without waiting for Monday. One victory per Boss per week. Later chapters require 2 and 3 victories.','通常目標を達成すると月曜日を待たずに解放されます。勝利はボスごとに週1回。続編は2回と3回の勝利で解放されます。'))}</p>
          <div class="r344-boss-summary"><span>${progress.victories} ${esc(t('kemenangan','wins','勝'))}</span><span>${open.filter(Boolean).length}/4 ${esc(t('fragmen terbuka','chapters unlocked','解放済みの断片'))}</span></div>${chapters}</div>
          <footer><button type="button" class="v7-raid-btn" onclick="V7Raid.closeBossStory()">${esc(t('Tutup Buku','Close Book','本を閉じる'))}</button></footer>
          </div>`;
        document.body.appendChild(overlay);
        overlay.querySelector('.v7-story-close')?.focus();
        const storyScroll=overlay.querySelector('.v7-story-scroll');if(storyScroll)storyScroll.scrollTop=scroll;
        return true;
    }
    if (typeof document!=='undefined' && typeof document.addEventListener==='function') document.addEventListener('keydown',event=>{
        if(event.key==='Escape' && openStoryBossId){closeBossStory();}
    });
    function bossProgress(b,v) {
        const history=Object.values(v.archive).filter(r=>r&&r.bossId===b.id);
        const live=v.active;
        const currentWin=!!(live&&live.bossId===b.id&&!v.archive[live.week]&&normalCleared(live));
        const victories=history.filter(r=>r.won).length+(currentWin?1:0);
        const met=history.length>0 || (v.active&&v.active.bossId===b.id);
        return {victories,met};
    }
    const button=(title,fn,variant='')=>`<button type="button" class="v7-raid-btn ${variant}" onclick="${fn}">${esc(title)}</button>`;
    function renderBoss() {
        const v=state(),w=v.active,b=w&&ROSTER.find(x=>x.id===w.bossId);
        if(!w||!b)return `<p>${esc(t('Raid belum tersedia.','Raid not available.','レイドはまだ利用できません。'))}</p>`;
        const p=battleProgress(w),remaining=Math.max(0,p.max-p.displayedDamage);
        const pct=p.max?remaining/p.max*100:0,normal=normalCleared(w,p.displayedDamage);
        const challenge=normal&&p.displayedDamage+1e-6>=w.challengeTarget;
        const attacks=Object.keys(w.hits||{}).length;
        return hunterSelector() + `<div class="v7-boss-card ${modeCleared(w,p.displayedDamage)?'v7-defeated':normal&&!challengeClaimed(w)?'v7-enraged':''}">
            <div class="v7-muted">${esc(w.week)} · ${esc(t('RAID BEBAS','OPEN RAID','自由レイド'))}</div>
            <div class="v7-battle-arena ${b.color?'v82-new-boss':''}" style="--v82-boss-color:${b.color||'#a78bfa'};--v82-boss-speed:${3.1+b.tier*.4}s">
              <div class="v7-arena-title"><strong>🐉 ${esc(b.name)}</strong><small>${esc(b.epithets?t(b.epithets.id,b.epithets.en,b.epithets.ja):b.epithet)}</small><div class="v35111-boss-actions"><button type="button" class="v7-boss-story-link" onclick="V7Raid.openBossStory('${b.id}')">📖 ${esc(t('Baca Lore','Read Lore','物語を読む'))}</button><button type="button" class="v7-boss-story-link v35111-raid-weapon" aria-haspopup="dialog" onclick="V7Raid.openWeaponPicker()"><svg class="icon" width="16" height="16" aria-hidden="true"><use href="#r3-icon-sword"/></svg> ${esc(t('Senjata','Weapon','武器'))}</button></div></div>
              <div class="v7-replay-stage" aria-label="${esc(t('Arena pertarungan Weekly Boss','Weekly Boss battle arena','週間ボスの戦闘アリーナ'))}">
                <div class="v7-replay-hunter" id="v7-hunter-silhouette" aria-label="${esc(t('Karakter Hunter dan senjata','Hunter and weapon','ハンターと武器'))}">
                  ${v973HunterMarkup()}
                </div>
                <div class="v7-boss-energy-field" aria-hidden="true"></div><div class="v7-replay-boss"><img src="images/bosses/${esc(b.id)}.webp" alt="${esc(b.name)}" loading="lazy"></div>
                <div class="v7-replay-slash slash-one"></div><div class="v7-replay-slash slash-two"></div><div class="v7-replay-slash slash-three"></div>
                <div class="v7-replay-impact" aria-hidden="true">✦</div>
                <div class="v7-damage-float" id="v7-damage-float" aria-live="off"></div>
                <div class="v7-attack-name" id="v7-attack-name">${esc(t('PEDANG BAYANGAN','SHADOW SWORD','シャドウソード'))}</div>
                <div class="v7-arena-hp">
                  <div class="v7-boss-hp-label"><span>❤️ ${esc(t('HP BOSS','BOSS HP','ボスHP'))}</span><b id="v7-boss-hp-number">${damageLabel(remaining)} / ${damageLabel(p.max)}</b></div>
                  <div class="v7-hp-track" id="v7-boss-hp-track" role="progressbar" aria-label="${esc(t('Sisa HP Boss','Boss HP remaining','ボスの残りHP'))}" aria-valuemin="0" aria-valuemax="${p.max}" aria-valuenow="${remaining}">
                    <div id="v7-boss-hp-fill" class="v7-boss-hp-remaining" style="width:${pct}%"></div>
                    <span class="v7-normal-marker" style="left:${p.max?100*(1-w.normalTarget/p.max):0}%"
                      title="${esc(t('Penanda target Normal Clear','Normal Clear threshold','通常クリアの目標'))}"></span>
                  </div>
                </div>
              </div>
            </div>
            <div id="v7-victory-slot">${renderVictory(w,p)}</div>
            ${activeClaimable(v,w)?`<div class="v7-live-claim">${button(modeCleared(w)?(normalPaid(w)?t('🎁 Klaim tambahan · 4 Kristal','🎁 Claim upgrade · 4 Crystals','🎁 追加報酬 · 4個'):t('🎁 Klaim Challenge · 10 Kristal','🎁 Claim Challenge · 10 Crystals','🎁 チャレンジ報酬 · 10個')):t('🎁 Klaim Normal · 6 Kristal','🎁 Claim Normal · 6 Crystals','🎁 通常報酬 · 6個'),`V7Raid.requestClaim('${esc(w.week)}')`,'v7-claim-btn')+`<small class="v7-muted">${esc(t('Damage tercatat','Recorded damage','記録ダメージ'))}: ${damageLabel(w.damage)} / ${damageLabel(w.maxDamage)}</small>`}</div>`:w.rewardClaimed?`<p class="v7-live-claim">${esc(normalPaid(w)?t('✓ Normal diklaim · lanjutkan Challenge','✓ Normal claimed · continue Challenge','✓ 通常報酬受取済み・チャレンジ継続'):t('✓ Hadiah sudah diklaim · Boss baru Senin','✓ Reward claimed · New Boss Monday','✓ 受取済み・次のボスは月曜日'))}</p>`:''}
            <div class="r348-raid-queue"><p class="v7-muted" id="v7-pending-hits">${p.pending.length} ${esc(t('serangan menunggu','attacks queued','未再生の攻撃'))}</p>
            <p class="v7-result">${p.max===0?esc(t('Tidak ada Habits terjadwal saat minggu dimulai.','No habits scheduled at week start.','週の開始時点で予定された習慣はありません。')):
              p.pending.length?esc(t('⚔️ Serangan tersimpan. Tekan tombol untuk menyaksikan!','⚔️ Attacks saved. Tap to watch!','⚔️ 攻撃を保存しました。ボタンを押して戦闘を再生！')):
              challenge?esc(t('✨ CHALLENGE CLEAR!','✨ CHALLENGE CLEAR!','✨ チャレンジ達成！')):
              normal?esc(normalPaid(w)?t('🔥 Normal diklaim · lanjutkan Challenge','🔥 Normal claimed · continue Challenge','🔥 通常報酬受取済み・チャレンジ継続'):t('🔥 Normal tercapai · klaim atau lanjutkan Challenge','🔥 Normal reached · claim or continue Challenge','🔥 通常達成・受取またはチャレンジ継続')):
              esc(t('Selesaikan Habits untuk menyiapkan serangan.','Complete habits to queue attacks.','習慣達成で攻撃が貯まります。'))}</p></div>
            <div class="v7-button-row v7-battle-actions">
              ${p.pending.length?
                `<button type="button" id="v7-watch-battle" class="v7-raid-btn v7-watch-btn" onclick="V7Raid.replay()">${esc(t('▶ Saksikan Pertarungan','▶ Watch Battle','▶ バトルを見る'))} (${p.pending.length})</button>
                 <button type="button" class="v7-raid-btn v7-skip-btn" onclick="V7Raid.skipBattle()">${esc(t('Lewati animasi','Skip animation','演出をスキップ'))}</button>`:
                `<button type="button" id="v7-watch-battle" class="v7-raid-btn" disabled>${esc(attacks>0?t('✓ Semua serangan sudah digunakan','✓ All attacks already used','✓ 攻撃はすべて使用済み'):t('Belum ada serangan','No attacks yet','攻撃はまだありません'))}</button>`}
              <button type="button" id="v7-visual-replay" class="v7-raid-btn v7-replay-only"
                  onclick="V7Raid.replayVisual()" ${battleView(w).seenHitKeys.length && v.effects!=='off'?'':'disabled'}
                  title="${esc(t('Animasi saja. Tidak menambah damage atau reward.','Visual only. No extra damage or rewards.','演出のみ。ダメージや報酬は増えません。'))}">
                  ${esc(t('↻ Battle Replay','↻ Battle Replay','↻ バトルリプレイ'))}</button>
            </div>
            <p class="v7-muted v7-battle-target-rule">${esc(t('Normal clear','Normal clear','通常クリア'))}${w.balanceVersion===2?' '+esc(t('(40% potensi mingguan)','(40% weekly potential)','（週間総ダメージ枠の40%）')):''}: ${damageLabel(w.normalTarget)} ${esc(t('damage','damage','ダメージ'))} · ${esc(t('Challenge','Challenge','チャレンジ'))}${w.balanceVersion===2?' (100% HP)':''}: ${damageLabel(w.challengeTarget)} ${esc(t('damage','damage','ダメージ'))}</p>
            ${w.balanceVersion===2?`<p class="v7-muted v7-battle-daily-rule">${esc(t('Setiap hari aktif: maksimal 100 damage, dibagi ke Habits yang dijadwalkan. Quest baru dapat memakai sisa jatah damage hari ini; target Boss tetap terkunci sampai Raid berikutnya.','Each active day: up to 100 damage, divided among scheduled habits. New quests can use remaining daily damage; Boss targets stay locked for this week.','活動日ごとに最大100ダメージを習慣に分配します。新しいクエストは当日の残りダメージ枠を利用でき、今週のボス目標は固定です。'))}</p>`:''}
            <p class="v7-muted v7-battle-rule">${esc(t('Satu Daily Quest memberi satu serangan per tanggal. Centang ulang tidak memberi serangan tambahan. Damage langsung tersimpan; HP Boss di layar berkurang saat benturan.','Each Daily Quest grants one attack per date. Rechecking never grants extra attacks. Damage saves immediately; visible Boss HP drops on impact.','各デイリークエストは1日に1回だけ攻撃できます。チェックし直しても攻撃は増えません。ダメージは即時保存され、演出時にHP表示が減少します。'))}</p>
        </div>`;
    }
    function renderCodex() {
        const v=state();
        const rows=ROSTER.map(b=>{
            const p=bossProgress(b,v),u=p.met;
            const content=`${u?`<img src="images/bosses/${esc(b.id)}.webp" alt="" loading="lazy">`:'<span class="r339-codex-lock" aria-hidden="true">🔒</span>'}<strong>${esc(u?b.name:'???')}</strong><small>${u?`· ${p.victories} ${esc(t('kemenangan','wins','勝'))}`:'· '+esc(t('Belum ditemukan','Undiscovered','未発見'))}</small>`;
            return u?`<button type="button" class="v7-codex-row r344-codex-card" onclick="V7Raid.openBossStory('${b.id}')">${content}</button>`:`<div class="v7-codex-row r344-codex-card r344-locked">${content}</div>`;
        }).join('');
        return `<details class="v7-raid-panel v83-codex" data-raid-fold="codex-all"><summary class="font-display">📜 ${esc(t('KODEKS ABYSS','ABYSS CODEX','深淵の図鑑'))} <small>${ROSTER.filter(b=>bossProgress(b,v).met).length}/${ROSTER.length}</small></summary><div class="v83-codex-list">${rows}</div></details>`;
    }

function renderArchive() {
    const v=state(),rows=Object.values(v.archive).sort((a,b)=>b.week.localeCompare(a.week));
    const w=v.active, b=w&&ROSTER.find(x=>x.id===w.bossId);
    const live=w&&b&&!v.archive[w.week]?`<div class="v81-raid-current"><img src="images/bosses/${esc(b.id)}.webp" alt=""><div><small>${esc(t('Minggu berjalan','Current week','今週'))} · ${esc(w.week)}</small><strong>${esc(b.name)}</strong><p>${esc(!w.maxDamage?t('Siaga','Standby','待機中'):normalCleared(w)?(modeCleared(w)?'Challenge Clear':'Normal Clear'):t('Dalam pertarungan','In progress','進行中'))} · ${Math.round(w.damage*100)/100}/${w.challengeTarget} DMG</p><p>${esc(w.rewardClaimed?(normalPaid(w)&&modeCleared(w)?t('Tambahan 4 Kristal menunggu klaim','4 bonus Crystals ready to claim','追加4クリスタル受取可能'):t('Hadiah diklaim','Reward claimed','報酬受取済み')):t('Hadiah melalui panel Boss','Claim rewards in Boss panel','報酬はボス画面で受取'))}</p><button type="button" class="v7-raid-btn" onclick="V7Raid.openBossStory('${b.id}')">📖 ${esc(t('Baca kisah','Read story','物語を読む'))}</button></div></div>`:'';
    const summary=rows.map(r=>{const boss=ROSTER.find(b=>b.id===r.bossId);
        const status=r.maxDamage===0?t('Tidak berpartisipasi','Not participated','未参加'):r.challenge?t('✦ CHALLENGE CLEAR','✦ CHALLENGE CLEAR','✦ チャレンジ達成'):
            r.won?t('⚔ NORMAL CLEAR','⚔ NORMAL CLEAR','⚔ 通常クリア'):
            t('— BELUM SELESAI','— INCOMPLETE','— 未達成');
        return `<div class="v7-archive-row v7-archive-reward-row">
            ${boss?`<img class="r339-archive-thumb" src="images/bosses/${esc(boss.id)}.webp" alt="" loading="lazy">`:""}<div class="v7-archive-summary"><strong>${esc(r.week)} · ${esc(boss?boss.name:'Boss')}</strong>
              <small>${damageLabel(r.damage)}/${damageLabel(r.maxDamage)} ${esc(t('DMG','DMG','ダメージ'))} · ${esc(status)}</small>
              ${r.won?`<small>🪙 +${r.gold} Gold · 💠 +${r.crystals} ${esc(t('Kristal Raid','Raid Crystals','レイドクリスタル'))} ${r.challenge?' · ✨ '+esc(t('Eclipse Aura (kemenangan pertama)','Eclipse Aura (first clear)','エクリプスオーラ（初回）')):''}</small>`:''}
              <details class="v7-battle-summary" data-raid-fold="archive-${esc(r.week)}"><summary>📊 ${esc(t('Rincian Pertarungan','Battle Summary','戦闘サマリー'))}</summary>
                <p>${esc(t('Quest berkontribusi','Contributing Quests','貢献クエスト'))}: <b>${Number(r.hits)||0}</b> · ${esc(t('Damage tercatat','Recorded Damage','記録ダメージ'))}: <b>${Number(r.damage)||0}</b></p>
                <p>${esc(t('Hari berkontribusi','Contributing Days','貢献日数'))}: <b>${Number.isFinite(Number(r.daysContributed))?Number(r.daysContributed):'—'}</b> · ${esc(t('Hadiah','Reward','報酬'))}: ${r.claimed?esc(t('Diklaim','Claimed','受取済み')):r.won?esc(t('Belum diklaim','Unclaimed','未受取')):esc(t('Tidak tersedia','Not available','なし'))}</p>
                ${r.dayDamage&&typeof r.dayDamage==='object'?`<ul>${Object.entries(r.dayDamage).sort((a,b)=>a[0].localeCompare(b[0])).map(([day,amount])=>`<li>${esc(day)} · ${Number(amount)||0} DMG</li>`).join('')}</ul>`:`<p class="v7-muted">${esc(t('Rincian harian tidak tersedia untuk Raid lama.','Daily breakdown unavailable for older raids.','古いレイドには日別データがありません。'))}</p>`}
              </details>
            </div>
            ${r.won&&!r.claimed?button(t('🎁 Klaim','🎁 Claim','🎁 受け取る'),`V7Raid.claim('${esc(r.week)}')`,'v7-claim-btn'):
             `<span class="v7-archive-status">${r.claimed&&r.won?esc(t('✓ Diklaim','✓ Claimed','受取済み')):'—'}</span>`}
        </div>`;
    }).join('');
    return `<div class="v7-raid-panel"><h3>🏆 ${esc(t('ARSIP RAID','RAID ARCHIVE','レイド履歴'))}</h3><p class="v7-muted">${esc(t('Klaim Normal dan tambahan Challenge tercatat; arsip lama tetap utuh.','Normal claims and Challenge upgrades are recorded; older archives remain intact.','通常報酬と追加チャレンジ報酬を記録。過去の履歴は維持されます。'))}</p>${live}${summary||`<p class="v7-muted">${esc(t('Belum ada minggu yang berakhir.','No completed weeks yet.','記録はありません。'))}</p>`}</div>`;
}
    // Preview is read-only: does not equip, spend Raid Crystals or modify save data.
    function hunterStyle(){return R351_NEW.has(gameState.v351BattleCharacter)?gameState.v351BattleCharacter:R351_LEGACY.includes(gameState.v97Hunter)?gameState.v97Hunter:'classic';}
    function hunterSelector(){const selected=hunterStyle();return `<label class="v97-character-choice"><span>${esc(t('Karakter pertarungan','Battle Character','戦闘キャラクター'))}</span><select aria-label="${esc(t('Karakter pertarungan','Battle Character','戦闘キャラクター'))}" onchange="V7Raid.setHunterStyle(this.value)">${[...R351_CHARACTERS,['classic','Classic Hunter'],['illustrated','Male Hunter'],['female','Female Hunter']].map(([id,label])=>`<option value="${id}" ${selected===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;}
    function setHunterStyle(value){
        if((!R351_LEGACY.includes(value)&&!R351_NEW.has(value))||activeBattle){document.querySelectorAll('.v97-character-choice select').forEach(el=>el.value=hunterStyle());return false;}
        const old=gameState.v97Hunter,oldNew=gameState.v351BattleCharacter;
        if(R351_NEW.has(value)){gameState.v351BattleCharacter=value;}else{gameState.v97Hunter=value;delete gameState.v351BattleCharacter;}
        let ok=false;try{ok=saveState()===true;}catch(e){console.error(e);}
        if(!ok){if(old===undefined)delete gameState.v97Hunter;else gameState.v97Hunter=old;if(oldNew===undefined)delete gameState.v351BattleCharacter;else gameState.v351BattleCharacter=oldNew;document.querySelectorAll('.v97-character-choice select').forEach(el=>el.value=hunterStyle());return false;}
        try{SoundFX.playClick()}catch(_){}applyCosmetics();document.querySelectorAll('.v97-character-choice select').forEach(el=>el.value=value);renderAppearance();return true;
    }
    function v97Tier(item){if(!item)return 0;return item.source==='rank'||item.id?.startsWith('v94_')||item.challengeOnly||(item.cost||0)>=18000||EXCHANGE.includes(item)?3:(item.cost||0)>=6500?2:1;}
    function v97AuraStyle(item){if(!item)return '';const n=item.name.toLowerCase();return /halo|crown|eclipse|ascendant|glacial/.test(n)?'halo':/flame|ember|solar|storm/.test(n)?'flame':/void|shadow|bloodmoon/.test(n)?'void':'veil';}
    // V9.7.3 shared cosmetic geometry: no inventory or save mutations.
    const v973Profiles={
      frames:['plain','cut','leaf','circuit','royal','sun','wings','moon','eclipse','jade','star','ice','seal','phoenix','crown','orbit','forest','petal','crystal','void','flame','silver','astral','blood','chain','monarch'],
      auras:['shadow','crimson','eclipse','jade','stars','frost','vortex','phoenix','ember','aurora','forest','petals','halo','void','storm','mist','solar','blood','eternal','ascendant'],
      fingerprints:['rune','royal','verdant','sakura','neural','void','ember','phantom','legend']
    };
    const v973Catalog=Object.freeze(COSMETIC_ITEMS.map(i=>Object.freeze({...i})));
    const v973LegacyDesignIndex=Object.freeze({"frame_rank_awakened":0,"frame_rank_d":1,"frame_rank_arcane":2,"frame_rank_b":3,"frame_rank_royal":4,"frame_rank_sovereign":5,"frame_rank_national":6,"frame_moon":7,"frame_eclipse":8,"v871_raid_frames_0":9,"v871_raid_frames_1":10,"v871_raid_frames_2":11,"v871_raid_frames_3":12,"v871_raid_frames_4":13,"frame_gold_luxury":14,"frame_gold_celestial":15,"v871_gold_frames_0":16,"v871_gold_frames_1":17,"v871_gold_frames_2":18,"v871_gold_frames_3":19,"v871_gold_frames_4":20,"v871_gold_frames_5":21,"v871_gold_frames_6":22,"v871_gold_frames_7":23,"v94_streak_frame30":24,"v94_streak_frame365":25,"aura_shadow":0,"aura_crimson":1,"aura_eclipse":2,"v871_raid_auras_0":3,"v871_raid_auras_1":4,"v871_raid_auras_2":5,"v871_raid_auras_3":6,"v871_raid_auras_4":7,"aura_gold_ember":8,"aura_gold_aurora":9,"v871_gold_auras_0":10,"v871_gold_auras_1":11,"v871_gold_auras_2":12,"v871_gold_auras_3":13,"v871_gold_auras_4":14,"v871_gold_auras_5":15,"v871_gold_auras_6":16,"v871_gold_auras_7":17,"v94_streak_aura100":18,"v94_streak_aura365":19,"fp_gold_rune":0,"fp_gold_royal":1,"v871_gold_fingerprints_0":2,"v871_gold_fingerprints_1":3,"v871_gold_fingerprints_2":4,"v871_gold_fingerprints_3":5,"v871_gold_fingerprints_4":6,"v871_gold_fingerprints_5":7,"v94_streak_fp365":8});
    function v973Index(i){return v973LegacyDesignIndex[i.id]??i.designIndex??0;}
    function v973Profile(i){return i.profile||v973Profiles[i.kind]?.[v973Index(i)]||'default';}
    function v973Quality(i){if(!i)return 0;if(i.source==='rank')return Math.min(4,Math.floor(i.minRankIndex*0.75));if(i.id?.startsWith('v94_')||i.challengeOnly)return 4;if(EXCHANGE.some(x=>x.id===i.id))return i.cost>=50?4:i.cost>=30?3:2;return i.cost>=22000?4:i.cost>=12000?3:i.cost>=6000?2:1;}
    const v973Color=i=>/^#[0-9a-f]{6}$/i.test(i?.css||'')?i.css:'#67e8f9';
    const v973Polar=(r,a)=>[50+r*Math.cos(a*Math.PI/180),50+r*Math.sin(a*Math.PI/180)];
    const v973Poly=(n,r,angle=0)=>Array.from({length:n},(_,j)=>v973Polar(r,angle+j*360/n).map(x=>x.toFixed(2)).join(',')).join(' ');
    function v973Gem(x,y,c,r=4){return `<path d="M${x} ${y-r}l${r*.72} ${r} -${r*.72} ${r} -${r*.72} -${r}Z" fill="${c}" stroke="#f8fafc" stroke-width=".7"/>`;}
    function v973Frame(i){if(!i)return '';const c=v973Color(i),q=v973Quality(i),k=v973Profile(i),n=v973Index(i);const shapes=[
      'M15 6H85Q94 6 94 15V85Q94 94 85 94H15Q6 94 6 85V15Q6 6 15 6Z',
      'M16 5H84L95 16V84L84 95H16L5 84V16Z',
      'M20 5H80Q95 5 95 20V80Q95 95 80 95H20Q5 95 5 80V20Q5 5 20 5Z',
      'M4 16H12V8H25V4H75V8H88V16H96V84H88V92H75V96H25V92H12V84H4Z',
      'M5 15L18 7 50 4 82 7 95 15V85L82 93 50 96 18 93 5 85Z',
      'M15 5H42L50 2 58 5H85L95 15V42L98 50 95 58V85L85 95H58L50 98 42 95H15L5 85V58L2 50 5 42V15Z',
      'M5 10L22 5H78L95 10 92 50 95 90 78 95H22L5 90 8 50Z',
      'M20 5Q50 2 80 5Q95 6 95 22V78Q95 94 80 95Q50 98 20 95Q5 94 5 78V22Q5 6 20 5Z',
      'M22 4H78L91 10 96 24V76L91 90 78 96H22L9 90 4 76V24L9 10Z',
      'M7 7Q50 12 93 7Q88 50 93 93Q50 88 7 93Q12 50 7 7Z',
      'M15 4H40L50 8 60 4H85L96 15V40L92 50 96 60V85L85 96H60L50 92 40 96H15L4 85V60L8 50 4 40V15Z',
      'M18 4H82L96 17 93 50 96 83 82 96H18L4 83 7 50 4 17Z',
      'M14 8L50 4 86 8 96 20 93 80 80 95H20L7 80 4 20Z'];
      const glacial=i.id==='v871_gold_frames_2';
      const path=glacial?shapes[1]:shapes[n%shapes.length];
      if(glacial)return `<svg class="v973-art" data-design="${esc(i.id)}" viewBox="0 0 100 100" aria-hidden="true">
        <path d="${path}" fill="none" stroke="#0b1020" stroke-width="6" stroke-linejoin="round"/>
        <path d="${path}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>
        <path d="${path}" transform="translate(50 50) scale(.91) translate(-50 -50)" fill="none" stroke="${c}" stroke-width="1.4"/>
        ${[[50,7],[93,50],[50,93],[7,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#132139" stroke="${c}" stroke-width="1.6"/>`).join('')}
      </svg>`;
      const motif=n%7;const ornaments=Array.from({length:q===0?0:4+q*2},(_,j)=>{const a=j*360/(4+q*2)+(n*13)%45,[dx,dy]=v973Polar(1,a).map(v=>v-50),r=44/Math.max(Math.abs(dx),Math.abs(dy)),x=50+r*dx,y=50+r*dy;return motif===0?v973Gem(x.toFixed(1)*1,y.toFixed(1)*1,c,2+q*.6):motif===1?`<g transform="translate(${x} ${y}) rotate(${a+90})"><path d="M0 -7Q-8 -1 0 6Q8 -1 0 -7Z" fill="${c}" stroke="#f8fafc" stroke-width=".6"/></g>`:motif===2?`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-5 -4H2L6 0 2 4H-5L-2 0Z" fill="${c}"/></g>`:motif===3?`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-4 -4L4 4M-4 4L4 -4M0 -6V6" stroke="${c}" stroke-width="1.5"/></g>`:motif===4?`<circle cx="${x}" cy="${y}" r="${2+q*.5}" fill="#17243c" stroke="${c}" stroke-width="1.7"/>`:motif===5?`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-6 0Q0 -9 6 0Q0 9 -6 0Z" fill="${c}"/></g>`:`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-5 3L0 -6 5 3 0 1Z" fill="${c}"/></g>`;}).join('');
      const crest=k==='crown'?`<path d="M31 13L29 3 41 8 50 1 59 8 71 3 69 13Z" fill="${c}"/>`:k==='astral'||k==='monarch'?`<path d="M25 16L18 2 36 9 50 0 64 9 82 2 75 16Z M8 24L1 7 18 16 22 30Z M92 24L99 7 82 16 78 30Z" fill="#87602c" stroke="${c}" stroke-width="1.8"/>${v973Gem(50,9,'#fff0b2',6)}`:q>=3?`<polygon points="${v973Poly(4,8,0)}" transform="translate(0 -42)" fill="${c}" stroke="#fff" stroke-width=".6"/>`:'';
      return `<svg class="v973-art" data-design="${esc(i.id||'default')}" viewBox="0 0 100 100" aria-hidden="true"><path d="${path}" fill="none" stroke="#0b1020" stroke-width="${5+q*1.3}" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${c}" stroke-width="${2+q*.65}" stroke-linejoin="round"/>${q>=2?`<path d="${path}" transform="translate(50 50) scale(.91) translate(-50 -50)" fill="none" stroke="${c}" stroke-width="1.2" opacity=".8"/>`:''}${q>=3?`<polygon points="${v973Poly(6+n%5,47,n*7)}" fill="none" stroke="${c}" opacity=".65" stroke-width=".9" stroke-dasharray="${2+n%5} 3"/>`:''}${ornaments}${crest}</svg>`;
    }
    function v973Aura(i){if(!i)return '';const c=v973Color(i),q=v973Quality(i),n=v973Index(i),k=v973Profile(i),count=4+q*3;const patterns=[
      `<ellipse cx="50" cy="52" rx="30" ry="45" stroke-dasharray="5 7"/>`,
      `<path d="M10 80Q0 44 25 11L20 46 45 8 42 39 69 4 63 44 91 20Q103 58 90 80Z"/>`,
      `<circle cx="50" cy="47" r="38"/><circle cx="62" cy="37" r="31" stroke-dasharray="2 4"/>`,
      `<path d="M10 76Q90 92 82 22Q25 -3 12 52Q25 96 92 70"/>`,
      `<polygon points="${v973Poly(8,44,22.5)}"/><polygon points="${v973Poly(4,38,0)}"/>`,
      `<path d="M50 4V96M7 25L93 75M7 75L93 25M50 4L43 15M50 4L57 15"/>`,
      `<path d="M5 55Q15 0 72 9Q108 33 76 80Q38 110 12 77Q-2 40 41 29Q73 15 80 49Q77 73 53 67"/>`,
      `<path d="M50 85Q-6 68 5 18Q30 21 45 62Q50 22 55 62Q70 21 95 18Q106 68 50 85Z"/>`,
      `<path d="M16 92Q5 51 30 15L34 45 50 5 65 45 72 18Q94 57 84 92Z"/>`,
      `<path d="M4 15Q29 82 95 20M4 39Q30 98 96 45M4 65Q40 120 96 70"/>`,
      `<path d="M50 92Q-5 60 18 16Q45 34 50 92M50 92Q105 60 82 16Q55 34 50 92"/>`,
      `<ellipse cx="50" cy="48" rx="43" ry="30" transform="rotate(-34 50 48)" stroke-dasharray="9 5"/>`,
      `<ellipse cx="50" cy="17" rx="37" ry="10"/><ellipse cx="50" cy="85" rx="31" ry="9"/>`,
      `<polygon points="${v973Poly(6,46,0)}"/><polygon points="${v973Poly(3,38,30)}"/><polygon points="${v973Poly(3,38,90)}"/>`,
      `<path d="M10 82L30 58 19 49 43 25 34 17 58 3 49 28 64 34 47 58 66 52 58 91"/>`,
      `<path d="M3 74Q35 58 97 73M3 80Q43 99 97 84M7 61Q43 49 93 61" stroke-dasharray="12 7"/>`,
      `<circle cx="50" cy="50" r="39"/><polygon points="${v973Poly(12,47,0)}"/>`,
      `<path d="M75 7A44 44 0 1 0 85 83Q28 80 29 42Q30 18 75 7Z"/>`,
      `<path d="M50 4Q3 45 10 87L31 75 50 97 69 75 90 87Q97 45 50 4Z"/>`,
      `<ellipse cx="50" cy="50" rx="46" ry="30" transform="rotate(45 50 50)"/><ellipse cx="50" cy="50" rx="46" ry="30" transform="rotate(-45 50 50)"/><circle cx="50" cy="50" r="45"/>`];
      const particles=Array.from({length:count},(_,j)=>{const [x,y]=v973Polar(43,(j*360/count+n*17));return v973Gem(+x.toFixed(1),+y.toFixed(1),c,1.5+q*.45);}).join('');return `<svg class="v973-art v973-aura-art" data-design="${esc(i.id||'default')}" data-profile="${k}" data-quality="${q}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="${1.5+q*.35}" stroke-linejoin="round" stroke-linecap="round">${patterns[n]||patterns[0]}</g>${q>=3?`<circle cx="50" cy="50" r="47" fill="none" stroke="${c}" stroke-width=".9" stroke-dasharray="2 5"/>`:''}${particles}</svg>`;
    }
    function v973Scanner(i){if(!i)return '';const c=v973Color(i),q=v973Quality(i),n=v973Index(i),k=v973Profile(i);const shapes=[`<polygon points="${v973Poly(6,43,30)}" stroke-dasharray="8 3"/>`,`<path d="M8 21L30 8H70L92 21V79L70 92H30L8 79Z"/><path d="M32 13L27 3 42 8 50 1 58 8 73 3 68 13Z" fill="${c}"/>`,`<ellipse cx="50" cy="50" rx="43" ry="37" transform="rotate(-35 50 50)"/><path d="M9 70Q3 28 35 8Q22 35 9 70M91 30Q97 72 65 92Q78 65 91 30Z"/>`,`<path d="M50 7Q75 -4 77 24Q106 24 87 50Q106 76 77 76Q75 104 50 93Q25 104 23 76Q-6 76 13 50Q-6 24 23 24Q25 -4 50 7Z"/>`,`<path d="M4 32H18V13H32V4H68V13H82V32H96V68H82V87H68V96H32V87H18V68H4Z"/>`,`<polygon points="${v973Poly(3,47,30)}"/><polygon points="${v973Poly(3,47,90)}"/>`,`<path d="M12 78Q0 43 24 12L27 29 50 3 69 29 76 12Q100 43 88 78L50 96Z"/>`,`<path d="M50 5A45 45 0 1 0 50 95Q15 64 33 30Q40 14 50 5Z M72 9Q94 35 89 69"/>`,`<polygon points="${v973Poly(8,47,22.5)}"/><polygon points="${v973Poly(4,43,0)}"/><path d="M26 14L22 3 39 10 50 1 61 10 78 3 74 14Z" fill="${c}"/>`];return `<svg class="v973-art v973-scanner-art" data-design="${esc(i.id||'default')}" data-profile="${k}" data-quality="${q}" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="${c}" stroke-width="${1.5+q*.5}" stroke-linejoin="round">${shapes[n]||shapes[0]}<circle cx="50" cy="50" r="35" stroke-dasharray="${2+n} ${3+q}"/></g>${Array.from({length:4+q*2},(_,j)=>{const [x,y]=v973Polar(42,j*360/(4+q*2)+n*9);return v973Gem(+x.toFixed(1),+y.toFixed(1),c,2+q*.25);}).join('')}</svg>`;}
    function v973Overlay(el,item,kind){if(!el)return;el.classList.toggle('v973-has-'+kind,!!item);const cl='v973-layer-'+kind;let layer=el.querySelector(':scope > .'+cl);if(!item){layer?.remove();return;}if(layer?.dataset.item===item.id)return;if(!layer){layer=document.createElement('span');layer.className='v973-layer '+cl;layer.setAttribute('aria-hidden','true');el.appendChild(layer);}layer.dataset.item=item.id;layer.innerHTML=kind==='frame'?v973Frame(item):kind==='aura'?v973Aura(item):v973Scanner(item);}
    function v973Fingerprint(){return `<svg class="v973-print" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">`+(document.getElementById('fp-svg-icon')?.innerHTML||'')+'</svg>';}
    function v973Portrait(item){return `<div class="v973-portrait" style="--v973-color:${v973Color(item)}"><div class="v973-photo"></div>${v973Frame(item)}</div>`;}
    // Actual gate and free trial share one renderer, CSS and dimensions.
    function v976PaintPad(el,fingerprint){
        if(!el)return;
        el.classList.add('v976-pad');
        el.classList.remove('v7-equipped-frame','v72-scanner-equipped');
        for(const key of ['v7Frame','v7FrameOrigin','v97Tier','v72Scanner','v97Scanner'])delete el.dataset[key];
        // Frame belongs exclusively to the portrait. Remove any legacy frame decoration.
        el.style.removeProperty('--v7-frame-color');
        const ink=fingerprint?v973Color(fingerprint):'#b9d9ef';
        el.style.setProperty('--v976-ink',ink);
        const gate=el.closest('#system-splash-screen,.v976-auth-preview,.identity-gate-trial');if(gate){gate.style.setProperty('--gate-ink',ink);gate.dataset.r348Cosmetic=fingerprint?String(v973Index(fingerprint)%3):'default';}
        v973Overlay(el,null,'frame');v973Overlay(el,fingerprint,'scanner');
    }
    function v973AuthPreview(){return `<div class="v976-auth-preview"><div class="v976-pad v973-auth-pad" aria-hidden="true">${v973Fingerprint()}<i class="v973-scan"></i></div><small>${esc(t('Fingerprint Awakening · Ukuran asli','Awakening fingerprint · Actual size','覚醒指紋 · 実寸'))}</small></div>`;}
    function v976PaintPreview(root,fingerprint){v976PaintPad(root.querySelector('.v976-auth-preview .v976-pad'),fingerprint);}
    function v973MiniPortrait(frame){const color=v973Color(frame);return `<div class="v973-shop-mock v973-shop-mock-portrait" style="--v973-color:${color}"><div class="v973-shop-core"><div class="v973-photo v973-photo-icon"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="10" fill="none" stroke="currentColor" stroke-width="4"/><path d="M15 52c4-10 13-16 17-16s13 6 17 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></div></div>${frame?`<span class="v973-layer v973-layer-frame">${v973Frame(frame)}</span>`:''}</div>`;}
    function v973MiniAuthPad(fingerprint){return `<div class="v976-pad v976-thumb ${fingerprint?'v973-has-scanner':''}" style="--v976-ink:${fingerprint?v973Color(fingerprint):'#22d3ee'}">${fingerprint?`<span class="v973-layer v973-layer-scanner">${v973Scanner(fingerprint)}</span>`:''}${v973Fingerprint()}</div>`;}
    function v973MiniAuraPreview(aura){const color=v973Color(aura);return `<div class="v973-shop-mock v973-shop-mock-aura" style="--v973-color:${color}">${aura?`<span class="v973-layer v973-layer-aura">${v973Aura(aura)}</span>`:''}<img src="images/hunter-art/hunter-illustrated.webp" alt=""></div>`;}
    function v973FillPortrait(root){const source=document.getElementById('player-portrait-render');if(!source)return;root.querySelectorAll('.v973-photo').forEach(el=>el.replaceChildren(...[...source.childNodes].map(n=>n.cloneNode(true))));}
    function cosmeticArt(item){const color=v973Color(item);let art='';let extra='';if(item.kind==='weapons'&&item.starter){art=`<img class="r351-weapon-thumb" src="images/hunter-battle/${item.art}.webp" alt="" decoding="async">`;}else if(item.kind==='weapons'){art=`<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(32 78) rotate(35)">${v972SwordArt(item)}</g></svg>`;}else if(item.kind==='frames'){art=v973MiniPortrait(item);extra=' v973-shop-frame-card';}else if(item.kind==='auras'){art=v973MiniAuraPreview(item);extra=' v973-shop-aura-card';}else{art=v973MiniAuthPad(item.id?item:null);extra=' v973-shop-print-card';}return `<div class="v72-art v973-shop-art${extra}" style="--v72-color:${color}">${art}</div>`;}
    function v973HunterMarkup(){return `<svg viewBox="0 0 92 120" aria-hidden="true"><defs><linearGradient id="v7-hunter-armor" x1="0" x2="1"><stop stop-color="#111f35"/><stop offset=".48" stop-color="#2b3c56"/><stop offset="1" stop-color="#050a15"/></linearGradient><linearGradient id="v7-hunter-cloak" x1="0" x2="1"><stop stop-color="#16223a"/><stop offset="1" stop-color="#030712"/></linearGradient></defs><g class="v97-classic-body"><path d="M25 39Q16 52 12 88L3 117 34 105 50 108 82 120 73 70 63 40Z" fill="url(#v7-hunter-cloak)" stroke="#43536d" stroke-width="1.2"/><path d="M23 21Q23 2 43 4Q59 4 63 23L59 40 29 39Z" fill="#080d1b" stroke="#536680" stroke-width="1.5"/><path d="M34 26l22 0-6 7-11 0z" fill="#2b3b56"/><path d="M35 27l5 1-5 2zm15 1 5-1-1 3z" fill="#67e8f9" opacity=".8"/><path d="M26 41 58 39 66 72 54 83 25 80 20 65Z" fill="url(#v7-hunter-armor)" stroke="#5a7393" stroke-width="1.2"/><path d="M20 44l-8 12 17 4 9-17zm43 0 13 13-18 5-7-20z" fill="#1b2a45" stroke="#728da5" stroke-width="1"/><path d="M30 81 17 114 32 115 43 91 57 115 72 115 60 80Z" fill="#091226" stroke="#536a89" stroke-width="1"/><path d="M30 51l29 15M26 70l31 0" stroke="#67e8f9" stroke-opacity=".45" stroke-width="1.2"/></g><g class="v97-illustrated-body"><image href="images/hunter-art/hunter-illustrated.webp" x="2" y="5" width="86" height="115" preserveAspectRatio="xMidYMax meet" onerror="this.closest('.v7-replay-hunter').dataset.v97ArtFailed='true'" onload="delete this.closest('.v7-replay-hunter').dataset.v97ArtFailed"/></g><g class="v971-weapon"></g></svg>`;}
    function r351WeaponArt(weapon,points,newBody){
        const [[rx,ry],[lx,ly]]=points;
        if(!weapon?.starter)return `<g transform="translate(${rx} ${ry}) rotate(36) scale(${newBody ? .64 : .70})">${v972SwordArt(weapon)}</g>`;
        const [w,h,[[u,v]]]=R351_ART.weapons[weapon.art];
        const make=(x,y,angle,height)=>{const width=height*w/h;return `<g class="r351-weapon-art" transform="translate(${x} ${y}) rotate(${angle})"><image href="images/hunter-battle/${weapon.art}.webp" x="${-width*u}" y="${-height*v}" width="${width}" height="${height}"/></g>`;};
        switch(weapon.art){case 'dagger':return make(rx,ry,-125,34)+make(lx,ly,35,34);case 'greatsword':return make(rx,ry,-150,76);case 'holy':return make(rx,ry,-142,63);case 'staff':return make(rx,ry,8,85);case 'spear':return make(rx,ry,32,86);case 'book':return make(rx+8,ry-16,-7,28);}
        return '';
    }
    const r3512LegacyImages=new Map();
    function r3512LegacyImage(item){const key=item?.id||'shadow';if(!r3512LegacyImages.has(key))r3512LegacyImages.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -80 52 100" width="104" height="200">${v972SwordArt(item)}</svg>`));return r3512LegacyImages.get(key);}
    function r3512Visual(stage,id,index,evolve=false){if(window.R3512Combat?.prefs().mode!=='dynamic')return false;const item=getCosmetic(id);return window.R3512Combat?.start(stage,hunterStyle(),item?.starter?item.art:null,item?.starter?null:r3512LegacyImage(item),index,weaponFx(id)[1],evolve);}
    function v973PaintHunter(icon,aura,weapon){
        if(!icon)return;
        const style=hunterStyle(),newBody=R351_NEW.has(style);icon.dataset.v97Hunter=style;icon.dataset.r351Character=newBody?style:'';if(newBody&&window.R3512Combat?.prefs().mode==='dynamic')window.R3512Combat.prepare(style,weapon?.starter?weapon.art:null,weapon?.starter?null:r3512LegacyImage(weapon));
        const image=icon.querySelector('.v97-illustrated-body image'),body=image?.parentElement;
        let points=style==='female'?[[72,62],[28,63]]:style==='illustrated'?[[46,38],[24,54]]:[[57,57],[27,58]];
        if(image&&style!=='classic'){
            const href=newBody?`images/hunter-battle/${style}.webp`:style==='female'?'images/hunter-art/hunter-female-illustrated.webp':'images/hunter-art/hunter-illustrated.webp';
            if(newBody){const [w,h,anchors]=R351_ART.characters[style],height=115,width=height*w/h,x=46-width/2,y=5;points=anchors.map(([u,v])=>[x+u*width,y+v*height]);for(const [key,val] of Object.entries({x,y,width,height}))image.setAttribute(key,val);}
            else for(const [key,val] of Object.entries({x:2,y:5,width:86,height:115}))image.setAttribute(key,val);
            if(image.getAttribute('href')!==href){delete icon.dataset.v97ArtFailed;image.setAttribute('href',href);}
        }
        const layer=icon.querySelector('.v971-weapon');if(layer){
            const pose=style==='female'?'translate(72 62) rotate(40) scale(.60)':style==='illustrated'?'translate(46 38) rotate(40) scale(.70)':'translate(57 57) rotate(30)';
            const key=(weapon?.id||'shadow')+'|'+(weapon?.css||'#67e8f9')+'|'+style;
            if(layer.dataset.v972Key!==key){layer.innerHTML=newBody||weapon?.starter?r351WeaponArt(weapon,points,newBody):'<g transform="'+pose+'">'+v972SwordArt(weapon,'#67e8f9')+'</g>';layer.removeAttribute('transform');layer.dataset.v972Key=key;}
            if(body&&newBody&&weapon?.art!=='book'){if(layer.nextElementSibling!==body)body.before(layer);}else if(layer!==layer.parentElement.lastElementChild)layer.parentElement.append(layer);
        }
        icon.style.setProperty('--v7-aura-color',v973Color(aura));icon.style.setProperty('--identity-glow',v973Color(aura));icon.dataset.v7Aura=aura?.id||'';icon.classList.toggle('v7-aura-equipped',!!aura);v973Overlay(icon,aura,'aura');
    }
    let v973PreviewSerial=0;
    function v973Arena(item,eq){const aura=item?.kind==='auras'?item:getCosmetic(eq.aura),weapon=item?.kind==='weapons'?item:getCosmetic(eq.weapon),boss=ROSTER.find(b=>b.id===gameState.v7Raid?.active?.bossId)||ROSTER[0];const serial='v973trial'+(++v973PreviewSerial);const markup=v973HunterMarkup().replaceAll('v7-hunter-armor',serial+'armor').replaceAll('v7-hunter-cloak',serial+'cloak');return `<div class="v7-battle-arena v973-trial-arena"><div class="v7-replay-stage"><div class="v7-replay-hunter" data-v973-trial>${markup}</div><div class="v7-replay-boss"><img src="images/bosses/${boss.id}.webp" alt="${esc(boss.name)}"></div><div class="v7-replay-slash slash-one"></div><div class="v7-replay-slash slash-two"></div><div class="v7-replay-slash slash-three"></div><div class="v7-replay-impact">✦</div></div></div><small class="r338-attack-element">${esc(attackFxName(weapon?.id,0).split(' · ')[0])}</small><div class="v973-actions">${ATTACKS.map((a,j)=>`<button type="button" class="v7-raid-btn" data-v973-attack="${j}">${esc(r351ComboName(weapon?.id,j))}</button>`).join('')}</div>`;}
    function r345FrameStatusPreview(root,item){
        const source=document.querySelector('#quick-identity-card .r3-profile-head');
        if(!source)return;
        const head=source.cloneNode(true), map=new Map();
        head.querySelectorAll('[id]').forEach(el=>{const old=el.id,next='r345-preview-'+old;map.set(old,next);el.id=next;});
        head.querySelectorAll('*').forEach(el=>{for(const attr of [...el.attributes]){if(attr.name.startsWith('on')||attr.name==='data-r3-label'){el.removeAttribute(attr.name);continue;}let val=attr.value;for(const [old,next] of map){val=val.replaceAll('url(#'+old+')','url(#'+next+')');if(val==='#'+old)val='#'+next;}if(val!==attr.value)el.setAttribute(attr.name,val);}});
        head.querySelectorAll('button').forEach(el=>{el.tabIndex=-1;el.removeAttribute('title');});
        head.inert=true;
        const portrait=head.querySelector('#r345-preview-player-portrait-btn');
        if(portrait){portrait.style.setProperty('--v7-frame-color',v973Color(item));v973Overlay(portrait,item,'frame');}
        const card=document.createElement('div');card.className='r3-profile ma-clean r3-surface r345-frame-status';card.appendChild(head);
        const caption=document.createElement('p');caption.className='v7-muted';caption.textContent=t('Pratinjau Status Hunter','Hunter Status preview','ハンターステータスのプレビュー');
        root.replaceChildren(card,caption);
    }
    function v973Trial(root,item,eq){if(!item)return;root.innerHTML=item.kind==='frames'?`<div class="v978-portrait-trial">${v973Portrait(item)}<small>${esc(t('Foto profil Hunter','Hunter profile portrait','ハンタープロフィール画像'))}</small></div>`:item.kind==='fingerprints'?v973AuthPreview()+`<button type="button" class="v7-raid-btn" data-v973-scan>${esc(t('Coba pemindaian','Try scan','スキャンを試す'))}</button>`:v973Arena(item,eq);v973FillPortrait(root);if(item.kind==='frames')r345FrameStatusPreview(root,item);if(item.kind==='fingerprints'){const preview=root.querySelector('.v976-auth-preview');const fx=document.querySelector('#system-splash-screen>.rpg-gate-fx');if(preview&&fx){preview.classList.add('v976-gate-preview');preview.prepend(fx.cloneNode(true));}v976PaintPreview(root,item);}const icon=root.querySelector('[data-v973-trial]');if(icon)v973PaintHunter(icon,item.kind==='auras'?item:getCosmetic(eq.aura),item.kind==='weapons'?item:getCosmetic(eq.weapon));const previewWeapon=item.kind==='weapons'?item.id:eq.weapon;applyWeaponFx(root.querySelector('.v7-replay-stage'),previewWeapon);root.querySelectorAll('[data-v973-attack]').forEach(btn=>btn.onclick=()=>{const stage=root.querySelector('.v7-replay-stage');stage.classList.remove('v7-replay-active',...ATTACKS.map(a=>a.style));void stage.offsetWidth;const n=Number(btn.dataset.v973Attack);stage.classList.add('v7-replay-active',ATTACKS[n].style);r3512Visual(stage,previewWeapon,n);clearTimeout(stage._r351SoundTimer);if(r351Family(previewWeapon)!=='legacy'){try{SoundFX.playBattleAttack(n,'windup',r351Family(previewWeapon));}catch(_){}stage._r351SoundTimer=setTimeout(()=>{if(stage.isConnected&&!document.hidden)try{SoundFX.playBattleAttack(n,'impact',r351Family(previewWeapon));}catch(_){}},440);}});const scan=root.querySelector('[data-v973-scan]');if(scan)scan.onclick=()=>{const el=root.querySelector('.v973-auth-pad,.v973-scanner');if(!el)return;el.classList.remove('v973-scanning');void el.offsetWidth;el.classList.add('v973-scanning');clearTimeout(el._gateScanTimer);el._gateScanTimer=setTimeout(()=>el.classList.remove('v973-scanning'),850);};}
    function closeCosmeticPreview(){const overlay=document.getElementById('v7-cosmetic-preview-overlay');if(!overlay)return false;window.R3512Combat?.stop();overlay._identityCleanup?.();overlay.remove();return true;}
    function fullscreenFingerprintTrial(item){
        closeCosmeticPreview();
        const overlay=document.createElement('div');overlay.id='v7-cosmetic-preview-overlay';overlay.className='identity-gate-trial v976-gate-preview';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',item.name);overlay.setAttribute('translate','no');
        const splash=document.getElementById('system-splash-screen');
        const fx=splash?.querySelector('.rpg-gate-fx');if(fx)overlay.appendChild(fx.cloneNode(true));
        const brand=splash?.querySelector('.launcher-icon-box');if(brand)overlay.appendChild(brand.cloneNode(true));
        const title=document.createElement('div');title.className='identity-gate-title';title.innerHTML='<small>HUNTER BIOMETRIC GATE</small><h1>SYSTEM RPG</h1>';overlay.appendChild(title);const credit=document.createElement('p');credit.className='hunter-dev-signature';credit.textContent='Designed by Arya';overlay.appendChild(credit);
        const pad=document.createElement('button');pad.type='button';pad.className='v976-pad v973-auth-pad';pad.setAttribute('aria-label',t('Tahan untuk mencoba','Hold to try','長押しで試着'));pad.innerHTML=v973Fingerprint()+'<i class="v973-scan"></i>';overlay.appendChild(pad);
        const status=document.createElement('p');status.className='identity-gate-status';overlay.appendChild(status);
        const desc=document.createElement('small');desc.textContent=t('Pratinjau saja · Tidak mengubah Gold atau koleksi','Preview only · No Gold or collection changes','試着のみ · ゴールドと所持品は変わりません');overlay.appendChild(desc);
        const close=document.createElement('button');close.type='button';close.className='v7-raid-btn identity-gate-close';close.textContent=t('✕ Tutup','✕ Close','✕ 閉じる');close.onclick=closeCosmeticPreview;overlay.appendChild(close);
        document.body.appendChild(overlay);overlay.style.setProperty('--gate-ink',v973Color(item));v976PaintPad(pad,item);
        let timer=null,reset=null,finished=false;
        const idle=()=>{status.textContent=t('TAHAN FINGERPRINT UNTUK MENCOBA','HOLD FINGERPRINT TO TRY','長押しでスキャンを試す');};idle();
        function cancel(){if(timer!==null){clearTimeout(timer);timer=null;try{stopFingerprintScanSound();}catch(_){}pad.classList.remove('v973-scanning');idle();}}
        function start(){if(timer!==null||finished)return;pad.classList.add('v973-scanning');status.textContent=t('MEMINDAI... TAHAN','SCANNING... HOLD','スキャン中…長押し');try{startFingerprintScanSound();}catch(_){}timer=setTimeout(()=>{timer=null;finished=true;pad.classList.remove('v973-scanning');overlay.classList.add('identity-gate-success');status.textContent=t('AWAKENING BERHASIL · PRATINJAU','AWAKENING COMPLETE · PREVIEW','覚醒完了 · 試着');try{stopFingerprintScanSound();playFingerprintUnlockSound();}catch(_){}reset=setTimeout(()=>{finished=false;overlay.classList.remove('identity-gate-success');idle();},1000);},850);}
        pad.onpointerdown=e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId);}catch(_){}start();};pad.onpointerup=cancel;pad.onpointercancel=cancel;pad.onlostpointercapture=cancel;pad.oncontextmenu=e=>e.preventDefault();pad.onclick=e=>{if(e.detail===0)start();};
        const visibility=()=>{if(document.hidden)cancel();};document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',cancel);
        overlay._identityCleanup=()=>{cancel();clearTimeout(reset);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',cancel);};
        close.focus();return true;
    }
    function v973Modal(title,body){closeCosmeticPreview();const overlay=document.createElement('div');overlay.id='v7-cosmetic-preview-overlay';overlay.className='v7-cosmetic-overlay';overlay.innerHTML=`<div class="v7-cosmetic-modal v973-modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="v7-cosmetic-modal-top"><h3>${esc(title)}</h3><button type="button" class="v7-raid-btn" data-v973-close aria-label="${esc(t('Tutup','Close','閉じる'))}">✕</button></div>${body}</div>`;overlay.querySelector('[data-v973-close]').onclick=closeCosmeticPreview;overlay.onclick=e=>{if(e.target===overlay)closeCosmeticPreview();};document.body.appendChild(overlay);overlay.querySelector('[data-v973-close]').focus();return overlay;}
    function previewCosmetic(id){const item=getCosmetic(id);if(!item)return false;if(item.kind==='fingerprints')return fullscreenFingerprintTrial(item);const eq={...gameState.v7Raid?.cosmetics?.equipped};const overlay=v973Modal(item.name,`<p class="v7-muted">${esc(t('COBA GRATIS · Tidak mengubah Gold, inventori, atau damage.','FREE TRY ON · No Gold, inventory or damage changes.','無料試着 · ゴールド・所持品・ダメージは変わりません。'))}</p><div class="v973-trial"></div>`);v973Trial(overlay.querySelector('.v973-trial'),item,eq);return true;}
    // Deliberately isolated in-memory simulator: no calls to gameState setters, saveState,
    // Android bridges, backup, reward or actual combat. Discarded on exit/reload.

let cosmeticKind='weapons';
const shopCosmeticKeywords = {
    weapons: ['pedang senjata','sword weapon','剣 武器'],
    frames: ['bingkai frame','frame portrait','フレーム 額縁'],
    fingerprints: ['sidik jari pemindai','fingerprint scanner','指紋 スキャナー'],
    auras: ['aura','aura','オーラ']
};
function cosmeticMatchesShop(item,currency,...labels){
    return shopSearchMatches(item.name,item.kind,...labels,t(...shopCosmeticKeywords[item.kind]),currency);
}
function r345CurrencyIcon(kind){return kind==='gold'?'<svg class="r345-currency-icon r345-currency-gold" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ae7a27" stroke="#f8d27a"/><circle cx="12" cy="12" r="7.5" fill="#d6a54a" stroke="#ffe6a5"/><path d="M12 6.5 16 12l-4 5.5L8 12Z" fill="#ffe5a0" stroke="#ad7528"/></svg>':'<svg class="r345-currency-icon r345-currency-crystal" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 1.5 21 8l-3 9-6 5.5L6 17 3 8Z" fill="#287b9c" stroke="#91def3"/><path d="M12 1.5 12 11 3 8ZM12 11 21 8 12 22.5Z" fill="#8adbe9"/><path d="M12 1.5 21 8 12 11Z" fill="#d0f8ff"/></svg>';}
function renderStarterCollection(){
    if(!shopSearchQuery&&cosmeticKind!=='weapons')return '';
    const v=state(),items=R351_STARTERS.filter(i=>cosmeticMatchesShop(i,t('gratis senjata awal','free starter weapon','無料初期武器')));
    if(!items.length)return '';
    return `<section class="r333-cosmetic-group" data-shop-section="starter-weapons"><h3>${esc(t('Senjata awal','Starter Weapons','初期武器'))} (${items.length})</h3><p class="v7-appearance-hint">${esc(t('Kosmetik gratis · Tidak mengganti senjata aktif','Free cosmetics · Does not replace equipped weapon','無料外観 · 装備中の武器は変更しません'))}</p><div class="v7-shop-list">${items.map(item=>{const owned=v.cosmetics.owned.weapons.includes(item.id),equipped=v.cosmetics.equipped.weapon===item.id;return `<div class="system-card v7-exchange-row v7-shop-item">${cosmeticArt(item)}<div class="v7-shop-copy"><b>${esc(item.name)}</b><small>${esc(t('Senjata kosmetik','Cosmetic weapon','外観武器'))}</small><button type="button" class="v7-shop-preview-btn" data-cosmetic-preview="${item.id}">👁 ${esc(t('Coba Gratis','Try on free','無料試着'))}</button></div><div class="v7-shop-action">${owned?`<button type="button" class="v7-shop-manage" onclick="V7Raid.openAppearance()">${esc(equipped?t('✓ Dipakai','✓ Equipped','装備中'):t('✓ Dimiliki','✓ Owned','所持'))}</button>`:`<button type="button" class="v7-raid-btn" onclick="V7Raid.claimStarter('${item.id}')">${esc(t('Ambil','Claim','入手'))}</button>`}</div></div>`;}).join('')}</div></section>`;
}
function renderGoldCollection(){
    const v=state(),term=shopSearchQuery;
    const sections=[{id:'armory',kinds:['weapons'],label:t('Armory Hunter','Hunter Armory','ハンター武器庫'),groupLabels:{weapons:t('Senjata','Weapons','武器')}},{id:'luxury',kinds:['frames','fingerprints','auras'],label:t('Koleksi Mewah','Luxury Collection','高級コレクション'),groupLabels:{frames:t('Frame','Frames','フレーム'),fingerprints:t('Fingerprint','Fingerprints','指紋'),auras:t('Aura','Auras','オーラ')}}];
    const renderCard=item=>{const owned=v.cosmetics.owned[item.kind].includes(item.id),equipped=v.cosmetics.equipped[SLOT_BY_KIND[item.kind]]===item.id,cost=goldCost(item),canBuy=Number.isFinite(goldBalance())&&goldBalance()>=cost;const kindLabel={weapons:t('Skin senjata permanen','Permanent weapon skin','永久武器スキン'),frames:t('Bingkai foto profil','Profile portrait frame','プロフィールフレーム'),auras:t('Aura permanen','Permanent aura','永久オーラ'),fingerprints:t('Skin scanner Awakening','Awakening scanner skin','覚醒スキャナースキン')}[item.kind];return `<div class="system-card v7-exchange-row v7-shop-item v72-gold-item">${cosmeticArt(item)}<div class="v7-shop-copy"><b>${esc(item.name)}</b><small>${esc(kindLabel)}</small><button type="button" class="v7-shop-preview-btn" data-cosmetic-preview="${item.id}">👁 ${esc(t('Coba Gratis','Try on free','無料試着'))}</button></div><div class="v7-shop-action">${owned?`<button type="button" class="v7-shop-manage" onclick="V7Raid.openAppearance()">${esc(equipped?t('✓ Dipakai','✓ Equipped','装備中'):t('✓ Dimiliki · Atur','✓ Owned · Manage','所持 · 管理'))}</button>`:`<button type="button" class="v7-raid-btn v7-price-btn v72-gold-price" onclick="V7Raid.requestGoldPurchase('${item.id}')" ${window.RPGStability.purchaseAttrs(goldBalance(),cost)}>${r345CurrencyIcon('gold')} ${goldLabel(cost)}${cost<item.cost?`<del>${goldLabel(item.cost)}</del>`:''}</button>`}</div></div>`;};
    return sections.map(section=>section.kinds.map(kind=>{const items=GOLD_COLLECTION.filter(item=>item.kind===kind&&cosmeticMatchesShop(item,t('gold emas kosmetik','gold cosmetic','ゴールド 装飾'),section.label,section.groupLabels[kind]));if(!items.length||(!term&&kind!==cosmeticKind))return '';return `<section class="r333-cosmetic-group" data-shop-section="${section.id}-${kind}"><h3>${esc(section.groupLabels[kind])} · ${r345CurrencyIcon('gold')} Gold (${items.length})</h3><p class="v7-appearance-hint">${esc(t('Diskon CHR · Permanen, kosmetik saja','CHR discount · Permanent, cosmetic only','CHR割引 · 永久・見た目のみ'))}</p><div class="v7-shop-list">${items.map(renderCard).join('')}</div></section>`;}).join('')).join('');
}

function renderExchange() {
    const v=state();
    const term=shopSearchQuery;
    const groups=[{kind:'frames',label:t('Frame','Frames','フレーム')},{kind:'auras',label:t('Aura','Auras','オーラ')},{kind:'weapons',label:t('Senjata','Weapons','武器')},{kind:'fingerprints',label:t('Fingerprint','Fingerprint','指紋')}];
    const renderCard=item=>{const owned=v.cosmetics.owned[item.kind].includes(item.id);const equipped=v.cosmetics.equipped[SLOT_BY_KIND[item.kind]]===item.id;const canBuy=!item.challengeOnly&&!owned&&v.raidCrystals>=item.cost;const action=owned?`<button type="button" class="v7-shop-manage" onclick="V7Raid.openAppearance()">${esc(equipped?t('✓ Dipakai','✓ Equipped','装備中'):t('✓ Dimiliki · Atur','✓ Owned · Manage','所持 · 管理'))}</button>`:item.challengeOnly?`<span class="v7-shop-locked">🔒 ${esc(t('Reward Challenge','Challenge reward','チャレンジ報酬'))}</span>`:`<button type="button" class="v7-raid-btn v7-price-btn" onclick="V7Raid.unlock('${item.id}')" ${window.RPGStability.purchaseAttrs(v.raidCrystals,item.cost,'crystals')} aria-label="${esc(t('Beli','Buy','購入'))} ${esc(item.name)}: ${item.cost} ${esc(t('Kristal Raid','Raid Crystals','レイドクリスタル'))}" title="${esc(canBuy?t('Beli kosmetik','Buy cosmetic','購入'):t('Raid Crystals belum cukup','Not enough Raid Crystals','クリスタル不足'))}">${r345CurrencyIcon('crystal')} ${item.cost}</button>`;return `<div class="system-card v7-exchange-row v7-shop-item">${cosmeticArt(item)}<div class="v7-shop-copy"><b>${esc(item.name)}</b><small>${item.challengeOnly?esc(t('Challenge Clear pertama → klaim hadiah','First Challenge Clear → claim reward','初回チャレンジ達成→報酬を受け取る')):esc(({frames:t('Bingkai foto profil','Profile portrait frame','プロフィールフレーム'),auras:t('Aura Hunter','Hunter aura','ハンターオーラ'),weapons:t('Skin senjata permanen','Permanent weapon skin','永久武器スキン'),fingerprints:t('Skin scanner Awakening','Awakening scanner skin','覚醒スキャナースキン')})[item.kind])}</small><button type="button" class="v7-shop-preview-btn" data-cosmetic-preview="${item.id}">👁 ${esc(t('Coba Gratis','Try on free','無料試着'))}</button></div><div class="v7-shop-action">${action}</div></div>`;};
    const body=groups.map(group=>{const items=EXCHANGE.filter(item=>item.kind===group.kind&&cosmeticMatchesShop(item,t('raid kristal kosmetik','raid crystal cosmetic','レイド クリスタル 装飾'),group.label));if(!items.length||(!term&&group.kind!==cosmeticKind))return '';return `<section class="r333-cosmetic-group" data-shop-section="raid-${group.kind}"><h3>${esc(group.label)} · ${r345CurrencyIcon('crystal')} (${items.length})</h3><div class="v7-shop-list">${items.map(renderCard).join('')}</div></section>`;}).join('');
    if(!body)return '';
    return `<section class="r333-raid-catalog"><h3>${esc(t('Kosmetik Raid','Raid Cosmetics','レイド装飾'))}</h3><p class="v7-appearance-hint">${esc(t('Kristal Raid atau hadiah Challenge · kosmetik saja','Raid Crystals or Challenge rewards · cosmetic only','レイドクリスタル・チャレンジ報酬・見た目のみ'))}</p>${body}</section>`;
}
    
    function syncStaticLabels() {
        const labels={
            'v7-weekly-boss-tab-label':t('Weekly Boss','Weekly Boss','週間ボス'),
            'v7-appearance-heading':t('✨ PENAMPILAN HUNTER','✨ HUNTER APPEARANCE','✨ ハンターの外見'),
            'v7-appearance-subtitle':t('Atur Frame, Aura, Senjata, dan Fingerprint','Manage frames, auras, weapons and fingerprint skins','フレーム・オーラ・武器・指紋スキンを管理'),
            'v7-appearance-label':t('KOLEKSI ▾','COLLECTION ▾','コレクション ▾'),
            'v81-relic-catalog-title':t('Katalog Equipment','Equipment catalog','装備一覧')
        };
        for(const [id,label] of Object.entries(labels)){
            const el=document.getElementById(id);
            if(el && el.textContent!==label)el.textContent=label;
        }

    }
    document.addEventListener('click',e=>{const btn=e.target.closest?.('[data-cosmetic-preview]');if(btn){e.preventDefault();previewCosmetic(btn.dataset.cosmeticPreview);}});
    document.addEventListener('click',e=>{const b=e.target.closest?.('[data-cosmetic-kind]');if(!b||!['weapons','frames','fingerprints','auras'].includes(b.dataset.cosmeticKind))return;cosmeticKind=b.dataset.cosmeticKind;clearShopSearch();renderShopExchange();});
    const shopFolds=new Map();let shopWasSearching=false;let lastShopRender=null;
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('v7-cosmetic-preview-overlay'))closeCosmeticPreview();});
    function renderShopExchange() {
        const goldCollection=document.getElementById('v72-gold-collection');
        const shopExchange=document.getElementById('v7-shop-exchange');
        const term=(document.getElementById('shop-search-input')?.value||'').trim(),searching=!!term;
        const v=state();
        const signature=JSON.stringify([t('id','en','ja'),term,cosmeticKind,goldBalance(),v.raidCrystals,v.cosmetics.owned,v.cosmetics.equipped,GOLD_COLLECTION.map(goldCost)]);
        if(!lastShopRender||lastShopRender.signature!==signature||lastShopRender.gold!==goldCollection||lastShopRender.raid!==shopExchange){
            if(!shopWasSearching)for(const root of [goldCollection,shopExchange])root?.querySelectorAll('details[data-shop-section]').forEach(d=>shopFolds.set(d.dataset.shopSection,d.open));
            shopWasSearching=searching;
            if(goldCollection)goldCollection.innerHTML=renderStarterCollection()+renderGoldCollection();
            if(shopExchange)shopExchange.innerHTML=renderExchange();
            for(const root of [goldCollection,shopExchange])root?.querySelectorAll('details[data-shop-section]').forEach(d=>d.open=searching||shopFolds.get(d.dataset.shopSection)===true);
            lastShopRender={signature,gold:goldCollection,raid:shopExchange};
        }
        document.querySelectorAll('[data-cosmetic-kind]').forEach(b=>b.setAttribute('aria-pressed',String(!searching&&b.dataset.cosmeticKind===cosmeticKind)));
        const matches = document.getElementById('shop-cosmetic-matches');
        if(matches && searching){
            const count = [goldCollection,shopExchange].reduce((n,root)=>n+(root?.querySelectorAll('.v7-shop-item').length||0),0);
            matches.textContent = count ? t(`${count} hasil kosmetik`, `${count} cosmetic results`, `装飾の検索結果 ${count}件`) : '';
        }else if(matches){matches.textContent='';}
        const goldEmpty=goldCollection&&!goldCollection.childElementCount,raidEmpty=shopExchange&&!shopExchange.childElementCount;
        if(goldEmpty&&raidEmpty) goldCollection.textContent=t('Tidak ada item yang cocok','No matching items','一致するアイテムがありません');
        syncStaticLabels();
        renderAppearance();
        const crystals = String(state().raidCrystals);
        for (const id of ['r3-score-crystals', 'r3-shop-crystals']) {
            const counter = document.getElementById(id);
            if (counter) counter.textContent = crystals;
        }
    }
    function render() {
        // V6 periodically refreshes the UI; do not replace the live battle DOM mid-strike.
        // Navigation explicitly calls cancelBattle(), so hidden/other tabs never auto-play.
        syncRankFrames();
        if(activeBattle) {renderShopExchange();return;}
        cancelBattle();
        const el=document.getElementById('v7-raid-content');if(!el)return;
        const v=state();
        const folds=new Set([...el.querySelectorAll("details[data-raid-fold][open]")].map(x=>x.dataset.raidFold));
        const rewards=pendingRewards();
        const banner=rewards.length?`<div class="v7-raid-panel">🎁 ${esc(t('Reward menunggu klaim','Rewards ready to claim','受け取り待ち報酬'))}: ${rewards.length}</div>`:'';
        el.innerHTML=`${banner}${renderBoss()}
          ${renderArchive()}${renderCodex()}`;
        el.querySelectorAll("details[data-raid-fold]").forEach(x=>x.open=folds.has(x.dataset.raidFold));
        renderShopExchange();
        applyCosmetics();
        if(openStoryBossId)openBossStory(openStoryBossId);
    }
    function dismissEncounter() {
        const v=state(),id=v.active&&v.active.bossId;
        if(!id||v.seenBosses.includes(id))return false;
        v.seenBosses.push(id);
        if(saveState()===false){v.seenBosses.pop();return false;}
        render();return true;
    }
    window.V7Raid={tutorialAttackPreview(root){const eq={...gameState.v7Raid?.cosmetics?.equipped};v973Trial(root,getCosmetic(eq.weapon)||{kind:'trial'},eq);},applyAvatarLoadout,avatarLoadoutMatches,openWeaponPicker:()=>{if(activeBattle)return false;return v977OpenPicker('weapon');},isBattleActive:()=>!!activeBattle,cosmeticCatalog:v973Catalog,setHunterStyle,claimStarter,requestGoldPurchase,buyGold,equipPurchased,goldCollection:GOLD_COLLECTION,openBossStory,closeBossStory,previewCosmetic,closeCosmeticPreview,state,advance,recordQuest,prepareSave,claim,requestClaim,confirmClaim,closeClaimDialog,unlock,equip,unequip,openAppearance,collapseAppearance,renderAppearance,syncStaticLabels,applyCosmetics,syncRankFrames,replay,replayVisual,skipBattle,cancelBattle,dismissEncounter,render,renderShopExchange,weekKey,
        roster:ROSTER,exchange:EXCHANGE,rankFrames:RANK_FRAMES};
    // Run after the V6 boot sequence, not before its gameState initialization.
    const didChange=advance(keyOf(new Date()));
    if(didChange && typeof saveState==='function')saveState();
    render();
    window.addEventListener('system-language-changed',render);
    if(typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBattle();});
    window.addEventListener('pagehide',cancelBattle);

})();
