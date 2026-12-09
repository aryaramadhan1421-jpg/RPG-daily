// ==========================================
// MODULE BLOCK 1
// ==========================================

// ==========================================
// 1. WEB AUDIO API SYNTHESIZER + DUNGEON AMBIENT
// ==========================================

// Original fixed sound balance. Volume is controlled by the phone and the
// existing app mute switch; obsolete Beta 14/15 slider values are ignored.





// ==========================================
// 2. SCREEN WAKE LOCK / KEEP SCREEN ON BRIDGE
// ==========================================


document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isDungeonRunning && ScreenWakeManager.isActive) {
        ScreenWakeManager.enable();
    }
});

// ==========================================
// 3. GAME STATE & DEFAULT DAILY HABITS
// ==========================================






 // 24 Jam (Sementara)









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
    const localizedExtras = [...ORACLE_ADDITIONAL_CLASSICS].map(q=>({text:q[key] || q.id,author:q.author,tag:q.tag}));
    return [...custom,...localizedOriginal.filter((_,i)=>[0,1,6,9,10].includes(i)),...localizedExtras];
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
        const card = document.getElementById('quick-oracle-card');
        card?.classList.toggle('r340-oracle-claimed',claimedToday);
        if (claimedToday) {
            claimBtn.textContent = '✓'; claimBtn.title = v6Text('Petuah diterima hari ini','Wisdom claimed today','今日の言葉を受け取りました'); claimBtn.setAttribute('aria-label',claimBtn.title);
            claimBtn.style.opacity = '0.6';
            claimBtn.disabled = true;
            card?.querySelector('.r3-oracle-heading')?.insertBefore(claimBtn, card.querySelector('.r340-oracle-menu'));
        } else {
            claimBtn.textContent = v6Text('✨ Terima petuah (+5 XP / +5 G)','✨ Claim wisdom (+5 XP / +5 G)','✨ 言葉を受け取る (+5 XP / +5 G)');
            claimBtn.removeAttribute('aria-label'); claimBtn.removeAttribute('title'); claimBtn.style.opacity = '1';
            claimBtn.disabled = false;
            card?.querySelector('.r3-oracle-actions')?.append(claimBtn);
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
        const state = day.status === 'no_quests' ? v6Text('➖ Tidak ada quest terjadwal','➖ No scheduled quests','➖ 予定クエストなし') : day.status === 'protected' ? v6Text('🛡️ Terlindungi','🛡️ Protected','🛡️ 保護') : day.status === 'completed' ? '✅' : '❌';
        return [day.date, `${day.done}/${day.total} (${day.pct}%) ${state}${day.estimated ? v6Text(' ⚠️ estimasi (data lama)',' ⚠️ estimated (legacy data)',' ⚠️ 推定（旧データ）') : ''} · -${day.damage} HP`, '📅'];
    });
    rows.push([v6Text('TOTAL HP HILANG','TOTAL HP LOST','失ったHP'), `-${report.damage} HP`, '💔']);
    rows.push([v6Text('HP SAAT INI','CURRENT HP','現在のHP'), `${gameState.player.hp}/${gameState.player.maxHp}`, '❤️']);
    showSystemModal(v6Text('📊 EVALUASI HARIAN','📊 DAILY EVALUATION','📊 日次評価'),
        v6Text(`${report.days.length} hari dievaluasi. Penalti hanya diterapkan sekali.`,`${report.days.length} day(s) evaluated. Penalties were applied only once.`,`${report.days.length}日分を評価しました。ペナルティは一度だけ適用されます。`),
        null, {type:'daily', cards:rows, hint:v6Text('Tekan OK untuk menandai laporan telah dibaca.','Press OK to acknowledge the report.','OKで評価を確認します。')});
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


// Silent Auto-Restore saat halaman dimuat jika localStorage ter-reset
// Silent Auto-Restore saat halaman selesai dimuat jika localStorage ter-reset


if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(runSilentAutoRestore, 150));
} else {
    setTimeout(runSilentAutoRestore, 150);
}
// ==========================================
// 4. CORE RPG CALCULATIONS & RANKING
// ==========================================


// Balance 2026: keep XP units, thresholds and saved reward ledgers unchanged.
// Only newly earned Daily Quest rewards receive a bounded progression bonus.



















// V7 Balanced: separate curve version from existing Hunter XP and rank rules.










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
// ==========================================
// 5. UI RENDERING FUNCTIONS
// ==========================================




let currentRadarMode = 'ALL';

window.addEventListener('system-language-changed',localizeQuestSearch);





// ==========================================
// ACTIVE DAYS SCHEDULE (WEEKDAY / WEEKEND / CUSTOM)
// ==========================================
let currentQuestDayFilter = 'TODAY'; // 'TODAY' | 'ALL'



















// Quest ordering is stored in the existing gameState.quests array.
// Reordering changes positions only; XP, rewards, and completion remain untouched.


// Reordering the auto-bottom *display* must not save completed quests at the
// end of the permanent manual list. Reorder only within their completion group;
// preserve positions of every other quest (including hidden/filter-mismatched).


// Long-press quest sorting: live DOM reordering, commit only on release.
const questSort = {timer:null, active:false, pointerId:null, card:null, origin:null,
    startX:0,startY:0,x:0,y:0,raf:0, suppressUntil:0, moved:false};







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

window.addEventListener('system-language-changed',qualityQuestFilters);

function equipmentRow(item, description, action) {
    return `<article class="ma-store-row">
        <span class="ma-catalog-icon" aria-hidden="true">${item.icon}</span>
        <div><h4>${escapeHtml(item.name)}</h4><p>${escapeHtml(equipmentSlot(item.slot))} · ${escapeHtml(description)}</p>
        <p>${escapeHtml(equipmentText(item))}</p></div>${action}</article>`;
}
function renderEquipmentShop() {
    const listEl = document.getElementById('armory-relic-list');
    if (!listEl) return;
    const T = v6Text;
    const { owned } = gameState.armory;
    const items = ARMORY_RELICS_CATALOG.filter(item => item.permanent &&
        shopSearchMatches(item.name,equipmentText(item),equipmentSlot(item.slot),T('perlengkapan','equipment','装備')));
    listEl.innerHTML = items.map(item => {
        const row = action => equipmentRow(item, T('Permanen','Permanent','永久'), action);
        const cost = getDiscountedShopCost(item.cost);
        if (owned.includes(item.id)) return row(`<small>${T('Dimiliki','Owned','所持済み')}</small>`);
        return row(`<button type="button" class="r3-button" onclick="buyArmoryRelic('${item.id}')"
            ${window.RPGStability.purchaseAttrs(gameState.player.gold,cost)}>${cost} G</button>`);
    }).join('') || `<p class="ma-empty">${T('Item tidak ditemukan','No matching items','一致するアイテムがありません')}</p>`;
}






// ==========================================
// 6. QUEST ACTIONS & SHOP FORM + GACHA CHEST
// ==========================================














// V9.8.1: one persistent transaction for a quest, its reward, history and streak.
let questMutationFeedback=null;

function shopSearchText(value) {
    return String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase();
}
function shopSearchMatches(...values) {
    return !shopSearchQuery || values.some(value => shopSearchText(value).includes(shopSearchQuery));
}




// V7: Survival economy must be stable. User-created real-life rewards stay editable.
// V9.7: date-keyed quotas, independent of the clearable purchase journal.



const V97_FREEZE_WEEKLY_LIMIT=2;

const V7_FIXED_SURVIVAL_ITEMS=Object.freeze({
    s1:{title:'Minor Health Potion (+25% Max HP)',cost:250,type:'potion',healPct:0.25,desc:'Memulihkan 25% Max HP secara instan.'},
    s_v871_greater:{title:'Greater Health Potion (+50% Max HP)',cost:400,type:'potion',healPct:0.5,desc:'Memulihkan 50% Max HP secara instan.'},
    s_v871_superior:{title:'Superior Health Potion (+75% Max HP)',cost:550,type:'potion',healPct:0.75,desc:'Memulihkan 75% Max HP secara instan.'},
    s_elixir:{title:'Elixir of Vitality (+100% Max HP)',cost:650,type:'elixir',healPct:1.0,desc:'Memulihkan HP hingga penuh (100% Max HP) dalam kondisi darurat.'},
    s3:{title:'Streak Freeze (Pelindung Streak • Maks 2)',cost:1500,type:'shield',healPct:0,desc:'Otomatis menahan Streak saat terlewat (Maksimal stok 2 di inventori).'}
});

const V6_SHOP_TRANSLATIONS={
 s_v871_greater:{en:'Restores 50% of maximum HP instantly.',ja:'最大HPの50%を即座に回復します。'},
 s_v871_superior:{en:'Restores 75% of maximum HP instantly.',ja:'最大HPの75%を即座に回復します。'},
 s1:{en:'Restores 25% of maximum HP instantly.',ja:'最大HPの25%を即座に回復します。'},
 s_elixir:{en:'Fully restores HP (100% of maximum HP) in an emergency.',ja:'緊急時にHPを最大値まで全回復します。'},
 s3:{en:'Automatically protects your streak on a missed day (maximum 2 in inventory).',ja:'未達成の日にストリークを自動保護します（所持上限2個）。'},
 s_snack:{en:'A small reward for celebrating daily consistency.',ja:'毎日の継続をねぎらう小さなご褒美。'},
 s2:{en:'A real-life treat to refresh your mind.',ja:'気分転換のための現実のご褒美。'},
 s4:{en:'Enjoy one hour of gaming as a personal reward.',ja:'自分へのご褒美としてゲームを1時間楽しめます。'}
};

const shopBaseFoldState={survival:true,personal:false,equipment:false};
let shopBaseWasSearching=false;


















// ==========================================
// MYSTERY CHEST GACHA SYSTEM (150 GOLD)
// ==========================================
let mysteryChestBusy=false;

// ==========================================
// 7. DUNGEON FOCUS TIMER + AMBIENT + WAKE LOCK
// ==========================================
let dungeonTotalSec = 1500;
let dungeonRemainingSec = 1500;
let dungeonEndTimeMs = 0;
let dungeonRewardXp = 100;
let dungeonRewardGold = 80;
let dungeonInterval = null;
let isDungeonRunning = false;















// V8.8: deadline and reward metadata travel with the active save.
let dungeonSettling=false;

window.addEventListener('pageshow',()=>{restoreDungeonSession();dungeonTick();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){restoreDungeonSession();dungeonTick();}});
window.addEventListener('DOMContentLoaded',()=>setTimeout(restoreDungeonSession,350));

let isDungeonConfirmOpen = false;






// Proteksi tambahan jika pengguna mencoba menutup/refresh browser saat Dungeon berjalan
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
                        <h4 class="font-display" style="font-size: 0.875rem; font-weight: 700; color: ${isActive ? '#fcd34d' : '#fff'};">${r344TitleName(t)}</h4>
                    </div>
                    <p style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${r344TitleReq(t)}</p>
                    <p class="font-display" style="font-size: 10px; font-weight: 700; color: var(--cyan-400); margin-top: 4px;">${r344TitleBuff(t)}</p>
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
    spawnFloatingReward(`👑 ${v6Text("Gelar Aktif","Active Title","装備中の称号")}: ${r344TitleName(titleObj)}`);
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
    spawnFloatingReward(`👑 Title: ${r344TitleName(nextTitle)} (${r344TitleBuff(nextTitle)})`);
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

// ==========================================
// 9. NAVIGATION & VISUAL HELPERS
// ==========================================


let r349RewardTimer=null;
function spawnFloatingReward(text, reward = null) {
    if(questMutationFeedback){questMutationFeedback.push(()=>spawnFloatingReward(text,reward));return;}
    const container=document.getElementById('floating-container');if(!container)return;
    let toast=container.querySelector('.r349-reward-toast');
    if(!toast){toast=document.createElement('div');toast.className='r349-reward-toast font-display';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');container.replaceChildren(toast);}
    const row=document.createElement('div');
    if(reward){
        const heading=document.createElement('div');heading.className='r349-reward-heading';heading.textContent='✓ '+(reward.quest?v6Text('Quest selesai!','Quest Complete!','クエスト完了！'):v6Text('Hadiah diterima!','Reward received!','報酬獲得！'));
        const values=document.createElement('div');values.className='r349-reward-values';
        const items=[['gold','🪙',reward.gold,'Gold'],['xp','✦',reward.xp,'XP']];
        if(reward.stat)items.push(['stat','◆',reward.statXp,reward.stat+' XP']);
        for(const [kind,icon,amount,label] of items){const cell=document.createElement('div');cell.className='r349-reward-cell';cell.dataset.kind=kind;if(kind==='stat')cell.dataset.stat=reward.stat;const glyph=document.createElement('span');glyph.className='r349-reward-icon';glyph.setAttribute('aria-hidden','true');glyph.textContent=icon;const number=document.createElement('b');number.textContent='+'+amount;const name=document.createElement('small');name.textContent=label;cell.append(glyph,number,name);values.append(cell);}
        row.append(heading,values);
    }else row.textContent=String(text);
    toast.append(row);while(toast.children.length>2)toast.firstElementChild.remove();
    clearTimeout(r349RewardTimer);r349RewardTimer=setTimeout(()=>{toast.remove();r349RewardTimer=null;},2400);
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
    if(cardEl){cardEl.dataset.noticeKind=deathReport?'danger':evalReport?(evalReport.type==='perfect'?'success':'warning'):'info';}
    const heading=document.getElementById('r340b-notice-heading');if(heading)heading.textContent='SYSTEM RPG';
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
            if (iconEl) { iconEl.textContent = '☠';   }
            if (cardEl) {   }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = deathReport.penaltyQuestWasActive ? `PENALTY ZONE AKTIF • Progres ${deathReport.penaltyQuestProgress}/${deathReport.penaltyQuestTarget} tetap tersimpan.` : 'PENALTY ZONE AKTIF • Selesaikan 2 Daily Quest untuk memulihkan HP dan mendapat Gold.';
        } else if (evalReport && Array.isArray(evalReport.cards)) {
            const isPerfect = evalReport.type === 'perfect';
            detailEl.innerHTML = evalReport.cards.map(([label, value, icon]) => `<div class="death-stat-card"><span class="death-stat-icon">${icon}</span><span class="death-stat-label">${label}</span><strong>${value}</strong></div>`).join('');
            detailEl.classList.remove('hidden');
            if (iconEl) {
                iconEl.textContent = isPerfect ? '👑' : '📊';
                
                
            }
            if (cardEl) {
                
                
            }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = evalReport.hint || '';
        } else {
            detailEl.innerHTML = '';
            detailEl.classList.add('hidden');
            if (iconEl) {
                const emblem = document.createElement('img');
                emblem.src = 'images/branding/emblem.svg';
                emblem.alt = '';
                emblem.width = emblem.height = 30;
                iconEl.replaceChildren(emblem);
            }
            if (cardEl) {   }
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

// 10. MOBILE PUSH NOTIFICATION REMINDERS
// ==========================================
// Five independent local-time reminder slots. Earlier three-slot settings are migrated once.
const SYSTEM_REMINDER_DEFAULT_TIMES = Object.freeze({
    Pagi: '04:00', Siang: '12:00', Sore: '15:30', Petang: '18:00', Malam: '20:00'
});
const SYSTEM_REMINDER_SLOTS = Object.keys(SYSTEM_REMINDER_DEFAULT_TIMES);

const V82_REMINDER_PROMPTS={"Pagi": [["Mulai hari dengan satu quest ringan.", "Start with one easy quest.", "簡単なクエストから始めよう。"], ["Hari baru, kesempatan baru.", "A new day, a new opportunity.", "新しい一日、新しい機会。"], ["Bangun ritme sebelum mengejar target.", "Build your rhythm before chasing targets.", "目標の前にリズムを整えよう。"], ["Satu langkah kecil membuka perjalanan hari ini.", "One small step opens today’s journey.", "小さな一歩から今日の旅が始まる。"], ["Pilih misi pertama yang paling mudah dimulai.", "Choose the mission that is easiest to start.", "最も始めやすい任務を選ぼう。"], ["Awali pagi dengan fokus dan tenang.", "Begin the morning calmly and focused.", "落ち着いて集中し朝を始めよう。"], ["Periksa jadwal sebelum memulai aktivitas.", "Check your schedule before getting started.", "始める前に予定を確認しよう。"], ["Momentum tumbuh dari langkah pertama.", "Momentum grows from the first step.", "勢いは最初の一歩から生まれる。"], ["Hunter, siapkan perlengkapan dan prioritasmu.", "Hunter, prepare your gear and priorities.", "ハンター、準備と優先順位を整えよう。"], ["Tidak perlu sempurna untuk mulai.", "You need not be perfect to begin.", "完璧でなくても始められる。"]], "Siang": [["Cek progres dan ambil jeda sejenak.", "Check progress and take a short break.", "進捗を確認し少し休憩しよう。"], ["Setengah hari telah berlalu; pilih prioritas berikutnya.", "Half the day has passed; choose your next priority.", "一日の半分が過ぎた。次の優先課題を選ぼう。"], ["Isi energi sebelum melanjutkan misi.", "Refuel before continuing your missions.", "任務の続きの前にエネルギーを補給しよう。"], ["Pencapaian kecil tetap berarti.", "Small achievements still count.", "小さな達成にも意味がある。"], ["Periksa quest yang paling memungkinkan dikerjakan.", "Look for the quest you can realistically tackle.", "今取り組めるクエストを探そう。"], ["Atur ulang fokus untuk sisa hari.", "Reset your focus for the rest of the day.", "残りの一日に向け集中を整えよう。"], ["Jangan lupa makan dan beristirahat.", "Remember to eat and rest.", "食事と休憩を忘れずに。"], ["Checkpoint siang: tinjau daftar misi.", "Midday checkpoint: review your missions.", "昼の確認：任務一覧を見直そう。"], ["Selesaikan satu tugas pada satu waktu.", "Finish one task at a time.", "一つずつ取り組もう。"], ["Kemajuan bukan perlombaan.", "Progress is not a race.", "成長は競争ではない。"]], "Sore": [["Masih ada waktu untuk mengubah hasil hari ini.", "There is still time to shape today’s outcome.", "今日の結果を変える時間はまだある。"], ["Pilih satu quest yang tertunda.", "Choose one pending quest.", "残っているクエストを一つ選ぼう。"], ["Lanjutkan ritme yang sudah dibangun.", "Continue the rhythm you have built.", "積み上げたリズムを続けよう。"], ["Coba selesaikan tugas ringan terlebih dahulu.", "Try finishing a lighter task first.", "まず軽い課題から終えよう。"], ["Sore adalah kesempatan untuk kembali fokus.", "The afternoon is a chance to refocus.", "午後は集中を取り戻す機会。"], ["Tinjau rencana dan sesuaikan dengan tenaga.", "Review your plan and match it to your energy.", "計画を見直し体力に合わせよう。"], ["Satu misi selesai lebih baik daripada menunda semuanya.", "One mission finished beats postponing them all.", "一つの達成は全ての先延ばしより良い。"], ["Bergerak sedikit sebelum kembali belajar.", "Move a little before returning to study.", "学習に戻る前に少し体を動かそう。"], ["Checkpoint sore: lanjutkan yang memungkinkan.", "Afternoon checkpoint: continue what is manageable.", "午後の確認：無理なくできることを続けよう。"], ["Tetap tenang dan kerjakan prioritasmu.", "Stay calm and work on your priorities.", "落ち着いて優先課題に取り組もう。"]], "Petang": [["Review perjalanan hari ini.", "Review today’s journey.", "今日の歩みを振り返ろう。"], ["Cahaya memudar; periksa misi yang tersisa.", "The light fades; check remaining missions.", "日が暮れる。残る任務を確認しよう。"], ["Siapkan langkah terakhir yang realistis.", "Prepare a realistic final step.", "無理のない最後の一歩を準備しよう。"], ["Hargai usaha yang sudah kamu lakukan.", "Acknowledge the effort you have made.", "ここまでの努力を認めよう。"], ["Tinjau prioritas sebelum memasuki malam.", "Review priorities before nightfall.", "夜の前に優先順位を見直そう。"], ["Rapikan rencana dan ruang istirahatmu.", "Organize your plan and resting space.", "計画と休む場所を整えよう。"], ["Selesaikan yang penting, bukan semua sekaligus.", "Focus on what matters, not everything at once.", "一度に全部ではなく大切なことを。"], ["Perhatikan energi yang tersisa.", "Notice how much energy you have left.", "残りの体力に気を配ろう。"], ["Checkpoint petang: lihat perkembangan Hunter.", "Evening checkpoint: review Hunter progress.", "夕暮れの確認：ハンターの進捗を見よう。"], ["Catat satu hal baik dari hari ini.", "Note one good thing from today.", "今日の良かったことを一つ記そう。"]], "Malam": [["Pemeriksaan terakhir sebelum tengah malam.", "Final check before midnight.", "深夜前の最終確認。"], ["Hari hampir berakhir; tinjau misi hari ini.", "The day is nearly over; review today’s missions.", "一日が終わる前に今日の任務を確認しよう。"], ["Selesaikan yang memungkinkan lalu beristirahat.", "Finish what is manageable, then rest.", "無理なくできることを終え、休もう。"], ["Siapkan diri untuk hari esok.", "Prepare for tomorrow.", "明日に備えよう。"], ["Jangan korbankan waktu tidur untuk mengejar angka.", "Do not sacrifice sleep to chase numbers.", "数字のために睡眠を犠牲にしないで。"], ["Tutup perjalanan hari ini dengan tenang.", "Close today’s journey calmly.", "今日の旅を穏やかに締めくくろう。"], ["Periksa daftar misi untuk terakhir kali.", "Check the mission list one last time.", "任務一覧を最後に確認しよう。"], ["Refleksikan satu pelajaran dari hari ini.", "Reflect on one lesson from today.", "今日の学びを一つ振り返ろう。"], ["Persiapkan misi pertama besok.", "Prepare tomorrow’s first mission.", "明日の最初の任務を準備しよう。"], ["Istirahat adalah bagian dari perjalanan Hunter.", "Rest is part of a Hunter’s journey.", "休息もハンターの旅の一部。"]]};




// ==========================================
// 11. TREASURY (KEUANGAN + KALKULATOR + ANALITIK)
// ==========================================
let calcExpr = '';
let treasuryPeriodMode = 'daily'; // 'daily' | 'monthly' | 'yearly'
let selectedTreasuryCategoryFilter = null;

const TREASURY_PIE_COLORS = [
    '#f43f5e', // Rose
    '#22d3ee', // Cyan
    '#fbbf24', // Amber
    '#a855f7', // Purple
    '#34d399', // Emerald
    '#fb923c', // Orange
    '#60a5fa', // Blue
    '#e879f9'  // Fuchsia
];

const TREASURY_CATEGORIES = {
    expense: ['🍔 Makan & Jajan', '🚗 Transportasi', '🛒 Belanja & Kebutuhan', '📱 Tagihan & Kuota', '📚 Edukasi & Buku', '🎮 Hiburan', '💊 Kesehatan', '📦 Lainnya'],
    income: ['💼 Gaji / Honor', '🎁 Bonus / Hadiah', '📈 Usaha / Freelance', '💰 Pemasukan Lain']
};

const TREASURY_CURRENCIES = ['IDR', 'USD', 'JPY', 'AUD', 'SGD'];
const TREASURY_CURRENCY_WHOLE = ['IDR', 'JPY'];









































// ==========================================
// 12. ANCIENT GRIMOIRE READER (PDF IN DUNGEON)
// ==========================================
let grimoirePdfDoc = null;
let grimoireCurrentPage = 1;
let grimoireTotalPages = 1;
let grimoireScale = 1.0;
let grimoireCurrentFileName = '';
let grimoireRenderTask = null;
let grimoireWarmPage=null,grimoireWarmTimer=null;

let grimoireTextTask = null, grimoireReady = false, grimoirePinch = null;
let grimoireFitScale = 1, grimoireCopyAllowed = true, grimoireTextState = 'loading';

let grimoireEnginePromise=null;










// Reading history is local-only and separate from RPG saves and manual bookmarks.
let grimoireRecentKey = null, grimoireOpenBusy = false, grimoireRenderVersion = 0;
let grimoireRecentListVersion = 0, grimoirePendingRemove = null;
const grimoireT = (id,en,ja) => v6Text(id,en,ja);







// Unified Settings backup: PDF metadata and optional cached PDF bytes. No library reset.
const grimoireBackupLimit=100*1024*1024;

let grimoireActiveMeta=null,grimoireFilter='all',grimoireSearch='',grimoireCoverBusy=false;

let coverObserver=null,coverQueue=[],coverFailed=new Set();







// Multi-file import keeps only one live PDF document in memory. Additional PDFs enter the history.

let grimoireLastRenderedPage=1,grimoireClosing=false,grimoireBodyOverflow=null;

window.grimoireBack=()=>{const node=document.getElementById('grimoire-reader-workspace');if(!node||node.classList.contains('hidden'))return false;const sel=getSelection();if(sel&&!sel.isCollapsed&&document.getElementById('grimoire-text-layer')?.contains(sel.anchorNode)){grimoireClearSelection();return true;}if(node.classList.contains('immersive-controls')){grimoireShowControls(false);return true;}void closeGrimoireReader();return true;};
// Android's native Back bridge calls this synchronously, returning true for handled overlays.
window.systemReaderBack=()=>{
    if(document.getElementById("hunter-registration"))return true;
    if(window.SystemDialog?.back())return true;
    if(window.rpgCloseTutorial?.())return true;
    if(window.R3Surfaces?.back())return true;
    if(window.RPGWriting?.back?.())return true;
    if(window.RPGUnified?.colorBack?.())return true;
    const treasuryDialog=document.getElementById('v86-dialog');if(treasuryDialog?.open){treasuryDialog.close();return true;}
    if(window.RPGUnified?.back())return true;
    if(window.HabitAnalytics?.back())return true;
    if(document.getElementById("v7-story-overlay")){window.V7Raid?.closeBossStory?.();return true;}
    if(window.V7Raid?.closeCosmeticPreview?.())return true;
    if(window.SanctuaryViewer?.back())return true;
    if(window.V8?.back?.())return true;
    if(window.grimoireBack())return true;
    const menu=document.getElementById('ma-menu');
    if(menu?.open){window.R3Navigation.closeMenu();return true;}
    const settings=document.getElementById('font-settings-modal');
    if(settings&&!settings.classList.contains('hidden')){if(!window.R337Settings?.back())closeFontSettingsModal();return true;}
    if (typeof V6 !== 'undefined' && V6.back()) return true;
    return window.R3Navigation?.back() ?? false;
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&window.systemReaderBack()){e.preventDefault();e.stopImmediatePropagation();}});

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

let grimoireFitMode="page";






// Initial Boot moved to bottom after all module declarations


// ==========================================
// MODULE BLOCK 2
// ==========================================

// ==========================================
// 13. PENGATURAN FONT DINAMIS
// ==========================================
const FONT_SCALES = RPGAppearance.scales;
const SYSRPG_THEME_KEY = 'sysrpg_theme';
const ALLOWED_THEMES = RPGAppearance.themes;
function r337Theme(value){return RPGAppearance.theme(value);}

window.setAppTheme = setAppTheme;

function syncAppearanceFontControls(a){
    document.querySelectorAll('.font-scale-btn').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.id===`font-scale-${a.scale}`)));
    document.querySelectorAll('.font-fam-btn').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.id===`font-fam-${a.family}`)));
    const choice=document.getElementById('r331-font');if(choice&&choice.value!==a.family)choice.value=a.family;
    document.querySelectorAll('[data-r340b-font]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.r340bFont===a.family)));
}

function commitAppearanceFont(field,key,value){
    const old=gameState[field];gameState[field]=value;
    if(saveState()!==true){if(old===undefined)delete gameState[field];else gameState[field]=old;applySavedFontSettings();return false;}
    try{localStorage.setItem(key,value);}catch(_){}
    applySavedFontSettings();SoundFX.playClick();return true;
}

(function initSystemThemeOnLoad() {
    let saved=gameState.uiTheme;
    if(!saved){try{saved=localStorage.getItem(SYSRPG_THEME_KEY);}catch(_){}}
    gameState.uiTheme=r337Theme(saved);
    v94ApplyTheme();
})();

// ==========================================
// 14. ANIME LOFI 1-HOUR ENGINE (DUNGEON)
// ==========================================
let lofiCtx = null;
let lofiMasterGain = null;
let lofiIsPlaying = false;
let lofiPlaybackEpoch = 0;
let lofiPendingPlay = false;
let lofiLocalName = "";
let lofiBeatInterval = null;
let lofiNextBeat = 0;
let lofiCountdownInterval = null;

let lofiRemainingSec = v91LofiReset();
let v94LastTick=0;

let lofiStep = 0;
let lofiUseLocalFile = false;
let rpgLofiTrack = 'moonlit';
const RPG_LOFI_LIBRARY = Object.freeze({
    moonlit:'moonlit-study.ogg', night:'night-quest.ogg',
    'rainy-window':'rainy-window.ogg', 'sakura-evening':'sakura-evening.ogg',
    'neon-station':'neon-station.ogg', 'quiet-library':'quiet-library.ogg',
    'midnight-rain':'midnight-rain.ogg', 'lantern-street':'lantern-street.ogg',
    'snowfall-dream':'snowfall-dream.ogg', 'dawn-over-campus':'dawn-over-campus.ogg',
    'spring-original':'spring-original.ogg', 'spring-lantern-walk':'spring-lantern-walk.ogg',
    synth:'classic-synth.ogg', 'afterglow-cafe':'afterglow-cafe.ogg', 'silent-horizon':'silent-horizon.ogg', 'starlit-train':'starlit-train.ogg'
});

let lofiVinylSource = null;
let lofiVinylGain = null;

// 8-Bar Progresi Akor Anime Chillhop + Nada Bass + Skala Melodi
const ANIME_LOFI_PROGRESSION = [
    { bass: 87.31,  chords: [174.61, 220.00, 261.63, 329.63, 392.00], melody: [523.25, 0, 659.25, 587.33, 523.25, 440.00, 0, 392.00] }, // Fmaj9
    { bass: 82.41,  chords: [164.81, 196.00, 246.94, 293.66, 392.00], melody: [493.88, 587.33, 0, 493.88, 440.00, 392.00, 329.63, 0] }, // Em7
    { bass: 110.00, chords: [220.00, 261.63, 329.63, 392.00, 493.88], melody: [659.25, 0, 587.33, 523.25, 493.88, 523.25, 0, 440.00] }, // Am9
    { bass: 73.42,  chords: [146.83, 174.61, 220.00, 261.63, 329.63], melody: [392.00, 440.00, 523.25, 0, 440.00, 392.00, 349.23, 0] }, // Dm9
    { bass: 98.00,  chords: [196.00, 246.94, 293.66, 349.23, 440.00], melody: [587.33, 0, 523.25, 493.88, 440.00, 392.00, 440.00, 0] }, // G13
    { bass: 65.41,  chords: [130.81, 164.81, 196.00, 246.94, 293.66], melody: [523.25, 493.88, 392.00, 0, 329.63, 392.00, 440.00, 0] }, // Cmaj9
    { bass: 123.47, chords: [246.94, 293.66, 349.23, 440.00],         melody: [587.33, 0, 523.25, 493.88, 440.00, 0, 392.00, 440.00] }, // Bm7b5
    { bass: 82.41,  chords: [164.81, 207.65, 246.94, 293.66, 392.00], melody: [493.88, 523.25, 587.33, 659.25, 587.33, 493.88, 0, 0] }  // E7#9
];





















// ==========================================
// 15. ANDROID HOME SCREEN WIDGET SYNC BRIDGE
// ==========================================


// Auto-cek pergantian hari & paksa sinkron widget saat aplikasi dibuka kembali dari background
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        checkRealDayRollover();
        syncAndroidHomeWidget();
        v97RefreshFreezeClock();
    }
});
window.addEventListener('pageshow', () => {
    checkRealDayRollover();
    syncAndroidHomeWidget();
});
window.addEventListener('focus', () => {
    checkRealDayRollover();
    syncAndroidHomeWidget();
});

// Cek pergantian hari & update sisa waktu Relic tiap 30 detik
setInterval(() => {
    checkRealDayRollover();
    const shopTab = document.getElementById('tab-shop');
    if (!document.hidden && shopTab && !shopTab.classList.contains('hidden') && typeof renderArmory === 'function') {
        renderArmory();
        v97RefreshFreezeClock();
    }
}, 30000);

applySavedFontSettings();
syncAndroidHomeWidget();
setTimeout(syncAndroidHomeWidget, 800);


// ==========================================
// MODULE BLOCK 3
// ==========================================

let isSplashUnlocking = false;
let fpHoldTimer = null;
let fpVibrateInterval = null;
let fpNativeScanActive = false;
let fpAudioCtx = null;

// ==========================================
// AUTO FANTASY AMBIENT BGM (SPLASH SCREEN ONLY)
// ==========================================
let splashBgmInterval = null;
let splashBgmMasterGain = null;
let isSplashBgmPlaying = false;
let isStartingSplashBgm = false;

// Original offline audio, played through HTMLAudioElement to avoid oscillator clipping.
let rpgSplashAudio = null;
let fpForeground=true, fpNativeForeground=true, fpFade=null, fpRetry=null, fpPlayGeneration=0;

window.rpgFingerprintLifecycle=function(active,native=false){if(native)fpNativeForeground=!!active;else fpForeground=!!active;if(!active){clearFingerprintHoldTimers();stopAutoSplashFantasyBGM(false);if(fpAudioCtx){try{fpAudioCtx.close().catch(()=>{});}catch(_){}fpAudioCtx=null;}if(!isSplashUnlocking)setFingerprintFeedback('[ FINGERPRINT ]','', '#67e8f9',false);}else if(fpCanPlay())initSplashBgmAutoplay();};

// Native haptics first: Android WebView does not reliably implement navigator.vibrate.
// The preference is opt-out, and is safe to use even before Settings is opened.




let fpScanSound = null;

document.addEventListener('visibilitychange',()=>window.rpgFingerprintLifecycle(!document.hidden));
window.addEventListener('pagehide',()=>window.rpgFingerprintLifecycle(false));
window.addEventListener('pageshow',()=>window.rpgFingerprintLifecycle(true));
window.addEventListener('blur',cancelFingerprintHold);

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
installApplicationLocalization();

try { if (typeof SoundFX !== 'undefined') SoundFX.primeCombatClips(); } catch (_) {}

const TUTORIAL_STORAGE_KEY = 'sysrpg_tutorial_v2';

// =========================================================
// SISTEM TUTORIAL MANDIRI (ANTI-GAGAL & MULTI-BAHASA)
// =========================================================
window.TUTORIAL_STORAGE_KEY = 'sysrpg_tutorial_v2';

installTutorial();
// ==========================================

// ==========================================
// 18. DUNGEON FLASHCARD STUDY MODULE (EN & JP)
// ==========================================
const FLASHCARD_STORAGE_KEY = 'system_rpg_flashcards_v1';

const FC_I18N_MAP = {
    id: {
        subtab_focus: 'Focus Raid & Grimoire',
        subtab_flashcard: 'Hunter Academy',
        fc_title: 'FLASHCARD ARENA',
        fc_btn_add: 'Kartu Baru',
        fc_filter_all: 'Semua Kartu',
        fc_filter_queue: 'Antrean Sesi',
        fc_filter_mastered: 'Sudah Ingat',
        fc_filter_review: 'Perlu Diulang',
        fc_filter_custom: 'Kartu Custom',
        fc_stat_queue: 'Sisa Antrean',
        fc_stat_mastered: 'Dikuasai',
        fc_stat_repeats: 'Pengulangan',
        fc_btn_edit: 'Edit',
        fc_tap_hint: 'Ketuk kartu untuk melihat arti',
        fc_meaning_lbl: 'ARTI (BAHASA INDONESIA)',
        fc_rate_hint: 'Pilih tingkat ingatan di bawah',
        fc_rate_easy: 'Mudah',
        fc_rate_easy_sub: '7 hari+',
        fc_rate_forgot: 'Lupa',
        fc_rate_forgot_sub: '1 hari',
        fc_rate_dont: 'Tidak Tahu',
        fc_rate_dont_sub: '10 menit',
        fc_rate_remember: 'Ingat',
        fc_rate_remember_sub: '3 hari+',
        fc_btn_restart_session: 'Muat Review Jatuh Tempo',
        fc_free_practice: 'Latihan Bebas (Acak)',
        fc_due_info: 'Kartu yang sudah dijadwalkan muncul lagi saat waktunya tiba.',
        fc_next_due: 'Review berikutnya',
        fc_no_due: 'Belum ada kartu jatuh tempo. Coba lagi nanti atau gunakan Latihan Bebas.',
        fc_form_lang: 'Deck Bahasa',
        fc_form_word: 'Kata / Frasa',
        fc_form_romaji: 'Romaji (Wajib untuk Bahasa Jepang)',
        fc_form_meaning: 'Arti (Bahasa Indonesia)',
        fc_btn_cancel: 'Batal',
        fc_btn_save: 'Simpan Kartu',
        fc_search_ph: 'Cari kata, romaji, atau arti...',
        fc_status_mastered: 'INGAT',
        fc_status_review: 'DIULANG',
        fc_status_new: 'BARU',
        fc_status_custom: 'CUSTOM',
        fc_repeat_prefix: 'Ulang',
        fc_modal_add: '🃏 TAMBAH FLASHCARD',
        fc_modal_edit: '✏️ EDIT FLASHCARD',
        fc_toast_saved: '🃏 Flashcard baru ditambahkan!',
        fc_toast_updated: '✏️ Kartu diperbarui!',
        fc_reset_title: 'SYSTEM WARNING // RESET DECK',
        fc_reset_body: 'Reset seluruh progres hafalan & kembalikan deck',
        fc_reset_suffix: 'ke bawaan awal?',
        fc_reset_cancel: 'BATAL',
        fc_reset_confirm: 'YA, RESET'
    },
    en: {
        subtab_focus: 'Focus Raid & Grimoire',
        subtab_flashcard: 'Hunter Academy',
        fc_title: 'FLASHCARD ARENA',
        fc_btn_add: 'New Card',
        fc_filter_all: 'All Cards',
        fc_filter_queue: 'Session Queue',
        fc_filter_mastered: 'Remembered',
        fc_filter_review: 'Needs Review',
        fc_filter_custom: 'Custom Cards',
        fc_stat_queue: 'Queue Left',
        fc_stat_mastered: 'Mastered',
        fc_stat_repeats: 'Repeats',
        fc_btn_edit: 'Edit',
        fc_tap_hint: 'Tap card to reveal meaning',
        fc_meaning_lbl: 'MEANING (INDONESIAN)',
        fc_rate_hint: 'Select your recall level below',
        fc_rate_easy: 'Easy',
        fc_rate_easy_sub: '7+ days',
        fc_rate_forgot: 'Forgot',
        fc_rate_forgot_sub: '1 day',
        fc_rate_dont: 'No Idea',
        fc_rate_dont_sub: '10 minutes',
        fc_rate_remember: 'Remember',
        fc_rate_remember_sub: '3+ days',
        fc_btn_restart_session: 'Load Due Reviews',
        fc_free_practice: 'Free Practice (Shuffle)',
        fc_due_info: 'Scheduled cards will return when their review time arrives.',
        fc_next_due: 'Next review',
        fc_no_due: 'No cards are due yet. Come back later or use Free Practice.',
        fc_form_lang: 'Language Deck',
        fc_form_word: 'Word / Phrase',
        fc_form_romaji: 'Romaji (Required for Japanese)',
        fc_form_meaning: 'Meaning (Indonesian)',
        fc_btn_cancel: 'Cancel',
        fc_btn_save: 'Save Card',
        fc_search_ph: 'Search word, romaji, or meaning...',
        fc_status_mastered: 'MASTERED',
        fc_status_review: 'REVIEW',
        fc_status_new: 'NEW',
        fc_status_custom: 'CUSTOM',
        fc_repeat_prefix: 'Repeat',
        fc_modal_add: '🃏 ADD FLASHCARD',
        fc_modal_edit: '✏️ EDIT FLASHCARD',
        fc_toast_saved: '🃏 New flashcard added!',
        fc_toast_updated: '✏️ Card updated!',
        fc_reset_title: 'SYSTEM WARNING // RESET DECK',
        fc_reset_body: 'Reset all memorization progress and restore the deck',
        fc_reset_suffix: 'to its default state?',
        fc_reset_cancel: 'CANCEL',
        fc_reset_confirm: 'YES, RESET'
    },
    ja: {
        subtab_focus: '集中レイド & 魔導書',
        subtab_flashcard: 'ハンターアカデミー',
        fc_title: 'フラッシュカードアリーナ',
        fc_btn_add: '新規カード',
        fc_filter_all: 'すべてのカード',
        fc_filter_queue: '学習キュー',
        fc_filter_mastered: '習得済み',
        fc_filter_review: '復習が必要',
        fc_filter_custom: 'カスタムカード',
        fc_stat_queue: '残りキュー',
        fc_stat_mastered: '習得数',
        fc_stat_repeats: '反復回数',
        fc_btn_edit: '編集',
        fc_tap_hint: 'タップして意味を表示',
        fc_meaning_lbl: '意味（インドネシア語）',
        fc_rate_hint: '記憶度を選択してください',
        fc_rate_easy: '簡単',
        fc_rate_easy_sub: '7日以上',
        fc_rate_forgot: '忘れた',
        fc_rate_forgot_sub: '1日後',
        fc_rate_dont: 'わからない',
        fc_rate_dont_sub: '10分後',
        fc_rate_remember: '覚えた',
        fc_rate_remember_sub: '3日以上',
        fc_btn_restart_session: '復習カードを読み込む',
        fc_free_practice: '自由練習（シャッフル）',
        fc_due_info: '復習カードは次の予定時刻になると表示されます。',
        fc_next_due: '次の復習',
        fc_no_due: '復習期限のカードはありません。後で戻るか自由練習を選んでください。',
        fc_form_lang: '言語デッキ',
        fc_form_word: '単語・フレーズ',
        fc_form_romaji: 'ローマ字（日本語は必須）',
        fc_form_meaning: '意味（インドネシア語）',
        fc_btn_cancel: 'キャンセル',
        fc_btn_save: '保存する',
        fc_search_ph: '単語・ローマ字・意味を検索...',
        fc_status_mastered: '習得済み',
        fc_status_review: '復習',
        fc_status_new: '新規',
        fc_status_custom: 'カスタム',
        fc_repeat_prefix: '復習',
        fc_modal_add: '🃏 単語カードを追加',
        fc_modal_edit: '✏️ 単語カードを編集',
        fc_toast_saved: '🃏 新しい単語カードを追加しました！',
        fc_toast_updated: '✏️ カードを更新しました！',
        fc_reset_title: 'システム警告 // デッキをリセット',
        fc_reset_body: '暗記の進捗をすべてリセットし、デッキを',
        fc_reset_suffix: '初期状態に戻しますか？',
        fc_reset_cancel: 'キャンセル',
        fc_reset_confirm: 'リセットする'
    }
};

let flashcardState = {
    activeDeck: 'en',
    decks: { en: [], jp: [] },
    queues: { en: [], jp: [] },
    sessionRepeats: { en: 0, jp: 0 },
    isFlipped: false
};













// Deterministic due-time rules. Date.now() is only read for scheduling, never for rewards.
const FC_DAY_MS = 86400000;
const FC_TEN_MIN_MS = 600000;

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

// Mini-HUD inside full-screen Library/Journal. Never duplicates the underlying
// controls or creates a new currency balance; it only mirrors saved gameState.




// SYSTEM RPG V6 Refined additions. Separate namespaces preserve legacy save data.

const V6 = createKnowledgeArchive();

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
(function () {
 'use strict';
 const FORMAT='system-rpg-v6-backup', MAIN='system_rpg_productivity_offline_v2';
 const EXTRA=['system_rpg_writing_appearance_v1','system_rpg_notes_v1','system_rpg_flashcards_v1','sysrpg_tutorial_v2','system_rpg_lang','sysrpg_zoom_key','sysrpg_ffam_key','system_rpg_v6_journal','system_rpg_v85_journal_drafts','system_rpg_v6_journal_rewards','system_rpg_v6_library','system_rpg_v6_read_rewards'];
 const SLOT_PREFIX='system_rpg_manual_save_slot_v2_';
 let manualBackupBusy=false;
 const MAX_BACKUP_BYTES=100*1024*1024;
 async function completeBackup(includePdfFiles=false){
   const obj=readBackup();
   if(!window.V85Journal?.backupPhotos)throw Error(v6Text('Modul foto belum siap. Coba lagi.','Photo module not ready. Try again.','写真モジュールの準備ができていません。'));
   obj.journalMedia=await window.V85Journal.backupPhotos(obj.storage);
   obj.grimoireMedia=await grimoireCaptureBackup(includePdfFiles,MAX_BACKUP_BYTES-new Blob([JSON.stringify(obj)]).size);
   const raw=JSON.stringify(obj);
   if(new Blob([raw]).size>MAX_BACKUP_BYTES)throw Error(v6Text('Cadangan melebihi 100 MB. Ekspor foto per bulan dari Kenangan.','Backup exceeds 100 MB. Export photos by month from Memories.','100 MBを超えています。思い出から月ごとに書き出してください。'));
   return {obj,raw};
 }
 const css='background:#071827;color:#e2e8f0;border:1px solid #155e75;border-radius:12px;padding:14px;';
 const btn='border:1px solid #0891b2;border-radius:8px;background:#083344;color:#a5f3fc;padding:10px;font-weight:700;cursor:pointer;';
 function valid(s){return s&&typeof s==='object'&&!Array.isArray(s)&&s.player&&typeof s.player==='object'&&Array.isArray(s.quests)&&s.quests.every(q=>q&&typeof q==='object'&&q.id!=null);}
 function readBackup(){
   // saveState() is the game's existing persistence mechanism; do not recalculate penalties.
   if(typeof saveState==='function'&&saveState()!==true)throw Error('Save failed; export cancelled.');
   const raw=V84History.read(MAIN);
   if(!raw||!valid(JSON.parse(raw))) throw Error('Progres tidak valid; backup tidak dibuat.');
   const backupState=JSON.parse(raw);delete backupState.v88Dungeon;const storage={[MAIN]:JSON.stringify(backupState)};EXTRA.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){if(k==='system_rpg_notes_v1')window.RPGUnified.validateNotes(JSON.parse(v));storage[k]=v;}});
   return {format:FORMAT,version:1,createdAt:new Date().toISOString(),storage};
 }
 function parseBackup(obj){
   if(!obj||obj.format!==FORMAT||obj.version!==1||!obj.storage||typeof obj.storage!=='object'||Array.isArray(obj.storage))throw Error('Format backup tidak dikenali.');
   const raw=obj.storage[MAIN];if(typeof raw!=='string')throw Error('Backup tidak berisi progres.');
   const state=JSON.parse(raw);if(!valid(state)||!V84History.validRaw(raw))throw Error(v6Text('Struktur Quest, Hunter, atau arsip tidak valid.','Invalid Quest, Hunter, or archive data.','クエスト、ハンター、または記録データが無効です。'));
   for(const k of EXTRA)if(Object.hasOwn(obj.storage,k)&&typeof obj.storage[k]!=='string')throw Error('Data tambahan rusak: '+k);
   if(Object.hasOwn(obj.storage,'system_rpg_notes_v1'))window.RPGUnified.validateNotes(JSON.parse(obj.storage.system_rpg_notes_v1));
   if(Object.hasOwn(obj,'journalMedia')&&(!obj.journalMedia||typeof obj.journalMedia!=='object'||Array.isArray(obj.journalMedia)))throw Error('Invalid journal media');
   if(Object.hasOwn(obj,'grimoireMedia'))grimoireBackupValidate(obj.grimoireMedia);
   return {raw,state};
 }
 function modal(title,render){
   document.getElementById('sysrpg-save-overlay')?.remove();
   const overlay=document.createElement('div');overlay.id='sysrpg-save-overlay';overlay.className='modal-backdrop';
   overlay.setAttribute('aria-labelledby','sysrpg-save-title');
   const panel=document.createElement('section');panel.className='r3-surface ma-save-panel';
   const h=document.createElement('h2');h.id='sysrpg-save-title';h.textContent=title;panel.appendChild(h);
   const body=document.createElement('div');body.style.cssText='display:grid;gap:10px;';panel.appendChild(body);
   const close=document.createElement('button');close.dataset.r3Dismiss='';close.textContent=v6Text('TUTUP','CLOSE','閉じる');close.style.cssText=btn+'margin-top:14px;width:100%;';close.onclick=()=>overlay.remove();panel.appendChild(close);
   overlay.appendChild(panel);document.body.appendChild(overlay);render(body,()=>overlay.remove());
 }
 function line(body,text){const el=document.createElement('div');el.textContent=text;el.style.cssText='font-size:12px;line-height:1.5;color:#cbd5e1;';body.appendChild(el);return el;}
 function action(body,text,handler){const b=document.createElement('button');b.textContent=text;b.style.cssText=btn+'width:100%;text-align:left;';b.onclick=handler;body.appendChild(b);return b;}
 function notice(title,text){modal(title,(b)=>line(b,text));}
 function slot(i){try{let s=localStorage.getItem(SLOT_PREFIX+i);if(!s)return null;if(s===V84History.marker){s=window.AndroidBridge?.loadV84Slot?.(i);if(!s)throw Error('Slot unavailable');}const obj=JSON.parse(s);const {state}=parseBackup(obj);return {obj,state};}catch(_){return {invalid:true};}}
 function writeSlot(i,raw){const key=SLOT_PREFIX+i,old=localStorage.getItem(key);if(old!==V84History.marker){try{localStorage.setItem(key,raw);return;}catch(e){if(!window.AndroidBridge?.saveV84Slot)throw e;}}if(window.AndroidBridge?.saveV84Slot?.(i,raw)!==true)throw Error('Slot save failed');if(old!==V84History.marker)localStorage.setItem(key,V84History.marker);}
 function desc(s){if(!s)return 'KOSONG';if(s.invalid)return 'DATA RUSAK — jangan digunakan';return `${new Date(s.obj.createdAt).toLocaleString('id-ID')} · ${String(s.state.player.name||'Hunter').slice(0,30)} · ${s.state.quests.length} Quest`;}
 function confirmScreen(title,info,onYes){modal(title,(b,close)=>{line(b,info);action(b,v6Text('YA, LANJUTKAN','YES, CONTINUE','はい、続ける'),()=>{close();onYes();});action(b,v6Text('BATAL','CANCEL','キャンセル'),close);});}
 function restore(obj){
   if(isDungeonRunning||gameState.v88Dungeon){notice('DUNGEON',v6Text('Selesaikan atau batalkan Dungeon sebelum Load.','Finish or cancel Dungeon before loading.','ロード前にダンジョンを完了または中止してください。'));return;}
   let checked;try{checked=parseBackup(obj);}catch(e){notice('LOAD GAGAL',e.message);return;}
   const name=String(checked.state.player.name||'Hunter').slice(0,50);
   confirmScreen('KONFIRMASI LOAD GAME',`Hunter: ${name} · ${checked.state.quests.length} Quest. Progres aktif akan diganti dengan backup ${new Date(obj.createdAt).toLocaleString('id-ID')}. ${Object.hasOwn(obj,'journalMedia')?'':v6Text('Cadangan lama ini tidak menyertakan file foto.','This older backup does not include photo files.','このバックアップには写真ファイルが含まれていません。')} ${Object.hasOwn(obj,'grimoireMedia')?v6Text('Data PDF yang cocok dipulihkan; buku lain tetap ada. Buka ulang PDF asli jika file belum tersedia.','Matching PDF data will be restored; other books remain. Reopen original PDFs if files are missing.','一致するPDF情報を復元します。他の本は残ります。ファイルがない場合は元のPDFを開き直してください。'):''}`,async()=>{
     if(isDungeonRunning||gameState.v88Dungeon){notice('DUNGEON',v6Text('Selesaikan Dungeon dahulu.','Finish Dungeon first.','先にダンジョンを完了してください。'));return;}
     if(manualBackupBusy)return;manualBackupBusy=true;
     const keys=EXTRA;const old={};let undoReader=null;
     try{
       if(Object.hasOwn(obj,'journalMedia')){
         if(!window.V85Journal?.restorePhotos)throw Error('Photo module not ready');
         await window.V85Journal.restorePhotos(obj.storage,obj.journalMedia);
       }
       if(Object.hasOwn(obj,'grimoireMedia'))undoReader=await grimoireRestoreBackup(obj.grimoireMedia);
       if(isDungeonRunning||gameState.v88Dungeon)throw Error('Dungeon is running');
       keys.forEach(k=>old[k]=localStorage.getItem(k));
       EXTRA.forEach(k=>{if(Object.hasOwn(obj.storage,k))localStorage.setItem(k,obj.storage[k]);});
       const mode=V84History.write(MAIN,checked.raw,true);
       if(mode==='local'){try{window.AndroidBridge?.saveAutoBackup?.(checked.raw);}catch(_){} }
       // Reload immediately: no timer may overwrite the restored state with the old in-memory game.
       window.location.reload();
     }catch(e){keys.forEach(k=>{if(!Object.hasOwn(old,k))return;try{if(old[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[k]);}catch(_){}});let rollbackError='';if(undoReader)try{await undoReader();}catch(err){rollbackError=' / PDF rollback: '+err.message;}notice('LOAD GAGAL','Penyimpanan tidak berhasil: '+e.message+rollbackError);}finally{manualBackupBusy=false;}
   });
 }
 function deleteSlotCopy(n){
   if(manualBackupBusy)throw Error(v6Text('Tunggu proses cadangan selesai.','A backup operation is in progress.','バックアップ処理中です。'));
   const key=SLOT_PREFIX+n,old=localStorage.getItem(key);
   if(old===null)throw Error(v6Text('Slot kosong.','Slot is empty.','スロットは空です。'));
   if(old===V84History.marker&&window.AndroidBridge?.deleteV871Slot?.(n)!==true)throw Error(v6Text('Penghapusan slot native gagal. Pastikan APK terbaru terpasang.','Native slot deletion failed. Install the updated APK.','ネイティブスロットの削除に失敗しました。最新版をインストールしてください。'));
   localStorage.removeItem(key);if(localStorage.getItem(key)!==null)throw Error(v6Text('Slot gagal dikosongkan.','Slot could not be cleared.','スロットを空にできませんでした。'));
 }
 window.sysrpgOpenSaveCenter=function(feedback=''){modal('🛡️ HUNTER SAVE GAME',(b)=>{
   line(b,v6Text('Pilih slot untuk menyimpan progres saat ini.','Choose a slot to save your current progress.','現在の進行状況を保存するスロットを選択してください。'));
   if(feedback){const f=line(b,feedback);f.style.color='#86efac';f.setAttribute('role','status');}
   for(let n=1;n<=3;n++){
     const s=slot(n),card=document.createElement('div');card.style.cssText='display:grid;gap:7px;min-width:0;border:1px solid #155e75;border-radius:8px;padding:9px;';b.appendChild(card);
     line(card,`SLOT ${n} · ${s?desc(s):v6Text('KOSONG','EMPTY','空き')}`).style.overflowWrap='anywhere';
     const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:'+ (s?'minmax(0,1fr) auto':'minmax(0,1fr)')+';gap:7px;';card.appendChild(row);
     const save=action(row,s?v6Text('💾 Timpa','💾 Overwrite','💾 上書き'):v6Text('💾 Simpan','💾 Save','💾 保存'),()=>{
       const doSave=async()=>{if(manualBackupBusy)return;manualBackupBusy=true;try{const {raw}=await completeBackup();writeSlot(n,raw);window.sysrpgOpenSaveCenter(v6Text('Progres tersimpan di Slot ','Progress saved in Slot ','保存しました：スロット ')+n);}catch(e){notice(v6Text('SAVE GAGAL','SAVE FAILED','保存失敗'),e.message);}finally{manualBackupBusy=false;}};
       if(s)confirmScreen(v6Text('TIMPA SLOT ','OVERWRITE SLOT ','上書き：スロット ')+n,v6Text('Cadangan lama di slot ini akan diganti. Lanjutkan?','Replace the previous copy in this slot?','このスロットの以前のデータを上書きしますか？'),doSave);else doSave();
     });save.style.textAlign='center';
     if(s){const del=action(row,v6Text('🗑 Hapus','🗑 Delete','🗑 削除'),()=>{
       confirmScreen(v6Text('HAPUS SLOT ','DELETE SLOT ','スロット削除 ')+n,v6Text('Hanya salinan pada slot ini yang dihapus. Progres aktif dan backup lain tetap aman.','Only this slot copy is deleted. Active progress and other backups remain intact.','このスロットのコピーのみ削除します。現在の進行状況と他のバックアップは保持されます。'),()=>{
         try{deleteSlotCopy(n);window.sysrpgOpenSaveCenter(v6Text('Slot berhasil dikosongkan: ','Slot cleared: ','スロットを削除しました：')+n);}catch(e){notice(v6Text('HAPUS GAGAL','DELETE FAILED','削除失敗'),e.message);}
       });});del.classList.add('v871-danger');del.style.textAlign='center';del.setAttribute('aria-label',v6Text('Hapus Slot ','Delete Slot ','スロット削除 ')+n);}
   }
   line(b,v6Text('Save Slot, ekspor JSON, dan backup otomatis menyertakan foto jurnal serta metadata PDF. File PDF asli opsional pada ekspor manual. Slot lokal hilang jika data aplikasi dibersihkan.','Save slots, JSON exports and automatic backups include journal photos and PDF metadata. Original PDFs are optional for manual export. Local slots are lost if app data is cleared.','保存スロット、JSON、自動バックアップには日記の写真とPDF情報が含まれます。元のPDFは手動出力で選択できます。アプリデータを消去するとスロットも消えます。'));
 });};
 window.sysrpgOpenLoadCenter=function(){modal('📂 HUNTER LOAD GAME',(b)=>{
   line(b,'Pilih slot yang ingin dipulihkan. Tidak perlu mencari file di Drive.');
   for(let i=1;i<=3;i++){const s=slot(i);const button=action(b,`SLOT ${i} · ${desc(s)}`,()=>{if(s&&!s.invalid)restore(s.obj);});if(!s||s.invalid){button.disabled=true;button.style.opacity='.45';}}
   line(b,v6Text('Untuk file JSON, gunakan Pulihkan backup di Settings.','For JSON files, use Restore Backup in Settings.','JSONファイルは設定のバックアップ復元から読み込めます。'));
 });};
 let autoTimer=null,autoRunning=false,autoAgain=false,autoForce=false,autoPhotoSignature=null,autoPhotoCache=null;
 window.v91AutoBackup=function(raw,force=false){if(!window.AndroidBridge?.autoBackupEnabled?.())return;autoForce=autoForce||force;if(autoRunning){autoAgain=true;return;}if(autoTimer!==null){if(!force)return;clearTimeout(autoTimer);}autoTimer=setTimeout(runAutoBackup,force?0:1500);};
 async function runAutoBackup(){autoTimer=null;const bridge=window.AndroidBridge;if(!bridge?.autoBackupEnabled?.())return;autoRunning=true;const force=autoForce;autoForce=false;try{const raw=V84History.read(MAIN);if(!raw||!V84History.validRaw(raw))return;const state=JSON.parse(raw);if(!valid(state))return;delete state.v88Dungeon;const storage={[MAIN]:JSON.stringify(state)};EXTRA.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){if(k==='system_rpg_notes_v1')window.RPGUnified.validateNotes(JSON.parse(v));storage[k]=v;}});const grimoireMedia=await grimoireCaptureBackup(false);const stable=JSON.stringify({storage,grimoireMedia});if(!force&&stable===window.v91LastBackup)return;const ids=window.V85Journal.backupPhotoIds(storage),sig=JSON.stringify([...ids].sort());if(sig!==autoPhotoSignature||!autoPhotoCache){autoPhotoCache=await window.V85Journal.backupPhotos(storage);autoPhotoSignature=sig;}const payload=JSON.stringify({format:FORMAT,version:1,createdAt:new Date().toISOString(),storage,journalMedia:autoPhotoCache,grimoireMedia});if(new Blob([payload]).size>MAX_BACKUP_BYTES)throw Error('Backup exceeds 100 MB');if(!bridge.autoBackupEnabled?.())return;if(!bridge.queueExternalBackup(payload,force))throw Error('Backup queue rejected');window.v91LastBackup=stable;window.v91PhotoBackupError='';}catch(e){window.v91PhotoBackupError=v6Text('Backup foto gagal. Periksa ruang dan akses folder.','Photo backup failed. Check storage and folder access.','写真のバックアップに失敗しました。空き容量とフォルダ権限を確認してください。');console.warn('Auto backup:',e);window.v91LastBackup=null;}finally{autoRunning=false;if(autoAgain||autoForce){autoAgain=false;window.v91AutoBackup(null,autoForce);}window.v91RefreshControls();}}
 window.v91ChooseBackup=async function(){SoundFX.playClick();if(!await SystemDialog.ask(v6Text('Folder cadangan menyimpan Journal dan Treasury tanpa enkripsi. Pilih folder privat milikmu. Lanjut?','Backups include unencrypted Journal and Treasury. Choose a private folder. Continue?','バックアップには暗号化されていない日記・家計が含まれます。個人用フォルダを選びますか？')))return;window.AndroidBridge?.chooseExternalBackup?.();};
 window.v91DisableBackup=function(){window.AndroidBridge?.disableExternalBackup?.();const pdf=document.getElementById("pdf-auto-backup-status");if(pdf)pdf.textContent="";window.v91RefreshControls();};
 window.v91BackupNow=function(){SoundFX.playClick();window.v91AutoBackup(V84History.read(MAIN),true);window.schedulePdfLibraryBackup?.();};
 window.v91RefreshControls=function(){const pdfLabel=document.getElementById('sysrpg-backup-pdf-label'),pdfNote=document.getElementById('sysrpg-backup-pdf-note');if(pdfLabel)pdfLabel.textContent=v6Text('Sertakan file PDF asli','Include original PDF files','元のPDFファイルを含める');if(pdfNote)pdfNote.textContent=v6Text('Progres, bookmark dan data buku selalu ikut. Opsi PDF asli untuk ekspor JSON manual. Backup otomatis Android juga menyalin PDF ke folder PDF Library. Maks. JSON 100 MB.','Reading progress, bookmarks and book data are always included. Original PDFs are optional for manual JSON export. Android automatic backup also copies PDFs to the PDF Library folder. JSON max. 100 MB.','読書進捗・しおり・本の情報は常に保存されます。元のPDFは手動JSON出力で選択できます。Android自動バックアップはPDF Libraryフォルダにもコピーします。JSONは最大100 MB。');window.dailyBackupRefresh?.();
 const label=document.getElementById('v91-timer-label');if(label)label.textContent=v6Text('Sleep Timer','Sleep Timer','スリープタイマー');const sel=document.getElementById('v91-timer');if(sel){const n=v91LofiLimit();if(![...sel.options].some(o=>o.value===String(n))){const o=new Option(`${n/60} min`,String(n));o.dataset.custom='1';sel.querySelector('[data-custom]')?.remove();sel.add(o);}if(sel.value!=='custom')sel.value=String(n);}
 const fade=document.getElementById('v94-fade');if(fade)fade.checked=v94FadeEnabled();};
 window.v91BackupSelected=function(){window.schedulePdfLibraryBackup?.();window.v91LastBackup=null;autoPhotoSignature=null;autoPhotoCache=null;try{window.v91AutoBackup(V84History.read(MAIN),true);}catch(_){}window.v91RefreshControls();};
 function v91BackupTick(){try{window.v91RefreshControls();if(window.AndroidBridge?.autoBackupEnabled?.()){const status=window.AndroidBridge.externalBackupStatus?.()||'';if(status.includes('ERROR'))window.v91LastBackup=null;window.v91AutoBackup(V84History.read(MAIN));}}catch(_){}}
 setTimeout(v91BackupTick,1000);setInterval(v91BackupTick,30000);window.addEventListener('system-language-changed',window.v91RefreshControls);document.addEventListener('visibilitychange',()=>{if(!document.hidden)v91BackupTick();});
 window.sysrpgExportBackup=async function(){
   if(manualBackupBusy)return;manualBackupBusy=true;
   try{const {raw:json}=await completeBackup(document.getElementById('sysrpg-backup-pdf-files')?.checked===true),filename='SYSTEM_RPG_Backup_'+new Date().toISOString().slice(0,10)+'.json';
     if(window.AndroidBridge?.exportV84Backup){if(window.AndroidBridge.exportV84Backup(json,filename,v6UiLang())!==true)throw Error(v6Text('Ekspor tidak dapat dimulai.','Export could not start.','エクスポートを開始できません。'));notice(v6Text('EXPORT DIMULAI','EXPORT STARTED','エクスポート開始'),v6Text('Pilih lokasi penyimpanan JSON. Hasil akan dikonfirmasi oleh Android.','Choose where to save the JSON. Android will confirm the result.','JSONの保存先を選択してください。結果はAndroidで通知されます。'));return;}
     const blob=new Blob([json],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
     notice('EXPORT DIMULAI','Permintaan penyimpanan JSON sudah dikirim. Periksa folder Download atau lokasi yang dipilih; ekspor belum dapat dipastikan berhasil dari dalam WebView.');
   }catch(e){notice('EXPORT GAGAL',e.message);}finally{manualBackupBusy=false;}
 };
 window.sysrpgImportBackup=async function(event){const input=event?.target;const file=input?.files?.[0];if(!file)return;
   try{if(file.size>100*1024*1024)throw Error('File terlalu besar (maks. 100 MB).');const obj=JSON.parse(await file.text());if(obj?.format==='SYSTEM-RPG-JOURNAL-MEMORIES'){await window.V85Journal.importMemories(file);return;}parseBackup(obj);restore(obj);}catch(e){notice('IMPORT GAGAL',e.message);}finally{if(input)input.value='';}
 };
})();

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

/* V9.4.1: transactional, local theme preview; never write game data until Apply. */
var v941Draft;

window.addEventListener('system-language-changed',()=>{v941Localize();v941Message(v941Draft?v6Text('Pratinjau saja — belum disimpan.','Preview only — not saved.','プレビューのみ（未保存）。'):v6Text('Tema dan mode langsung diterapkan.','Theme and mode apply immediately.','テーマとモードはすぐに適用されます。'));});
document.addEventListener('DOMContentLoaded',()=>{v941Localize();v941ResetPreview(false);},{once:true});v941Localize();

document.getElementById('font-settings-modal')?.addEventListener('click',e=>{if(e.target.closest('.v941-setting-group>summary'))SoundFX.playClick();});

// Hunter Awakening: one-time full-screen identity registration (new profiles only).
window.showHunterRegistration=function(){
 if(!gameState.hunterRegistrationPending||document.getElementById('hunter-registration'))return;
 const host=document.createElement('section');host.id='hunter-registration';host.setAttribute('translate','no');
 host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-labelledby','hr-title');host.tabIndex=-1;
 host.innerHTML=`<div class="hr-panel"><div class="hr-system" data-hr="system"></div><div class="hr-identity"><svg viewBox="0 0 180 155" aria-hidden="true"><circle cx="90" cy="77" r="60" fill="none" stroke="currentColor" opacity=".35" stroke-dasharray="15 5"/><circle cx="90" cy="77" r="49" fill="none" stroke="currentColor" opacity=".2"/><path d="M47 43V29H61M119 29H133V43M47 111V125H61M119 125H133V111" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="90" cy="57" r="17" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M57 109V100Q57 81 90 81Q123 81 123 100V109Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="hr-scan" d="M43 76H137" stroke="currentColor" stroke-dasharray="4 4"/></svg><small data-hr="registration"></small><h2 id="hr-title" data-hr="welcome"></h2><p data-hr="tagline"></p></div><form class="hr-form"><label for="hr-name" data-hr="name"></label><input id="hr-name" required maxlength="50" autocomplete="off"><label for="hr-lang" data-hr="language"></label><select id="hr-lang"><option value="en">English</option><option value="id">Indonesia</option><option value="ja">日本語</option></select><button type="submit" id="hr-begin" disabled data-hr="begin"></button><p id="hr-error" role="alert"></p></form><small class="hr-system" data-hr="awaiting"></small></div>`;
 document.body.appendChild(host);window.R3Surfaces?.refresh();host.focus({preventScroll:true});const avatarDraft=window.R3Evolution?.registration(host);const input=host.querySelector('#hr-name'),select=host.querySelector('#hr-lang'),button=host.querySelector('#hr-begin'),err=host.querySelector('#hr-error');
 const words={en:['SYSTEM INITIALIZED','HUNTER REGISTRATION','Welcome, Hunter.','Your journey begins here.','Hunter Name','System Language','BEGIN ADVENTURE','AWAITING HUNTER IDENTITY','Enter your name','Save failed. Try again.'],id:['SISTEM AKTIF','REGISTRASI HUNTER','Selamat datang, Hunter.','Perjalananmu dimulai di sini.','Nama Hunter','Bahasa Sistem','MULAI PETUALANGAN','MENUNGGU IDENTITAS HUNTER','Masukkan namamu','Gagal menyimpan. Coba lagi.'],ja:['システム起動','ハンター登録','ようこそ、ハンター。','ここから君の旅が始まる。','ハンター名','システム言語','冒険を始める','ハンター情報を待機中','名前を入力','保存に失敗しました。再試行してください。']};
 const refresh=()=>{const w=words[select.value];['system','registration','welcome','tagline','name','language','begin','awaiting'].forEach((k,i)=>host.querySelector('[data-hr="'+k+'"]').textContent=w[i]);input.placeholder=w[8];avatarDraft?.refresh(select.value);};
 select.value=gameState.language||'en';if(!words[select.value])select.value='en';refresh();select.onchange=()=>{SoundFX.playClick();refresh();};input.oninput=()=>{button.disabled=!input.value.trim();};
 host.querySelector('form').onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name||button.disabled)return;button.disabled=true;const before=gameState.player.name,oldLang=gameState.language,undoAvatar=avatarDraft?.apply();gameState.player.name=name;gameState.language=select.value;delete gameState.hunterRegistrationPending;if(saveState()!==true){undoAvatar?.();gameState.player.name=before;gameState.language=oldLang;gameState.hunterRegistrationPending=true;err.textContent=words[select.value][9];button.disabled=false;return;}
 const oldQuiet=window.rpgQuietNavigation;window.rpgQuietNavigation=true;try{window.setAppLanguage?.(select.value,true);switchTab('status',true);renderAll();}finally{window.rpgQuietNavigation=oldQuiet;}
 host.replaceChildren();const done=document.createElement('div');done.className='hr-panel rc2-identity-done';const mark=document.createElement('div');mark.className='rc2-identity-check';mark.textContent='✓';const heading=document.createElement('h2');heading.id='hr-title';heading.textContent=v6Text('Identitas terdaftar','Identity Registered','登録完了');const welcome=document.createElement('p');welcome.textContent=v6Text('Selamat datang, ','Welcome, ','ようこそ、')+name;done.append(mark,heading,welcome);host.append(done);try{SoundFX.triggerHaptic('complete');SoundFX.playAcademyFeedback('done');}catch(_){}
 setTimeout(()=>{host.remove();window.R3Surfaces?.refresh();showPendingDailyReport();window.systemResumeFirstTutorial?.();},1000);};
};

// Automatic PDF library backup: Android SAF folder, separate from legacy JSON snapshots.
(function(){
 let pending=null,busy=false,again=false;const bridge=()=>window.AndroidBridge;
 const status=(text)=>{const el=document.getElementById('pdf-auto-backup-status');if(el)el.textContent=text;};
 const pause=()=>new Promise(r=>setTimeout(r,0));
 const toBase64=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
 window.schedulePdfLibraryBackup=function(){if(!bridge()?.pdfBackupInventory||!bridge().autoBackupEnabled?.())return;if(busy){again=true;return;}clearTimeout(pending);pending=setTimeout(sync,1200);};
 async function sync(){pending=null;if(busy||!bridge()?.autoBackupEnabled?.())return;const b=bridge();busy=true;try{const books=await grimoireRead('books'),raw=b.pdfBackupInventory();if(!raw)throw Error('folder');const inventory=JSON.parse(raw);let copied=0,missing=0;for(const meta of books){const prefix=b.pdfBackupPrefix(meta.key);if(inventory[prefix]===meta.size&&b.pdfBackupHas?.(meta.key,meta.size)===true)continue;const blob=await grimoireRead('files',meta.key);if(!(blob instanceof Blob)){missing++;continue;}if(inventory[prefix]===blob.size&&b.pdfBackupHas?.(meta.key,blob.size)===true)continue;status(v6Text('Menyalin PDF: ','Copying PDF: ','PDFをコピー中：')+meta.name);if(!b.pdfBackupBegin(meta.key,blob.size))throw Error('begin');try{for(let at=0;at<blob.size;at+=256*1024){if(!b.pdfBackupAppend(await toBase64(blob.slice(at,at+256*1024))))throw Error('append');await pause();}if(!b.pdfBackupFinish(meta.name))throw Error('finish');copied++;}finally{b.pdfBackupAbort();}}status(missing?v6Text('PDF tanpa file asli: ','PDFs missing original files: ','元のPDFなし：')+missing:v6Text('PDF Library tersinkronisasi · ','PDF Library synced · ','PDF Library同期済み · ')+new Date().toLocaleString());}
 catch(e){console.warn('PDF folder backup',e);status(v6Text('Backup PDF gagal. Periksa izin folder/ruang, lalu coba lagi.','PDF backup failed. Check folder permission/storage and retry.','PDFバックアップ失敗。フォルダ権限と空き容量を確認してください。'));}finally{busy=false;if(again){again=false;window.schedulePdfLibraryBackup();}}}
 window.readExternalPdfBackup=async function(meta){const b=bridge();if(!b?.pdfBackupReadBegin||!b.autoBackupEnabled?.()||!meta.size)return null;if(!b.pdfBackupReadBegin(meta.key,meta.size))return null;try{const chunks=[];let size=0;while(true){const data=b.pdfBackupReadChunk();if(data==='!ERROR')throw Error('PDF read failed');if(!data)break;const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));size+=bytes.length;if(size>meta.size)throw Error('PDF size mismatch');chunks.push(bytes);await pause();}if(size!==meta.size)throw Error('PDF size mismatch');const blob=new Blob(chunks,{type:'application/pdf'});if(!(await blob.slice(0,1024).text()).includes('%PDF-'))throw Error('Invalid PDF');return blob;}finally{b.pdfBackupReadClose();}};
 setTimeout(window.schedulePdfLibraryBackup,2500);setInterval(()=>{if(!document.hidden)window.schedulePdfLibraryBackup();},120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.schedulePdfLibraryBackup();});
})();


// Daily usability: single backup action, existing JSON/SAF implementations stay authoritative.
(function(){
 const E=id=>document.getElementById(id),T=(...a)=>v6Text(...a);
 const labels={title:['🛡️ BACKUP & RESTORE','🛡️ BACKUP & RESTORE','🛡️ バックアップと復元'],auto:['Backup otomatis','Automatic Backup','自動バックアップ'],last:['Backup terakhir berhasil','Last successful backup','最終バックアップ成功'],details:['Detail backup','Backup details','バックアップ詳細'],folder:['Folder backup','Backup folder','保存フォルダ'],nativeHint:['JSON + PDF Library','JSON + PDF Library','JSON + PDF Library'],now:['Backup sekarang','Backup Now','今すぐバックアップ'],destination:['Pilih tujuan backup','Choose backup destination','保存先を選択'],toFolder:['Perbarui folder backup otomatis','Update automatic backup folder','自動バックアップを更新'],export:['Ekspor JSON ke lokasi lain','Export JSON to another location','別の場所にJSONを出力'],cancel:['Batal','Cancel','キャンセル'],restore:['Pulihkan backup','Restore Backup','バックアップ復元'],slots:['Slot penyimpanan lokal','Local Save Slots','ローカルセーブスロット'],save:['Simpan Game','Save Game','セーブ'],load:['Muat Game','Load Game','ロード']};
 window.dailyBackupRefresh=function(){const bridge=window.AndroidBridge,box=E('v91-backup-box');if(!box)return;for(const el of document.querySelectorAll('#sysrpg-backup-settings [data-backup-label]')){const words=labels[el.dataset.backupLabel];if(words)el.textContent=T(...words);}
 const native=!!bridge?.chooseExternalBackup;let selected=false,access=false,folder='',last='',raw='';try{selected=!!bridge?.autoBackupEnabled?.();raw=bridge?.externalBackupStatus?.()||'';const d=JSON.parse(bridge?.externalBackupDetails?.()||'{}');access=selected&&(d.access??!raw.includes('ERROR (Folder permission lost)'));folder=d.folder||'';last=d.last||'';}catch(_){}
 box.hidden=!native;const toggle=E('daily-backup-switch');toggle.setAttribute('aria-checked',String(selected));toggle.setAttribute('aria-label',T(...labels.auto));
 const error=selected?(window.v91PhotoBackupError|| (raw.includes('ERROR')?T('Backup gagal. Periksa akses folder dan ruang penyimpanan.','Backup failed. Check folder access and available storage.','バックアップに失敗しました。フォルダ権限と空き容量を確認してください。'):'')):'';const state=E('daily-backup-state');state.dataset.state=error||selected&&!access?'error':selected?'active':'off';state.textContent=error||selected&&!access?T('Periksa backup','Check backup','バックアップを確認'):selected?T('Aktif','Active','有効'):T('Belum aktif','Not enabled','未設定');
 E('daily-backup-summary').hidden=!selected;E('daily-backup-folder').textContent=folder||'—';const stamp=(last||raw).match(/SYSTEM-RPG-(?:Alpha-)?auto-(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})(\d{2})_/);E('daily-backup-last').textContent=stamp?stamp[1]+' · '+stamp[2]+':'+stamp[3]+':'+stamp[4]:'—';E('v91-backup-status').textContent=error;E('v91-backup-status').hidden=!error;E('v91-backup-enable').textContent=selected?T('Ganti folder','Change folder','フォルダ変更'):T('Pilih folder','Choose folder','フォルダ選択');E('v91-backup-now').hidden=!native||!access;E('v91-backup-now').disabled=!access;
 };
 window.dailyBackupToggle=async function(){if(!window.AndroidBridge?.chooseExternalBackup)return;if(window.AndroidBridge.autoBackupEnabled?.()){if(await SystemDialog.ask(T('Nonaktifkan backup otomatis? File cadangan tidak dihapus.','Disable automatic backup? Existing backup files are kept.','自動バックアップを無効にしますか？既存のファイルは保持されます。')))window.v91DisableBackup();}else window.v91ChooseBackup();};
 window.dailyBackupOpen=function(force){const e=E('daily-backup-destinations');if(!e)return;e.hidden=typeof force==='boolean'?!force:!e.hidden;window.dailyBackupRefresh();};
 window.dailyBackupToFolder=function(){window.dailyBackupOpen(false);window.v91BackupNow();};
 window.dailyBackupExport=function(){window.dailyBackupOpen(false);window.sysrpgExportBackup();};
 window.dailyBackupRefresh();window.addEventListener('system-language-changed',window.dailyBackupRefresh);
})();

// Everyday Companion: shortcut requests stay in a modal Notes-only session.
(function(){let request=null,timer=null;
 function schedule(){if(!request||timer!==null||document.hidden)return;timer=setTimeout(()=>{timer=null;run();},250);}
 function run(){if(!request)return;if(document.hidden||!fpNativeForeground){schedule();return;}
  if(gameState.hunterRegistrationPending){document.documentElement.classList.remove('native-notes-entry');}
  if(gameState.hunterRegistrationPending||firstAlertPermissionPending()||document.getElementById('hunter-registration')){schedule();return;}
  // Do not dismiss unrelated dialogs or discard unsaved data in a warm session.
  if(document.querySelector('dialog[open]:not(#unified-notes)')||document.getElementById('sysrpg-save-overlay')||document.body.classList.contains('sysrpg-tutorial-active')){schedule();return;}
  const r=request;document.documentElement.classList.add('native-notes-entry');if(!window.RPGUnified?.openQuickNotes?.(r.mode,r.id)){schedule();return;}request=null;
  if(!isSplashUnlocking){clearFingerprintHoldTimers();stopAutoSplashFantasyBGM();}
 }
 window.rpgOpenQuickNotes=function(mode,id){if(!['open','new','checklist','note'].includes(mode))return false;if(!gameState.hunterRegistrationPending)document.documentElement.classList.add('native-notes-entry');request={mode,id};run();return true;};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
 window.addEventListener('focus',schedule);
})();

// Quick Access RC2: explicitly localized UI, not fuzzy translation of PDF help.
function localizeQuickAccessLabels(lang=v6UiLang()) {
 const hint=document.getElementById('grimoire-empty-hint');
 if(hint)hint.textContent=({id:'Pilih PDF dari perangkat untuk membaca sambil timer fokus berjalan. Posisi terakhir disimpan otomatis.',en:'Choose a PDF from your device to read during the focus timer. Your last reading position is saved automatically.',ja:'端末からPDFを選び、集中タイマー中に読書できます。最後の読書位置は自動保存されます。'})[lang];
 const add=document.querySelector('#quick-oracle-card button[onclick="openAddQuoteModal()"]');
 if(add){const label=({id:'Tambah kutipan',en:'Add quote',ja:'引用を追加'})[lang];if(add.classList.contains('r334-oracle-icon')){add.setAttribute('aria-label',label);add.title=label;}else add.textContent=({id:'+ Kutipan',en:'+ Quote',ja:'+ 引用'})[lang];}
}
localizeQuickAccessLabels();
window.addEventListener('system-language-changed',()=>{localizeQuickAccessLabels();syncHomeScreenWidget();});
if(typeof gameState!=='undefined'&&gameState.hunterRegistrationPending)document.documentElement.classList.remove('native-notes-entry');
