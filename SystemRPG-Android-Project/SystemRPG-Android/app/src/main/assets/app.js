// ==========================================
// MODULE BLOCK 1
// ==========================================



document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isDungeonRunning && ScreenWakeManager.isActive) {
        ScreenWakeManager.enable();
    }
});


// Offline Library + Oracle language pack. Stable IDs preserve rewards and bookmarks.

const SYSTEM_QUOTES_CATALOG = [
    { text: "Kamu tidak naik ke level tujuanmu. Kamu jatuh ke level sistemmu.", author: "James Clear (Atomic Habits)", tag: "system" },
    { text: "Setiap tindakan yang kamu ambil adalah suara untuk tipe orang yang kamu inginkan.", author: "James Clear", tag: "system" },
    { text: "Kita adalah apa yang kita lakukan berulang kali. Keunggulan bukanlah tindakan, melainkan kebiasaan.", author: "Aristoteles", tag: "system" },
    { text: "Disiplin adalah memilih antara apa yang kamu inginkan sekarang dan apa yang paling kamu inginkan.", author: "Abraham Lincoln", tag: "system" },
    { text: "Orang yang menaklukkan dirinya sendiri adalah pejuang yang paling perkasa.", author: "Konfusius", tag: "system" },
    { text: "Mulailah dari tempatmu berada. Gunakan apa yang kamu miliki. Lakukan apa yang kamu bisa.", author: "Arthur Ashe", tag: "system" },
    { text: "Kemampuan untuk melakukan Deep Work semakin langka, dan pada saat yang sama semakin berharga.", author: "Cal Newport (Deep Work)", tag: "focus" },
    { text: "Pejuang yang sukses adalah manusia biasa dengan fokus setajam laser.", author: "Bruce Lee", tag: "focus" },
    { text: "Ketenangan pikiran adalah puncak dari penguasaan diri.", author: "Marcus Aurelius", tag: "focus" },
    { text: "Bukan karena waktu kita singkat, melainkan karena kita banyak menyia-nyiakannya.", author: "Seneca", tag: "focus" },
    { text: "Hambatan di jalan bukan penghalang jalan; hambatan itu sendiri adalah jalannya.", author: "Marcus Aurelius", tag: "recovery" },
    { text: "Jatuh tujuh kali, bangkit delapan kali.", author: "Pepatah Jepang (Nanakorobi Yaoki)", tag: "recovery" },
    { text: "Kesuksesan bukanlah akhir, kegagalan bukanlah hal yang fatal: keberanian untuk terus melangkah itulah yang terpenting.", author: "Winston Churchill", tag: "recovery" },
    { text: "Jangan berdoa untuk hidup yang mudah, berdoalah untuk kekuatan agar mampu menanggung hidup yang sulit.", author: "Bruce Lee", tag: "recovery" }
];

SYSTEM_QUOTES_CATALOG.push(...[{"text": "Disiplin bukan janji untuk selalu kuat, melainkan keputusan untuk kembali pada hal penting.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Rutinitas kecil mengurangi jarak antara niat dan tindakan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Ketika motivasi turun, sistem yang sederhana akan tetap menuntunmu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Satu tugas yang selesai lebih berharga daripada sepuluh rencana yang tak dimulai.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jadilah orang yang bisa mempercayai janji kecilnya sendiri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Konsistensi tumbuh dari pengulangan, bukan dari hari yang sempurna.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tindakan yang sederhana tetap bernilai ketika dilakukan dengan sadar.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jangan menunggu kondisi ideal untuk melakukan langkah yang mungkin hari ini.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kemajuan dimulai ketika alasan berhenti mengalahkan alasan bertindak.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kebiasaan baik adalah bentuk perhatian kepada dirimu di masa depan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Perhatianmu adalah sumber daya; tempat kamu menaruhnya menentukan apa yang tumbuh.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Selesaikan satu hal penting sebelum membuka pintu bagi sepuluh gangguan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Fokus bukan bekerja tanpa henti, tetapi memilih kapan harus hadir sepenuhnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Keheningan sesaat bisa menjadi ruang bagi gagasan yang lebih jernih.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Tidak semua hal mendesak layak mendapat perhatian pertamamu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Pikiran yang lelah membutuhkan jeda, bukan selalu tekanan tambahan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Pekerjaan mendalam dimulai dengan keberanian menutup gangguan kecil.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Satu jam penuh perhatian bisa mengubah arah satu hari.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Menolak gangguan adalah cara mengatakan ya kepada tujuanmu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Beri pikiranmu kesempatan menyelesaikan satu perjalanan sebelum memulai yang lain.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Hari yang sulit tidak menghapus usaha pada hari sebelumnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Beristirahat dengan sadar adalah bagian dari perjalanan, bukan lawannya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kegagalan hari ini bisa menjadi informasi untuk strategi besok.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kamu boleh berjalan lambat tanpa harus meninggalkan arah.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kekuatan juga terlihat ketika kamu berani meminta bantuan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Jangan menilai seluruh perjalanan dari satu malam yang berat.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Memulai kembali adalah kemampuan yang pantas dilatih.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Luka pada rencana bukan berarti akhir dari tujuan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Pemulihan membutuhkan kesabaran yang sama besarnya dengan perjuangan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Seorang Hunter tidak kehilangan nilainya hanya karena satu quest gagal.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kemampuan berkembang ketika rasa ingin tahu bertemu latihan yang terarah.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Pertanyaan yang baik kadang lebih berharga daripada jawaban yang cepat.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Belajar berarti bersedia menjadi pemula berkali-kali.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Umpan balik bukan vonis; ia adalah petunjuk untuk langkah berikutnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jangan bandingkan bab pertamamu dengan bab kesepuluh orang lain.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Perubahan besar sering tersembunyi di balik latihan yang tampak biasa.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Pilih kemajuan yang dapat diulang daripada lonjakan yang menguras tenaga.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kesalahan yang dipahami dapat berubah menjadi pengetahuan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tumbuh bukan menjadi orang lain, tetapi memperluas kemampuan diri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Setiap kali mencoba strategi baru, kamu memperbesar kemungkinan berhasil.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tidak semua yang bisa kamu kendalikan perlu kamu kendalikan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Ketenangan muncul ketika kamu membedakan fakta dari dugaan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keputusan yang bijak mempertimbangkan dampak setelah rasa sesaat berlalu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mendengarkan dengan sungguh-sungguh adalah bentuk kekuatan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Hidup yang bermakna dibangun dari pilihan yang selaras dengan nilai.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mengetahui kapan berhenti sama pentingnya dengan mengetahui kapan mulai.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kesederhanaan dapat menjadi bentuk kecerdasan yang matang.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jangan biarkan satu emosi sesaat menentukan keputusan jangka panjang.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Memahami alasanmu membantu menjaga arah ketika hasil belum terlihat.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Sikap terbuka tidak berarti kehilangan prinsip.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keberanian kadang hanya berupa satu percobaan lagi.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Langkah pertama tidak harus besar agar tetap berarti.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Ketidakpastian tidak selalu tanda untuk mundur.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Berani berkata tidak dapat melindungi hal yang lebih penting.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mengakui bahwa kamu belum tahu adalah awal keberanian belajar.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kamu tidak harus merasa siap untuk mulai mempersiapkan diri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Hadapi tugas yang menakutkan dengan membaginya menjadi langkah kecil.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keberanian dan kehati-hatian bisa berjalan bersama.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keputusan sulit lebih mudah dijalani ketika alasannya jelas.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Suara keraguan boleh ada tanpa harus menjadi pengemudi.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Catatan hari ini adalah percakapan dengan dirimu di masa depan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Syukur tidak menghapus kesulitan, tetapi membantu melihat hal yang masih baik.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Evaluasi yang jujur perlu ditemani belas kasih kepada diri sendiri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tanyakan apa yang bisa diperbaiki, bukan hanya siapa yang salah.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Satu pelajaran yang dicatat dapat menghemat banyak kesalahan berulang.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Hari yang biasa pun menyimpan sesuatu untuk dipelajari.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Perubahan lebih mudah terlihat ketika kamu mencatat prosesnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Luangkan waktu untuk memahami perasaan sebelum menilainya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tujuan besok lebih jelas ketika pengalaman hari ini direnungkan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mengenali batas diri adalah bagian dari mengenali potensi diri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}]);

let currentOracleIndex = 0;

// Additional historical quotations; translations are labeled as adapted translations.
SYSTEM_QUOTES_CATALOG.push(
 {text:'The unexamined life is not worth living.',author:'Socrates (Plato, Apology)',tag:'system'},
 {text:'Well done is better than well said.',author:'Benjamin Franklin',tag:'system'},
 {text:'It is not that we have a short time to live, but that we waste a lot of it.',author:'Seneca (On the Shortness of Life, translation)',tag:'focus'},
 {text:'No man is free who is not master of himself.',author:'Epictetus (Discourses, translation)',tag:'system'},
 {text:'The impediment to action advances action. What stands in the way becomes the way.',author:'Marcus Aurelius (Meditations, translation)',tag:'recovery'},
 {text:'If you want to improve, be content to be thought foolish and stupid.',author:'Epictetus (Enchiridion, translation)',tag:'system'},
 {text:'The happiness of your life depends upon the quality of your thoughts.',author:'Marcus Aurelius (Meditations, traditional translation)',tag:'focus'},
 {text:'A journey of a thousand miles begins with a single step.',author:'Laozi (Tao Te Ching, translation)',tag:'system'}
);
// Oracle translations are indexed only for the original 14 catalogue entries.
// Later quotations and new original lines use explicit three-language entries.
const ORACLE_EXTRA_LOCALIZED = [
    {"id": "Satu langkah kecil yang selesai lebih berarti daripada rencana besar yang terus ditunda.", "en": "One small completed step matters more than a grand plan endlessly postponed.", "ja": "終えた小さな一歩は、先延ばしにした大きな計画より価値がある。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Konsistensi tidak menuntut sempurna; ia meminta kamu kembali mencoba.", "en": "Consistency does not demand perfection; it asks you to try again.", "ja": "継続に完璧さはいらない。もう一度挑戦すればいい。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Fokus adalah keberanian untuk berkata tidak pada gangguan yang tidak penting.", "en": "Focus is the courage to say no to distractions that do not matter.", "ja": "集中とは、大切でない誘惑に「いいえ」と言う勇気。", "tag": "focus", "author": "SYSTEM RPG · Original"},
    {"id": "Hari yang berat bukan akhir perjalanan Hunter.", "en": "A difficult day is not the end of a Hunter’s journey.", "ja": "つらい一日は、ハンターの旅の終わりではない。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Bangun sistem yang tetap bisa dijalankan pada hari biasa, bukan hanya hari penuh semangat.", "en": "Build a system you can follow on ordinary days, not only motivated ones.", "ja": "やる気のある日だけでなく、普通の日にも続けられる仕組みを作ろう。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Istirahat yang terencana adalah bagian dari disiplin.", "en": "Planned rest is part of discipline.", "ja": "計画的な休息も規律の一部だ。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Selesaikan satu Quest, lalu biarkan kemajuan berikutnya mengikuti.", "en": "Finish one quest, then let the next progress follow.", "ja": "まず一つのクエストを終わらせよう。次の進歩はそこから始まる。", "tag": "focus", "author": "SYSTEM RPG · Original"},
    {"id": "Jangan ukur seluruh perjalanan dari satu hari yang kurang berhasil.", "en": "Do not judge your whole journey by one difficult day.", "ja": "うまくいかなかった一日だけで、旅のすべてを判断しないで。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Catat pelajaran hari ini, bukan hanya hasilnya.", "en": "Record today’s lesson, not just its outcome.", "ja": "今日の結果だけでなく、学びも記録しよう。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Kemajuan yang bisa diulang lebih kuat daripada ledakan semangat sesaat.", "en": "Repeatable progress is stronger than a brief burst of motivation.", "ja": "繰り返せる進歩は、一瞬のやる気より強い。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Keberanian kadang hanya berarti memulai selama lima menit.", "en": "Sometimes courage simply means starting for five minutes.", "ja": "勇気とは、まず五分だけ始めることかもしれない。", "tag": "focus", "author": "SYSTEM RPG · Original"},
    {"id": "Kamu boleh memperlambat langkah tanpa menyerah pada tujuan.", "en": "You can slow your pace without giving up your goal.", "ja": "目標を諦めずに、歩みを緩めてもいい。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
 ];
const ORACLE_ADDITIONAL_CLASSICS = [
 {id:'Hidup yang tidak direnungkan tidak layak dijalani.',en:'The unexamined life is not worth living.',ja:'吟味されない人生は生きるに値しない。',author:'Socrates (Plato, Apology)',tag:'system'},
 {id:'Tindakan nyata lebih baik daripada kata-kata indah.',en:'Well done is better than well said.',ja:'立派に語るより、立派に行うほうがよい。',author:'Benjamin Franklin',tag:'system'},
 {id:'Bukan hidup kita yang singkat, melainkan banyak waktu yang kita sia-siakan.',en:'It is not that we have a short time to live, but that we waste a lot of it.',ja:'人生が短いのではない。多くの時間を浪費しているのだ。',author:'Seneca (translation)',tag:'focus'},
 {id:'Orang yang belum mampu menguasai dirinya belum benar-benar bebas.',en:'No man is free who is not master of himself.',ja:'自分を律することができなければ、自由ではない。',author:'Epictetus (translation)',tag:'system'},
 {id:'Hambatan yang menghadang tindakan justru bisa menjadi jalan untuk maju.',en:'The impediment to action advances action. What stands in the way becomes the way.',ja:'行動を妨げるものが、かえって行動を前に進める。障害こそ道になる。',author:'Marcus Aurelius (translation)',tag:'recovery'},
 {id:'Untuk berkembang, terimalah kemungkinan dianggap belum tahu.',en:'If you want to improve, be content to be thought foolish and stupid.',ja:'成長したいなら、愚かだと思われることも受け入れなさい。',author:'Epictetus (translation)',tag:'system'},
 {id:'Kualitas pikiran ikut menentukan kualitas hidupmu.',en:'The happiness of your life depends upon the quality of your thoughts.',ja:'人生の幸福は、思考の質に左右される。',author:'Marcus Aurelius (translation)',tag:'focus'},
 {id:'Perjalanan seribu langkah dimulai dengan satu langkah pertama.',en:'A journey of a thousand miles begins with a single step.',ja:'千里の道も一歩から始まる。',author:'Laozi (translation)',tag:'system'}
];
function getAllQuotesPool() {
    const custom = (gameState.customQuotes || []).map(q => ({text:q.text,author:q.author,tag:'custom'}));
    const lang = typeof v6UiLang === 'function' ? v6UiLang() : (localStorage.getItem('system_rpg_lang') || 'id');
    const key = lang === 'jp' ? 'ja' : lang;
    const original = SYSTEM_QUOTES_CATALOG.slice(0,14);
    const translations = V6_CONTENT_LOCALES.oracle[key];
    const localizedOriginal = original.map((q,i)=>({...q,text:key==='id'?q.text:(translations?.[i] || q.text)}));
    const localizedExtras = [...ORACLE_ADDITIONAL_CLASSICS,...ORACLE_EXTRA_LOCALIZED].map(q=>({text:q[key] || q.id,author:q.author,tag:q.tag}));
    return [...custom,...localizedOriginal,...localizedExtras];
}


function recordActivityHistory(title, type, stat, xp, gold, questId = null, balanceBaseXp = null) {
    if (!gameState.history) {
        gameState.history = { dailyCounts: {}, logs: [] };
    }
    const dateKey = getCurrentGameDateKey();
    gameState.history.dailyCounts[dateKey] = (gameState.history.dailyCounts[dateKey] || 0) + 1;

    gameState.history.logs.unshift({
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        questId: questId,
        title,
        type,
        stat,
        xp,
        ...(Number.isFinite(balanceBaseXp)?{balanceBaseXp}:{}),
        gold,
        dateStr: dateKey
    });

    // No automatic expiry. Older months are archived transactionally on save.
}

let freshProfileTutorial = false;
let gameState = loadState();

// ==========================================
// SYSTEM ORACLE (MOTIVATIONAL QUOTES)
// ==========================================
function pickContextualOracleIndex() {
    const pool = getAllQuotesPool();
    if (pool.length === 0) return 0;

    let preferredTag = 'system';
    if (gameState.player.hp < 50 || gameState.player.streak === 0) {
        preferredTag = 'recovery';
    } else if (isDungeonRunning) {
        preferredTag = 'focus';
    }

    const matchingIndices = [];
    pool.forEach((q, idx) => {
        if (q.tag === preferredTag || q.tag === 'custom') matchingIndices.push(idx);
    });

    const todayKey = getCurrentGameDateKey();
    let hash = 0;
    for (let i = 0; i < todayKey.length; i++) {
        hash = (hash * 31 + todayKey.charCodeAt(i)) % 100000;
    }

    if (matchingIndices.length > 0) {
        return matchingIndices[hash % matchingIndices.length];
    }
    return hash % pool.length;
}

function renderOracle() {
    const pool = getAllQuotesPool();
    if (pool.length === 0) return;
    if (currentOracleIndex >= pool.length) currentOracleIndex = 0;

    const q = pool[currentOracleIndex];
    const textEl = document.getElementById('oracle-quote-text');
    const authorEl = document.getElementById('oracle-quote-author');
    const tagEl = document.getElementById('oracle-context-tag');
    const claimBtn = document.getElementById('btn-claim-oracle');

    if (textEl) textEl.textContent = `“${q.text}”`;
    if (authorEl) authorEl.textContent = q.author;
    if (tagEl) {
        const tagLabels = {
            system: 'Daily Doctrine',
            focus: 'Focus Protocol',
            recovery: 'Iron Resilience',
            custom: 'Personal Doctrine'
        };
        const labels = {
            id:{system:'PETUAH HARIAN',focus:'MODE FOKUS',recovery:'SEMANGAT BANGKIT',custom:'PETUAH PRIBADI'},
            en:tagLabels,
            ja:{system:'今日の教え',focus:'集中モード',recovery:'再起の言葉',custom:'自分の言葉'}
        };
        const lang = typeof v6UiLang === 'function' ? v6UiLang() : 'id';
        tagEl.textContent = (labels[lang] || labels.id)[q.tag] || (labels[lang] || labels.id).system;
    }

    const todayStr = getCurrentGameDateKey();
    const claimedToday = gameState.lastOracleClaimDate === todayStr;
    if (claimBtn) {
        if (claimedToday) {
            claimBtn.textContent = v6Text('✓ Petuah diterima hari ini','✓ Wisdom claimed today','✓ 今日の言葉を受け取りました');
            claimBtn.style.opacity = '0.6';
            claimBtn.disabled = true;
        } else {
            claimBtn.textContent = v6Text('✨ Terima petuah (+5 XP / +5 G)','✨ Claim wisdom (+5 XP / +5 G)','✨ 言葉を受け取る (+5 XP / +5 G)');
            claimBtn.style.opacity = '1';
            claimBtn.disabled = false;
        }
    }
}

function nextOracleQuote() {
    SoundFX.playClick();
    const pool = getAllQuotesPool();
    if (pool.length <= 1) return;
    currentOracleIndex = (currentOracleIndex + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    renderOracle();
}

function claimDailyOracle() {
    const todayStr = getCurrentGameDateKey();
    if (gameState.lastOracleClaimDate === todayStr) return;
    SoundFX.playQuestComplete();
    gameState.lastOracleClaimDate = todayStr;
    addRewards(5, 5, 'WIS', 10, true);
    spawnFloatingReward('📜 Petuah Diterima: +5 XP | +5 Gold | +10 WIS XP');
    saveState();
    renderOracle();
}

function openAddQuoteModal() {
    SoundFX.playClick();
    document.getElementById('custom-quote-text').value = '';
    document.getElementById('custom-quote-author').value = '';
    openModal('modal-add-quote');
}

function handleAddCustomQuote(e) {
    e.preventDefault();
    const text = document.getElementById('custom-quote-text').value.trim();
    const author = document.getElementById('custom-quote-author').value.trim();
    if (!text || !author) return;

    if (!Array.isArray(gameState.customQuotes)) gameState.customQuotes = [];
    gameState.customQuotes.unshift({ text, author });
    currentOracleIndex = 0;
    SoundFX.playQuestComplete();
    closeModal('modal-add-quote');
    saveState();
    renderOracle();
    spawnFloatingReward('📜 Kutipan Pribadi Ditambahkan!');
}

let currentQuestFilter = 'ALL';
let currentTimeSlotFilter = 'ALL';
let currentQuestStatusFilter = 'ALL';
let mainArchiveOpen = false;
let questSearchQuery = '';
let shopSearchQuery = '';
let showAllHistoryLogs = false;
let v84HistoryMonth = '';
let v84HistoryPage = 0;



// Pending daily reports are stored with the game state so an interrupted splash
// cannot silently consume a report or re-apply its HP penalty.
let dailyReportOpen = false;
function showPendingDailyReport() {
    if (!gameState || gameState.hunterRegistrationPending || !gameState.pendingDailyReport || dailyReportOpen) return;
    const splash = document.getElementById('system-splash-screen');
    if (splash && splash.style.display !== 'none' && !splash.classList.contains('hidden') && !splash.classList.contains('is-hidden')) return;
    const report = gameState.pendingDailyReport;
    if (!document.getElementById('modal-system-msg')) return;
    dailyReportOpen = true;
    const rows = (report.days || []).map(day => {
        const state = day.status === 'no_quests' ? '➖ No scheduled quests' : day.status === 'protected' ? '🛡️ Shield' : day.status === 'completed' ? '✅' : '❌';
        return [day.date, `${day.done}/${day.total} (${day.pct}%) ${state}${day.estimated ? ' ⚠️ estimasi (data lama)' : ''} · -${day.damage} HP`, '📅'];
    });
    rows.push(['TOTAL HP LOST', `-${report.damage} HP`, '💔']);
    rows.push(['CURRENT HP', `${gameState.player.hp}/${gameState.player.maxHp}`, '❤️']);
    showSystemModal('📊 DAILY SYSTEM REPORT',
        `${report.days.length} hari dievaluasi. Penalti sudah diterapkan satu kali dan tidak akan dihitung ulang.`,
        null, {type:'daily', cards:rows, hint:'Tekan OK untuk menandai laporan telah dibaca.'});
}
function acknowledgeDailyReport() {
    if (!dailyReportOpen) return;
    dailyReportOpen = false;
    if (gameState && gameState.pendingDailyReport) {
        delete gameState.pendingDailyReport;
        saveState();
    }
    setTimeout(() => { window.systemResumeFirstTutorial?.(); if (window.V7Motivation) window.V7Motivation.offer(); }, 500);
}
function checkRealDayRollover() {
    // Calendar-based, idempotent settlement. All data stays local/offline.
    if (!gameState || !gameState.player || !Array.isArray(gameState.quests)) return;
    const today = formatDateKey(new Date());
    if (!gameState.history) gameState.history = { dailyCounts: {}, logs: [] };
    if (!gameState.history.evaluations) gameState.history.evaluations = {};
    let cursor = gameState.lastRealDate || gameState.selectedDate || today;
    if (cursor > today) return; // Device clock rolled back: never rewind or pay twice.
    const rolloverSnapshot=cursor<today?JSON.stringify(gameState):null;
    let rolloverCommitted=false;
    try {
    const balanceCreated = ensureProgressionBalance(cursor);
    if (cursor === today) {
        const migrated = activateBalancedStats(today);
        if (balanceCreated || migrated) { saveState(); if (migrated) renderAll(); }
        if (window.V7Raid && window.V7Raid.advance(today)) saveState();
        if (gameState.selectedDate !== today) { gameState.selectedDate = today; saveState(); renderAll(); }
        return;
    }
    const diff = Math.round((Date.UTC(+today.slice(0,4), +today.slice(5,7)-1, +today.slice(8)) - Date.UTC(+cursor.slice(0,4), +cursor.slice(5,7)-1, +cursor.slice(8))) / 86400000);
    if (diff <= 0) return;
    // Use per-day snapshot when available; older saves may lack historical records.
    let settled = 0, protectedDays = 0, brokenDays = 0, totalDamage = 0;
    const dailyReportDays = [];
    for (let i = 0; i < Math.min(diff, 3660); i++) {
        const date = new Date(Date.UTC(+cursor.slice(0,4), +cursor.slice(5,7)-1, +cursor.slice(8)+i));
        const key = date.toISOString().slice(0,10);
        if (gameState.history.evaluations[key]) continue;
        const snap = gameState.dailyScheduleSnapshots && gameState.dailyScheduleSnapshots[key];
        const schedule = (window.V7Quality && window.V7Quality.questsForDate) ? window.V7Quality.questsForDate(key) : gameState.quests;
        const quests = schedule.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q,key));
        const total = snap && Array.isArray(snap.questIds) ? snap.questIds.length : quests.length;
        const done = snap && Array.isArray(snap.completedIds) ?
            snap.completedIds.filter(id => snap.questIds.includes(id)).length :
            (i === 0 ? quests.filter(q => V8Core.credit(q)===1).length : 0);
        const threshold = snap && Number(snap.thresholdPct) >= 10 && Number(snap.thresholdPct) <= 100 ?
            Number(snap.thresholdPct) : (Number(gameState.activeDayThresholdPct) || getStreakThresholdPct());
        const weighted = snap ? V8Core.snapshotCredit(snap, done, total) : i===0 ? V8Core.sum(quests) : 0;
        const ratio = total ? weighted / total : 0;
        const pct = total ? Math.floor(100*ratio + 1e-9) : 0;
        const met = total > 0 && ratio*100 + 1e-9 >= threshold;
        const estimated = !snap; // Legacy history has no immutable schedule. Warn instead of claiming certainty.
        const tier = evaluateDailyTier(ratio, gameState.player.maxHp);
        const damage = total > 0 ? tier.rawDamage : 0; // Independent of streak threshold.
        let status = total === 0 ? 'no_quests' : met ? 'completed' : 'broken';
        if (total === 0) {
            // No scheduled habits: do not punish HP or break streak.
        } else if (met) {
            // Quest handler already awarded today's streak when target was reached.
            if (gameState.lastStreakDate !== key) {
                gameState.player.streak = (gameState.player.streak || 0)+1;
                gameState.player.longestStreak = Math.max(gameState.player.longestStreak || 0, gameState.player.streak);
            }
        } else if (v97CanUseFreeze(key)) {
            gameState.player.shields -= 1; v97FreezeLog('uses',key);
            status = 'protected'; protectedDays++;
        } else {
            gameState.player.streak = 0;
            status = 'broken'; brokenDays++;
        }
        let appliedDamage = 0;
        if (damage > 0) {
            // Process once per date. takeDamage also honors existing mitigation/death rules.
            const result = takeDamage(damage, true, true);
            appliedDamage = result.mitigatedDamage || 0;
            totalDamage += appliedDamage;
        }
        dailyReportDays.push({date:key, done:weighted, total, pct, status, damage:appliedDamage, estimated});
        gameState.history.evaluations[key] = {dateStr:key, doneCount:done, weightedDone:weighted, totalDaily:total, pct, thresholdPct:threshold, streakStatus:status, evaluatedAt:new Date().toISOString(), automatic:true, estimated};
        settled++;
    }
    // Apply confirmed bulk Quest changes only AFTER evaluating the old day,
    // but BEFORE creating the new weekly/day plan. Daily snapshots stay intact.
    if (window.V7Quality && window.V7Quality.applyPendingQuestOps) window.V7Quality.applyPendingQuestOps(today);
    // Finalize the previous raid after all pending Daily Evaluations.
    if (window.V7Raid) window.V7Raid.advance(today);
    // Chronicle archives are derived from settled evaluations and stored in
    // this same transaction; they never modify rewards, HP or Streak.
    if (window.V7Chronicle) window.V7Chronicle.captureClosedWeeks(today);
    // Reset only after settlement, never before snapshotting yesterday.
    gameState.quests.forEach(q => { if(q.category === 'Daily Quest' || q.repeatType === 'recurring') { q.completed=false; if(q.trackingType === 'count') q.currentCount=0; delete q.lastReward; delete q.v8Tier; delete q.v8Partial; } });
    gameState.selectedDate = today;
    gameState.lastRealDate = today;
    gameState.lastStreakDate = null;
    gameState.activeDayThresholdPct = getStreakThresholdPct();
    activateBalancedStats(today); // Only after the previous day has settled.
    if (dailyReportDays.length) {
        const previous = gameState.pendingDailyReport;
        const days = [...(previous && Array.isArray(previous.days) ? previous.days : []), ...dailyReportDays];
        gameState.pendingDailyReport = {days:days.slice(-3660), damage:days.reduce((n,d)=>n+(Number(d.damage)||0),0)};
    }
    if(saveState()!==true){gameState=JSON.parse(rolloverSnapshot);return;}
    rolloverCommitted=true;
    renderAll();
    // The full persistent report appears after the fingerprint splash is dismissed.
    if (settled) setTimeout(showPendingDailyReport, 500);
    } catch(e){
        if(rolloverSnapshot!==null&&!rolloverCommitted){gameState=JSON.parse(rolloverSnapshot);V84History.notice(e);}
        else console.error('Rollover refresh:',e);
    }
}

var questCommitInProgress = false, questViewsDirty = false, questWidgetTimer = null;
function syncCommittedQuestWidgets() {
    if(questWidgetTimer!==null){clearTimeout(questWidgetTimer);questWidgetTimer=null;}
    try {
        if (typeof syncHomeScreenWidget === 'function') syncHomeScreenWidget();
        else if (typeof syncAndroidHomeWidget === 'function') syncAndroidHomeWidget();
    } catch (e) { console.warn('Widget sync:',e); }
    try { window.V96?.syncWidget(); } catch (_) {}
}
function queueCommittedQuestWidgets(){
    if(questWidgetTimer!==null)clearTimeout(questWidgetTimer);
    questWidgetTimer=setTimeout(()=>{syncCommittedQuestWidgets();syncSystemReminders();},120);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&questWidgetTimer!==null){syncCommittedQuestWidgets();syncSystemReminders();}});
window.addEventListener('pagehide',()=>{if(questWidgetTimer!==null){syncCommittedQuestWidgets();syncSystemReminders();}});

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(runSilentAutoRestore, 150));
} else {
    setTimeout(runSilentAutoRestore, 150);
}



function progressionHealText(actual, rankBonus, eligible) {
    const lang = statusLocale();
    const text = {
        id: rankBonus ? `Rank baru: HP penuh (+${actual} HP)` : eligible ? `Pemulihan level-up: +${actual} HP (maks. 30% Max HP per level)` : 'Bonus pemulihan level ini sudah pernah diterima.',
        en: rankBonus ? `New rank: full recovery (+${actual} HP)` : eligible ? `Level-up recovery: +${actual} HP (up to 30% Max HP per level)` : 'Recovery for this level was already awarded.',
        ja: rankBonus ? `新ランク：HP全回復（+${actual} HP）` : eligible ? `レベルアップ回復：+${actual} HP（各レベルで最大HPの30%まで）` : 'このレベルの回復ボーナスは受取済みです。'
    };
    return text[lang] || text.id;
}


function v6UiLang(){try{const lang=window.__v6ActiveLanguage||localStorage.getItem('system_rpg_lang')||localStorage.getItem('sysrpg_lang')||document.documentElement.lang||(typeof gameState!=='undefined'&&gameState.language)||'id';return ['id','en','ja'].includes(lang)?lang:'id';}catch(_){return 'id';}}
function v6Text(id,en,ja){const l=v6UiLang();return l==='en'?en:l==='ja'?ja:id;}
function updateStreakThreshold(rawVal) {
    let num = Math.round(Number(rawVal));
    if (!Number.isFinite(num)) num = 80;
    num = Math.max(10, Math.min(100, num));
    gameState.streakThresholdPct = num;

    // Target baru berlaku besok; hari ini memakai snapshot yang dikunci.
    if (!gameState.activeDayThresholdPct) gameState.activeDayThresholdPct = getStreakThresholdPct();
    saveState();
    renderAll();
    syncSystemReminders();
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    spawnFloatingReward(v6Text(`🎯 Target streak ${num}% mulai besok; target hari ini tetap terkunci.`,`🎯 New streak target ${num}% starts tomorrow; today's target remains locked.`,`🎯 新しいストリーク目標${num}%は明日から適用。今日の目標は変更されません。`));
}

function syncArmoryExpirations() {
    if (!gameState || !gameState.armory) return;
    if (!gameState.armory.expiresAt) gameState.armory.expiresAt = {};
    const now = Date.now();
    let changed = false;

    (gameState.armory.owned || []).forEach(id => {
        if (ARMORY_RELICS_CATALOG.some(r=>r.id===id&&r.permanent)) return;
        if (!gameState.armory.expiresAt[id]) {
            gameState.armory.expiresAt[id] = now + RELIC_DURATION_MS;
            changed = true;
        }
    });

    const validOwned = [];
    (gameState.armory.owned || []).forEach(id => {
        const exp = gameState.armory.expiresAt[id] || 0;
        if (ARMORY_RELICS_CATALOG.some(r=>r.id===id&&r.permanent) || exp > now) {
            validOwned.push(id);
        } else {
            delete gameState.armory.expiresAt[id];
            changed = true;
        }
    });
    gameState.armory.owned = validOwned;

    if (gameState.armory.equipped) {
        Object.keys(gameState.armory.equipped).forEach(slot => {
            const eqId = gameState.armory.equipped[slot];
            if (eqId && !validOwned.includes(eqId)) {
                gameState.armory.equipped[slot] = null;
                changed = true;
            }
        });
    }
    if (changed && typeof syncPlayerMaxHp === 'function') {
        syncPlayerMaxHp();
    }
}

function formatRemainingRelicTime(expiresAt) {
    const remMs = Math.max(0, expiresAt - Date.now());
    const totalMins = Math.ceil(remMs / 60000);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hrs > 0) return v6Text(`${hrs}j ${mins}m`,`${hrs}h ${mins}m`,`${hrs}時間${mins}分`);
    return v6Text(`${mins}m`,`${mins}m`,`${mins}分`);
}

function getEquippedRelics() {
    syncArmoryExpirations();
    const eq = (gameState.armory && gameState.armory.equipped) || {};
    return ['Tome/Tool','Accessory','Relic']
        .map(slot => ARMORY_RELICS_CATALOG.find(r=>r.id===eq[slot]&&r.slot===slot&&gameState.armory.owned.includes(r.id)))
        .filter(Boolean);
}

function getRelicPassiveBonuses() {
    const relics = getEquippedRelics();
    let xpBonus = 0;
    let goldBonus = 0;
    let bonusMaxHp = 0, damageReduction = 0, shopDiscount = 0;
    const statMult = { STR: 0, INT: 0, WIS: 0, CHR: 0 };

    relics.forEach(r => {
        xpBonus += (r.xpBonus || 0);
        goldBonus += (r.goldBonus || 0);
        bonusMaxHp += (r.bonusMaxHp || 0);
        damageReduction += r.damageReduction || 0; shopDiscount += r.shopDiscount || 0;
        if (r.statBonus) {
            Object.keys(r.statBonus).forEach(st => {
                if (statMult[st] !== undefined) statMult[st] += r.statBonus[st];
            });
        }
    });

    return { relics, xpBonus, goldBonus, bonusMaxHp, statMult, damageReduction, shopDiscount };
}


// Status locale strings: dynamic UI is rendered in the selected language, not translated from stale DOM.
function statusLocale() {
    const lang = v6UiLang();
    return ['id', 'en', 'ja'].includes(lang) ? lang : 'id';
}
function statusText(id, params = {}) {
    const dict = {
        rankNext: {id: 'Menuju {rank}: butuh Lv.{level} & Avg Stat {stat}', en: 'To {rank}: requires Lv.{level} & Avg Stat {stat}', ja: '{rank}まで：Lv.{level}・平均ステータス {stat} が必要'},
        rankMax: {id: '👑 PUNCAK TERTINGGI TERCAPAI (SHADOW MONARCH)', en: '👑 HIGHEST RANK REACHED (SHADOW MONARCH)', ja: '👑 最高ランク到達（シャドウモナーク）'},
        prime: {id: 'PRIMA (+10%)', en: 'PRIME (+10%)', ja: '絶好調 (+10%)'},
        critical: {id: 'SEKARAT (-25% EXP)', en: 'CRITICAL (-25% EXP)', ja: '瀕死 (-25% EXP)'},
        tired: {id: 'LELAH (-10% EXP)', en: 'TIRED (-10% EXP)', ja: '疲労 (-10% EXP)'},
        stable: {id: 'STABIL (1.0x)', en: 'STABLE (1.0x)', ja: '安定 (1.0x)'},
        today: {id: 'Hari Ini', en: 'Today', ja: '今日'},
        completed: {id: '{count} Selesai', en: '{count} Completed', ja: '{count}件完了'},
        allHistory: {id: 'Semua Riwayat ({count})', en: 'All History ({count})', ja: 'すべての履歴 ({count})'},
        dateHistory: {id: 'Riwayat {date} ({count})', en: 'History {date} ({count})', ja: '{date} の履歴 ({count})'},
        filterDate: {id: 'Filter Tanggal Ini', en: 'Filter This Date', ja: 'この日付で絞り込む'},
        viewAll: {id: 'Lihat Semua', en: 'View All', ja: 'すべて表示'},
        noQuests: {id: 'Tidak ada misi selesai pada tanggal {date}.', en: 'No quests completed on {date}.', ja: '{date} に完了したクエストはありません。'},
        passiveStr: {id: 'Pasif: +{value} Max HP (Fisik & Vitality)', en: 'Passive: +{value} Max HP (Physical & Vitality)', ja: 'パッシブ：最大HP +{value}（体力・生命力）'},
        passiveInt: {id: 'Pasif: +{value}% XP (Belajar & Fokus)', en: 'Passive: +{value}% XP (Learning & Focus)', ja: 'パッシブ：経験値 +{value}%（学習・集中力）'},
        passiveWis: {id: 'Pasif: -{value}% Damage Penalti (Mindfulness)', en: 'Passive: -{value}% Penalty Damage (Mindfulness)', ja: 'パッシブ：ペナルティダメージ -{value}%（マインドフルネス）'},
        passiveChr: {id: 'Pasif: Diskon Shop {value}% (Relasi & Sosial)', en: 'Passive: Shop Discount {value}% (Relationships & Social)', ja: 'パッシブ：ショップ割引 {value}%（人間関係・交流）'},
        radarAll: {id: 'Distribusi Level Atribut (All-Time)', en: 'Attribute Level Distribution (All-Time)', ja: '能力値レベル分布（全期間）'},
        radar7d: {id: 'Aktivitas 7 Hari (STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr})', en: '7-Day Activity (STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr})', ja: '直近7日間の活動（STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr}）'},
        autoDescription: {
            id: 'Evaluasi harian berjalan otomatis sesuai tanggal. HP berkurang jika Habits selesai kurang dari 100% (penalti progresif). Streak tetap bertahan jika minimal {pct}% Daily Quest selesai; Shield hanya melindungi Streak.',
            en: 'Daily evaluations run automatically by date. HP decreases if under 100% of Habits are completed (progressive penalty). Your Streak survives at ≥{pct}% Daily Quest completion; Shields only protect Streak.',
            ja: '日次評価は日付に沿って自動実行されます。習慣達成率が100%未満ならHPが減少します（段階的ペナルティ）。デイリークエストを{pct}%以上達成するとストリークを維持できます。シールドはストリークのみを保護します。'
        },
        autoSub: {id: '日付', en: 'Quests reset automatically when the date changes. Daily reports are saved in History; journaling is optional.', ja: '日付が変わるとクエストは自動的にリセットされます。日次レポートは履歴に保存され、日記の記入は任意です。'},
        autoTitle: {id: 'AUTO DAY ACTIVE', en: 'AUTO DAY ACTIVE', ja: '自動日付更新：有効'}
    };
    const lang = statusLocale();
    return (dict[id]?.[lang] || dict[id]?.id || id).replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
}
function updateStatusLocaleNodes() {
    const description = document.getElementById('v6-auto-day-description');
    const pct = typeof getStreakThresholdPct === 'function' ? getStreakThresholdPct() : 80;
    if (description) description.textContent = statusText('autoDescription', {pct});
    const sub = document.getElementById('v6-auto-day-subtext');
    if (sub) sub.textContent = statusLocale() === 'id' ? 'Quest direset otomatis saat tanggal berubah. Laporan harian tersimpan di History; jurnal tetap opsional.' : statusText('autoSub');
    const title = document.getElementById('v6-auto-day-title');
    if (title) title.textContent = statusText('autoTitle');
}

function getDiscountedShopCost(baseCost) {
    const { chrShopDiscount } = getAttributePassives();
    return Math.max(5, Math.round(baseCost * (1 - chrShopDiscount)));
}


function ensureRpgExtendedState() {
    if (!gameState.penaltyQuest || typeof gameState.penaltyQuest !== 'object') {
        gameState.penaltyQuest = {
            active: false,
            progress: 0,
            targetCount: 2,
            rewardHp: 25,
            rewardGold: 15
        };
    } else {
        gameState.penaltyQuest.active = Boolean(gameState.penaltyQuest.active);
        gameState.penaltyQuest.progress = Math.max(0, Number(gameState.penaltyQuest.progress) || 0);
        gameState.penaltyQuest.targetCount = Math.max(1, Number(gameState.penaltyQuest.targetCount) || 2);
        gameState.penaltyQuest.rewardHp = Math.max(1, Number(gameState.penaltyQuest.rewardHp) || 25);
        gameState.penaltyQuest.rewardGold = Math.max(0, Number(gameState.penaltyQuest.rewardGold) || 15);
    }

    if (!gameState.dailyCombo || typeof gameState.dailyCombo !== 'object') {
        gameState.dailyCombo = {
            dateKey: getCurrentGameDateKey(),
            count: 0
        };
    } else {
        gameState.dailyCombo.count = Math.max(0, Number(gameState.dailyCombo.count) || 0);
    }
}

function assignPenaltyQuestOnDeath() {
    ensureRpgExtendedState();
    const maxHp = Math.max(50, Number(gameState.player.maxHp) || 100);
    const healAmt = Math.max(20, Math.round(maxHp * 0.25));
    gameState.penaltyQuest = {
        active: true,
        progress: 0,
        targetCount: 2,
        rewardHp: healAmt,
        rewardGold: 15
    };
}

function advancePenaltyQuestProgress(questId,dateKey=getCurrentGameDateKey()) {
    ensureRpgExtendedState();
    const pq = gameState.penaltyQuest;
    if (!pq.active) return null;

    // Retain old progress; only distinct dated clears can advance a new penalty.
    if(!Array.isArray(pq.creditedQuestKeys))pq.creditedQuestKeys=[];
    const key=JSON.stringify([dateKey,String(questId)]);
    if(pq.creditedQuestKeys.includes(key))return null;
    pq.creditedQuestKeys.push(key);
    pq.progress += 1;
    if (pq.progress >= pq.targetCount) {
        const rewardHp = pq.rewardHp;
        const rewardGold = pq.rewardGold;
        gameState.player.hp = Math.min(gameState.player.maxHp, (gameState.player.hp || 0) + rewardHp);
        gameState.player.gold = (gameState.player.gold || 0) + rewardGold;
        V8Core.recordGold(gameState,rewardGold);
        pq.active = false;
        pq.progress = 0;
        delete pq.creditedQuestKeys;
        return { completed: true, rewardHp, rewardGold };
    }
    return { completed: false, progress: pq.progress, targetCount: pq.targetCount };
}

function getDailyComboBonus() {
    ensureRpgExtendedState();
    const todayKey = getCurrentGameDateKey();
    const dc = gameState.dailyCombo;
    const count = (dc && dc.dateKey === todayKey) ? (dc.count || 0) : 0;

    if (count >= 6) return { count, mult: 0.25, label: `${count}x OVERDRIVE (+25% XP)` };
    if (count >= 4) return { count, mult: 0.15, label: `${count}x COMBO (+15% XP)` };
    if (count >= 2) return { count, mult: 0.08, label: `${count}x STREAK (+8% XP)` };
    return { count, mult: 0, label: '' };
}

function getPenaltyQuestBannerHtml() {
    ensureRpgExtendedState();
    const pq = gameState.penaltyQuest;
    if (!pq || !pq.active) return '';
    const cur = pq.progress || 0;
    const target = pq.targetCount || 2;
    return `
        <div style="margin-bottom: 0.75rem; padding: 0.65rem 0.8rem; border-radius: 0.75rem; background: rgba(225,29,72,0.16); border: 1px solid rgba(244,63,94,0.65); box-shadow: 0 0 12px rgba(244,63,94,0.2);">
            <div class="flex items-center justify-between gap-2">
                <span class="font-display" style="font-size: 0.78rem; font-weight: 800; color: #fda4af; letter-spacing: 0.04em;">⚠️ PENALTY ZONE AKTIF</span>
                <span class="font-display" style="font-size: 0.75rem; font-weight: 800; color: #fecdd3;">${cur}/${target} QUEST</span>
            </div>
            <p style="font-size: 11px; color: #ffe4e6; margin-top: 3px;">
                Selesaikan ${target} Daily Quest untuk keluar dari Penalty Zone, pulih hingga +${pq.rewardHp} HP & +${pq.rewardGold} Gold.
            </p>
        </div>
    `;
}

function renderPenaltyQuestBanner() {
    const el = document.getElementById('penalty-quest-banner');
    if (!el) return;
    el.innerHTML = getPenaltyQuestBannerHtml();
}

function renderDailyComboBadge() {
    const box = document.getElementById('daily-combo-badge');
    const lbl = document.getElementById('daily-combo-label');
    if (!box || !lbl) return;
    const combo = typeof getDailyComboBonus === 'function' ? getDailyComboBonus() : { count: 0, label: '' };
    if (combo.count >= 2 && combo.label) {
        box.style.display = 'flex';
        box.classList.remove('hidden');
        lbl.textContent = combo.label;
    } else {
        box.style.display = 'none';
        box.classList.add('hidden');
    }
}

function takeDamage(amount, suppressDeathModal = false, deferPersistence = false) {
    const rawDamage = Number(amount);
    if (!Number.isFinite(rawDamage) || rawDamage <= 0) {
        return { mitigatedDamage: 0, deathReport: null };
    }

    if (!deferPersistence) SoundFX.playDamage();
    syncPlayerMaxHp();
    ensureRpgExtendedState();

    const { wisDmgReduce } = getAttributePassives();
    const safeReduction = Math.min(0.9, Math.max(0, Number(wisDmgReduce) || 0));
    const mitigatedDamage = Math.max(1, Math.round(rawDamage * (1 - safeReduction)));
    const hpBeforeDamage = Math.max(0, Number(gameState.player.hp) || 0);
    gameState.player.hp = Math.max(0, hpBeforeDamage - mitigatedDamage);
    if (!deferPersistence) spawnFloatingReward(`⚠️ -${mitigatedDamage} HP!${mitigatedDamage < rawDamage ? ` (WIS menahan ${Math.round(rawDamage - mitigatedDamage)} HP)` : ''}`);

    let deathReport = null;
    if (gameState.player.hp <= 0) {
        const now = Date.now();
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
        const history = Array.isArray(gameState.player.deathHistory) ? gameState.player.deathHistory : [];
        const recentDeaths = history.map(Number).filter(ts => Number.isFinite(ts) && ts > now - sevenDaysMs && ts <= now);
        recentDeaths.push(now);
        gameState.player.deathHistory = recentDeaths;

        const deathCount7d = recentDeaths.length;
        const goldPenaltyRate = deathCount7d === 1 ? 0.10 : deathCount7d === 2 ? 0.20 : 0.30;
        const xpPenaltyRate = deathCount7d === 1 ? 0 : deathCount7d === 2 ? 0.05 : 0.10;
        const prevLevel = Math.max(1, Number(gameState.player.level) || 1);
        const prevXp = Math.max(0, Number(gameState.player.xp) || 0);
        const prevGold = Math.max(0, Number(gameState.player.gold) || 0);
        const prevStreak = Math.max(0, Number(gameState.player.streak) || 0);
        const lostGold = deathGoldLoss(prevGold, deathCount7d);
        const lostXp = Math.min(prevXp, Math.floor(prevXp * xpPenaltyRate));

        // Death never lowers the Hunter's level or rank: only current-level XP progress is reduced.
        gameState.player.gold = Math.max(0, prevGold - lostGold);
        gameState.player.xp = Math.max(0, prevXp - lostXp);
        // Death penalties affect Gold and XP only; the daily evaluation owns streak changes.

        const maxHp = Math.max(1, Number(gameState.player.maxHp) || 100);
        gameState.player.hp = Math.max(1, Math.round(maxHp * 0.30));
        const penaltyWasActive = Boolean(gameState.penaltyQuest && gameState.penaltyQuest.active);
        if (!penaltyWasActive) assignPenaltyQuestOnDeath();

        const penaltyHealAmt = Math.max(20, Math.round(maxHp * 0.25));
        const streakLost = 0;
        deathReport = {
            repeatKnockout: false,
            deathCount7d,
            goldPenaltyRate,
            goldPenaltyCap: deathCount7d===1?500:deathCount7d===2?1000:1500,
            xpPenaltyRate,
            lostGold,
            remainingGold: gameState.player.gold,
            prevGold,
            lostXp,
            remainingXp: gameState.player.xp,
            prevXp,
            level: prevLevel,
            prevLevel,
            newLevel: prevLevel,
            levelLost: 0,
            prevStreak,
            newStreak: gameState.player.streak,
            streakLost,
            revivedHp: gameState.player.hp,
            maxHp,
            penaltyQuestProgress: gameState.penaltyQuest.progress || 0,
            penaltyQuestTarget: gameState.penaltyQuest.targetCount || 2,
            penaltyQuestWasActive: penaltyWasActive,
            summaryText: `Kematian ke-${deathCount7d} dalam 7 hari. Gold -${lostGold} G, EXP -${Math.round(xpPenaltyRate * 100)}% (-${lostXp}), Rank dan Level tetap. ${streakLost ? `Streak berkurang ${streakLost} hari. ` : ''}Bangkit dengan ${gameState.player.hp}/${maxHp} HP.`
        };

        if (!suppressDeathModal) {
            showSystemModal(
                'YOU DIED // RESURRECTION',
                'Vitality mencapai 0. Sistem mencatat kematian dan menerapkan penalti bertahap.',
                deathReport
            );
        }
    }

    // Day rollover commits HP changes and the corresponding evaluation ledger
    // in ONE save. Never persist a penalty before recording its date.
    if (!deferPersistence) { saveState(); renderAll(); }
    return { mitigatedDamage, deathReport };
}

window.addEventListener('system-language-changed',localizeQuestSearch);
// Android WebView: stop native page scrolling only after long-press has activated.
document.addEventListener('touchmove', event => {
    if (questSort.active && event.cancelable) event.preventDefault();
}, {passive:false, capture:true});
document.addEventListener('pointermove',questSortMove,{passive:false});
document.addEventListener('pointerup',questSortFinish);
document.addEventListener('pointercancel',()=>questSortAbort(true));
window.addEventListener('blur',()=>questSortAbort(true));
document.addEventListener('click',event=>{
    if (Date.now()<questSort.suppressUntil && event.target.closest('#quest-list')) {
        event.preventDefault();event.stopImmediatePropagation();
    }
},true);


// ==========================================
// 6. QUEST ACTIONS & SHOP FORM + GACHA CHEST
// ==========================================
window.addEventListener('pageshow',()=>{restoreDungeonSession();dungeonTick();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){restoreDungeonSession();dungeonTick();}});
window.addEventListener('DOMContentLoaded',()=>setTimeout(restoreDungeonSession,350));

window.addEventListener('beforeunload', (e) => {
    if (isDungeonRunning) {
        e.preventDefault();
        e.returnValue = '';
    }
});
// ==========================================
// 8. DAILY SIMULATION, TITLES & MODALS
// ==========================================
function openTitlesModal() {
    SoundFX.playClick();
    const listEl = document.getElementById('titles-list');
    listEl.innerHTML = '';

    TITLES_CATALOG.forEach(t => {
        const unlocked = t.checkUnlocked(gameState);
        const isActive = gameState.player.activeTitle === t.id;

        const card = document.createElement('div');
        card.style.cssText = `padding: 0.75rem; border-radius: 0.75rem; border: 1px solid ${isActive ? '#fbbf24' : (unlocked ? '#334155' : '#1e293b')}; background: ${isActive ? 'rgba(245,158,11,0.12)' : (unlocked ? 'rgba(15,23,42,0.85)' : 'rgba(2,6,23,0.6)')}; ${!unlocked ? 'opacity: 0.55;' : ''}`;
        card.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <div>
                    <div class="flex items-center gap-1-5">
                        <span style="font-size: 0.875rem;">${unlocked ? '👑' : '🔒'}</span>
                        <h4 class="font-display" style="font-size: 0.875rem; font-weight: 700; color: ${isActive ? '#fcd34d' : '#fff'};">${t.name}</h4>
                    </div>
                    <p style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${t.reqText}</p>
                    <p class="font-display" style="font-size: 10px; font-weight: 700; color: var(--cyan-400); margin-top: 4px;">${t.buffText}</p>
                </div>
                <button onclick="selectActiveTitle('${t.id}')" ${!unlocked || isActive ? 'disabled' : ''} class="font-display shrink-0"
                    style="padding: 6px 10px; border-radius: 0.5rem; font-size: 11px; font-weight: 700; ${isActive ? 'background: var(--amber-500); color: #020617;' : (unlocked ? 'background: var(--bg-slate-800); color: #67e8f9; border: 1px solid #334155;' : 'background: var(--bg-slate-900); color: #475569;')}">
                    ${isActive ? 'Aktif' : (unlocked ? 'Pakai' : 'Terkunci')}
                </button>
            </div>
        `;
        listEl.appendChild(card);
    });

    if (typeof applyAppLanguage === 'function') applyAppLanguage();
    openModal('modal-titles');
}

function selectActiveTitle(titleId) {
    const titleObj = TITLES_CATALOG.find(t => t.id === titleId);
    if (!titleObj || !titleObj.checkUnlocked(gameState)) return;
    SoundFX.playQuestComplete();
    gameState.player.activeTitle = titleId;
    saveState();
    renderStatus();
    openTitlesModal();
    spawnFloatingReward(`👑 Gelar Aktif: ${titleObj.name}`);
}

function cycleActiveTitle() {
    const unlockedList = TITLES_CATALOG.filter(t => t.checkUnlocked(gameState));
    if (unlockedList.length <= 1) {
        openTitlesModal();
        spawnFloatingReward('ℹ️ Selesaikan misi & streak untuk membuka Title baru!');
        return;
    }
    const currentIdx = unlockedList.findIndex(t => t.id === gameState.player.activeTitle);
    const nextIdx = (currentIdx + 1) % unlockedList.length;
    const nextTitle = unlockedList[nextIdx];

    SoundFX.playQuestComplete();
    gameState.player.activeTitle = nextTitle.id;
    saveState();
    renderStatus();
    spawnFloatingReward(`👑 Title: ${nextTitle.name} (${nextTitle.buffText})`);
}

function getDayAdvanceBlockedMessage() {
    const lang = (typeof gameState !== 'undefined' && gameState.language) ||
        localStorage.getItem('system_rpg_lang') || document.documentElement.lang || 'id';
    const messages = {
        id: 'Tanggal yang dipilih bukan hari aktif yang bisa dievaluasi. Pilih hari aktif; HP dan progres tetap aman.',
        en: 'The selected date is not the active day eligible for evaluation. Select the active day; your HP and progress remain safe.',
        ja: '選択した日付は評価できるアクティブな日付ではありません。アクティブな日付を選択してください。HPと進行状況は保持されます。'
    };
    return messages[String(lang).slice(0, 2)] || messages.id;
}

function canAdvancePastRealDate() {
    const key = getCurrentGameDateKey();
    return key === gameState.lastRealDate && !(gameState.history?.evaluations || {})[key];
}
function advanceEvaluatedDay() {
    spawnFloatingReward("Hari berganti otomatis mengikuti kalender."); return;
    const key = getCurrentGameDateKey();
    if (key !== gameState.lastRealDate || !(gameState.history?.evaluations || {})[key]) {
        spawnFloatingReward('Evaluasi hari aktif terlebih dahulu sebelum Next Day.'); return;
    }
    gameState.quests.forEach(q => {
        if (q.category === 'Daily Quest') {
            q.completed = false;
            if (q.trackingType === 'count') q.currentCount = 0;
            delete q.lastReward;
        }
    });
    const next = parseDateKey(key); next.setDate(next.getDate()+1);
    gameState.selectedDate = formatDateKey(next);
    gameState.lastRealDate = gameState.selectedDate;
    saveState(); renderAll();
    spawnFloatingReward('Hari game berikutnya dimulai!');
}

function simulateNextDay() {
    spawnFloatingReward("Hari berganti otomatis; lihat Daily Report di History."); return;
    SoundFX.playClick();
    if (!canAdvancePastRealDate()) {
        spawnFloatingReward(getDayAdvanceBlockedMessage());
        return;
    }
    const gEl = document.getElementById('journal-gratitude');
    const iEl = document.getElementById('journal-improve');
    if (gEl) gEl.value = '';
    if (iEl) iEl.value = '';
    openModal('modal-daily-journal');
}

function confirmJournalAndAdvance(saveJournal) {
    closeModal('modal-daily-journal');
    spawnFloatingReward(v6Text('Evaluasi berjalan otomatis saat hari berganti.','Evaluation runs automatically at day rollover.','日付変更時に自動評価します。'));return;
    const currentKey = getCurrentGameDateKey();
    // Re-check before any journal reward, quest reset, date change, or HP penalty.
    if (!canAdvancePastRealDate()) {
        spawnFloatingReward(getDayAdvanceBlockedMessage());
        return;
    }
    closeModal('modal-daily-journal');

    if (saveJournal) {
        const gratitude = (document.getElementById('journal-gratitude')?.value || '').trim();
        const improve = (document.getElementById('journal-improve')?.value || '').trim();
        if (gratitude || improve) {
            if (!gameState.history.journals) gameState.history.journals = [];
            gameState.history.journals.unshift({ dateStr: currentKey, gratitude, improve });
            addRewards(10, 5, 'WIS', 15, true);
            spawnFloatingReward('📜 Jurnal Tersimpan: +15 WIS XP & +10 XP!');
        }
    }

    const dailyQuests = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, getCurrentGameDateKey()));
    const doneCount = V8Core.sum(dailyQuests);
    const totalDaily = dailyQuests.length;
    const ratio = totalDaily > 0 ? (doneCount / totalDaily) : 1;
    const pct = Math.round(ratio * 100);

    // Snapshot recorded before effects, preventing duplicate evaluation.
    if (!gameState.history.evaluations) gameState.history.evaluations = {};
    gameState.history.evaluations[currentKey] = {dateStr:currentKey, doneCount:dailyQuests.filter(q=>V8Core.credit(q)===1).length, weightedDone:doneCount, totalDaily, pct, evaluatedAt:new Date().toISOString()};
    const nextDateKey = currentKey; // Keep game date until explicit Next Day.

    syncPlayerMaxHp();
    const tier = evaluateDailyTier(ratio, gameState.player.maxHp);

   if (tier.rawDamage > 0) {
        let streakStatusText = '';
        let streakIcon = '🔥';
        if (tier.resetStreak) {
            if (v97CanUseFreeze(currentKey)) {
                gameState.player.shields -= 1; v97FreezeLog('uses',currentKey); gameState.history.evaluations[currentKey].streakStatus='protected';
                streakStatusText = `Ditahan Shield (${gameState.player.streak} hr • Sisa: ${gameState.player.shields})`;
                streakIcon = '🛡️';
            } else {
                const oldStreak = gameState.player.streak;
                gameState.player.streak = 0;
                gameState.lastStreakDate = null;
                streakStatusText = oldStreak > 0 ? `${oldStreak} → 0 Hari (Reset)` : '0 Hari';
                streakIcon = '💔';
            }
        } else {
            streakStatusText = `${gameState.player.streak} Hari (Aman ≥${getStreakThresholdPct()}%)`;
        }

        const damageResult = takeDamage(tier.rawDamage, true);
        const actualDmg = damageResult.mitigatedDamage;

        if (damageResult.deathReport) {
            showSystemModal(
                `YOU DIED // ${tier.rank.toUpperCase()}`,
                `Progres Daily Quest (${currentKey}) hanya ${pct}% (${doneCount}/${totalDaily}). Penalti -${actualDmg} HP menyebabkan Hunter KO!`,
                damageResult.deathReport
            );
        } else {
            showSystemModal(
                `EVALUASI HARIAN // ${tier.rank.toUpperCase()}`,
                `Laporan evaluasi harian untuk tanggal ${currentKey} telah dicatat oleh Sistem.`,
                null,
                {
                    type: 'penalty',
                    cards: [
                        ['DAILY QUEST', `${doneCount}/${totalDaily} (${pct}%)`, '📋'],
                        ['RANK HARIAN', tier.rank.toUpperCase(), '⚔️'],
                        ['PENALTI HP', `-${actualDmg} HP (${Math.round(tier.penaltyRate * 100)}%)`, '🩸'],
                        ['SISA HP', `${gameState.player.hp}/${gameState.player.maxHp}`, '❤️'],
                        ['STATUS STREAK', streakStatusText, streakIcon],
                        ['STATUS HARI', 'Sudah dievaluasi • Klik Next Day', '📅']
                    ],
                    hint: pct < getStreakThresholdPct()
                        ? `Target minimal ${getStreakThresholdPct()}% tidak tercapai. Tingkatkan konsistensi besok!`
                        : `Streak tetap terjaga (≥${getStreakThresholdPct()}%).`
                }
            );
        }
    } else {
        SoundFX.playQuestComplete();
        if (gameState.lastStreakDate !== currentKey) {
            gameState.player.streak += 1;
            if (gameState.player.streak > (gameState.player.longestStreak || 0)) {
                gameState.player.longestStreak = gameState.player.streak;
            }
        }
        gameState.lastStreakDate = null;

        showSystemModal(
            'EVALUASI HARIAN // S-RANK PERFECT!',
            `Luar biasa! Seluruh misi harian pada ${currentKey} berhasil diselesaikan tanpa celah.`,
            null,
            {
                type: 'perfect',
                cards: [
                    ['DAILY QUEST', `${doneCount}/${totalDaily} (100%)`, '✅'],
                    ['RANK HARIAN', 'S-RANK CLEAR', '👑'],
                    [v6Text('PERUBAHAN HP','HP CHANGE','HPの変化'), '0 HP', '💚'],
                    ['TOTAL HP', `${gameState.player.hp}/${gameState.player.maxHp}`, '❤️'],
                    ['STREAK AKTIF', `${gameState.player.streak} Hari (+1)`, '🔥'],
                    ['STATUS HARI', 'Sudah dievaluasi • Klik Next Day', '📅']
                ],
                hint: 'PERFECT CLEAR • Pertahankan rekor streak untuk membuka Title & bonus EXP!'
            }
        );
    }

    saveState();
    renderAll();
}

function openEditNameModal() {
    SoundFX.playClick();
    document.getElementById('input-player-name').value = gameState.player.name || '';
    const jobInput = document.getElementById('input-player-job');
    if (jobInput) jobInput.value = gameState.player.job || 'Shadow Monarch';
    openModal('modal-edit-name');
}

function savePlayerName() {
    const val = document.getElementById('input-player-name').value.trim();
    const jobVal = document.getElementById('input-player-job')?.value.trim();
    if (val) gameState.player.name = val;
    if (jobVal) gameState.player.job = jobVal;
    if (val || jobVal) {
        SoundFX.playCoin();
        saveState();
        renderStatus();
    }
    closeModal('modal-edit-name');
}

function openResetModal() {
    SoundFX.playClick();
    const confirmInput = document.getElementById('reset-confirm-input');
    if (confirmInput) confirmInput.value = '';
    openModal('modal-reset');
}

function confirmResetData() {
    if(isDungeonRunning||gameState.v88Dungeon){dungeonNotice(v6Text('Selesaikan atau batalkan Dungeon terlebih dahulu.','Finish or cancel Dungeon first.','先にダンジョンを完了または中止してください。'));return;}
    const confirmInput = document.getElementById('reset-confirm-input');
    if (!confirmInput || confirmInput.value.trim().toUpperCase() !== 'RESET') {
        spawnFloatingReward('⚠️ Ketik RESET untuk mengonfirmasi penghapusan seluruh progres.');
        if (confirmInput) confirmInput.focus();
        return;
    }
    if(V84History.isBlocked()){V84History.notice('Recover backup before reset');return;}
    SoundFX.playDamage();
    localStorage.removeItem(STORAGE_KEY);
    gameState = initDemoHistory(JSON.parse(JSON.stringify(DEFAULT_STATE)));
    gameState.hunterRegistrationPending=true;gameState.contextTutorialTabs={};delete gameState.rc2TutorialProgress;gameState.firstTutorialPendingRC3=true;
    saveState();
    closeModal('modal-reset');
    renderAll();
    spawnFloatingReward('🔄 Sistem Di-reset ke Awal');
    window.showHunterRegistration?.();
}


function spawnFloatingReward(text) {
    if(questMutationFeedback){questMutationFeedback.push(()=>spawnFloatingReward(text));return;}
    const container = document.getElementById('floating-container');
    const badge = document.createElement('div');
    badge.className = 'animate-float-reward font-display shadow-neon-blue';
    badge.style.cssText = 'padding: 0.5rem 1rem; border-radius: 9999px; background: rgba(15,23,42,0.95); border: 1px solid #22d3ee; color: #67e8f9; font-weight: 700; font-size: 0.75rem; text-align: center;';
    badge.textContent = text;
    container.appendChild(badge);
    setTimeout(() => badge.remove(), 1850);
}

function playDeathCinematic(onComplete) {
    const existing = document.getElementById('death-cinematic-overlay');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'death-cinematic-overlay';
    overlay.className = 'death-cinematic-overlay';
    overlay.innerHTML = `
        <div class="death-cinematic-vignette"></div>
        <div class="death-cinematic-content">
            <div class="death-cinematic-kicker">SYSTEM ALERT // VITALITY CRITICAL</div>
            <div class="death-cinematic-main">YOU DIED</div>
            <div class="death-cinematic-sub">YOUR SOUL IS LEAVING THE BODY</div>
            <div class="death-cinematic-resurrect">✦ RESURRECTION IN PROGRESS ✦</div>
        </div>`;
    document.body.appendChild(overlay);
    try { if (navigator.vibrate) navigator.vibrate([90, 50, 180]); } catch (_) {}
    window.setTimeout(() => {
        overlay.classList.add('is-resurrecting');
    }, 1250);
    window.setTimeout(() => {
        overlay.classList.add('is-fading');
        window.setTimeout(() => {
            overlay.remove();
            if (typeof onComplete === 'function') onComplete();
        }, 350);
    }, 2250);
}

function showSystemModal(title, body, deathReport = null, evalReport = null) {
    const titleEl = document.getElementById('sys-msg-title');
    const bodyEl = document.getElementById('sys-msg-body');
    const detailEl = document.getElementById('sys-msg-details');
    const iconEl = document.getElementById('sys-msg-icon');
    const cardEl = document.getElementById('sys-msg-card');
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.textContent = body;

    if (detailEl) {
        if (deathReport) {
            const deathCount = Math.max(1, Number(deathReport.deathCount7d) || 1);
            const cards = [
                ['KEMATIAN / 7 HARI', `${deathCount}x`, '☠️'],
                ['GOLD DIPOTONG', `-${deathReport.lostGold} G`, '🪙'],
                ['SISA GOLD', `${deathReport.remainingGold} G`, '💰'],
                ['EXP DIPOTONG', `-${Math.round((deathReport.xpPenaltyRate || 0) * 100)}% (-${deathReport.lostXp} XP)`, '✦'],
                ['SISA EXP', `${deathReport.remainingXp} XP`, '✨'],
                ['LEVEL / RANK', `Lv.${deathReport.level} (AMAN)`, '🛡️'],
                ['STREAK', deathReport.streakLost ? `${deathReport.prevStreak} → ${deathReport.newStreak} (-1)` : `${deathReport.newStreak} hari (aman)`, '🔥'],
                ['HP KEBANGKITAN', `${deathReport.revivedHp}/${deathReport.maxHp}`, '❤️']
            ];
            detailEl.innerHTML = cards.map(([label, value, icon]) => `<div class="death-stat-card"><span class="death-stat-icon">${icon}</span><span class="death-stat-label">${label}</span><strong>${value}</strong></div>`).join('');
            detailEl.classList.remove('hidden');
            if (iconEl) { iconEl.textContent = '☠'; iconEl.style.background = 'rgba(127,29,29,.45)'; iconEl.style.borderColor = '#f87171'; }
            if (cardEl) { cardEl.style.borderColor = '#ef4444'; cardEl.style.boxShadow = '0 0 35px rgba(239,68,68,.16)'; }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = deathReport.penaltyQuestWasActive ? `PENALTY ZONE AKTIF • Progres ${deathReport.penaltyQuestProgress}/${deathReport.penaltyQuestTarget} tetap tersimpan.` : 'PENALTY ZONE AKTIF • Selesaikan 2 Daily Quest untuk memulihkan HP dan mendapat Gold.';
        } else if (evalReport && Array.isArray(evalReport.cards)) {
            const isPerfect = evalReport.type === 'perfect';
            detailEl.innerHTML = evalReport.cards.map(([label, value, icon]) => `<div class="death-stat-card"><span class="death-stat-icon">${icon}</span><span class="death-stat-label">${label}</span><strong>${value}</strong></div>`).join('');
            detailEl.classList.remove('hidden');
            if (iconEl) {
                iconEl.textContent = isPerfect ? '👑' : '📊';
                iconEl.style.background = isPerfect ? 'rgba(16,185,129,.22)' : 'rgba(245,158,11,.22)';
                iconEl.style.borderColor = isPerfect ? '#34d399' : '#fbbf24';
            }
            if (cardEl) {
                cardEl.style.borderColor = isPerfect ? '#10b981' : '#f59e0b';
                cardEl.style.boxShadow = isPerfect ? '0 0 35px rgba(16,185,129,.18)' : '0 0 35px rgba(245,158,11,.15)';
            }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = evalReport.hint || '';
        } else {
            detailEl.innerHTML = '';
            detailEl.classList.add('hidden');
            if (iconEl) { iconEl.textContent = 'ⓘ'; iconEl.style.background = 'rgba(6,182,212,.18)'; iconEl.style.borderColor = '#22d3ee'; }
            if (cardEl) { cardEl.style.borderColor = '#475569'; cardEl.style.boxShadow = ''; }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = '';
        }
    }
    if (deathReport) playDeathCinematic(() => openModal('modal-system-msg'));
    else openModal('modal-system-msg');
}

// ==========================================
// Health, Death & Shield Guide: strictly mirrors evaluateDailyTier, takeDamage, and rollover.
const HUNTER_HEALTH_GUIDE = {
    id: {
        summary: 'Aturan HP, penalti, Shield, kematian dan respawn', open: 'Baca Panduan →', close: 'Tutup',
        title: 'HUNTER SURVIVAL GUIDE',
        sections: [
            ['🩸 Kerusakan HP Harian', [
                'Evaluasi otomatis ketika tanggal lokal berganti. Penyelesaian 100% (S): HP tetap.',
                '90–99%: −5 HP; 80–89%: −10 HP (sebelum mitigasi WIS). Target streak tidak memengaruhi HP.',
                '70–79%: −15 HP; 50–69%: −20 HP (sebelum mitigasi WIS).',
                '0–49%: −25 HP (sebelum mitigasi WIS). Hari benar-benar tanpa Habits terjadwal tidak dikenai penalti.',
                'Hari yang terlewat diproses satu kali per tanggal saat aplikasi dibuka lagi. Jika target tidak terpenuhi, Shield dapat melindungi streak, tetapi bukan HP.'
            ]],
            ['⚔️ Dungeon & Pengurangan Damage', [
                'Menyelesaikan timer Dungeon: tidak ada penalti HP; reward XP dan Gold diperoleh.',
                'Menyerah sebelum timer habis: damage dasar 10 HP dan reward sesi hangus.',
                'Pasif atribut WIS mengurangi damage sebelum HP dikurangi (maksimal pengurangan 90%, minimal 1 HP).'
            ]],
            ['🛡️ Shield & Pemulihan', [
                'Streak Shield/Freeze otomatis digunakan hanya saat target harian gagal dan streak masih aktif. Stok maksimal 2. Shield tidak meniadakan penalti HP.',
                'Potion/Elixir di Shop dan penyelesaian Penalty Quest bisa memulihkan HP; pemulihan tidak melebihi Max HP.',
                'Level Hunter baru memulihkan hingga 30% Max HP; kenaikan Rank baru memulihkan HP penuh. Bonus tiap level/rank hanya sekali, tidak berulang setelah pembatalan quest.'
            ]],
            ['☠️ Jika HP Mencapai Nol', [
                'HP 0 menyebabkan YOU DIED. Dalam 7 hari: kematian pertama mengurangi 10% Gold dan 0% XP; kedua 20% Gold dan 5% XP; ketiga dan seterusnya 30% Gold dan 10% XP. Maksimum Gold hilang masing-masing 500, 1.000 dan 1.500 G.',
                'Kematian tidak mengurangi streak atau menghabiskan Shield. Level dan Rank tidak turun. Streak tetap mengikuti evaluasi harian.',
                'Hunter bangkit otomatis dengan 30% Max HP (minimal 1 HP). Penalty Quest: selesaikan 2 Daily Quest untuk pemulihan sekitar 25% Max HP (minimal 20 HP) dan +15 Gold.'
            ]]
        ]
    },
    en: {
        summary: 'HP damage, penalties, Shields, death and revival', open: 'Read Guide →', close: 'Close',
        title: 'HUNTER SURVIVAL GUIDE',
        sections: [
            ['🩸 Daily HP Damage', [
                'Automatic evaluation runs when the local date changes. 100% completion (S): HP stays unchanged.',
                '90–99%: −5 HP; 80–89%: −10 HP (before WIS mitigation). Streak target never changes HP loss.',
                '70–79%: −15 HP; 50–69%: −20 HP (before WIS mitigation).',
                '0–49%: −25 HP (before WIS mitigation). Days with no scheduled habits incur no penalty.',
                'Missed days settle once per date when you return. Shields may protect the streak, but not HP.'
            ]],
            ['⚔️ Dungeon & Mitigation', [
                'Finishing the Dungeon timer causes no HP penalty and awards XP/Gold.',
                'Aborting early causes a base 10 HP penalty and forfeits the session rewards.',
                'WIS passive reduces incoming damage (up to 90% reduction, minimum 1 HP).'
            ]],
            ['🛡️ Shields & Healing', [
                'Streak Shield/Freeze is used automatically when the daily target is missed and you still have a streak. Maximum stock: 2. It does not prevent HP damage.',
                'Shop potions/elixirs and Penalty Quest completion heal HP, without exceeding Max HP.',
                'A new Hunter level restores up to 30% Max HP; a new Rank restores full HP. Each milestone grants recovery only once, even after undoing quests.'
            ]],
            ['☠️ When HP Reaches Zero', [
                'At 0 HP, YOU DIED triggers. Deaths within 7 days: first loses 10% Gold and 0% XP; second 20% Gold and 5% XP; third+ 30% Gold and 10% XP. Gold loss is capped at 500, 1,000 and 1,500 G respectively.',
                'Death does not reduce streak or consume a Shield. Level and Rank remain unchanged. Daily streak evaluation still applies.',
                'Revive automatically with 30% Max HP (minimum 1 HP). The Penalty Quest requires 2 Daily Quests to earn roughly 25% Max HP healing (at least 20 HP) and +15 Gold.'
            ]]
        ]
    },
    ja: {
        summary: 'HPダメージ・ペナルティ・シールド・復活のルール', open: 'ガイドを読む →', close: '閉じる',
        title: 'ハンター生存ガイド',
        sections: [
            ['🩸 毎日のHPダメージ', [
                '日付が変わると自動評価されます。達成率100%（S）：HPは変化しません。',
                '達成率90～99%：基本5 HP、80～89%：基本10 HPのダメージ。ストリーク目標とは独立しています。',
                '達成率70～79%：基本15 HP、50～69%：基本20 HPのダメージです。',
                '達成率0～49%：基本25 HPのダメージ。予定した習慣がない日はペナルティなし。',
                '未確認の日は次回起動時に1日につき一度だけ評価されます。シールドは連続記録のみ保護し、HPダメージは防ぎません。'
            ]],
            ['⚔️ ダンジョンと軽減', [
                'タイマー完了時はHPペナルティなしでXPとゴールドがもらえます。',
                '途中で中止すると基本10 HPのダメージを受け、報酬は失われます。',
                'WISのパッシブ効果でダメージが軽減されます（最大90%軽減、最低1 HP）。'
            ]],
            ['🛡️ シールドと回復', [
                'デイリー目標未達でストリークがある場合、シールドが自動使用されます（最大2個）。HPダメージは無効化しません。',
                'ショップのポーション／エリクサーやペナルティクエストでHPを回復できます。最大HPは超えません。',
                '新しいハンターレベルに到達すると最大HPの30%まで回復し、新ランクに到達するとHPが全回復します。クエストを取り消しても各到達ボーナスは一度限りです。'
            ]],
            ['☠️ HPが0になると', [
                'HPが0になるとYOU DIEDが発生します。7日間の死亡回数：1回目はゴールド10%、XP0%；2回目はゴールド20%、XP5%；3回目以降はゴールド30%、XP10%を失います。ゴールド損失の上限は順に500、1,000、1,500 Gです。',
                '死亡によってストリークやシールドは減りません。レベルとランクも下がりません。ストリークは日次評価に従います。',
                '最大HPの30%（最低1 HP）で自動復活します。ペナルティクエストでデイリークエスト2件を完了すると、最大HPの約25%（最低20 HP）と15ゴールドを獲得します。'
            ]]
        ]
    }
};
function openHunterHealthGuide() {
    const modal = document.getElementById('hunter-health-guide-modal');
    const lang = typeof getReminderLang === 'function' ? getReminderLang() : 'id';
    const data = HUNTER_HEALTH_GUIDE[lang] || HUNTER_HEALTH_GUIDE.id;
    if (!modal) return;
    document.getElementById('hunter-health-guide-heading').textContent = data.title;
    document.getElementById('hunter-health-close').textContent = data.close;
    const content = document.getElementById('hunter-health-guide-content');
    content.replaceChildren();
    data.sections.forEach(([heading, facts]) => {
        const section = document.createElement('section');
        const h3 = document.createElement('h3'); h3.textContent = heading;
        const list = document.createElement('ul');
        facts.forEach(fact => { const li = document.createElement('li'); li.textContent = fact; list.appendChild(li); });
        section.append(h3, list); content.appendChild(section);
    });
    modal.classList.remove('hidden');
}
function closeHunterHealthGuide() {
    document.getElementById('hunter-health-guide-modal')?.classList.add('hidden');
}
function updateHunterHealthGuideLanguage() {
    const lang = typeof getReminderLang === 'function' ? getReminderLang() : 'id';
    document.querySelectorAll('[data-health-i18n]').forEach(el => {
        const value = HUNTER_HEALTH_GUIDE[lang]?.[el.getAttribute('data-health-i18n')];
        if (typeof value === 'string') el.textContent = value;
    });
    if (!document.getElementById('hunter-health-guide-modal')?.classList.contains('hidden')) openHunterHealthGuide();
}
window.addEventListener('DOMContentLoaded', updateHunterHealthGuideLanguage);

installGrimoireBack();
// Android's native Back bridge calls this synchronously, returning true for handled overlays.
installBackNavigation();
window.addEventListener('system-language-changed',renderGrimoireRecent);
window.addEventListener('system-language-changed',()=>grimoireTextHint());
document.addEventListener('DOMContentLoaded',()=>{initGrimoireGestures();const box=document.getElementById('grimoire-viewport'),workspace=document.getElementById('grimoire-reader-workspace');let down=null;
 const selected=()=>{const sel=getSelection();return !!(sel&&!sel.isCollapsed);};
 box.addEventListener('pointerdown',e=>{if(!e.isPrimary){down=null;return;}down={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId};});
 box.addEventListener('pointercancel',()=>{down=null;});box.addEventListener('pointerup',e=>{const p=down;down=null;if(!p||p.id!==e.pointerId||performance.now()-p.t>280||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12||selected()||grimoirePinch||!grimoireReady||grimoireOpenBusy)return;const r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(grimoireScale>grimoireFitScale+.015){grimoireShowControls(!workspace.classList.contains('immersive-controls'));return;}if(x<.27)void changeGrimoirePage(-1);else if(x>.73)void changeGrimoirePage(1);else grimoireShowControls(!workspace.classList.contains('immersive-controls'));});
 document.getElementById('grimoire-search').oninput=e=>{grimoireSearch=e.target.value;void renderGrimoireRecent();};document.getElementById('grimoire-filter').onchange=e=>{grimoireFilter=e.target.value;void renderGrimoireRecent();};
 document.addEventListener('keydown',e=>{if(workspace.classList.contains('hidden')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||selected())return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();void changeGrimoirePage(e.key==='ArrowLeft'?-1:1);}});
 let resizeTimer;window.addEventListener('resize',()=>{if(workspace.classList.contains('hidden')||grimoireOpenBusy||!grimoireReady)return;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(grimoireReady&&!grimoireOpenBusy&&Math.abs(grimoireScale-grimoireFitScale)<.015)void fitGrimoireWidth(true);},150);});
},{once:true});
document.addEventListener('DOMContentLoaded',renderGrimoireRecent,{once:true});
// ==========================================
// MODULE BLOCK 2
// ==========================================

window.setAppTheme = setAppTheme;
initSystemThemeOnLoad();

// ==========================================
// 14. ANIME LOFI 1-HOUR ENGINE (DUNGEON)

installForegroundSync();


installFingerprintBridge();


registerFingerprintEvents();
if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',initSplashBgmAutoplay,{once:true});else initSplashBgmAutoplay();

    // ==========================================
// TUTORIAL & GUIDE BUTTON CLICK SOUND EFFECT
// ==========================================
// Beta 19: tutorial navigation uses the existing single UI click sound.
// The duplicate delegated click handler was intentionally removed.

let firstNotificationPromptPending=false;
let firstExactAlarmPromptPending=false;
function firstAlertPermissionPending(){return firstNotificationPromptPending||firstExactAlarmPromptPending;}
function requestInitialExactAlarm(){
    if(firstExactAlarmPromptPending)return true;
    try{firstExactAlarmPromptPending=window.AndroidBridge?.offerInitialExactAlarm?.(getReminderLang())===true;}catch(_){}
    return firstExactAlarmPromptPending;
}
const offeredAndroidAlertSettings=new Set();
async function offerAndroidAlertSettings(){
    if(window.AndroidBridge?.skipNotesAwakeningAudio?.())return;
    const bridge=window.AndroidBridge;
    if(firstAlertPermissionPending()||!bridge?.notificationAccessIssue||!bridge.openNotificationAccessSettings)return;
    const issue=bridge.notificationAccessIssue();
    if(!issue||offeredAndroidAlertSettings.has(issue)||!window.SystemDialog?.ask)return;
    if(issue==='exact'&&bridge.initialExactAlarmOffered?.()===true)return;
    offeredAndroidAlertSettings.add(issue);
    const message=issue==='exact'
        ? v6Text('Agar Reminder dan Dungeon bisa memberi notifikasi tepat waktu saat layar terkunci, izinkan Alarm & pengingat untuk SYSTEM RPG di pengaturan Android. Buka pengaturan sekarang?','For timely Reminder and Dungeon alerts while locked, allow Alarms & reminders for SYSTEM RPG in Android settings. Open settings now?','ロック中に通知を定刻に受け取るには、Android設定でSYSTEM RPGの「アラームとリマインダー」を許可してください。設定を開きますか？')
        : v6Text('Android memblokir notifikasi SYSTEM RPG. Buka pengaturan notifikasi sekarang?','Android is blocking SYSTEM RPG notifications. Open notification settings now?','AndroidでSYSTEM RPGの通知がブロックされています。通知設定を開きますか？');
    if(await window.SystemDialog.ask(message))bridge.openNotificationAccessSettings(issue);
}
function requestFirstNotificationPermission(){
    if(window.AndroidBridge?.skipNotesAwakeningAudio?.()&&!gameState.hunterRegistrationPending)return false;
    if(firstNotificationPromptPending)return true;
    try { firstNotificationPromptPending=window.AndroidBridge?.requestNotificationPermission?.()===true; }
    catch (error) { console.warn('Notification permission:',error); }
    if(!firstNotificationPromptPending){requestInitialExactAlarm();syncSystemReminders();}
    return firstNotificationPromptPending;
}
window.requestFirstNotificationPermission=requestFirstNotificationPermission;
window.onSystemNotificationPermissionResult=()=>{
    if(!firstNotificationPromptPending)return;
    firstNotificationPromptPending=false;
    syncSystemReminders();
    if(!requestInitialExactAlarm())resumeAfterAlertPermissions();
};
function resumeAfterAlertPermissions(){
    if(firstAlertPermissionPending())return;
    syncSystemReminders();
    showPendingDailyReport();
    window.systemResumeFirstTutorial?.();
    if(!gameState.pendingDailyReport)window.V7Motivation?.offer();
}
window.onSystemExactAlarmPermissionResult=()=>{
    firstExactAlarmPromptPending=false;
    resumeAfterAlertPermissions();
};
function finishFingerprintUnlock() {
    const pad = document.getElementById('btn-fingerprint-auth');
    const icon = document.getElementById('fp-svg-icon');
    const statusText = document.getElementById('fp-status-text');
    const subText = document.getElementById('fp-sub-text');
    const splash = document.getElementById('system-splash-screen');

    if (typeof playBiometricAudio === 'function') playBiometricAudio('success');
    if (typeof triggerFingerprintVibrate === 'function') triggerFingerprintVibrate([60, 45, 120], 'complete');

    if (pad) {
        pad.classList.remove('scanning');
        pad.classList.add('verified');
    }
    if (icon) icon.setAttribute('stroke', '#34d399');
    if (statusText) {
        statusText.textContent = '[ AKSES DITERIMA • SELAMAT DATANG HUNTER ]';
        statusText.style.color = '#34d399';
    }
    if (subText) {
        subText.textContent = 'Memasuki antarmuka SYSTEM RPG...';
    }

    setTimeout(() => {
        if (splash) splash.classList.add('fade-out');
        setTimeout(() => {
            if (splash) splash.style.display = 'none';
            if(!firstAlertPermissionPending())setTimeout(showPendingDailyReport,60);
        }, 680);
    }, 450);
}

// ==========================================
// 16. UNIFIED MULTILINGUAL ENGINE (ID / EN / JA)
// ==========================================
installAppLocalization();

try { if (typeof SoundFX !== 'undefined') SoundFX.primeCombatClips(); } catch (_) {}

const TUTORIAL_STORAGE_KEY = 'sysrpg_tutorial_v2';

// =========================================================
// SISTEM TUTORIAL MANDIRI (ANTI-GAGAL & MULTI-BAHASA)
// =========================================================
window.TUTORIAL_STORAGE_KEY = 'sysrpg_tutorial_v2';

installHunterTutorial();
// ==========================================


window.addEventListener('system-language-changed', () => {
    applyFlashcardLanguage();
});

loadFlashcardState();
// Return 10-minute and later due reviews while this screen stays open.
setInterval(() => {
    const pane = document.getElementById('dungeon-mode-flashcard');
    if (pane && !pane.classList.contains('hidden')) renderFlashcardUI();
}, 60000);


// 17. INITIAL BOOT SEQUENCE
// ==========================================
bootSystemRPG();
// Beta22: make dynamic Chronicle, Library, Journal and Survival Guide buttons
// audible. Use a scoped delegate only; the global controls already call playClick.
document.addEventListener('click', function(event) {
    const btn=event.target.closest('button');
    if(!btn || btn.disabled) return;
    if(btn.matches('#v6-archive-settings, #v6-archive-audio')) return; // Own audio path.
    if(btn.closest('#v6-overlay, #v6-journal-entry, #v6-library-entry, #hunter-health-guide-modal, #v7cj') ||
       btn.matches('[data-health-i18n="open"]')) {
        if(typeof SoundFX!=='undefined' && typeof SoundFX.playClick==='function') SoundFX.playClick();
    }
}, false);
const V6 = createHunterArchive();

window.addEventListener('system-language-changed',()=>{if(typeof renderShop==='function')renderShop();if(typeof renderOracle==='function')renderOracle();});

window.addEventListener('system-language-changed',()=>{if(typeof V6!=='undefined'&&V6.refreshLanguage)V6.refreshLanguage();});

function v6RefreshEntryLabels(){const l=v6UiLang();const entries=[['v6-journal-entry','HUNTER JOURNAL','Mood · Reflection · Tomorrow’s Goal','Buka Journal →','Open Journal →','日記を開く →'],['v6-library-entry','KNOWLEDGE LIBRARY','The Hunter’s Knowledge Archive · Artikel & Catatan','Buka Library →','Open Library →','ライブラリーを開く →']];for(const [id,title,sub,idBtn,enBtn,jaBtn] of entries){const e=document.getElementById(id);if(!e)continue;const btn=e.querySelector('button');if(btn)btn.textContent=l==='en'?enBtn:l==='ja'?jaBtn:idBtn;if(id==='v6-journal-entry'){const badge=e.querySelector('.v6-entry-badge');if(badge)badge.textContent=l==='en'?'📓 Daily Reflection':l==='ja'?'📓 日々の振り返り':'📓 Refleksi harian';}const sub=e.querySelector('p');if(sub){sub.textContent=id==='v6-library-entry'?(l==='en'?'Hunter Knowledge Archive · Articles & Notes':l==='ja'?'ハンターの知識アーカイブ · 記事とメモ':'Arsip Pengetahuan Hunter · Artikel & Catatan'):(l==='en'?'Mood · Reflection · Memories':l==='ja'?'気分・振り返り・思い出':'Suasana Hati · Refleksi · Kenangan');}}}
window.addEventListener('system-language-changed',v6RefreshEntryLabels);
setTimeout(v6RefreshEntryLabels,0);

// Bundled track is selected by default; no music auto-plays in the Dungeon.
window.addEventListener('DOMContentLoaded', () => {
    if(window.V8) return; // V8 restores the selected playlist and track.
    const picker = document.getElementById('rpg-lofi-track');
    if (picker) {
        let lastTrack = 'moonlit';
        try { lastTrack = localStorage.getItem('system_rpg_lofi_track_v2') || 'moonlit'; } catch (_e) {}
        if (!Object.hasOwn(RPG_LOFI_LIBRARY, lastTrack) && lastTrack !== 'synth') lastTrack = 'moonlit';
        picker.value = lastTrack;
        selectRpgLofiTrack(lastTrack);
    }
    syncCompactLofiUi();
});


// =============================================
// SYSTEM RPG V6 - Hunter Save / Load Center
// =============================================
installBackupCenter();

// Route one tap through the original SFX and haptic settings for each trusted control event.
(function installClickFeedback() {
    const play = SoundFX.playClick;
    const interactions = new WeakMap();
    let current = null;
    const controls = 'button,summary,[role="button"],a[href],input[type="checkbox"],input[type="radio"]';
    function actionForEvent() {
        const event = window.event;
        return interactions.get(event) || (event && !event.isTrusted ? current : null);
    }
    SoundFX.playClick = function() {
        const action = actionForEvent();
        if (action && !window.rpgQuietNavigation) action.requested = true;
    };
    const haptic = SoundFX.triggerHaptic;
    SoundFX.triggerHaptic = function(type) {
        const action = actionForEvent();
        if (action) {
            if (action.played) return;
            action.played = true;
        }
        haptic.call(this, type);
    };
    function capture(event) {
        if (!event.isTrusted || window.rpgQuietNavigation) return;
        const element = event.target.closest(event.type === 'change' ? 'select' : controls);
        if (!element || element.disabled || element.inert || element.getAttribute('aria-disabled') === 'true') return;
        if (element.closest('#system-splash-screen,.identity-gate-trial')) return;
        const hasOwnFeedback = element.matches('.sft-finish,[data-act="answer"],[data-act="match-meaning"],[data-act^="kanji-"],[data-act="learn-answer"]');
        const action = { played: false };
        current = action;
        interactions.set(event, action);
        setTimeout(() => {
            if (current === action) current = null;
            if (!action.played && (!hasOwnFeedback || action.requested) && !window.rpgQuietNavigation) play.call(SoundFX);
        }, 0);
    }
    document.addEventListener('click', capture, true);
    document.addEventListener('change', capture, true);
})();

window.addEventListener('system-language-changed',v94Localize);document.addEventListener('DOMContentLoaded',v94Localize,{once:true});v94Localize();
const v94TimerDisplay=document.getElementById('lofi-timer-display');if(v94TimerDisplay)v94TimerDisplay.textContent=formatLofiTime(lofiRemainingSec);

window.addEventListener('system-language-changed',()=>{v941Localize();v941Message(v941Draft?v6Text('Pratinjau saja — belum disimpan.','Preview only — not saved.','プレビューのみ（未保存）。'):v6Text('Pilih tema dan mode untuk melihat pratinjau.','Select a theme and mode to preview.','テーマとモードを選んでプレビューします。'));});
document.addEventListener('DOMContentLoaded',()=>{v941Localize();v941ResetPreview(false);},{once:true});v941Localize();

document.getElementById('font-settings-modal')?.addEventListener('click',e=>{if(e.target.closest('.v941-setting-group>summary'))SoundFX.playClick();});

// Hunter Awakening: one-time full-screen identity registration (new profiles only).
installHunterRegistration();

// Automatic PDF library backup: Android SAF folder, separate from legacy JSON snapshots.
installExternalPdfBackup();


// Daily usability: single backup action, existing JSON/SAF implementations stay authoritative.
installDailyBackupSettings();

// Everyday Companion: shortcut requests stay in a modal Notes-only session.
installQuickNotesRoute();

// Quick Access RC2: explicitly localized UI, not fuzzy translation of PDF help.
function localizeQuickAccessLabels(lang=v6UiLang()) {
 const hint=document.getElementById('grimoire-empty-hint');
 if(hint)hint.textContent=({id:'Pilih PDF dari perangkat untuk membaca sambil timer fokus berjalan. Posisi terakhir disimpan otomatis.',en:'Choose a PDF from your device to read during the focus timer. Your last reading position is saved automatically.',ja:'端末からPDFを選び、集中タイマー中に読書できます。最後の読書位置は自動保存されます。'})[lang];
 const add=document.querySelector('#quick-oracle-card button[onclick="openAddQuoteModal()"]');
 if(add)add.textContent=({id:'+ Kutipan',en:'+ Quote',ja:'+ 引用'})[lang];
}
localizeQuickAccessLabels();
window.addEventListener('system-language-changed',()=>{localizeQuickAccessLabels();syncHomeScreenWidget();});
if(typeof gameState!=='undefined'&&gameState.hunterRegistrationPending)document.documentElement.classList.remove('native-notes-entry');
