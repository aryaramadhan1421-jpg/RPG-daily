function openRankRoadmapModal() {
    SoundFX.playClick();
    const listEl = document.getElementById('rank-roadmap-list');
    if (!listEl) return;
    const curLvl = gameState.player.level;
    const avgStat = getAverageStatLevel(gameState.player.stats);
    const currentRank = getPlayerRank(curLvl, gameState.player.stats);

    const emblems=['M7 5H25V15Q25 23 16 28Q7 23 7 15Z','M16 3L27 12 23 25 9 25 5 12Z M11 15L16 9 21 15','M16 2L29 16 16 30 3 16Z M10 16L16 10 22 16 16 22Z','M16 3L20 11 29 12 23 19 25 28 16 24 7 28 9 19 3 12 12 11Z','M16 3L21 10 29 6 26 18 29 24 16 30 3 24 6 18 3 6 11 10Z','M3 8L10 15 16 4 22 15 29 8 25 26H7Z M8 22H24','M16 2L21 9 29 6 26 15 31 21 22 23 16 30 10 23 1 21 6 15 3 6 11 9Z M16 9L23 16 16 23 9 16Z'];
    listEl.innerHTML = RANKS_CATALOG.map((r,i) => {
        const requirement = v6Text(
            `Lv. ${r.minLevel} · Rata-rata atribut ${r.minAvgStat}`,
            `Level ${r.minLevel} · Avg stat ${r.minAvgStat}`,
            `レベル ${r.minLevel} · 平均能力値 ${r.minAvgStat}`
        );
        const isUnlocked = curLvl >= r.minLevel && avgStat >= r.minAvgStat;
        const isCurrent = r.minLevel === currentRank.minLevel;
        const status = isCurrent ? v6Text('Saat ini', 'Current', '現在')
            : isUnlocked ? v6Text('Diraih', 'Reached', '到達') : v6Text('Terkunci', 'Locked', 'ロック');
        return `
            <div class="r3-rank-row" data-current="${isCurrent}">
                <svg class="icon r3501-rank-emblem" style="--rank-emblem:${r.accentColor}" width="24" height="24" viewBox="0 0 32 32" aria-hidden="true"><path d="${emblems[i]}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" fill="currentColor" fill-opacity=".10"/></svg>
                <div>
                    <strong>${r.title}</strong>
                    <small>${requirement}</small>
                    <small>${r.perkText}</small>
                </div>
                <span>${status}</span>
            </div>
        `;
    }).join('');

    if (typeof applyAppLanguage === 'function') applyAppLanguage();
    openModal('modal-rank-roadmap');
}

function renderStatus(questOnly=false) {
    const habitProgress=document.getElementById('r331-habit-progress');
    if(habitProgress){const q=gameState.quests.filter(q=>q.category==='Daily Quest'&&isQuestActiveOnDate(q,getCurrentGameDateKey()));const done=V8Core.sum(q);const pct=q.length?Math.round(done/q.length*100):0;document.getElementById('r331-habit-count').textContent=`${Number(done.toFixed(2))} / ${q.length}`;document.getElementById('r331-habit-percent').textContent=q.length?`${pct}%`:'—';habitProgress.value=pct;}

    const p = gameState.player;
    const reqXp = getRequiredXP(p.level);
    const rank = getPlayerRank(p.level);
    const mult = getStreakMultiplier();
    const balanceStatus = document.getElementById('progression-balance-status');
    if (balanceStatus) balanceStatus.textContent = statCurveVersion() === 2
        ? v6Text('Bonus EXP Daily aktif', 'Daily EXP bonus active', 'デイリーEXPボーナス有効')
        : v6Text('Balanced Stat mulai besok', 'Balanced Stat starts next day', 'バランス型能力値：翌日開始');

    document.getElementById('r3-score-streak').textContent = p.streak;
    document.getElementById('r3-score-shields').textContent = p.shields || 0;
    document.getElementById('r3-score-gold').textContent = Math.max(0, Math.floor(Number(p.gold) || 0)).toLocaleString(statusLocale());
    document.getElementById('r3-shop-gold').textContent = document.getElementById('r3-score-gold').textContent;
    document.getElementById('player-name-display').textContent = p.name||v6Text("Nama Hunter","Hunter Name","ハンター名");
    const jobDisp = document.getElementById('player-job-display');
    if (jobDisp) jobDisp.textContent = window.R3Evolution?.job(p) || p.job || 'Shadow Monarch';
    document.getElementById('player-level').textContent = p.level;

    const rankBadge = document.getElementById('player-rank-badge');
    rankBadge.textContent = rank.rankCode === 'NATIONAL' ? 'National' : rank.rankCode.replace('-RANK', '-Rank');
    rankBadge.dataset.fullRank = rank.title;
    rankBadge.title = rank.title;
    rankBadge.setAttribute('aria-label', rank.title);
    rankBadge.style.cssText = `font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 2px 8px; border-radius: 4px; cursor: pointer; ${rank.style}`;
    // Rank frames are earned immediately on rank-up, not bought with Crystals.
    // Reconcile entitlements only when Rank actually changed; the operation is idempotent.
    if (window.V7Raid && typeof window.V7Raid.syncRankFrames === 'function') {
        const granted = window.V7Raid.syncRankFrames();
        if (granted) {
            if (typeof window.V7Raid.applyCosmetics === 'function') window.V7Raid.applyCosmetics();
            if (typeof window.V7Raid.renderAppearance === 'function') window.V7Raid.renderAppearance();
        }
    }


    if(questOnly)return;
    const rankNextLabel = document.getElementById('rank-next-label');
    const rankTargetLvl = document.getElementById('rank-target-lvl');
    const rankProgBar = document.getElementById('rank-progress-bar');
    if (rankNextLabel && rankTargetLvl && rankProgBar) {
        if (rank.next) {
            const lvlPct = Math.min(1, p.level / Math.max(1, rank.next.minLevel));
            const statPct = Math.min(1, rank.avgStat / Math.max(1, rank.next.minAvgStat));
            const pctRank = Math.min(99, Math.max(8, Math.round(((lvlPct + statPct) / 2) * 100)));
            rankNextLabel.textContent = v6Text('Rank berikutnya', 'Next rank', '次のランク') + ' · ' + (rank.next.rankCode === 'NATIONAL' ? 'National' : rank.next.rankCode.replace('-RANK', ''));
            rankNextLabel.title = statusText('rankNext', {rank:rank.next.rankCode, level:rank.next.minLevel, stat:rank.next.minAvgStat});
            rankTargetLvl.textContent = `Lv. ${p.level}/${rank.next.minLevel} · Stat ${rank.avgStat}/${rank.next.minAvgStat}`;
            rankProgBar.style.width = `${pctRank}%`;
        } else {
            rankNextLabel.textContent = statusText('rankMax');
            rankNextLabel.removeAttribute('title');
            rankTargetLvl.textContent = `Lv.${p.level} • Avg Stat ${rank.avgStat}`;
            rankProgBar.style.width = '100%';
        }
    }

    const multBadge = document.getElementById('xp-multiplier-badge');
    if (mult > 1) {
        multBadge.textContent = `${mult}x XP`;
        multBadge.classList.remove('hidden');
    } else {
        multBadge.classList.add('hidden');
    }

    const hpCond = getHpCondition();
    const hpPct = Math.min(100, Math.round((p.hp / p.maxHp) * 100));
    document.getElementById('hp-text').textContent = `${p.hp} / ${p.maxHp}`;
    document.getElementById('hp-bar').style.width = `${hpPct}%`;
    const hpCondBadge = document.getElementById('hp-condition-badge');
    if (hpCondBadge) {
        hpCondBadge.textContent = hpCond.label;
        hpCondBadge.style.cssText = `font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 4px; ${hpCond.style}`;
    }

    const xpPct = Math.min(100, Math.round((p.xp / reqXp) * 100));
    document.getElementById('xp-text').textContent = `${p.xp} / ${reqXp} XP`;
    document.getElementById('xp-bar').style.width = `${xpPct}%`;

    const maxCurrentStat = Math.max(p.stats.STR, p.stats.INT, p.stats.WIS, p.stats.CHR);
    const tierInfo = getStatTierInfo(maxCurrentStat, rank);
    const scaleBadge = document.getElementById('stat-scale-badge');
    if (scaleBadge) {
        scaleBadge.textContent = tierInfo.tier;
    }

    if (!p.statXp) p.statXp = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
    ['STR', 'INT', 'WIS', 'CHR'].forEach(stat => {
        const lvl = p.stats[stat] || 1;
        const curStatXp = p.statXp[stat] || 0;
        const reqStatXp = getRequiredStatXP(lvl);
        const isMax = lvl >= MAX_STAT_LEVEL;
        const barPct = isMax ? 100 : Math.min(100, Math.round((curStatXp / reqStatXp) * 100));
        document.getElementById(`stat-${stat}-val`).textContent = `Lv.${lvl}`;
        const xpLbl = document.getElementById(`stat-${stat}-xp`);
        if (xpLbl) xpLbl.textContent = isMax ? 'MAX LEVEL' : `${curStatXp} / ${reqStatXp} XP`;
        document.getElementById(`stat-${stat}-bar`).style.width = `${barPct}%`;
    });

    const passives = getAttributePassives();
    const pStrEl = document.getElementById('perk-STR-text');
    const pIntEl = document.getElementById('perk-INT-text');
    const pWisEl = document.getElementById('perk-WIS-text');
    const pChrEl = document.getElementById('perk-CHR-text');
    if (pStrEl) pStrEl.textContent = statusText('passiveStr', {value: passives.bonusMaxHp});
    if (pIntEl) pIntEl.textContent = statusText('passiveInt', {value: (passives.intXpBonus * 100).toFixed(1)});
    if (pWisEl) pWisEl.textContent = statusText('passiveWis', {value: (passives.wisDmgReduce * 100).toFixed(1)});
    if (pChrEl) pChrEl.textContent = statusText('passiveChr', {value: (passives.chrShopDiscount * 100).toFixed(0)});

    renderPlayerPortrait();
    updateRadarChart(p.stats, tierInfo.cap);
    renderAnalyticsMetrics();
    if (window.V7Growth) {
        try { window.V7Growth.render(); } catch (growthError) { console.warn('Growth card render:', growthError); }
    }

    const activeTitle = getActiveTitleObj();
    const unlockedCount = TITLES_CATALOG.filter(t => t.checkUnlocked(gameState)).length;
    const titleNameEl = document.getElementById('active-title-name');
    const unlockedCountEl = document.getElementById('unlocked-titles-count');
    const totalTitlesEl = document.getElementById('total-titles-count');
    if (titleNameEl) titleNameEl.textContent = r344TitleName(activeTitle);
    if (unlockedCountEl) unlockedCountEl.textContent = unlockedCount;
    if (totalTitlesEl) totalTitlesEl.textContent = TITLES_CATALOG.length;
}

function setRadarChartMode(mode) {
    SoundFX.playClick();
    currentRadarMode = mode;
    const btnAll = document.getElementById('radar-toggle-all');
    const btn7d = document.getElementById('radar-toggle-7d');
    if (btnAll && btn7d) {
        btnAll.setAttribute('aria-pressed', String(mode === 'ALL'));
        btn7d.setAttribute('aria-pressed', String(mode !== 'ALL'));
        if (mode === 'ALL') {
            btnAll.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: rgba(6,182,212,0.25); color: #67e8f9; border: 1px solid rgba(34,211,238,0.5);';
            btn7d.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: transparent; color: #94a3b8; border: 1px solid transparent;';
        } else {
            btn7d.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: rgba(168,85,247,0.25); color: #e9d5ff; border: 1px solid rgba(192,132,252,0.55);';
            btnAll.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: transparent; color: #94a3b8; border: 1px solid transparent;';
        }
    }
    const maxCurrentStat = Math.max(gameState.player.stats.STR, gameState.player.stats.INT, gameState.player.stats.WIS, gameState.player.stats.CHR);
    const tierInfo = getStatTierInfo(maxCurrentStat);
    updateRadarChart(gameState.player.stats, tierInfo.cap);
}

function getLast7DaysStatActivity() {
    const counts = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
    const baseDate = parseDateKey(getCurrentGameDateKey());
    const validDates = new Set();
    for (let i = 0; i < 7; i++) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() - i);
        validDates.add(formatDateKey(d));
    }
    const logs = [...validDates].flatMap(day=>V84History.onDate(gameState,'logs',day));
    logs.forEach(l => {
        if (validDates.has(l.dateStr) && l.stat && counts[l.stat] !== undefined) {
            counts[l.stat] += 1;
        }
    });
    return counts;
}

function updateRadarChart(stats, dynamicCap = 100) {
    const poly = document.getElementById('radar-data-poly');
    if (!poly) return;
    const cx = 120, cy = 92, maxR = 62;
    const subEl = document.getElementById('radar-mode-subtitle');

    let rSTR, rINT, rWIS, rCHR;
    if (currentRadarMode === '7D') {
        const counts = getLast7DaysStatActivity();
        const peak = Math.max(5, counts.STR, counts.INT, counts.WIS, counts.CHR);
        const norm7 = (v) => Math.min(1, Math.max(0.15, v / peak));
        rSTR = norm7(counts.STR) * maxR;
        rINT = norm7(counts.INT) * maxR;
        rWIS = norm7(counts.WIS) * maxR;
        rCHR = norm7(counts.CHR) * maxR;
        poly.setAttribute('fill', 'rgba(168, 85, 247, 0.26)');
        poly.setAttribute('stroke', '#c084fc');
        if (subEl) subEl.textContent = statusText('radar7d', {str: counts.STR, int: counts.INT, wis: counts.WIS, chr: counts.CHR});
    } else {
        const maxVal = dynamicCap;
        const norm = (v) => Math.min(1, Math.max(0.15, v / maxVal));
        rSTR = norm(stats.STR) * maxR;
        rINT = norm(stats.INT) * maxR;
        rWIS = norm(stats.WIS) * maxR;
        rCHR = norm(stats.CHR) * maxR;
        poly.setAttribute('fill', 'rgba(0, 240, 255, 0.24)');
        poly.setAttribute('stroke', '#00f0ff');
        if (subEl) subEl.textContent = statusText('radarAll');
    }

    const pSTR = `${cx},${(cy - rSTR).toFixed(1)}`;
    const pINT = `${(cx + rINT).toFixed(1)},${cy}`;
    const pWIS = `${cx},${(cy + rWIS).toFixed(1)}`;
    const pCHR = `${(cx - rCHR).toFixed(1)},${cy}`;

    poly.setAttribute('points', `${pSTR} ${pINT} ${pWIS} ${pCHR}`);
    document.getElementById('node-STR').setAttribute('cy', (cy - rSTR).toFixed(1));
    document.getElementById('node-INT').setAttribute('cx', (cx + rINT).toFixed(1));
    document.getElementById('node-WIS').setAttribute('cy', (cy + rWIS).toFixed(1));
    document.getElementById('node-CHR').setAttribute('cx', (cx - rCHR).toFixed(1));
}

function renderAnalyticsMetrics() {
    const p = gameState.player;
    if ((p.streak || 0) > (p.longestStreak || 0)) {
        p.longestStreak = p.streak;
    }
    const longestEl = document.getElementById('metric-longest-streak');
    if (longestEl) {
        const longest = p.longestStreak || p.streak || 0;
        longestEl.textContent = v6Text(`${longest} hari`, `${longest} ${longest === 1 ? 'day' : 'days'}`, `${longest}日`);
    }

    const totalMins = typeof p.dungeonMinutesTotal === 'number'
        ? p.dungeonMinutesTotal
        : ((p.dungeonClears || 0) * 25);
    const hoursEl = document.getElementById('metric-dungeon-hours');
    if (hoursEl) hoursEl.textContent = v97Duration(totalMins);

    const rateEl = document.getElementById('metric-weekly-rate');
    if (rateEl) {
        const dailyQuests = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, getCurrentGameDateKey()));
        const baseDate=parseDateKey(getCurrentGameDateKey());
        const monday=new Date(baseDate);monday.setDate(baseDate.getDate()-((baseDate.getDay()+6)%7));
        let done=V8Core.sum(dailyQuests),total=dailyQuests.length;
        for(const [key,e] of Object.entries(gameState.history?.evaluations||{})){
            if(key>=formatDateKey(monday)&&key<getCurrentGameDateKey()&&Number.isInteger(e.totalDaily)&&e.totalDaily>=0&&Number.isInteger(e.doneCount)&&e.doneCount>=0&&e.doneCount<=e.totalDaily){total+=e.totalDaily;done+=V8Core.evaluationCredit(e);}
        }
        rateEl.textContent=total?`${Math.round(done/total*100)}%`:'—';
    }
}

function renderPlayerPortrait() {
    const container = document.getElementById('player-portrait-render');
    if (!container || typeof gameState === 'undefined' || !gameState.player) return;

    const p = gameState.player;
    if (window.R3Evolution?.portrait(container,p)) return;
    if (p.avatarType === 'custom' && p.avatarCustomDataUrl) {
        container.innerHTML = `<img src="${p.avatarCustomDataUrl}" alt="Hunter Avatar" style="width: 100%; height: 100%; object-fit: cover;">`;
    } else {
        const found = CYBER_AVATARS_CATALOG.find(a => a.id === p.avatarId) || CYBER_AVATARS_CATALOG[0];
        container.innerHTML = found ? found.svg : '';
    }
}

function openAvatarModal() {
    SoundFX.playClick();
    const grid = document.getElementById('avatar-preset-grid');
    if (grid) {
        const p = gameState.player;
        grid.innerHTML = CYBER_AVATARS_CATALOG.map(av => {
            const isSelected = p.avatarType === 'svg' && p.avatarId === av.id;
            return `
                <button type="button" onclick="selectCyberAvatar('${av.id}')" style="padding: 0.45rem; border-radius: 0.75rem; background: ${isSelected ? 'rgba(6,182,212,0.22)' : 'rgba(15,23,42,0.85)'}; border: 1.5px solid ${isSelected ? '#22d3ee' : '#334155'}; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer;">
                    <div style="width: 3.1rem; height: 3.1rem; border-radius: 0.6rem; overflow: hidden; border: 1px solid rgba(255,255,255,0.12);">${av.svg}</div>
                    <span class="font-display truncate" style="font-size: 9px; font-weight: 700; color: ${isSelected ? '#67e8f9' : '#cbd5e1'}; max-width: 100%;">${av.name}</span>
                </button>
            `;
        }).join('');
    }
    window.R3Evolution?.open();
    openModal('modal-avatar-picker');
}

function selectCyberAvatar(avatarId) {
    const foundAv = CYBER_AVATARS_CATALOG.find(a => a.id === avatarId);
    if(!foundAv) return;
    const before = {...gameState.player};
    gameState.player.avatarType = 'svg';
    gameState.player.avatarId = avatarId;
    if (foundAv) {
        gameState.player.job = foundAv.name;
    }
    if(saveState()!==true){Object.assign(gameState.player,before);window.R3Evolution?.error();return;}
    SoundFX.playQuestComplete();
    renderStatus();
    window.V7Raid?.renderAppearance();
    window.R3Evolution?.refreshClassic();
    spawnFloatingReward(`🎭 Avatar & Job: ${foundAv.name}!`);
}

function handleAvatarFileUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const SIZE = 160;
            canvas.width = SIZE;
            canvas.height = SIZE;
            const ctx = canvas.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, SIZE, SIZE);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
            const before={...gameState.player};
            const hadCustom=Object.prototype.hasOwnProperty.call(gameState.player,'avatarCustomDataUrl');
            gameState.player.avatarType = 'custom';
            gameState.player.avatarCustomDataUrl = compressedDataUrl;
            if(saveState()!==true){Object.assign(gameState.player,before);if(!hadCustom)delete gameState.player.avatarCustomDataUrl;window.R3Evolution?.error();return;}
            SoundFX.playQuestComplete();
            renderStatus();
            window.V7Raid?.renderAppearance();
            closeModal('modal-avatar-picker');
            spawnFloatingReward('📸 Foto Hunter Berhasil Diunggah & Dikompres!');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
}

function renderHistory() {
    const heatmapEl = document.getElementById('habit-heatmap');
    const logListEl = document.getElementById('history-log-list');
    const totalBadgeEl = document.getElementById('total-completed-badge');
    const datePickerEl = document.getElementById('custom-date-picker');
    const dateLabelEl = document.getElementById('active-date-label');
    const logTitleEl = document.getElementById('history-log-title');
    const toggleAllBtn = document.getElementById('btn-toggle-all-logs');
    if (!heatmapEl || !logListEl) return;

    const activeDateStr = gameState.selectedHistoryDate || getCurrentGameDateKey();
    const todayStr = formatDateKey(new Date());
    const dailyCounts = gameState.history?.dailyCounts || {};
    const rawLogs = showAllHistoryLogs ? V84History.records(gameState,'logs',v84HistoryMonth||undefined) : V84History.onDate(gameState,'logs',activeDateStr);
    const logs = window.V86Treasury ? V86Treasury.filterHistory(rawLogs) : rawLogs;

    if (datePickerEl) datePickerEl.value = activeDateStr;
    if (dateLabelEl) {
        dateLabelEl.textContent = activeDateStr === todayStr
            ? `${formatReadableDate(activeDateStr)} (${statusText('today')})`
            : formatReadableDate(activeDateStr);
    }

    const totalDone = Object.values(dailyCounts).reduce((acc, val) => acc + (Number(val) || 0), 0);
    totalBadgeEl.textContent = statusText('completed', {count:totalDone});

    heatmapEl.innerHTML = '';
    const baseDate = parseDateKey(activeDateStr);
    const dayFmt = new Intl.DateTimeFormat(historyDateLocale(), {weekday: 'short'});

    for (let i = 13; i >= 0; i--) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() - i);
        const key = formatDateKey(d);
        const count = dailyCounts[key] || 0;
        const isSelected = key === activeDateStr;

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.onclick = () => selectHistoryDate(key);
        cell.dataset.activity = count >= 4 ? '4' : count >= 2 ? '2' : count ? '1' : '0';
        cell.setAttribute('aria-pressed', String(isSelected));
        const missionsText = typeof v6Text === 'function' ? v6Text('misi selesai', 'missions completed', 'クエスト完了') : 'misi selesai';
        cell.title = `${formatReadableDate(key)}: ${count} ${missionsText}`;
        cell.innerHTML = `
            <span class="font-display" style="font-size: 9px; text-transform: uppercase; opacity: 0.85;">${dayFmt.format(d)}</span>
            <span class="font-display" style="font-size: 0.75rem; font-weight: 700; line-height: 1.2;">${d.getDate()}</span>
            <span style="font-size: 9px; font-weight: 700; margin-top: 2px;">${count > 0 ? count + 'x' : '-'}</span>
        `;
        heatmapEl.appendChild(cell);
    }

    const pageSize=50;
    v84HistoryPage=Math.min(v84HistoryPage,Math.max(0,Math.ceil(logs.length/pageSize)-1));
    const displayedLogs = showAllHistoryLogs ? logs.slice(v84HistoryPage*pageSize,(v84HistoryPage+1)*pageSize) : logs;
    let archiveControls=document.getElementById('v84-history-controls');
    if(!archiveControls){archiveControls=document.createElement('div');archiveControls.id='v84-history-controls';archiveControls.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0;font-size:12px;';logListEl.before(archiveControls);}
    archiveControls.hidden=!showAllHistoryLogs;
    archiveControls.style.display=showAllHistoryLogs?'flex':'none';archiveControls.replaceChildren();
    if(showAllHistoryLogs){
        const select=document.createElement('select');select.style.cssText='max-width:100%;background:var(--bg-slate-900);color:var(--cyan-400);border:1px solid #334155;border-radius:6px;padding:6px;';
        select.setAttribute('aria-label',v6Text('Bulan arsip','Archive month','記録月'));
        const months=new Set(V84History.listMonths(gameState));
        try{for(const d of [...Object.keys(JSON.parse(localStorage.getItem('system_rpg_v6_journal')||'{}')),...Object.keys(JSON.parse(localStorage.getItem('system_rpg_v85_journal_drafts')||'{}'))])if(/^\d{4}-\d{2}-\d{2}$/.test(d))months.add(d.slice(0,7));}catch(_){}
        for(const m of ['',...[...months].sort().reverse()]){const o=document.createElement('option');o.value=m;o.textContent=m||v6Text('Semua bulan','All months','全期間');select.append(o);}select.value=v84HistoryMonth;
        select.onchange=()=>{SoundFX.playClick();v84HistoryMonth=select.value;v84HistoryPage=0;renderHistory();};archiveControls.append(select);
        const pages=Math.max(1,Math.ceil(logs.length/pageSize));
        for(const dir of [-1,1]){const b=document.createElement('button');b.type='button';b.textContent=dir<0?'‹':'›';b.style.cssText='min-width:44px;min-height:36px;border:1px solid #334155;border-radius:6px;';b.disabled=dir<0?v84HistoryPage===0:v84HistoryPage>=pages-1;b.setAttribute('aria-label',dir<0?v6Text('Sebelumnya','Previous','前へ'):v6Text('Berikutnya','Next','次へ'));b.onclick=()=>{SoundFX.playClick();v84HistoryPage+=dir;renderHistory();};archiveControls.append(b);}
        const label=document.createElement('span');label.textContent=`${v84HistoryPage+1}/${pages}`;archiveControls.append(label);
    }

    if(window.V86Treasury) V86Treasury.historyControls(logListEl);
    if (logTitleEl) {
        logTitleEl.textContent = showAllHistoryLogs
            ? statusText('allHistory', {count:logs.length})
            : statusText('dateHistory', {date:activeDateStr, count:displayedLogs.length});
    }
    if (toggleAllBtn) {
        toggleAllBtn.textContent = showAllHistoryLogs ? statusText('filterDate') : statusText('viewAll');
    }

    logListEl.innerHTML = '';
    logListEl.style.removeProperty('--r346-history-height');
    const journals = (gameState.history?.journals || []).filter(j => (!window.V86Treasury || V86Treasury.showJournal(j)) && (showAllHistoryLogs ? (!v84HistoryMonth || String(j.dateStr).startsWith(v84HistoryMonth)) : j.dateStr === activeDateStr));
    if (!window.V86Treasury && displayedLogs.length === 0 && journals.length === 0 && !Object.keys((()=>{try{return {...JSON.parse(localStorage.getItem("system_rpg_v6_journal")||"{}"),...JSON.parse(localStorage.getItem("system_rpg_v85_journal_drafts")||"{}")}}catch(_){return {}}})()).some(day => showAllHistoryLogs ? (!v84HistoryMonth || day.startsWith(v84HistoryMonth)) : day === activeDateStr)) {
        logListEl.innerHTML = `<p style="font-size: 0.75rem; color: #64748b; text-align: center; padding: 0.75rem 0;">${statusText('noQuests', {date:activeDateStr})}</p>`;
        return;
    }

    journals.forEach(j => {
        const jCard = document.createElement('div');
        jCard.style.cssText = 'background: rgba(88,28,135,0.22); border: 1px solid rgba(168,85,247,0.45); border-radius: 0.75rem; padding: 0.55rem 0.75rem; margin-bottom: 0.375rem;';
        jCard.innerHTML = `
            <div class="flex items-center justify-between" style="font-size: 10px; color: #d8b4fe; margin-bottom: 3px;">
                <span class="font-display" style="font-weight: 700;">📜 AWAKENING JOURNAL (${j.dateStr})</span>
                <span class="font-display" style="color: #34d399; font-weight: 700;">+15 WIS</span>
            </div>
            ${j.gratitude ? `<p style="font-size: 11px; color: #f1f5f9;">✨ Syukur: ${escapeHtml(j.gratitude)}</p>` : ''}
            ${j.improve ? `<p style="font-size: 11px; color: #cbd5e1; margin-top: 2px;">🎯 Besok: ${escapeHtml(j.improve)}</p>` : ''}
        `;
        logListEl.appendChild(jCard);
    });

    // Full Hunter Journal is independent of the short Habit Tracker journal.
    // Read-only here: browsing history must never change the active game day.
    try {
        const savedEntries = JSON.parse(localStorage.getItem('system_rpg_v6_journal') || '{}');
        const draftEntries = JSON.parse(localStorage.getItem('system_rpg_v85_journal_drafts') || '{}');
        const hunterEntries=Object.fromEntries([...new Set([...Object.keys(savedEntries),...Object.keys(draftEntries)])].map(day=>[day,{...savedEntries[day],...draftEntries[day],readingReflections:[...new Map([...(savedEntries[day]?.readingReflections||[]),...(draftEntries[day]?.readingReflections||[])].map(r=>[JSON.stringify([r?.bookId,r?.chapter,r?.text]),r])).values()]}]));
        const selectedEntries = Object.entries(hunterEntries)
            .filter(([day,j]) => (['title','body','good','improve','tomorrow','activities','achievements','mood'].some(k=>String(j[k]||'').trim())||j.photos?.length||j.readingReflections?.length) && (!window.V86Treasury || V86Treasury.showJournal(j)) && (showAllHistoryLogs ? (!v84HistoryMonth || day.startsWith(v84HistoryMonth)) : day === activeDateStr))
            .sort(([a],[b]) => b.localeCompare(a));
        const lang = typeof v6UiLang === 'function' ? v6UiLang() : 'id';
        const translations = {
            id: ['📓 HUNTER JOURNAL', 'Hal baik hari ini', 'Refleksi singkat', 'Harapan besok', 'Catatan lama', 'Buka jurnal lengkap'],
            en: ['📓 HUNTER JOURNAL', 'Good things today', 'Short reflection', 'Tomorrow’s intention', 'Older notes', 'Open full journal'],
            ja: ['📓 ハンター日記', '今日のよかったこと', '短い振り返り', '明日の目標', '以前の記録', '日記をすべて開く']
        };
        const t = translations[lang] || translations.id;
        selectedEntries.forEach(([day, j]) => {
            const card = document.createElement('div');
            card.style.cssText = 'background:rgba(8,47,73,.38);border:1px solid rgba(34,211,238,.4);border-radius:.75rem;padding:.75rem;margin-bottom:.5rem;overflow-wrap:anywhere';
            const mood = {'Very Happy':'🤩','Happy':'😊','Neutral':'😐','Sad':'😔','Stressed':'😣'}[j.mood] || '📖';
            const lines = [[lang==='ja'?'タイトル':lang==='en'?'Title':'Judul',j.title],[lang==='ja'?'自由記述':lang==='en'?'Free writing':'Tulisan bebas',j.body],[t[1],j.good],[t[2],j.improve],[t[3],j.tomorrow],[lang==='ja'?'活動':lang==='en'?'Activities':'Aktivitas',j.activities],[lang==='ja'?'成果':lang==='en'?'Achievements':'Pencapaian',j.achievements],...(Array.isArray(j.readingReflections)?j.readingReflections.map(r=>[lang==='ja'?'読書の振り返り':lang==='en'?'Reading reflection':'Refleksi bacaan',r?.text]):[]),...(Array.isArray(j.photos)?j.photos.map(p=>[lang==='ja'?'写真':lang==='en'?'Photo':'Foto',p?.caption||'📷']):[])]
                .filter(([,value]) => value && String(value).trim());
            const heading = document.createElement('div');
            heading.style.cssText='color:#67e8f9;font-size:12px;font-weight:700;margin-bottom:8px';
            heading.textContent=`${mood} ${t[0]} · ${day}${Object.hasOwn(draftEntries,day)?' · '+(lang==='ja'?'下書き':lang==='en'?'Draft':'Draft'):''}`;
            card.appendChild(heading);
            const preview=document.createElement("div");preview.className="r357-journal-preview";preview.setAttribute("aria-label",lang==='en'?'Journal preview':lang==='ja'?'日記のプレビュー':'Pratinjau jurnal');card.append(preview);
            lines.forEach(([label,value])=>{
                const labelNode=document.createElement('div');labelNode.style.cssText='color:#c4b5fd;font-size:11px;font-weight:700;margin-top:8px';labelNode.textContent=label;
                const contentNode=document.createElement('p');contentNode.style.cssText='color:#e2e8f0;font-size:12px;line-height:1.65;white-space:pre-wrap;margin:3px 0';contentNode.textContent=String(value);
                preview.append(labelNode,contentNode);
            });
            const open=document.createElement('button');open.type='button';open.textContent=t[5]+' →';
            open.style.cssText='margin-top:10px;color:#67e8f9;font-size:12px;text-decoration:underline';
            open.onclick=()=>{if(typeof V6!=='undefined'&&V6.openJournalAt)V6.openJournalAt(day);};
            card.appendChild(open);logListEl.appendChild(card);
        });
    } catch (error) { console.warn('Journal history could not be loaded',error); }

    displayedLogs.forEach(item => {
        const row = document.createElement('div');
        row.style.cssText = 'background: rgba(15,23,42,0.75); border: 1px solid rgba(30,41,59,0.9); border-radius: 0.75rem; padding: 0.5rem 0.75rem;';
        row.className = 'flex items-center justify-between gap-2';
        row.innerHTML = `
            <div class="min-w-0 flex-1">
                <p class="truncate" style="font-size: 0.75rem; font-weight: 500; color: #e2e8f0;">${escapeHtml(item.title)}</p>
                <div class="flex items-center gap-2" style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">
                    <span class="font-display" style="color: var(--cyan-400); font-weight: 700;">${item.type}</span>
                    <span>•</span>
                    <span>${item.dateStr}</span>
                </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <div class="text-right font-display" style="font-weight: 700; font-size: 11px;">
                    <span style="color: var(--cyan-400); display: block;">+${item.xp} XP</span>
                    <span class="r346-history-stat" data-stat="${['STR','INT','WIS','CHR'].includes(item.stat)?item.stat:''}" style="font-size: 10px;">+${escapeHtml(item.stat||'')}</span>
                </div>

            </div>
        `;
        logListEl.appendChild(row);
    });
    if(window.V86Treasury) V86Treasury.appendHistory(logListEl,activeDateStr,showAllHistoryLogs,v84HistoryMonth);
    // R358: cap the whole list at the height of three ordinary activity rows.
    // Journal contents never influence the viewport height; no nested scrolling.
    logListEl._r346Resize?.disconnect();
    logListEl._r346Resize=null;
    // History analytics is display-only; no Quest or reward settlement here.
    if (window.V7Chronicle) window.V7Chronicle.render();
}

function handleDateChange(newDateStr) {
    if (!newDateStr) return;
    selectHistoryDate(newDateStr);
}

function selectHistoryDate(dateStr) {
    SoundFX.playClick();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
    gameState.selectedHistoryDate = dateStr;
    showAllHistoryLogs = false;
    v84HistoryPage=0;
    saveState();
    renderHistory();
    spawnFloatingReward(`📅 Tanggal Sistem: ${formatReadableDate(dateStr)}`);
}

function resetToTodayDate() {
    const todayStr = formatDateKey(new Date());
    selectHistoryDate(todayStr);
}

function toggleShowAllLogs() {
    SoundFX.playClick();
    showAllHistoryLogs = !showAllHistoryLogs;
    v84HistoryMonth = '';v84HistoryPage=0;
    renderHistory();
}
