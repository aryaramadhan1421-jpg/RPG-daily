/* Phase 4: existing legacy field normalization. Mutates the loaded object in place.
   Caller owns parsing, error protection, archive and startup tutorial flags.
   Preserve rule order, defaults, IDs and compatibility; no new migration. */
function normalizeLoadedState(parsed, realToday) {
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
}
