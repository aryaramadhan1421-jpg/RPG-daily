function setTimeSlotFilter(slot) {
    SoundFX.playClick();
    currentTimeSlotFilter = slot;
    renderQuests();
}

function setQuestStatusFilter(status) {
    SoundFX.playClick();
    currentQuestStatusFilter = status;
    renderQuests();
}

function normalizeQuestSearch(value){
    return String(value??'').normalize('NFKC').trim().toLowerCase();
}

function localizeQuestSearch(){
    const input=document.getElementById('quest-search-input');
    if(!input)return;
    const label=v6Text('Cari quest...','Search quests...','クエストを検索...');
    input.placeholder=label;
    input.setAttribute('aria-label',label);
    const clear=document.getElementById('btn-clear-quest-search');
    if(clear){
        const text=v6Text('Hapus pencarian','Clear search','検索をクリア');
        clear.title=text;
        clear.setAttribute('aria-label',text);
    }
}

function handleQuestSearch(val) {
    questSearchQuery = normalizeQuestSearch(val);
    const clearBtn = document.getElementById('btn-clear-quest-search');
    if (clearBtn) {
        if (questSearchQuery) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
    }
    renderQuests();
}

function clearQuestSearch() {
    const input = document.getElementById('quest-search-input');
    if (input) input.value = '';
    handleQuestSearch('');
}

function getQuestActiveDays(q) {
    if (Array.isArray(q && q.activeDays) && q.activeDays.length > 0) {
        return q.activeDays;
    }
    return [0, 1, 2, 3, 4, 5, 6];
}

function isQuestActiveOnDate(q, dateKey) {
    if(q?.repeatType==='once')return true;
    const d = dateKey ? parseDateKey(dateKey) : new Date();
    const dayIdx = d.getDay();
    return getQuestActiveDays(q).includes(dayIdx);
}

function syncQuestDaySelection(container) {
    if(!container)return;
    const chips=[...container.querySelectorAll('.day-chip')];
    const selected=chips.filter(b=>b.classList.contains('active')).map(b=>Number(b.dataset.day)).sort((a,b)=>a-b).join(',');
    chips.forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('active'))));
    const presets=['0,1,2,3,4,5,6','1,2,3,4,5','0,6'];
    container.closest('.r340-schedule-card')?.querySelectorAll('.r340-schedule-presets button').forEach((b,i)=>b.setAttribute('aria-pressed',String(selected===presets[i])));
}
function toggleDayChip(btn) {
    btn.classList.toggle('active');
    syncQuestDaySelection(btn.closest('.r340-schedule-days'));
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
}

function applyDayPreset(mode, daysArr) {
    const containerId = mode === 'edit' ? 'edit-q-days' : 'add-q-days';
    const container = document.getElementById(containerId);
    if (!container) return;
    container.querySelectorAll('.day-chip').forEach(btn => {
        const day = parseInt(btn.getAttribute('data-day'), 10);
        btn.classList.toggle('active', daysArr.includes(day));
    });
    syncQuestDaySelection(container);
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
}

function readSelectedDays(mode) {
    const containerId = mode === 'edit' ? 'edit-q-days' : 'add-q-days';
    const container = document.getElementById(containerId);
    if (!container) return [0, 1, 2, 3, 4, 5, 6];
    const selected = [];
    container.querySelectorAll('.day-chip.active').forEach(btn => {
        selected.push(parseInt(btn.getAttribute('data-day'), 10));
    });
    return selected.length > 0 ? selected : [0, 1, 2, 3, 4, 5, 6];
}

function setQuestDayFilter(mode) {
    currentQuestDayFilter = mode;
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    renderQuests();
}

function openEditQuestModal(id) {
    const q = gameState.quests.find(item => item.id === id);
    if (!q) return;
    if(q.v8Tier){V8Core.lockNotice();return;}
    SoundFX.playClick();
    document.getElementById('edit-q-id').value = q.id;
    document.getElementById('edit-q-title').value = q.title;
    document.getElementById('edit-q-category').value = q.category;
    document.getElementById('edit-q-category').disabled=!!q.completed||q.repeatType==='once';
    window.RPGStability?.editSchedule(q);
    document.getElementById('edit-q-timeslot').value = inferQuestTimeSlot(q);
    document.getElementById('edit-q-stat').value = q.stat;
    document.getElementById('edit-q-xp').value = q.xp;
    document.getElementById('edit-q-gold').value = q.gold;
    applyDayPreset('edit', getQuestActiveDays(q));

    const isCount = q.trackingType === 'count';
    const trackSel = document.getElementById('edit-q-tracking-type');
    if (trackSel) {
        trackSel.value = isCount ? 'count' : 'check';
        toggleQuestCountInputs('edit');
    }
    document.getElementById('edit-q-target-count').value = q.targetCount || 10;
    document.getElementById('edit-q-unit').value = q.unit || 'kali';
    document.getElementById('edit-q-step-count').value = q.stepCount || 1;
    openModal('modal-edit-quest');
}

function saveEditedQuest(e) {
    e.preventDefault();
    const id = document.getElementById('edit-q-id').value;
    const q = gameState.quests.find(item => item.id === id);
    if (!q) return;

    if(q.v8Tier){V8Core.lockNotice();return;}
    const beforeEdit=JSON.stringify(gameState);
    q.title = document.getElementById('edit-q-title').value.trim() || q.title;
    if (!q.completed) {
        q.category = document.getElementById('edit-q-category').value;
        const mode = window.RPGStability?.schedule('edit-q', q.category);
        if (mode?.repeatType) Object.assign(q, mode);
        else if (q.category !== 'Main Quest') { delete q.repeatType; delete q.deadline; }
    }
    if (q.repeatType === 'once') {
        q.deadline = document.getElementById('edit-q-deadline')?.value || null;
        if (q.v96Plan) q.v96Plan.deadline = q.deadline || '';
    }
    if(window.RPGStability?.writePlan('edit-q',q)===false){gameState=JSON.parse(beforeEdit);return;}
    q.timeSlot = document.getElementById('edit-q-timeslot').value;
    q.stat = document.getElementById('edit-q-stat').value;
    q.xp = Math.max(5, parseInt(document.getElementById('edit-q-xp').value, 10) || q.xp);
    q.gold = Math.max(5, parseInt(document.getElementById('edit-q-gold').value, 10) || q.gold);
    q.activeDays = readSelectedDays('edit');

    const trackMode = document.getElementById('edit-q-tracking-type')?.value || 'check';
    q.trackingType = trackMode;
    if (trackMode === 'count') {
        q.targetCount = Math.max(2, parseInt(document.getElementById('edit-q-target-count').value, 10) || 10);
        q.unit = (document.getElementById('edit-q-unit').value || 'kali').trim() || 'kali';
        q.stepCount = Math.max(1, parseInt(document.getElementById('edit-q-step-count').value, 10) || 1);
        q.currentCount = Math.min(q.targetCount, q.currentCount || 0);
    } else {
        delete q.currentCount;
        delete q.targetCount;
        delete q.stepCount;
        delete q.unit;
    }

    SoundFX.playQuestComplete();
    if(saveState()!==true){gameState=JSON.parse(beforeEdit);return;}
    closeModal('modal-edit-quest');
    renderAll();
    spawnFloatingReward('✏️ Quest Berhasil Diperbarui!');
}

function questOrderVisibleIds(group) {
    return [...document.querySelectorAll('#quest-list [data-quest-order-id]')]
        .filter(card=>card.dataset.questSortGroup===group)
        .map(card=>card.dataset.questOrderId);
}

function reorderQuestsWithoutMixingCompletion(snapshot, originalIds, orderedIds) {
    if (!Array.isArray(snapshot) || !Array.isArray(originalIds) || !Array.isArray(orderedIds) ||
        originalIds.length !== orderedIds.length) return null;
    const byId = new Map();
    for (const quest of snapshot) {
        if (!quest || quest.id == null || byId.has(String(quest.id))) return null;
        byId.set(String(quest.id), quest);
    }
    const visible = new Set(originalIds);
    if(new Set(originalIds.map(id=>byId.get(id)).filter(Boolean).map(questSortGroup)).size>1)return null;
    if (visible.size !== originalIds.length || new Set(orderedIds).size !== orderedIds.length ||
        originalIds.some(id => !byId.has(id)) || orderedIds.some(id => !visible.has(id))) return null;

    // Completed cards must remain below incomplete cards, even during drag.
    // A cross-group drop is ignored rather than silently rewriting tomorrow's order.
    let passedCompleted = false;
    for (const id of orderedIds) {
        if (byId.get(id).completed) passedCompleted = true;
        else if (passedCompleted) return null;
    }
    const pending = orderedIds.filter(id => !byId.get(id).completed);
    const completed = orderedIds.filter(id => byId.get(id).completed);
    let pendingIndex = 0, completedIndex = 0;
    const result = snapshot.map(quest => {
        if (!visible.has(String(quest.id))) return quest;
        return quest.completed ? byId.get(completed[completedIndex++]) : byId.get(pending[pendingIndex++]);
    });
    if (pendingIndex !== pending.length || completedIndex !== completed.length ||
        result.length !== snapshot.length || new Set(result).size !== snapshot.length) return null;
    return result;
}

function questSortClearTimer() {
    if (questSort.timer) clearTimeout(questSort.timer);
    questSort.timer = null;
}

function questSortStart(event) {
    if (window.V7Quality && window.V7Quality.isManaging()) return;
    if (event.button !== undefined && event.button !== 0) return;
    if (questSort.active || questSort.timer) return;
    if (event.target.closest('button, input, textarea, select, a, [contenteditable="true"]')) return;
    const card = event.target.closest('[data-quest-order-id]');
    if (!card || !card.closest('#quest-list')) return;
    questSort.pointerId = event.pointerId;
    questSort.card = card;
    questSort.origin = questOrderVisibleIds(card.dataset.questSortGroup);
    questSort.startX = questSort.x = event.clientX;
    questSort.startY = questSort.y = event.clientY;
    questSort.moved = false;
    questSort.timer = setTimeout(() => {
        questSort.timer = null;
        if (!questSort.card || !questSort.card.isConnected) return;
        questSort.active = true;
        questSort.card.style.cssText += ';position:relative;z-index:25;box-shadow:0 10px 30px rgba(34,211,238,.28);border-color:#22d3ee;transform:scale(1.018);transition:transform .14s ease, box-shadow .14s ease;';
        questSort.card.style.touchAction = 'none';
        document.body.style.userSelect = 'none';
        try {
            if (window.AndroidBridge && typeof window.AndroidBridge.vibrate === 'function') window.AndroidBridge.vibrate(25);
            else if (navigator.vibrate) navigator.vibrate(25);
        } catch (_) {}
        questSort.raf = requestAnimationFrame(questSortAutoScroll);
    }, 350);
}

function questSortMove(event) {
    if (questSort.pointerId !== event.pointerId || !questSort.card) return;
    questSort.x = event.clientX;
    questSort.y = event.clientY;
    if (!questSort.active) {
        if (Math.hypot(questSort.x-questSort.startX,questSort.y-questSort.startY)>9) questSortAbort(false);
        return;
    }
    if (event.cancelable) event.preventDefault();
    questSort.moved = true;
    questSortReposition();
}

function questSortReposition() {
    if (!questSort.active || !questSort.card) return;
    const container = document.getElementById('quest-list');
    if (!container) return;
    const siblings = [...container.querySelectorAll('[data-quest-order-id]')].filter(el => el!==questSort.card && el.dataset.questSortGroup===questSort.card.dataset.questSortGroup);
    for (const sibling of siblings) {
        const rect=sibling.getBoundingClientRect();
        const midpoint=rect.top+rect.height/2;
        if (questSort.y < midpoint) {
            if (questSort.card.nextElementSibling!==sibling) container.insertBefore(questSort.card,sibling);
            return;
        }
    }
    if(siblings.length && siblings.at(-1).nextElementSibling!==questSort.card) siblings.at(-1).after(questSort.card);
}

function questSortAutoScroll() {
    if (!questSort.active) return;
    const edge=75, y=questSort.y, h=window.innerHeight;
    const speed=y<edge ? -Math.min(16,(edge-y)/edge*16) : y>h-edge ? Math.min(16,(y-(h-edge))/edge*16) : 0;
    if (speed) {
        const candidates=[...document.querySelectorAll('*')].filter(el=>{
            if (!el.contains(questSort.card)) return false;
            const st=getComputedStyle(el), overflow=st.overflowY;
            return (overflow==='auto'||overflow==='scroll') && el.scrollHeight>el.clientHeight+2;
        });
        const scrollBox=candidates[0];
        if (scrollBox) scrollBox.scrollTop+=speed;
        else window.scrollBy(0,speed);
        questSortReposition();
    }
    questSort.raf=requestAnimationFrame(questSortAutoScroll);
}

function questSortFinish(event) {
    if (event.pointerId!==questSort.pointerId) return;
    if (!questSort.active) { questSortAbort(false); return; }
    const drop=document.elementFromPoint(event.clientX,event.clientY)?.closest('#quest-list [data-quest-order-id]');
    if(drop&&drop.dataset.questSortGroup!==questSort.card?.dataset.questSortGroup){questSortAbort(true);renderQuests();return;}
    const ordered=questOrderVisibleIds(questSort.card?.dataset.questSortGroup);
    const original=questSort.origin || [];
    const changed=ordered.length===original.length && ordered.some((id,i)=>id!==original[i]);
    questSort.suppressUntil=Date.now()+500;
    questSortAbort(false);
    if (!changed) return;
    // The visual completed-at-bottom partition is temporary; drag reordering
    // must never burn that partition into the permanently saved manual order.
    const snapshot = gameState.quests.slice();
    const reordered = reorderQuestsWithoutMixingCompletion(snapshot, original, ordered);
    if (!reordered) {
        console.warn('Quest reorder cancelled: mixed completion groups or invalid quest IDs');
        renderQuests();
        return;
    }
    try { localStorage.setItem('system_rpg_pre_reorder_backup_v1', JSON.stringify(gameState)); } catch (_) {}
    gameState.quests = reordered;
    if (saveState() !== true) {
        // Do not pretend a rearrangement was saved if localStorage is unavailable.
        gameState.quests = snapshot;
        console.warn('Quest reorder rolled back: save failed');
    }
    renderQuests();
}

function questSortAbort(restore) {
    questSortClearTimer();
    if (questSort.raf) cancelAnimationFrame(questSort.raf);
    questSort.raf=0;
    if (restore && questSort.active && questSort.origin) {
        const list=document.getElementById('quest-list');
        if (list) for (const id of questSort.origin) {
            const el=[...list.querySelectorAll('[data-quest-order-id]')].find(x=>x.dataset.questOrderId===id);
            if (el) list.appendChild(el);
        }
    }
    if (questSort.card && questSort.active) {
        questSort.card.style.removeProperty('position');
        questSort.card.style.removeProperty('z-index');
        questSort.card.style.removeProperty('box-shadow');
        questSort.card.style.removeProperty('transform');
        questSort.card.style.removeProperty('transition');
        questSort.card.style.removeProperty('touch-action');
    }
    document.body.style.removeProperty('user-select');
    questSort.active=false;questSort.card=null;questSort.origin=null;questSort.pointerId=null;
}

function questSortGroup(q){return String(!!q.completed)+':'+inferQuestTimeSlot(q);}

function orderQuestsForDisplay(quests) {
    const slotOrder = {Pagi:0, Siang:1, Sore:2, Petang:3, Malam:4, Fleksibel:5};
    return quests.map((quest,originalIndex)=>({quest,originalIndex})).sort((a,b)=>{
        // All Times must stay chronological even if a morning habit is done.
        if (!!a.quest.completed !== !!b.quest.completed) return a.quest.completed ? 1 : -1;
        {
            const as = slotOrder[inferQuestTimeSlot(a.quest)] ?? 5;
            const bs = slotOrder[inferQuestTimeSlot(b.quest)] ?? 5;
            if (as !== bs) return as-bs;
        }
        return a.originalIndex-b.originalIndex;
    }).map(entry=>entry.quest);
}

const R357_LEGACY_HABIT_TITLES={"dh_subuh": "Shalat Subuh", "dh_dzikir_pagi": "Dzikir Pagi", "dh_quran": "Baca Alquran dan Artinya", "dh_duolingo": "Duolingo, Airlearn, Elevate", "dh_volingo": "Volingo", "dh_neuronation": "Neuronation", "dh_hiragana": "Tulis latihan hiragana katakan", "dh_baca_buku": "Baca buku", "dh_minum_air": "Minum air putih", "dh_rapih": "Rapih rapih", "dh_plank_pushup": "Plank 1 menit dan Push Up 10x", "dh_angkat_beban_pagi": "Angkat beban", "dh_olahraga_kardio": "Olahraga, senam, jalan atau aktivitas yang mengeluarkan keringat minimal 10 menit", "dh_jepang_volingo": "Belajar bahasa jepang 1 bab volingo", "dh_inggris_volingo": "Belajar bahasa inggris 1 bab volingo", "dh_sarapan": "Sarapan", "dh_mandi_pagi": "Mandi pagi", "dh_skincare_pagi": "Skincare mosturizer dan sunscreen", "dh_podcast_self": "Podcast self improvement", "dh_zuhur": "Shalat Zuhur", "dh_makan_siang": "Makan siang", "dh_youtube_english": "YouTube podcast english", "dh_brainstorm_gpt": "Brainstorm dengan chatgpt, latihan berbicara bahasa inggris atau jepang", "dh_belajar_karir": "Belajar persiapan karir", "dh_ashar": "Shalat Ashar", "dh_dzikir_sore": "Dzikir sore", "dh_angkat_beban_sore": "Angkat beban sore", "dh_mandi_sore": "Mandi sore", "dh_magrib": "Shalat Magrib", "dh_makan_malam": "Makan malam", "dh_isya": "Shalat Isya", "dh_no_sugar": "No sugar", "dh_plank_situp": "Plank sit-up", "dh_skincare_malam": "Gosok gigi facial wash moisturizer"};
function isDefaultHabitTitle(q){
    if(!q||q.category!=='Daily Quest')return false;
    if(R357_LEGACY_HABIT_TITLES[q.id]===q.title||(/^dh_\d+_[a-z0-9]+$/i.test(String(q.id))&&Object.values(R357_LEGACY_HABIT_TITLES).includes(q.title)))return true;
    const preset=DEFAULT_DAILY_HABITS.find(item=>item.title===q.title);
    return !!preset&&(String(q.id)===preset.id||/^dh_\d+_[a-z0-9]+$/i.test(String(q.id)));
}

function isLocalizedQuestTitle(q){
    return isDefaultHabitTitle(q)||(q.id==='q_main_1'&&q.title==='Selesaikan Modul Utama Proyek / Target Mingguan')||(q.id==='q_boss_1'&&q.title==='Presentasi Penting / Taklukkan Tantangan Terberat Minggu Ini');
}

function qualityQuestLabel(category,short=false){
    if(v6UiLang()!=='ja')return short?({'Daily Quest':'Daily','Main Quest':'Main','Boss Fight':'Boss'}[category]||category):category;
    return (short?{'Daily Quest':'毎日','Main Quest':'メイン','Boss Fight':'ボス'}:{'Daily Quest':'デイリークエスト','Main Quest':'メインクエスト','Boss Fight':'ボス戦'})[category]||category;
}

function qualityQuestFilters(){for(const key of ['Daily Quest','Main Quest','Boss Fight']){const el=document.getElementById('filter-'+key);if(el)el.textContent=qualityQuestLabel(key,true);}}

function renderQuests(questOnly=false) {
    qualityQuestFilters();
    for (const [selector, activeId] of [
        ['.quest-filter-btn', `filter-${currentQuestFilter}`],
        ['.time-filter-btn', `time-filter-${currentTimeSlotFilter}`],
        ['.status-filter-btn', `status-filter-${currentQuestStatusFilter}`],
        ['.day-filter-btn', `day-filter-${currentQuestDayFilter}`]
    ]) document.querySelectorAll(selector).forEach(btn => btn.setAttribute('aria-pressed', String(btn.id === activeId)));
    const container = document.getElementById('quest-list');
    container.innerHTML = '';

    const dailyQuests = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, getCurrentGameDateKey()));
    const doneDailyCount = V8Core.sum(dailyQuests);
    const totalDailyCount = dailyQuests.length;

    const targetPct = getStreakThresholdPct();
    const dailyHeaderEl = document.getElementById('daily-target-header');
    if (dailyHeaderEl) {
        dailyHeaderEl.textContent = v6Text(`Target streak ${targetPct}%`, `Streak target ${targetPct}%`, `ストリーク目標 ${targetPct}%`);
    }
    const evalLabelEl = document.getElementById('eval-threshold-label');
    if (evalLabelEl) {
        evalLabelEl.textContent = `${targetPct}% Daily Quest`;
    }
    updateStatusLocaleNodes();
    const thresholdInputEl = document.getElementById('input-streak-threshold');
    if (thresholdInputEl && document.activeElement !== thresholdInputEl) {
        thresholdInputEl.value = targetPct;
    }

    const dailyTextEl = document.getElementById('daily-progress-text');
    const dailyBarEl = document.getElementById('daily-progress-bar');
    if (dailyTextEl && dailyBarEl) {
        const pct = totalDailyCount > 0 ? Math.floor((doneDailyCount / totalDailyCount) * 100 + 1e-9) : 0;
        const targetMet = totalDailyCount > 0 && doneDailyCount/totalDailyCount >= getStreakThresholdRatio();
        dailyTextEl.textContent = doneDailyCount;
        document.getElementById('r3-daily-total').textContent = `/ ${totalDailyCount}`;
        document.getElementById('r3-daily-percent').textContent = `${pct}%${targetMet ? ' 🔥' : ''}`;
        dailyBarEl.style.width = `${pct}%`;
        dailyBarEl.classList.toggle('r3-target-met', targetMet);
    }

    const incompleteDaily = doneDailyCount < totalDailyCount;
    const navBadge = document.getElementById('nav-quest-badge');
    if (incompleteDaily) navBadge.classList.remove('hidden');
    else navBadge.classList.add('hidden');

    document.getElementById('main-quest-archive')?.remove();
    let archiveList;
    const showMainArchive=currentQuestFilter==='Main Quest' && !window.V7Quality?.isManaging();
    if(showMainArchive){
        const archive=document.createElement('details');
        archive.className='r3-surface r3-archive';
        archive.open=mainArchiveOpen;
        archive.ontoggle=()=>{if(archive.isConnected)mainArchiveOpen=archive.open;};
        const heading=document.createElement('summary');
        heading.textContent=v6Text('Arsip Main Quest','Main Quest Archive','メインクエストの記録');
        archiveList=document.createElement('div');
        archiveList.className='r3-quest-list';
        archive.append(heading,archiveList);
        container.after(archive);
        archive.id='main-quest-archive';
    }
    const matchingQuests = gameState.quests.filter(q => {
        const matchCat = currentQuestFilter === 'ALL' || q.category === currentQuestFilter;
        const slot = inferQuestTimeSlot(q);
        const matchTime = currentTimeSlotFilter === 'ALL' || slot === currentTimeSlotFilter;
        const matchStatus = (currentQuestStatusFilter === 'ALL' && !q.archivedAt) ||
            (currentQuestStatusFilter === 'ACTIVE' && !q.completed) ||
            (currentQuestStatusFilter === 'DONE' && q.completed && !q.archivedAt);
        const displayedTitle=window.RPGStability?.questTitle(q)||q.title;
        const localizedTitle=isDefaultHabitTitle(q)&&typeof window.t==='function'?window.t(q.title):displayedTitle;
        const matchSearch=!questSearchQuery||[q.title,displayedTitle,localizedTitle].some(title=>normalizeQuestSearch(title).includes(questSearchQuery));
        const matchDay = currentQuestDayFilter === 'ALL' || isQuestActiveOnDate(q, getCurrentGameDateKey());
        return matchSearch && (q.archivedAt ? !!archiveList && q.category==='Main Quest' : matchStatus && matchCat && matchTime && matchDay);
    });
    // Display-only sorting: status first (completed temporarily below), then
    // chronological time slots when All Times is selected. Within a slot the
    // stored manual/preset order is the tie-breaker. NEVER mutate gameState.quests.
    const filtered = orderQuestsForDisplay(matchingQuests);
    const visibleCount = filtered.filter(q => !q.archivedAt).length;
    const today = currentQuestDayFilter === 'TODAY';
    document.getElementById('r3-quest-count').textContent = v6Text(
        `${visibleCount} quest`, `${visibleCount} ${visibleCount === 1 ? 'quest' : 'quests'}`, `${visibleCount}件`
    );
    document.getElementById('r3-quest-list-heading').textContent = today
        ? v6Text('Quest hari ini', "Today's quests", '今日のクエスト')
        : v6Text('Daftar quest', 'Quest list', 'クエスト一覧');
    document.getElementById('r3-quest-schedule-label').textContent = today
        ? v6Text('Jadwal hari ini', "Today's schedule", '今日の予定')
        : v6Text('Semua jadwal', 'All schedules', 'すべての予定');

    if(archiveList&&!filtered.some(q=>q.archivedAt))archiveList.textContent=v6Text('Arsip kosong.','Archive is empty.','記録はありません。');
    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="r3-quest-empty">
                <p>${gameState.quests.length?v6Text('Tidak ada quest yang cocok.','No matching quests.','一致するクエストなし。'):v6Text('Belum ada quest. Buat kebiasaan pertamamu.','No quests yet. Create your first habit.','クエストがありません。最初の習慣を作りましょう。')}</p>
                <button onclick="toggleQuestForm()" style="color: var(--cyan-400); text-decoration: underline; font-weight: 700;">${v6Text('Buat quest','Create quest','クエストを作成')}</button>
            </div>
        `;
        return;
    }

    const slotLabels = {
        Pagi: v6Text('Pagi', 'Morning', '朝'),
        Siang: v6Text('Siang', 'Afternoon', '昼'),
        Sore: v6Text('Sore', 'Evening', '夕方'),
        Malam: v6Text('Malam', 'Night', '夜'),
        Fleksibel: v6Text('Fleksibel', 'Flexible', '自由')
    };

    filtered.forEach(q => {
        const isDone = q.completed;
        const offDay=(q.category==='Daily Quest'||q.repeatType==='recurring')&&!isQuestActiveOnDate(q,getCurrentGameDateKey())&&!isDone;
        const archivedLocked=!!q.archivedAt && q.completedAt!==getCurrentGameDateKey();
        const isCount = q.trackingType === 'count' && (q.targetCount || 0) > 1;
        const curCount = isCount ? (q.currentCount || 0) : 0;
        const tgtCount = isCount ? (q.targetCount || 1) : 1;
        const stepCount = isCount ? (q.stepCount || 1) : 1;
        const unitLabel = isCount ? (q.unit || 'kali') : '';
        const countPct = isCount ? Math.min(100, Math.round((curCount / tgtCount) * 100)) : 0;

        const slot = inferQuestTimeSlot(q);
        const card = document.createElement('div');
        card.className = 'r3-quest-row r340-quest-card';
        card.dataset.timeSlot = slot;
        if(isCount)card.classList.add('rpg-count-card');
        if(!q.archivedAt)card.dataset.questOrderId = String(q.id);
        card.dataset.questSortGroup=questSortGroup(q);
        card.classList.toggle('rpg981-offday',offDay);
        card.dataset.questAttribute = ['STR','INT','WIS','CHR'].includes(q.stat)?q.stat:'INT';
        card.addEventListener('pointerdown', questSortStart, {passive:true});
        card.addEventListener('contextmenu', event => { if (questSort.active) event.preventDefault(); });
        const priority = q.category==='Main Quest' ? window.V96?.priorityLabel(q) : '';
        const steps = q.category==='Main Quest' && Array.isArray(q.v96Plan?.steps) ? q.v96Plan.steps : [];
        const locked = q.v8Tier || offDay || archivedLocked;
        const countDisabled = locked ? 'disabled' : '';
        const title = window.RPGStability?.questTitle(q) || q.title;
        const counterControlsHtml = isCount ? `
            <div class="rpg-count-panel r3-counter">
                <div class="rpg-count-controls">
                    <span>${curCount} / ${tgtCount} ${escapeHtml(unitLabel)} (${countPct}%)</span>
                    <div class="rpg-count-buttons">
                        <button ${countDisabled} type="button" onclick="adjustQuestCount('${q.id}', -${stepCount})" aria-label="${v6Text('Kurangi hitungan','Decrease count','数を減らす')}">−${stepCount}</button>
                        <button ${countDisabled} type="button" onclick="adjustQuestCount('${q.id}', ${stepCount})" aria-label="${v6Text('Tambah hitungan','Increase count','数を増やす')}">+${stepCount}</button>
                        <button ${countDisabled} type="button" onclick="promptSetQuestCount('${q.id}')">${v6Text('Atur','Set','設定')}</button>
                    </div>
                </div>
                <div class="progress-track-sm">
                    <div class="progress-fill" style="width: ${countPct}%"></div>
                </div>
            </div>
        ` : '';
        const completionLabel = isDone
            ? v6Text('Batalkan penyelesaian','Undo completion','完了を取り消す')
            : v6Text('Selesaikan quest','Complete quest','クエストを完了');
        const rowToggle = q.category === 'Daily Quest' || offDay || archivedLocked
            ? ''
            : `onclick="toggleQuest('${q.id}')"`;
        const deadline = q.repeatType === 'once'
            ? `<small>${v6Text('Sekali','One-time','一回限り')}${q.deadline ? ' · ' + escapeHtml(q.deadline) : ''}</small>`
            : '';
        card.innerHTML = `
            <button type="button" class="r3-quest-check" aria-pressed="${!!isDone}" ${locked ? 'disabled' : ''}
                onclick="toggleQuest('${q.id}')" aria-label="${completionLabel}">
                <svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 12 6 6 12-12"/></svg>
            </button>
            <div class="r3-quest-main">
                <div ${rowToggle}>
                    <p ${isLocalizedQuestTitle(q) ? '' : 'data-user-quest-title translate="no"'} class="r3-quest-title">${escapeHtml(title)}</p>
                    <div class="r3-quest-meta">
                        <span>${qualityQuestLabel(q.category, true)}</span><span>·</span>
                        <span class="r331-quest-time"><span aria-hidden="true">${({Pagi:"🌅",Siang:"☀️",Sore:"🌇",Malam:"🌙",Fleksibel:"◷"})[slot]||"◷"}</span> ${slotLabels[slot] || escapeHtml(slot)}</span><span>·</span>
                        <span class="r3-quest-attribute" title="+${getQuestStatXpGain(q)} ${escapeHtml(q.stat)} XP">${escapeHtml(q.stat)}</span>
                    </div>
                    ${deadline}
                </div>
                ${offDay ? `<small class="rpg981-offday-label">${v6Text('Tidak dijadwalkan hari ini','Not scheduled today','本日の予定外')}</small>` : ''}
                ${priority ? '<small>' + escapeHtml(priority) + '</small>' : ''}
                ${steps.length ? '<small> · ' + steps.filter(step => step.done).length + '/' + steps.length + ' ' + v6Text('langkah','steps','手順') + '</small>' : ''}
                ${V8Core.questControls(q)}
            </div>
            <div class="r3-quest-rewards">
                <span>+${q.xp} XP</span>
                <span>+${q.gold} G</span>
                <span class="r331-stat-reward">+${getQuestStatXpGain(q)} ${escapeHtml(q.stat)} XP</span>
            </div>
            <details class="r3-quest-row-actions">
                <summary aria-label="${v6Text('Aksi quest','Quest actions','クエスト操作')}"><svg class="icon" width="16" height="16" aria-hidden="true"><use href="#r3-icon-more"/></svg></summary>
                <div class="r3-quest-row-panel">
                    <button type="button" onclick="openEditQuestModal('${q.id}')"><svg class="icon" width="16" height="16" aria-hidden="true"><use href="#r3-icon-edit"/></svg> ${v6Text('Edit quest','Edit quest','クエスト編集')}</button>
                    <button type="button" onclick="deleteQuest('${q.id}')"><svg class="icon" width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></svg> ${v6Text('Hapus quest','Delete quest','クエスト削除')}</button>
                </div>
            </details>
        `;
        if(isCount)card.insertAdjacentHTML('beforeend',counterControlsHtml);
        if(q.category==='Daily Quest'){
            const title=card.querySelector('p');
            if(title){
                title.classList.add('ha-quest-title');title.setAttribute('role','button');title.tabIndex=0;
                title.setAttribute('title',v6Text('Lihat statistik habit','View habit statistics','習慣統計を表示'));
                const openHabit=e=>{e.preventDefault();e.stopPropagation();if(Date.now()<questSort.suppressUntil||questSort.active)return;SoundFX.playClick();window.HabitAnalytics?.open(String(q.id));};
                title.addEventListener('click',openHabit);
                title.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openHabit(e);});
            }
        }
        (q.archivedAt?archiveList:container).appendChild(card);
    });
    if (window.V7Quality && window.V7Quality.decorateQuestCards) window.V7Quality.decorateQuestCards();
    if(!questOnly){renderArmory();renderRedeemHistory();}
}

function equipmentText(item) { const legacy={rel_chronos:['24h: +15% EXP, +10% INT XP','24時間：EXP +15%、INT XP +10%'],rel_grimoire:['24h: +12% EXP, +15% INT/WIS XP','24時間：EXP +12%、INT/WIS XP +15%'],rel_dumbbell:['24h: +25% STR XP, +10 Max HP','24時間：STR XP +25%、最大HP +10'],rel_coin_pouch:['24h: +20% Gold, +15% CHR XP','24時間：ゴールド +20%、CHR XP +15%']}; return item.descriptions ? v6Text(...item.descriptions) : v6Text(item.buffDesc,...(legacy[item.id]||[item.buffDesc,item.buffDesc])); }

function equipmentSlot(slot) { return {'Tome/Tool':v6Text('Armor / Tome','Armor / Tome','防具・書物'),'Accessory':v6Text('Aksesori / Sepatu','Accessory / Boots','装飾・靴'),'Relic':v6Text('Kalung / Relic','Necklace / Relic','首飾り・レリック')}[slot] || slot; }

async function restoreDefaultHabits(approved = false) {
    if(!approved)SoundFX.playClick();
    const previous = gameState.quests;
    const existing = new Set(previous.map(q=>q.title));
    const added = DEFAULT_DAILY_HABITS.filter(preset=>!existing.has(preset.title)&&!previous.some(q=>q.id===preset.id||(preset.starterKey==='journal'&&q.starterKey==='journal')||(R357_LEGACY_HABIT_TITLES[preset.id]&&q.title===R357_LEGACY_HABIT_TITLES[preset.id]))).map(preset=>({
        ...preset,
        id: 'dh_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10),
        completed: false
    }));
    const rank=new Map(DEFAULT_DAILY_HABITS.map((q,i)=>[q.title,i]));
    const combined=[...added,...previous];
    const presets=combined.filter(q=>rank.has(q.title));
    const sorted=[...presets].sort((a,b)=>rank.get(a.title)-rank.get(b.title));
    const reordered=presets.some((q,i)=>q!==sorted[i]);
    if(reordered&&!approved){if(await SystemDialog.ask(v6Text('Susun Quest preset sesuai urutan default? Quest, progres, dan reward lama tetap ada.','Restore the default preset order? Existing quests, progress and rewards remain.','プリセットの初期順序に戻しますか？既存のクエスト・進行状況・報酬は保持されます。')) && gameState.quests===previous) return restoreDefaultHabits(true);return;}
    if(!added.length&&!reordered){spawnFloatingReward('✅ Semua Default Daily Habit Sudah Ada!');return;}
    // Only reorder the preset entries; custom entries retain their positions relative to each other.
    let i=0;gameState.quests=combined.map(q=>rank.has(q.title)?sorted[i++]:q);
    if(saveState()!==true){gameState.quests=previous;renderAll();return;}
    renderAll();
    spawnFloatingReward(added.length?`✨ ${added.length} Default Daily Habit Ditambahkan!`:v6Text('✅ Urutan preset dipulihkan','✅ Preset order restored','✅ プリセット順序を復元しました'));
}

function toggleQuestForm() {
    SoundFX.playClick();
    const form = document.getElementById('quest-form');
    if (form) {
        form.classList.toggle('hidden');
        if(form.classList.contains('hidden'))window.RPGStability?.clearJournalSource();
        if (!form.classList.contains('hidden')) {
            const category=document.getElementById('q-category');
            if(category){category.value='Daily Quest';category.dispatchEvent(new Event('change'));}
            const titleInput = document.getElementById('q-title');
            if (titleInput) titleInput.focus();
        }
    }
}

function setQuestFilter(category) {
    SoundFX.playClick();
    currentQuestFilter = category;
    renderQuests();
}

function toggleQuestCountInputs(mode) {
    const selId = mode === 'edit' ? 'edit-q-tracking-type' : 'q-tracking-type';
    const boxId = mode === 'edit' ? 'edit-q-count-fields' : 'q-count-fields';
    const sel = document.getElementById(selId);
    const box = document.getElementById(boxId);
    if (!sel || !box) return;
    if (sel.value === 'count') box.classList.remove('hidden');
    else box.classList.add('hidden');
}

function adjustQuestCount(id, delta, silentClick = false) {
    const q=gameState.quests.find(item=>item.id===id);
    if(!q||q.trackingType!=='count'||q.v8Tier||!Number.isFinite(delta)||!questCanChange(q))return;
    const target=Math.max(1,q.targetCount||1),prev=q.currentCount||0,next=Math.max(0,Math.min(target,prev+delta));
    if(next===prev&&!(delta>0&&next>=target&&!q.completed))return;
    if(next<target&&q.completed&&!questCanUndo(q))return;
    return questMutation(()=>{
        q.currentCount=next;
        if(next>=target&&!q.completed)applyQuestToggle(id,true);
        else if(next<target&&q.completed)applyQuestToggle(id,true);
        else {if(!silentClick)SoundFX.playClick();spawnFloatingReward(`📊 ${q.title}: ${next} / ${target} ${q.unit||'kali'}`);}
    });
}

async function promptSetQuestCount(id) {
    const q = gameState.quests.find(item => item.id === id);
    if (!q || q.trackingType !== 'count' || q.v8Tier) return;
    const target = Math.max(1, q.targetCount || 1);
    const unit = q.unit || 'kali';
    const day=getCurrentGameDateKey();
    SoundFX.playClick();
    const raw = await SystemDialog.input(v6Text(`Masukkan progres hitungan untuk "${q.title}" (0–${target} ${unit}):`,`Enter progress for "${q.title}" (0–${target} ${unit}):`,`「${q.title}」の進捗を入力 (0–${target} ${unit}):`), String(q.currentCount || 0), {numeric:true,min:0,max:target});
    if(gameState.quests.find(item=>item.id===id)!==q||getCurrentGameDateKey()!==day)return;
    if (raw === null) return;
    const val = parseInt(raw, 10);
    if (isNaN(val)) return;
    const clamped = Math.max(0, Math.min(target, val));
    const diff = clamped - (q.currentCount || 0);
    if (diff !== 0) adjustQuestCount(id, diff, true);
}

function handleAddQuest(e) {
    e.preventDefault();
    const titleEl = document.getElementById('q-title');
    const catEl = document.getElementById('q-category');
    const timeEl = document.getElementById('q-timeslot');
    const statEl = document.getElementById('q-stat');
    const xpEl = document.getElementById('q-xp');
    const goldEl = document.getElementById('q-gold');
    const trackEl = document.getElementById('q-tracking-type');

    const title = titleEl ? titleEl.value.trim() : '';
    if (!title) return;

    const category = catEl ? catEl.value : 'Daily Quest';
    const timeSlot = timeEl ? timeEl.value : 'Fleksibel';
    const stat = statEl ? statEl.value : 'INT';
    const xp = Math.min(100000,Math.max(5, parseInt(xpEl ? xpEl.value : '30', 10) || 30));
    const gold = Math.min(100000,Math.max(5, parseInt(goldEl ? goldEl.value : '25', 10) || 25));
    const trackingType = trackEl ? trackEl.value : 'check';

    const newQuest = {
        id: 'q_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        title,
        category,
        timeSlot,
        stat,
        xp,
        gold,
        trackingType,
        activeDays: readSelectedDays('add'),
        ...window.RPGStability?.schedule('q', category),
        completed: false
    };

    if(window.RPGStability?.writePlan('q',newQuest)===false)return;
    if (trackingType === 'count') {
        newQuest.currentCount = 0;
        newQuest.targetCount = Math.max(2, parseInt(document.getElementById('q-target-count')?.value || '10', 10) || 10);
        newQuest.stepCount = Math.max(1, parseInt(document.getElementById('q-step-count')?.value || '1', 10) || 1);
        newQuest.unit = (document.getElementById('q-unit')?.value || 'kali').trim() || 'kali';
    }

    const beforeAdd=JSON.stringify(gameState);
    gameState.quests.unshift(newQuest);
    if(saveState()!==true){gameState=JSON.parse(beforeAdd);renderAll();return;}

    SoundFX.playQuestComplete();
    const form = document.getElementById('quest-form');
    if (form) {
        form.reset();
        catEl?.dispatchEvent(new Event('change'));
        applyDayPreset('add', [0, 1, 2, 3, 4, 5, 6]);
        toggleQuestCountInputs('add');
        window.RPGStability?.resetSchedule();
        form.classList.add('hidden');
    }
    renderAll();
    spawnFloatingReward('⚔️ Quest Baru Ditambahkan!');
}

function questMutation(action) {
    if (V8Core.batch) return action();
    const before=JSON.stringify(gameState), beforeStreak=Number(gameState.player.streak)||0,beforeLevel=gameState.player.level,beforeRank=currentRankIndex(gameState.player); let committed=false;
    const feedback=[];questMutationFeedback=feedback;
    V8Core.batch=true;
    try { action(); gameState.history=gameState.history||{}; gameState.history.questTouchedDate=formatDateKey(new Date()); V8Core.batch=false; questCommitInProgress=true; committed=saveState()===true; }
    catch(e){ console.warn('Quest transaction:',e); }
    finally { V8Core.batch=false;questCommitInProgress=false;questMutationFeedback=null; }
    if(!committed){gameState=JSON.parse(before);spawnFloatingReward(v6Text('Quest gagal disimpan. Progres sebelumnya dipertahankan.','Quest save failed. Previous progress retained.','クエストの保存に失敗しました。以前の進捗を保持します。'));}
    try{
        const tab=document.getElementById('tab-quests');
        if(tab&&!tab.classList.contains('hidden')){
            questViewsDirty=true;
            renderStatus(true);renderPenaltyQuestBanner();renderDailyComboBadge();renderQuests(true);
            window.V96?.refreshQuestView?.();
        }else{renderAll();}
    }catch(e){console.warn('Quest display:',e);questViewsDirty=true;}
    if(committed){for(const fn of feedback){try{fn();}catch(e){console.warn('Quest feedback:',e);}}}
    // Nonessential Android updates run after the UI has had a chance to paint.
    if(committed){
        queueCommittedQuestWidgets();
        try{R365StreakFeedback.show(beforeStreak,Number(gameState.player.streak)||0,getCurrentGameDateKey(),gameState.player.level>beforeLevel||currentRankIndex(gameState.player)>beforeRank);}catch(e){console.warn('Streak feedback:',e);}
    }
    return committed;
}

function questCanChange(q){
    if(!q)return false;
    if(!q.completed && (q.category==='Daily Quest' || q.repeatType==='recurring') && !isQuestActiveOnDate(q,getCurrentGameDateKey())){
        SoundFX.playClick();spawnFloatingReward(v6Text('Quest tidak dijadwalkan hari ini.','Quest is not scheduled today.','本日の予定にないクエストです。'));return false;
    }
    return true;
}

function questCanUndo(q){
    if(!q.completed)return true;
    if(q.repeatType==='once'&&(!q.lastReward||q.completedAt!==getCurrentGameDateKey())){spawnFloatingReward(v6Text('Undo hanya pada hari penyelesaian.','Undo is available on the completion day only.','取り消しは完了日のみ可能です。'));return false;}
    const slot=inferQuestTimeSlot(q),combo=gameState.history?.slotCombosClaimed?.[`${getCurrentGameDateKey()}_${slot}`];
    if(q.repeatType==='once'&&(!Number.isFinite(q.lastReward.xp)||!Number.isFinite(q.lastReward.gold)))return false;
    const cost=Math.max(0,Number(q.lastReward?.gold??q.gold)||0)+(q.category==='Daily Quest'&&isQuestActiveOnDate(q,getCurrentGameDateKey())?Math.max(0,Number(combo?.gold)||0):0);
    if(gameState.player.gold<cost){SoundFX.playClick();spawnFloatingReward(v6Text('Gold hadiah sudah digunakan. Gold tidak cukup untuk Undo.','Reward Gold was spent. Not enough Gold to undo.','報酬ゴールドを使用済みです。取り消しに必要なゴールドが不足しています。'));return false;}
    return true;
}

function toggleQuest(id, preserveCount = false, tier = null) {
    const q=gameState.quests.find(x=>x.id===id);
    if(!q||tier||(q.v8Tier&&q.completed)||!questCanChange(q)||!questCanUndo(q))return false;
    return questMutation(()=>applyQuestToggle(id,preserveCount,tier));
}

function applyQuestToggle(id, preserveCount = false, tier = null) {
    const q = gameState.quests.find(item => item.id === id);
    if (!q) return;

    const todayKey = getCurrentGameDateKey(), mutationState=gameState;
    if(q.v8Tier && q.completed)return;
    if(tier)return;

    const rewardScale = tier ? V8Core.tiers[tier].reward : 1;

    if (!q.completed) {
        if(tier)q.v8Tier=tier;
        q.completed = true;
        if(q.repeatType==='once'){q.completedAt=todayKey;q.archivedAt=todayKey;}
        // V7 raid ledger must be updated before addRewards() triggers saveState().
        if (q.category === 'Daily Quest' && window.V7Raid) window.V7Raid.recordQuest(q, todayKey, V8Core.credit(q));
        if (q.trackingType === 'count' && !preserveCount) {
            q.currentCount = tier ? V8Core.target(q,tier) : q.targetCount || 1;
        }

        let effectiveBaseXp = q.xp;
        if (q.category === 'Daily Quest' && getTodayDailyXpEarned() >= 350) {
            effectiveBaseXp = Math.max(8, Math.round(q.xp * 0.5));
        }

        if(q.rewardCritDate!==todayKey || typeof q.rewardCrit!=='boolean') {q.rewardCritDate=todayKey;q.rewardCrit=Math.random()<0.12;}
        const isCrit=q.rewardCrit;
        const effectiveBaseGold = isCrit ? Math.round(q.gold * 1.5) : q.gold;
        if (isCrit) {
            SoundFX.playCritical();
            document.body.classList.remove('animate-crit-flash');
            void document.body.offsetWidth;
            document.body.classList.add('animate-crit-flash');
        } else {
            SoundFX.playQuestComplete();
        }

        const statXpEarned = Math.round(getQuestStatXpGain(q)*rewardScale);
        const rewardResult = addRewards(Math.round(effectiveBaseXp*rewardScale), Math.round(effectiveBaseGold*rewardScale), q.stat, statXpEarned, isCrit, result => {
            q.lastReward = { xp: result.finalXp, gold: result.finalGold, stat: q.stat, statXpGain: result.statXpGain, statCurveVersion: result.statCurveVersion };
        }, null, q.category === 'Daily Quest' ? 'daily' : null);
        if (isCrit) {
            spawnFloatingReward(`⚡ CRITICAL CLEAR! +${rewardResult.finalXp} XP | +${rewardResult.finalGold} Gold (1.5x)`);
        }

        if (q.category === 'Recovery Quest') {
            syncPlayerMaxHp();
            const baseHeal = q.hpHeal || 20;
            const wasFatigued = (gameState.player.hp / gameState.player.maxHp) < 0.30;
            const minSafeHp = Math.ceil(gameState.player.maxHp * 0.30);
            const targetHp = Math.min(gameState.player.maxHp, gameState.player.hp + baseHeal);
            const finalHp = wasFatigued ? Math.max(targetHp, minSafeHp) : targetHp;
            const actualHealed = Math.max(0, finalHp - gameState.player.hp);
            gameState.player.hp = finalHp;
            q.lastReward.hpHealed = actualHealed;
            setTimeout(() => {
                if(gameState!==mutationState)return;
                spawnFloatingReward(`🌿 Recovery! +${actualHealed} HP${wasFatigued ? ' & Status Fatigue (-20% EXP) Dihapus!' : ''}`);
            }, 300);
        }

        recordActivityHistory(tier ? `${q.title} · ${tier}` : q.title, q.category, q.stat, rewardResult.finalXp, rewardResult.finalGold, q.id, rewardResult.balanceBaseXp);

        // Penalty Quest hanya dihitung dari Daily Quest yang benar-benar diselesaikan.
        // Hook ini sebelumnya belum dipanggil, sehingga progress penalty tidak pernah bertambah.
        if (q.category === 'Daily Quest' && V8Core.credit(q)===1) {
            const penaltyProgress = advancePenaltyQuestProgress(q.id, todayKey);
            if (penaltyProgress?.completed) {
                SoundFX.playQuestComplete();
                spawnFloatingReward(`🛡️ PENALTY CLEARED! +${penaltyProgress.rewardHp} HP & +${penaltyProgress.rewardGold} Gold`);
            } else if (penaltyProgress) {
                spawnFloatingReward(`⚠️ PENALTY QUEST: ${penaltyProgress.progress}/${penaltyProgress.targetCount} Daily Quest`);
            }
        }

        if (q.category === 'Daily Quest') {
            const slot = inferQuestTimeSlot(q);
            if (['Pagi', 'Siang', 'Sore', 'Malam'].includes(slot)) {
                if (!gameState.history.slotCombosClaimed) gameState.history.slotCombosClaimed = {};
                const comboKey = `${todayKey}_${slot}`;
                const slotQuests = gameState.quests.filter(item => item.category === 'Daily Quest' && inferQuestTimeSlot(item) === slot && isQuestActiveOnDate(item,todayKey));
                if (slotQuests.length > 0 && slotQuests.every(item => V8Core.credit(item)===1) && !gameState.history.slotCombosClaimed[comboKey]) {
                    const comboReward = addRewards(15, 25, 'WIS', 15, true, result => {
                        gameState.history.slotCombosClaimed[comboKey] = {
                            xp: result.finalXp, gold: result.finalGold, statXpGain: result.statXpGain, statCurveVersion: result.statCurveVersion
                        };
                    });
                    setTimeout(() => {
                        if(gameState!==mutationState)return;
                        spawnFloatingReward(`🔥 ${slot.toUpperCase()} SWEEP COMBO! +${comboReward.finalGold} Gold & +15 WIS XP`);
                    }, 350);
                }
            }

            const dailyQuests = gameState.quests.filter(item => item.category === 'Daily Quest' && isQuestActiveOnDate(item, todayKey));
            const doneCount = V8Core.sum(dailyQuests);
            const ratio = dailyQuests.length > 0 ? (doneCount / dailyQuests.length) : 0;

            if (ratio >= getStreakThresholdRatio() && gameState.lastStreakDate !== todayKey) {
                gameState.player.streak = (gameState.player.streak || 0) + 1;
                if (gameState.player.streak > (gameState.player.longestStreak || 0)) {
                    gameState.player.longestStreak = gameState.player.streak;
                }
                gameState.lastStreakDate = todayKey;

            }
        }
        syncSystemReminders();
    } else {
        q.completed = false;
        if(q.repeatType==='once'){delete q.completedAt;delete q.archivedAt;}
        if (q.trackingType === 'count' && !preserveCount) {
            q.currentCount = 0;
        }
        SoundFX.playUndo();

        const rev = q.lastReward || { xp: q.xp, gold: q.gold, stat: q.stat, statXpGain: getQuestStatXpGain(q) };
        if (q.category === 'Recovery Quest' && rev.hpHealed) {
            gameState.player.hp = Math.max(1, gameState.player.hp - rev.hpHealed);
        }
        revokeRewards(rev.xp, rev.gold, rev.stat, rev.statXpGain ?? rev.statGain ?? getQuestStatXpGain(q), rev.statCurveVersion ?? 1);
        delete q.lastReward;

        if (gameState.history && Array.isArray(gameState.history.logs)) {
            const logMatch = V84History.findLog(gameState,l=>l.questId===q.id&&l.dateStr===todayKey);
            if (logMatch) {
                logMatch.array.splice(logMatch.index, 1);
            }
            if (gameState.history.dailyCounts && gameState.history.dailyCounts[todayKey]) {
                gameState.history.dailyCounts[todayKey] = Math.max(0, gameState.history.dailyCounts[todayKey] - 1);
            }
        }

        if (q.category === 'Daily Quest') {
            const slot = inferQuestTimeSlot(q);
            const comboKey = `${todayKey}_${slot}`;
            if (isQuestActiveOnDate(q,todayKey) && gameState.history.slotCombosClaimed && gameState.history.slotCombosClaimed[comboKey]) {
                const cRev = gameState.history.slotCombosClaimed[comboKey];
                revokeRewards(cRev.xp, cRev.gold, 'WIS', cRev.statXpGain ?? 15, cRev.statCurveVersion ?? 1);
                delete gameState.history.slotCombosClaimed[comboKey];
            }

            if (gameState.lastStreakDate === todayKey) {
                const dailyQuests = gameState.quests.filter(item => item.category === 'Daily Quest' && isQuestActiveOnDate(item, todayKey));
                const doneCount = V8Core.sum(dailyQuests);
                const ratio = dailyQuests.length > 0 ? (doneCount / dailyQuests.length) : 0;
                if (ratio < getStreakThresholdRatio()) {
                    gameState.player.streak = Math.max(0, (gameState.player.streak || 1) - 1);
                    gameState.lastStreakDate = null;
                }
            }
        }

        spawnFloatingReward(`↩️ Dibatalkan: -${rev.xp} XP | -${rev.gold} Gold`);
        syncSystemReminders();
    }

    saveState();
    renderAll();
}

function deleteQuest(id) {
    if(gameState.quests.find(q=>q.id===id)?.v8Tier){V8Core.lockNotice();return;}
    SoundFX.playClick();
    const beforeDelete=JSON.stringify(gameState);
    gameState.quests = gameState.quests.filter(q => q.id !== id);
    if(saveState()!==true){gameState=JSON.parse(beforeDelete);return;}
    renderAll();
    syncSystemReminders();
    spawnFloatingReward('🗑️ Quest Dihapus');
}
