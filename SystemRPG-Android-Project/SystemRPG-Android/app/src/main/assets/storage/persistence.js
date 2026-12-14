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
            normalizeLoadedState(parsed, realToday);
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
    if(freshProfileTutorial){fresh.firstTutorialPendingRC3=true;fresh.defaultNormalFontRC4=true;fresh.hunterRegistrationPending=true;fresh.r357StarterBook=true;fresh.contextTutorialTabs={};}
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

function saveState() {
    if (V8Core.batch) return true;
    try {
        V8Core.retireFlexible(gameState);
        captureActiveDaySnapshot();
        V8Core.captureDay(gameState);
        if (window.V7Raid && typeof window.V7Raid.prepareSave === 'function') window.V7Raid.prepareSave();
        gameState.muted = SoundFX.muted;
        gameState.ambientMode = SoundFX.ambientMode;
        if (!Array.isArray(gameState.quests) || gameState.quests.some(q => !q || typeof q !== 'object' || q.id == null)) {
            console.error('Save blocked: malformed quest data. Existing saved progress was not overwritten.');
            return false;
        }
        V84History.archive(gameState, formatDateKey(new Date()));
        const serialized = JSON.stringify(gameState);
        const storageMode = V84History.write(STORAGE_KEY, serialized);
        notifyStateCommitted(storageMode, serialized);
        return true;
    } catch (e) {
        V84History.notice(e);
        return false;
    }
}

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
