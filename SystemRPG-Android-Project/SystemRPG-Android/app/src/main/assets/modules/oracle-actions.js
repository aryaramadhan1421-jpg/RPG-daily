/* Phase 2: extracted legacy global handlers; loaded before app.js. No top-level initialization. */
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
            claimBtn.textContent = '✓';
      claimBtn.title = v6Text('Petuah diterima hari ini','Wisdom claimed today','今日の言葉を受け取りました');
      claimBtn.setAttribute('aria-label',claimBtn.title);
            claimBtn.style.opacity = '0.6';
            claimBtn.disabled = true;
            card?.querySelector('.r3-oracle-heading')?.insertBefore(claimBtn, card.querySelector('.r340-oracle-menu'));
        } else {
            claimBtn.textContent = v6Text('✨ Terima petuah (+5 XP / +5 G)','✨ Claim wisdom (+5 XP / +5 G)','✨ 言葉を受け取る (+5 XP / +5 G)');
            claimBtn.removeAttribute('aria-label');
      claimBtn.removeAttribute('title');
      claimBtn.style.opacity = '1';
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
