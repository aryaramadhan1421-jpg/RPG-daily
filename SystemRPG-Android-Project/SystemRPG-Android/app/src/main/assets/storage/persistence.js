/* State normalization, serialization, commit, and startup recovery using the V84 storage adapter. */

function loadState() {
    try {
        let raw = V84History.read(STORAGE_KEY);
        // Recover an Android backup before the first startup save can overwrite it.
        if (!raw && window.AndroidBridge?.loadAutoBackup) {
            const backup = window.AndroidBridge.loadAutoBackup();
            if (V84History.validRaw(backup)) {
                V84History.write(STORAGE_KEY, backup);
                raw = backup;
            }
        }
        if (raw) {
            const parsed = JSON.parse(raw);
            SoundFX.muted = !!parsed.muted;
            SoundFX.ambientMode = parsed.ambientMode || 'none';
            if (!parsed.history) {
                parsed.history = { dailyCounts: {}, logs: [] };
                initDemoHistory(parsed);
            }
            const realToday = formatDateKey(new Date());
            if (!parsed.selectedDate) parsed.selectedDate = realToday;
            if (!parsed.lastRealDate) parsed.lastRealDate = realToday;
            if (!parsed.player.activeTitle) parsed.player.activeTitle = 't_novice';
            if (!Array.isArray(parsed.redeemHistory)) parsed.redeemHistory = [];
            if (!Array.isArray(parsed.customQuotes)) parsed.customQuotes = [];
            if (!parsed.history.slotCombosClaimed) parsed.history.slotCombosClaimed = {};
            if (!Array.isArray(parsed.history.journals)) parsed.history.journals = [];
            if (!parsed.reminders) {
                parsed.reminders = { enabled: false, times: { Pagi: '07:30', Sore: '16:30', Malam: '20:30' }, lastFired: {} };
            }
            if (!parsed.treasury) {
                parsed.treasury = { transactions: [], dailyBonusCounts: {} };
            }
            if (!parsed.grimoireBookmarks) {
                parsed.grimoireBookmarks = {};
            }
            if (typeof parsed.lastOracleClaimDate === 'undefined') parsed.lastOracleClaimDate = null;
            if (typeof parsed.player.dungeonClears !== 'number') parsed.player.dungeonClears = 0;
            if (typeof parsed.player.dungeonMinutesTotal !== 'number') {
                parsed.player.dungeonMinutesTotal = (parsed.player.dungeonClears || 0) * 25;
            }
            if (typeof parsed.player.longestStreak !== 'number') {
                parsed.player.longestStreak = parsed.player.streak || 0;
            }
            if ((parsed.player.streak || 0) > parsed.player.longestStreak) {
                parsed.player.longestStreak = parsed.player.streak;
            }
            if (!parsed.player.avatarType) parsed.player.avatarType = 'svg';
            if (!parsed.player.avatarId) parsed.player.avatarId = 'av_shadow_monarch';
            if (!parsed.player.job) {
                const foundAv = CYBER_AVATARS_CATALOG.find(a => a.id === parsed.player.avatarId);
                parsed.player.job = (parsed.player.avatarType !== 'custom' && foundAv) ? foundAv.name : 'Shadow Monarch';
            }
            if (typeof parsed.player.avatarCustomDataUrl === 'undefined') parsed.player.avatarCustomDataUrl = null;
            if (!parsed.tavern) {
                parsed.tavern = { activeUntil: null, weekKey: null, usedThisWeek: false };
            }
            if (!parsed.armory) {
                parsed.armory = { owned: [], expiresAt: {}, equipped: { 'Tome/Tool': null, 'Accessory': null, 'Relic': null } };
            }
            if (!parsed.armory.equipped) {
                parsed.armory.equipped = { 'Tome/Tool': null, 'Accessory': null, 'Relic': null };
            }
            if (!parsed.armory.expiresAt) {
                parsed.armory.expiresAt = {};
            }
            if (typeof parsed.streakThresholdPct !== 'number' || parsed.streakThresholdPct < 10 || parsed.streakThresholdPct > 100) {
                parsed.streakThresholdPct = 80;
            }
            if (!parsed.activeDayThresholdPct) parsed.activeDayThresholdPct = parsed.streakThresholdPct;
            if (Array.isArray(parsed.quests)) {
                parsed.quests = parsed.quests.filter(q => q.category !== 'Recovery Quest');
            }
            if (typeof parsed.player.shields !== 'number') parsed.player.shields = 0;
            if (!Array.isArray(parsed.player.deathHistory)) parsed.player.deathHistory = [];
            parsed.player.deathHistory = parsed.player.deathHistory.filter(ts => Number.isFinite(Number(ts))).map(Number).filter(ts => ts > 0);
            if (parsed.player.shields > 2) parsed.player.shields = 2;
            if (!parsed.player.statXp) {
                parsed.player.statXp = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
                ['STR', 'INT', 'WIS', 'CHR'].forEach(st => {
                    const oldVal = parsed.player.stats[st] || 10;
                    parsed.player.stats[st] = Math.max(1, Math.min(100, oldVal >= 10 ? (oldVal - 9) : oldVal));
                });
            }
            if (Array.isArray(parsed.quests)) {
                parsed.quests.forEach(q => {
                    if (!q.timeSlot) q.timeSlot = inferQuestTimeSlot(q);
                });
            }
            if (Array.isArray(parsed.shop) && !parsed.shopRebalancedV2) {
                const rebalancedMap = {
                    s1: 250,
                    s_elixir: 650,
                    s2: 450,
                    s3: 850,
                    s4: 600
                };
                parsed.shop.forEach(item => {
                    if (rebalancedMap[item.id] !== undefined) {
                        item.cost = rebalancedMap[item.id];
                    }
                });
                const extraDefaultItems = [
                    {
                        id: 's_snack',
                        title: 'Snack / Camilan Favorit',
                        cost: 350,
                        type: 'reward',
                        desc: 'Reward ringan untuk mengapresiasi konsistensi harian.'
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
                ];
                extraDefaultItems.forEach(defItem => {
                    if (!parsed.shop.some(s => s.id === defItem.id)) {
                        parsed.shop.push(defItem);
                    }
                });
                parsed.shopRebalancedV2 = true;
            }
            V84History.archive(parsed, realToday);
            freshProfileTutorial=parsed.firstTutorialPendingRC3===true;
            if(freshProfileTutorial&&!parsed.contextTutorialTabs&&localStorage.getItem("sysrpg_tutorial_v2")!=="true")parsed.contextTutorialTabs={};
            return parsed;
        }
    } catch (e) {
        V84History.protect(e);
        console.error('Gagal memuat state:', e);
    }
    const fresh = initDemoHistory(JSON.parse(JSON.stringify(DEFAULT_STATE)));
    freshProfileTutorial = !V84History.isBlocked();
    if(freshProfileTutorial){fresh.firstTutorialPendingRC3=true;fresh.defaultNormalFontRC4=true;fresh.hunterRegistrationPending=true;fresh.contextTutorialTabs={};}
    if(freshProfileTutorial)fresh.quests.push({id:'starter_journal',starterKey:'journal',title:'Evening Journaling',category:'Daily Quest',timeSlot:'Malam',stat:'WIS',xp:20,gold:15,trackingType:'check',activeDays:[0,1,2,3,4,5,6],completed:false});
    return fresh;
}

function captureActiveDaySnapshot() {
    if (!gameState || !Array.isArray(gameState.quests)) return;
    const key = gameState.lastRealDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ''))) return;
    if (key !== formatDateKey(new Date())) return; // Never rewrite a previous day's snapshot with today's quest state.
    if (!gameState.dailyScheduleSnapshots || typeof gameState.dailyScheduleSnapshots !== 'object')
        gameState.dailyScheduleSnapshots = {};
    const scheduled = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, key));
    gameState.dailyScheduleSnapshots[key] = {
        questIds: [...new Set(scheduled.map(q => String(q.id)))],
        completedIds: [...new Set(scheduled.filter(q => V8Core.credit(q)===1).map(q => String(q.id)))],
        partialIds: scheduled.filter(q => V8Core.credit(q)===0.4).map(q=>String(q.id)),
        questMeta: Object.fromEntries(scheduled.map(q=>[String(q.id),{title:q.title,slot:inferQuestTimeSlot(q)}])),
        thresholdPct: Number(gameState.activeDayThresholdPct) || getStreakThresholdPct()
    };
}

function serializeGameStateForSave() {
    V8Core.retireFlexible(gameState);
    captureActiveDaySnapshot();
    V8Core.captureDay(gameState);
    if (window.V7Raid && typeof window.V7Raid.prepareSave === 'function') window.V7Raid.prepareSave();
    gameState.muted = SoundFX.muted;
    gameState.ambientMode = SoundFX.ambientMode;
    if (!Array.isArray(gameState.quests) || gameState.quests.some(q => !q || typeof q !== 'object' || q.id == null)) {
        console.error('Save blocked: malformed quest data. Existing saved progress was not overwritten.');
        return null;
    }
    V84History.archive(gameState, formatDateKey(new Date()));
    return JSON.stringify(gameState);
}

function notifyCommittedState(serialized, storageMode) {
    // The local save has committed. Nonessential Android bridges must not make
    // this operation appear to fail after progress is already persisted.
    try {
        if (storageMode === 'local' && window.AndroidBridge && typeof window.AndroidBridge.saveAutoBackup === 'function') {
            window.AndroidBridge.saveAutoBackup(serialized);
        }
    } catch (bridgeError) { console.error('Auto-backup Android gagal:', bridgeError); }
    try { window.v91AutoBackup?.(serialized); } catch(e) { console.warn('External backup:',e); }
    try {
        if (questCommitInProgress) queueCommittedQuestWidgets();
        else {
            const pending=questWidgetTimer!==null;
            syncCommittedQuestWidgets();
            if(pending)syncSystemReminders();
        }
    } catch(e){console.warn('Saved; widget/reminder refresh failed:',e);}
}

function saveState() {
    if (V8Core.batch) return true;
    try {
        const serialized = serializeGameStateForSave();
        if (serialized === null) return false;
        const storageMode = V84History.write(STORAGE_KEY, serialized);
        notifyCommittedState(serialized, storageMode);
        return true;
    } catch (e) {
        V84History.notice(e);
        return false;
    }
}


// Silent Auto-Restore saat halaman dimuat jika localStorage ter-reset
// Silent Auto-Restore saat halaman selesai dimuat jika localStorage ter-reset
function runSilentAutoRestore() {
    try {
        if (!window.AndroidBridge || typeof window.AndroidBridge.loadAutoBackup !== 'function') return;
        const currentLocal = V84History.read(STORAGE_KEY);
        const backupStr = window.AndroidBridge.loadAutoBackup();
        if (!backupStr || backupStr.length < 20) return;
        // Never silently restore a malformed Android backup over valid local progress.
        const safeBackup = JSON.parse(backupStr);
        if (!safeBackup || typeof safeBackup !== 'object' ||
            !safeBackup.player || typeof safeBackup.player !== 'object' ||
            !Array.isArray(safeBackup.quests) ||
            safeBackup.quests.some(q => !q || typeof q !== 'object' || q.id == null)) return;

        let shouldRestore = !currentLocal;
        if (!shouldRestore) {
            try {
                const parsedLocal = JSON.parse(currentLocal);
                const parsedBackup = JSON.parse(backupStr);
                const localLvl = parsedLocal?.player?.level || 1;
                const backupLvl = parsedBackup?.player?.level || 1;
                const localLogs = V84History.count(parsedLocal,'logs');
                const backupLogs = V84History.count(parsedBackup,'logs');
                if (localLvl === 1 && localLogs === 0 && (backupLvl > 1 || backupLogs > 0)) {
                    shouldRestore = true;
                }
            } catch (_) {}
        }

        if (shouldRestore) {
            V84History.write(STORAGE_KEY, backupStr);
            // Re-boot through loadState() + rollover: never mix two different saves.
            window.location.reload();
            return;
        }
        if (typeof syncHomeScreenWidget === 'function') syncHomeScreenWidget();
    } catch (_) {}
}
