/* Flashcard deck selection, scheduling, editor and study rendering. */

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

function buildDefaultFlashcardDeck(lang) {
    if (lang === 'en') {
        return DEFAULT_EN_VOCAB_RAW.map((row, idx) => ({
            id: `en_${idx + 1}`,
            no: idx + 1,
            word: row[0],
            romaji: '',
            meaning: row[1],
            status: 'new',
            repeatCount: 0,
            rewardClaimed: false,
            isCustom: false
        }));
    }
    return DEFAULT_JP_VOCAB_RAW.map((row, idx) => ({
        id: `jp_${idx + 1}`,
        no: idx + 1,
        word: row[0],
        romaji: row[1],
        meaning: row[2],
        status: 'new',
        repeatCount: 0,
        rewardClaimed: false,
        isCustom: false
    }));
}

function loadFlashcardState() {
    try {
        const raw = localStorage.getItem(FLASHCARD_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.decks && Array.isArray(parsed.decks.en) && Array.isArray(parsed.decks.jp) && parsed.decks.en.length > 0 && parsed.decks.jp.length > 0) {
                flashcardState = parsed;
                if (!flashcardState.queues) flashcardState.queues = { en: [], jp: [] };
                if (!flashcardState.sessionRepeats) flashcardState.sessionRepeats = { en: 0, jp: 0 };
                flashcardState.isFlipped = false;
                ensureFlashcardScheduling();
                return;
            }
        }
    } catch (e) {
        console.error('Gagal memuat state flashcard:', e);
    }

    flashcardState.decks.en = buildDefaultFlashcardDeck('en');
    flashcardState.decks.jp = buildDefaultFlashcardDeck('jp');
    ensureFlashcardScheduling();
    saveFlashcardState();
}

function saveFlashcardState() {
    try {
        localStorage.setItem(FLASHCARD_STORAGE_KEY, JSON.stringify(flashcardState));
    } catch (e) {
        console.error('Gagal menyimpan state flashcard:', e);
    }
}

function applyFlashcardLanguage() {
    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const dict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    document.querySelectorAll('[data-fc-i18n]').forEach(el => {
        const key = el.getAttribute('data-fc-i18n');
        if (dict[key]) el.textContent = dict[key];
    });
    const searchInput = document.getElementById('fc-search-input');
    if (searchInput && dict.fc_search_ph) {
        searchInput.placeholder = dict.fc_search_ph;
    }
}

function switchDungeonSubMode(mode, silent = false) {
    const pages = Array.from(document.querySelectorAll('[data-dungeon-page]'));
    const target = pages.find(page => page.dataset.dungeonPage === mode);
    if (!target) return false;

    if (mode !== 'flashcard') window.V89Academy?.stopSpeech();
    window.V7Raid?.cancelBattle();
    if (!silent) SoundFX.playClick();
    pages.forEach(page => page.classList.toggle('hidden', page !== target));
    if (mode === 'weekly') window.V7Raid?.render();
    if (mode === 'flashcard') {
        renderFlashcardUI();
        window.V89Academy?.refresh();
    }
    if (mode === 'pdf') void renderGrimoireRecent();
    if (mode === 'shadow') { document.getElementById('v96-shadow').open=true; window.V96?.refresh(); }
    if (!silent) {
        window.R3Surfaces?.resetPageScroll(target);
        const heading = target.querySelector('h2');
        if (heading) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        }
    }
    return true;
}

function setFlashcardDeck(lang) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    flashcardState.activeDeck = lang === 'jp' ? 'jp' : 'en';
    flashcardState.isFlipped = false;
    saveFlashcardState();
    renderFlashcardUI();
}

// Deterministic due-time rules. Date.now() is only read for scheduling, never for rewards.
const FC_DAY_MS = 86400000;
const FC_TEN_MIN_MS = 600000;
function shuffleFlashcardIds(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}
function ensureFlashcardScheduling() {
    const now = Date.now();
    if (!flashcardState.queues || typeof flashcardState.queues !== 'object') flashcardState.queues = {};
    if (!flashcardState.sessionRepeats) flashcardState.sessionRepeats = { en: 0, jp: 0 };
    if (!flashcardState.answeredInSession) flashcardState.answeredInSession = { en: [], jp: [] };
    if (!flashcardState.freePracticeByDeck || typeof flashcardState.freePracticeByDeck !== 'object') flashcardState.freePracticeByDeck = { en: false, jp: false };
    for (const lang of ['en', 'jp']) {
        const deck = flashcardState.decks[lang] || [];
        for (const card of deck) {
            if (!Number.isFinite(card.dueAt) || card.dueAt < 0) {
                // Previously mastered cards should not instantly reappear after upgrading.
                card.dueAt = card.status === 'mastered' ? now + 3 * FC_DAY_MS : now;
            }
            if (!Number.isFinite(card.intervalDays)) card.intervalDays = card.status === 'mastered' ? 3 : 0;
            if (!Number.isFinite(card.reviewCount)) card.reviewCount = 0;
            if (!Number.isFinite(card.successStreak)) card.successStreak = card.status === 'mastered' ? 1 : 0;
            if (!Number.isFinite(card.easeFactor)) card.easeFactor = 2;
        }
        const currentIds = new Set(deck.map(c => c.id));
        const queued = Array.isArray(flashcardState.queues[lang]) ? flashcardState.queues[lang] : [];
        const seen = new Set();
        flashcardState.queues[lang] = queued.filter(id => currentIds.has(id) && !seen.has(id) && seen.add(id));
        if (!Array.isArray(flashcardState.answeredInSession[lang])) flashcardState.answeredInSession[lang] = [];
    }
    if (!flashcardState.activeDeck || !flashcardState.decks[flashcardState.activeDeck]) flashcardState.activeDeck = 'en';
}
function refreshDueFlashcardQueue(lang = flashcardState.activeDeck) {
    const deck = flashcardState.decks[lang] || [];
    const now = Date.now();
    const byId = new Map(deck.map(c => [c.id, c]));
    const queue = Array.isArray(flashcardState.queues[lang]) ? flashcardState.queues[lang] : [];
    const pending = queue.filter(id => byId.has(id) && (flashcardState.freePracticeByDeck?.[lang] || byId.get(id).dueAt <= now));
    const seen = new Set(pending);
    const due = deck.filter(c => c.dueAt <= now && !seen.has(c.id)).map(c => c.id);
    // New due cards are shuffled to avoid fixed alphabetical order.
    flashcardState.queues[lang] = [...pending, ...shuffleFlashcardIds(due)];
}
function getFilteredActiveQueueIds() {
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    const queue = flashcardState.queues[lang] || [];
    const query = (document.getElementById('fc-search-input')?.value || '').trim().toLowerCase();
    const filter = document.getElementById('fc-status-filter')?.value || 'ALL';
    const byId = new Map(deck.map(c => [c.id, c]));
    const ids = (filter === 'MASTERED' || filter === 'REVIEW' || filter === 'CUSTOM' || query)
        ? deck.map(c => c.id) : queue;
    return ids.filter(id => {
        const card = byId.get(id);
        if (!card) return false;
        if (filter === 'QUEUE' && !queue.includes(id)) return false;
        if (filter === 'MASTERED' && card.status !== 'mastered') return false;
        if (filter === 'REVIEW' && card.status !== 'review') return false;
        if (filter === 'CUSTOM' && !card.isCustom) return false;
        return !query || `${card.word} ${card.romaji || ''} ${card.meaning}`.toLowerCase().includes(query);
    });
}

function getCurrentActiveFlashcard() {
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    const visibleIds = getFilteredActiveQueueIds();
    if (visibleIds.length === 0) return null;
    return deck.find(c => c.id === visibleIds[0]) || null;
}

function flipFlashcard() {
    const card = getCurrentActiveFlashcard();
    if (!card) return;
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    flashcardState.isFlipped = !flashcardState.isFlipped;
    const cardInner = document.getElementById('fc-card-inner');
    if (cardInner) {
        cardInner.classList.toggle('is-flipped', flashcardState.isFlipped);
    }
}

function rateCurrentFlashcard(rating) {
    const lang = flashcardState.activeDeck;
    const card = getCurrentActiveFlashcard();
    if (!card) return;
    const aliases = { dont_remember: 'dont_know', forgot: 'forgot', remember: 'remember', easy: 'easy' };
    rating = aliases[rating];
    if (!rating) return;

    const now = Date.now();
    const previousDays = Math.max(0, Number(card.intervalDays) || 0);
    const streak = Math.max(0, Number(card.successStreak) || 0);
    let intervalMs;
    if (rating === 'dont_know') {
        intervalMs = FC_TEN_MIN_MS;
        card.intervalDays = 0;
        card.successStreak = 0;
        card.easeFactor = Math.max(1.3, (card.easeFactor || 2) - 0.25);
        card.status = 'review';
    } else if (rating === 'forgot') {
        card.intervalDays = 1;
        intervalMs = FC_DAY_MS;
        card.successStreak = 0;
        card.easeFactor = Math.max(1.3, (card.easeFactor || 2) - 0.15);
        card.status = 'review';
    } else {
        const factor = rating === 'easy' ? Math.max(2.4, card.easeFactor || 2) : Math.max(1.8, (card.easeFactor || 2) * 0.9);
        const baseDays = rating === 'easy' ? 7 : 3;
        card.intervalDays = Math.min(365, Math.max(baseDays, Math.round(previousDays * factor)));
        card.successStreak = streak + 1;
        card.easeFactor = Math.min(3, (card.easeFactor || 2) + (rating === 'easy' ? 0.15 : 0.03));
        intervalMs = card.intervalDays * FC_DAY_MS;
        card.status = 'mastered';
        // A flashcard pays only once, even after refresh, due reviews, or free practice.
        if (!card.rewardClaimed) {
            card.rewardClaimed = true;
            if (typeof addRewards === 'function') addRewards(5, 3, 'INT', 5, true);
            if (typeof spawnFloatingReward === 'function') spawnFloatingReward('⚡ +5 XP | +3 Gold | +5 INT XP');
        }
    }
    card.dueAt = now + intervalMs;
    card.lastReviewedAt = now;
    card.reviewCount = (card.reviewCount || 0) + 1;
    if (rating === 'forgot' || rating === 'dont_know') {
        card.repeatCount = (card.repeatCount || 0) + 1;
        flashcardState.sessionRepeats[lang] = (flashcardState.sessionRepeats[lang] || 0) + 1;
    }
    if (typeof SoundFX !== 'undefined') {
        if ((rating === 'remember' || rating === 'easy') && SoundFX.playQuestComplete) SoundFX.playQuestComplete();
        else if (SoundFX.playClick) SoundFX.playClick();
    }
    flashcardState.queues[lang] = (flashcardState.queues[lang] || []).filter(id => id !== card.id);
    flashcardState.isFlipped = false;
    // Leaving search mode prevents repeatedly grading the same first result.
    const search = document.getElementById('fc-search-input');
    if (search && search.value.trim()) search.value = '';
    const filter = document.getElementById('fc-status-filter');
    if (filter && filter.value !== 'ALL' && filter.value !== 'QUEUE') filter.value = 'QUEUE';
    refreshDueFlashcardQueue(lang);
    saveFlashcardState();
    renderFlashcardUI();
}

function restartFlashcardSessionQueue(freePractice = false) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    if (!flashcardState.freePracticeByDeck) flashcardState.freePracticeByDeck = { en: false, jp: false };
    flashcardState.freePracticeByDeck[lang] = !!freePractice;
    const now = Date.now();
    const source = freePractice ? deck : deck.filter(card => card.dueAt <= now);
    flashcardState.queues[lang] = shuffleFlashcardIds(source.map(card => card.id));
    flashcardState.sessionRepeats[lang] = 0;
    flashcardState.isFlipped = false;
    const search = document.getElementById('fc-search-input');
    const filter = document.getElementById('fc-status-filter');
    if (search) search.value = '';
    if (filter) filter.value = 'ALL';
    saveFlashcardState();
    renderFlashcardUI();
}

function handleFlashcardFilterChange() {
    flashcardState.isFlipped = false;
    renderFlashcardUI();
}

function renderFlashcardUI() {
    refreshDueFlashcardQueue();
    applyFlashcardLanguage();
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];

    const btnEn = document.getElementById('fc-deck-en');
    const btnJp = document.getElementById('fc-deck-jp');
    const cEn = document.getElementById('fc-count-en');
    const cJp = document.getElementById('fc-count-jp');
    if (cEn) cEn.textContent = (flashcardState.decks.en || []).length;
    if (cJp) cJp.textContent = (flashcardState.decks.jp || []).length;

    if (btnEn && btnJp) {
        btnEn.setAttribute('aria-pressed', String(lang === 'en'));
        btnJp.setAttribute('aria-pressed', String(lang === 'jp'));
    }

    const masteredCount = deck.filter(c => c.status === 'mastered').length;
    const visibleIds = getFilteredActiveQueueIds();
    const remEl = document.getElementById('fc-queue-remaining');
    const masEl = document.getElementById('fc-mastered-total');
    const repEl = document.getElementById('fc-repeat-counter');
    if (remEl) remEl.textContent = visibleIds.length;
    if (masEl) masEl.textContent = `${masteredCount} / ${deck.length}`;
    if (repEl) repEl.textContent = `${flashcardState.sessionRepeats[lang] || 0}x`;

    const stage = document.getElementById('fc-stage-container');
    const empty = document.getElementById('fc-empty-state');
    const card = getCurrentActiveFlashcard();

    if (!card) {
        if (stage) stage.classList.add('hidden');
        if (empty) empty.classList.remove('hidden');
        const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
        const text = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
        const emptyDesc = document.getElementById('fc-empty-desc');
        if (emptyDesc) emptyDesc.textContent = text.fc_no_due;
        return;
    }

    if (stage) stage.classList.remove('hidden');
    if (empty) empty.classList.add('hidden');

    const cardInner = document.getElementById('fc-card-inner');
    if (cardInner) cardInner.classList.toggle('is-flipped', flashcardState.isFlipped);

    document.getElementById('fc-card-number').textContent = `#${card.no}`;
    document.getElementById('fc-front-word').textContent = card.word;
    document.getElementById('fc-back-word-mini').textContent = card.word;
    document.getElementById('fc-back-meaning').textContent = card.meaning;

    const frontRomaji = document.getElementById('fc-front-romaji');
    const backRomaji = document.getElementById('fc-back-romaji');
    if (lang === 'jp' && card.romaji) {
        frontRomaji.textContent = card.romaji;
        frontRomaji.classList.remove('hidden');
        backRomaji.textContent = card.romaji;
        backRomaji.classList.remove('hidden');
    } else {
        frontRomaji.classList.add('hidden');
        backRomaji.classList.add('hidden');
    }

    const statusBadge = document.getElementById('fc-card-status-badge');
    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    if (card.status === 'mastered') {
        statusBadge.textContent = uiDict.fc_status_mastered;
        statusBadge.style.cssText = 'background: rgba(16,185,129,0.2); color: #34d399; border: 1px solid rgba(16,185,129,0.45);';
    } else if (card.status === 'review') {
        statusBadge.textContent = uiDict.fc_status_review;
        statusBadge.style.cssText = 'background: rgba(244,63,94,0.2); color: #fda4af; border: 1px solid rgba(244,63,94,0.45);';
    } else {
        statusBadge.textContent = card.isCustom ? uiDict.fc_status_custom : uiDict.fc_status_new;
        statusBadge.style.cssText = 'background: rgba(6,182,212,0.18); color: #67e8f9; border: 1px solid rgba(34,211,238,0.4);';
    }

    const dueBadge = document.getElementById('fc-next-due');
    if (dueBadge) {
        const due = new Date(card.dueAt);
        dueBadge.textContent = `${uiDict.fc_next_due}: ${card.dueAt > Date.now() ? due.toLocaleString(uiLang === 'ja' ? 'ja-JP' : uiLang === 'en' ? 'en-US' : 'id-ID') : 'NOW'}`;
    }
    const repBadge = document.getElementById('fc-card-repeat-badge');
    if ((card.repeatCount || 0) > 0) {
        repBadge.textContent = `${uiDict.fc_repeat_prefix} ${card.repeatCount}x`;
        repBadge.classList.remove('hidden');
    } else {
        repBadge.classList.add('hidden');
    }
}

function toggleFlashcardRomajiField() {
    const langSel = document.getElementById('fc-form-lang')?.value || 'en';
    const romajiGroup = document.getElementById('fc-form-romaji-group');
    const romajiInput = document.getElementById('fc-form-romaji');
    if (!romajiGroup || !romajiInput) return;

    if (langSel === 'jp') {
        romajiGroup.classList.remove('hidden');
        romajiInput.required = true;
    } else {
        romajiGroup.classList.add('hidden');
        romajiInput.required = false;
    }
}

function openFlashcardModal(mode) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const lang = flashcardState.activeDeck;
    document.getElementById('fc-edit-mode').value = mode;
    document.getElementById('fc-form-lang').value = lang;

    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    if (mode === 'edit') {
        const card = getCurrentActiveFlashcard();
        if (!card) return;
        document.getElementById('fc-modal-title').textContent = uiDict.fc_modal_edit;
        document.getElementById('fc-edit-id').value = card.id;
        document.getElementById('fc-form-lang').disabled = true;
        document.getElementById('fc-form-word').value = card.word;
        document.getElementById('fc-form-romaji').value = card.romaji || '';
        document.getElementById('fc-form-meaning').value = card.meaning;
    } else {
        document.getElementById('fc-modal-title').textContent = uiDict.fc_modal_add;
        document.getElementById('fc-edit-id').value = '';
        document.getElementById('fc-form-lang').disabled = false;
        document.getElementById('fc-form-word').value = '';
        document.getElementById('fc-form-romaji').value = '';
        document.getElementById('fc-form-meaning').value = '';
    }

    toggleFlashcardRomajiField();
    if (typeof openModal === 'function') openModal('modal-flashcard-editor');
}

function saveFlashcardForm(e) {
    e.preventDefault();
    const mode = document.getElementById('fc-edit-mode').value;
    const lang = document.getElementById('fc-form-lang').value;
    const word = document.getElementById('fc-form-word').value.trim();
    const romaji = document.getElementById('fc-form-romaji').value.trim();
    const meaning = document.getElementById('fc-form-meaning').value.trim();

    if (!word || !meaning) return;
    if (lang === 'jp' && !romaji) return;

    const deck = flashcardState.decks[lang];
    if (mode === 'edit') {
        const id = document.getElementById('fc-edit-id').value;
        const target = deck.find(c => c.id === id);
        if (target) {
            target.word = word;
            target.romaji = lang === 'jp' ? romaji : '';
            target.meaning = meaning;
        }
    } else {
        const newId = `${lang}_custom_${Date.now()}`;
        const newCard = {
            id: newId,
            no: deck.length + 1,
            word,
            romaji: lang === 'jp' ? romaji : '',
            meaning,
            status: 'new',
            repeatCount: 0,
            rewardClaimed: false,
            isCustom: true
        };
        deck.unshift(newCard);
        newCard.dueAt = Date.now();
        newCard.intervalDays = 0;
        newCard.reviewCount = 0;
        newCard.successStreak = 0;
        newCard.easeFactor = 2;
        flashcardState.queues[lang].unshift(newId);
        flashcardState.activeDeck = lang;
    }

    if (typeof SoundFX !== 'undefined' && SoundFX.playQuestComplete) SoundFX.playQuestComplete();
    if (typeof closeModal === 'function') closeModal('modal-flashcard-editor');
    flashcardState.isFlipped = false;
    saveFlashcardState();
    renderFlashcardUI();
    if (typeof spawnFloatingReward === 'function') {
        const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
        const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
        spawnFloatingReward(mode === 'edit' ? uiDict.fc_toast_updated : uiDict.fc_toast_saved);
    }
}

function confirmResetFlashcards() {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const lang = flashcardState.activeDeck;
    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    const deckLabels = {
        id: { en: 'English', jp: 'Jepang' },
        en: { en: 'English', jp: 'Japanese' },
        ja: { en: '英語', jp: '日本語' }
    };
    const deckLabel = (deckLabels[uiLang] || deckLabels.id)[lang];

    const existingModal = document.getElementById('fc-rpg-reset-modal');
    if (existingModal) existingModal.remove();

    const overlay = document.createElement('div');
    overlay.id = 'fc-rpg-reset-modal';
    overlay.style.cssText = 'position: fixed; inset: 0; z-index: 99999; background: rgba(2, 6, 23, 0.85); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 1.25rem;';

    overlay.innerHTML = `
        <div style="width: 100%; max-width: 360px; background: linear-gradient(160deg, #0f172a 0%, #090d16 100%); border: 1px solid rgba(244, 63, 94, 0.55); box-shadow: 0 0 28px rgba(244, 63, 94, 0.25), inset 0 0 18px rgba(34, 211, 238, 0.08); border-radius: 0.9rem; padding: 1.25rem; color: #e2e8f0;">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.65rem;">
                <span style="color: #fb7185; font-size: 1rem;">⚠️</span>
                <span style="font-size: 11px; font-weight: 800; letter-spacing: 1.5px; color: #fb7185; text-transform: uppercase;">
                    ${uiDict.fc_reset_title}
                </span>
            </div>
            <p style="font-size: 13px; line-height: 1.55; color: #cbd5e1; margin: 0 0 1.15rem 0;">
                ${uiDict.fc_reset_body} <strong style="color: #67e8f9;">${deckLabel}</strong> ${uiDict.fc_reset_suffix}
            </p>
            <div style="display: flex; gap: 0.6rem;">
                <button type="button" id="fc-reset-cancel-btn" style="flex: 1; padding: 0.6rem 0.75rem; border-radius: 0.6rem; background: rgba(30, 41, 59, 0.85); border: 1px solid #334155; color: #94a3b8; font-size: 11px; font-weight: 800; letter-spacing: 0.8px; cursor: pointer;">
                    ${uiDict.fc_reset_cancel}
                </button>
                <button type="button" id="fc-reset-confirm-btn" style="flex: 1; padding: 0.6rem 0.75rem; border-radius: 0.6rem; background: linear-gradient(135deg, #e11d48, #9f1239); border: 1px solid rgba(253, 164, 175, 0.5); color: #fff; font-size: 11px; font-weight: 800; letter-spacing: 0.8px; cursor: pointer; box-shadow: 0 0 14px rgba(225, 29, 72, 0.35);">
                    ${uiDict.fc_reset_confirm}
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    const closeResetModal = () => overlay.remove();

    overlay.querySelector('#fc-reset-cancel-btn').onclick = () => {
        if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
        closeResetModal();
    };

    overlay.querySelector('#fc-reset-confirm-btn').onclick = () => {
        closeResetModal();
        if (typeof SoundFX !== 'undefined' && SoundFX.playDamage) SoundFX.playDamage();

        flashcardState.decks[lang] = buildDefaultFlashcardDeck(lang);
        flashcardState.queues[lang] = shuffleFlashcardIds(flashcardState.decks[lang].map(c => c.id));
        if (!flashcardState.freePracticeByDeck) flashcardState.freePracticeByDeck = { en: false, jp: false };
        flashcardState.freePracticeByDeck[lang] = false;
        flashcardState.sessionRepeats[lang] = 0;
        flashcardState.isFlipped = false;
        saveFlashcardState();
        renderFlashcardUI();
        if (typeof spawnFloatingReward === 'function') {
            spawnFloatingReward(`↺ Deck ${deckLabel} di-reset ke awal`);
        }
    };

    overlay.onclick = (e) => {
        if (e.target === overlay) closeResetModal();
    };
}

