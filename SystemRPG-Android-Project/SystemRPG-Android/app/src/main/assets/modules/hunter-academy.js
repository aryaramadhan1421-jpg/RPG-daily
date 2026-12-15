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

// R355C: append the new built-in Japanese cards once, never rewrite existing cards or queues.
// A custom/edited card with the same written form takes precedence.
function r355cExpandJapaneseDeck(state) {
    if (state.r355cJpCatalogVersion === 1) return state;
    const old = state.decks.jp;
    const norm = v => String(v ?? '').normalize('NFKC').trim().toLowerCase();
    const ids = new Set(old.map(c => String(c.id)));
    const words = new Set(old.flatMap(c => String(c.word ?? '').split(/\s*\/\s*/).map(norm)));
    const fresh = buildDefaultFlashcardDeck('jp').slice(500).filter(c => !ids.has(c.id) && !words.has(norm(c.word)));
    const now = Date.now();
    const added = fresh.map(c => ({...c, dueAt: now, intervalDays: 0, reviewCount: 0, successStreak: 0, easeFactor: 2}));
    return {...state, decks: {...state.decks, jp: [...old, ...added]}, r355cJpCatalogVersion: 1};
}

function loadFlashcardState() {
    r348FlashSession=null;
    try {
        const raw = localStorage.getItem(FLASHCARD_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.decks && Array.isArray(parsed.decks.en) && Array.isArray(parsed.decks.jp) && parsed.decks.en.length > 0 && parsed.decks.jp.length > 0) {
                let loaded = parsed;
                try {
                    const expanded = r355cExpandJapaneseDeck(parsed);
                    if (expanded !== parsed) {
                        localStorage.setItem(FLASHCARD_STORAGE_KEY, JSON.stringify(expanded));
                        loaded = expanded;
                    }
                } catch (migrationError) {
                    console.error('Japanese vocabulary expansion not saved:', migrationError);
                }
                flashcardState = loaded;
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
    flashcardState.r355cJpCatalogVersion = 1;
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
    const sessionOption=document.getElementById('fc-session-five'); if(sessionOption)sessionOption.textContent=({id:'Sesi · 5 kartu',en:'Session · 5 cards',ja:'セッション・5枚'})[uiLang]||'Session · 5 cards';
    const searchInput = document.getElementById('fc-search-input');
    if (searchInput && dict.fc_search_ph) {
        searchInput.placeholder = dict.fc_search_ph;
    }
}

function switchDungeonSubMode(mode, silent = false) {
    const pages = Array.from(document.querySelectorAll('[data-dungeon-page]'));
    const target = pages.find(page => page.dataset.dungeonPage === mode);
    if (!target || (mode==='discipline' && !window.HunterDiscipline?.supported)) return false;
    if(window.R363Academy?.beforeLeave(mode,()=>switchDungeonSubMode(mode,silent))===false)return false;

    if (mode !== 'flashcard') window.V89Academy?.stopSpeech();
    if (mode !== 'kana') window.R352Kana?.stop();
    if (mode !== 'kana-words') window.R355Words?.stop();
    window.V7Raid?.cancelBattle();
    if (!silent) SoundFX.playClick();
    pages.forEach(page => page.classList.toggle('hidden', page !== target));
    window.R3Navigation?.syncBack?.();
    if (mode === 'weekly') window.V7Raid?.render();
    if (mode === 'academy' || mode === 'academy-review') window.R352Gateway?.refresh();
    if (mode === 'kana') window.R352Kana?.refresh();
    if (mode === 'kana-words') window.R355Words?.refresh();
    if (mode === 'flashcard') {
        renderFlashcardUI();
        window.V89Academy?.refresh();
    }
    if (mode === 'pdf') void renderGrimoireRecent();
    if (mode === 'shadow') { window.V96?.enterShadow?.(); }
    if(mode==='focus')window.FocusProtection?.render();
    if (!silent) {
        window.R3Surfaces?.resetPageScroll(target);
        const heading = target.querySelector('h2');
        if (heading) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        }
    }
    if(mode==='discipline')window.HunterDiscipline?.enter();else window.HunterDiscipline?.leave();
    return true;
}

let r348FlashSession=null;
let r363ReviewDeck=null;
function r363OpenVocabularyReview(lang){setFlashcardDeck(lang);r363ReviewDeck=lang;flashcardState.freePracticeByDeck[lang]=false;const search=document.getElementById('fc-search-input'),filter=document.getElementById('fc-status-filter');if(search)search.value='';if(filter)filter.value='ALL';saveFlashcardState();renderFlashcardUI();}
function r348StartFlashSession(){const lang=flashcardState.activeDeck;r348FlashSession={lang,ids:[...(flashcardState.queues[lang]||[])].slice(0,5),repeated:new Set()};}
function setFlashcardDeck(lang) {
    r363ReviewDeck=null;
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    flashcardState.activeDeck = lang === 'jp' ? 'jp' : 'en';
    r348FlashSession=null;
    flashcardState.isFlipped = false;
    saveFlashcardState();
    renderFlashcardUI();
}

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

// R353: prioritize weak due cards, retain existing active queue and rating/reward rules.
function r353DueOrder(cards){return shuffleFlashcardIds(cards).sort((a,b)=>{const rank=c=>c.status==='new'?2:c.status==='review'?0:1;return rank(a)-rank(b)||(Number(a.dueAt)||0)-(Number(b.dueAt)||0);}).map(c=>c.id);}
function refreshDueFlashcardQueue(lang = flashcardState.activeDeck) {
    const deck = flashcardState.decks[lang] || [];
    const now = Date.now();
    const byId = new Map(deck.map(c => [c.id, c]));
    const queue = Array.isArray(flashcardState.queues[lang]) ? flashcardState.queues[lang] : [];
    const pending = queue.filter(id => byId.has(id) && (flashcardState.freePracticeByDeck?.[lang] || byId.get(id).dueAt <= now));
    const seen = new Set(pending);
    const due = deck.filter(c => c.dueAt <= now && !seen.has(c.id));
    flashcardState.queues[lang] = [...pending, ...r353DueOrder(due)];
}

function getFilteredActiveQueueIds() {
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    const queue = flashcardState.queues[lang] || [];
    const query = (document.getElementById('fc-search-input')?.value || '').trim().toLowerCase();
    const filter = document.getElementById('fc-status-filter')?.value || 'ALL';
    const byId = new Map(deck.map(c => [c.id, c]));
    if(r363ReviewDeck===lang)return queue.filter(id=>{const c=byId.get(id);return c&&c.status!=='new'&&c.dueAt<=Date.now();});
    if(filter==='SESSION5'){if(!r348FlashSession||r348FlashSession.lang!==lang)r348StartFlashSession();return r348FlashSession.ids.filter(id=>{const card=byId.get(id);return card&&(!query||`${card.word} ${card.romaji||""} ${card.meaning}`.toLowerCase().includes(query));});}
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
    if(filter?.value==='SESSION5'&&r348FlashSession){const ses=r348FlashSession;ses.ids=ses.ids.filter(id=>id!==card.id);if((rating==='forgot'||rating==='dont_know')&&!ses.repeated.has(card.id)){ses.repeated.add(card.id);ses.ids.push(card.id);}}
    else if (filter && filter.value !== 'ALL' && filter.value !== 'QUEUE') filter.value = 'QUEUE';
    refreshDueFlashcardQueue(lang);
    saveFlashcardState();
    renderFlashcardUI();
}

function restartFlashcardSessionQueue(freePractice = false) {
    r363ReviewDeck=null;
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    if (!flashcardState.freePracticeByDeck) flashcardState.freePracticeByDeck = { en: false, jp: false };
    flashcardState.freePracticeByDeck[lang] = !!freePractice;
    const now = Date.now();
    const source = freePractice ? deck : deck.filter(card => card.dueAt <= now);
    flashcardState.queues[lang] = freePractice ? shuffleFlashcardIds(source.map(card => card.id)) : r353DueOrder(source);
    flashcardState.sessionRepeats[lang] = 0;
    flashcardState.isFlipped = false;
    const search = document.getElementById('fc-search-input');
    const filter = document.getElementById('fc-status-filter');
    if (search) search.value = '';
    if(filter?.value==='SESSION5')r348StartFlashSession();else if (filter) filter.value = 'ALL';
    saveFlashcardState();
    renderFlashcardUI();
}

function handleFlashcardSearchChange(){r363ReviewDeck=null;flashcardState.isFlipped=false;renderFlashcardUI();}
function handleFlashcardFilterChange() {
    r363ReviewDeck=null;
    r348FlashSession=null;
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
    let nextReview=document.getElementById('r363-next-vocab-review');
    if(empty&&!nextReview){nextReview=document.createElement('button');nextReview.type='button';nextReview.id='r363-next-vocab-review';nextReview.className='primary';nextReview.addEventListener('click',()=>window.R363Academy?.nextReview());empty.append(nextReview);}
    if(nextReview){nextReview.hidden=r363ReviewDeck!==lang;nextReview.textContent=v6Text('Review berikutnya','Next review','次の復習');}
    const card = getCurrentActiveFlashcard();

    if (!card) {
        if (stage) stage.classList.add('hidden');
        if (empty) empty.classList.remove('hidden');
        const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
        const text = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
        const emptyDesc = document.getElementById('fc-empty-desc');
        if (emptyDesc) emptyDesc.textContent = document.getElementById('fc-status-filter')?.value==='SESSION5' && !document.getElementById('fc-search-input')?.value.trim() ? (({id:'Sesi selesai. Muat sesi berikutnya untuk melanjutkan.',en:'Session complete. Load the next session to continue.',ja:'セッション完了。次のセッションを読み込んでください。'})[uiLang]||'Session complete.') : text.fc_no_due;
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

        r348FlashSession=null;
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
