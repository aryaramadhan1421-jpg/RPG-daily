/* XP, rank, stats and progression calculations. Rank presentation remains with the status UI. */

// ==========================================
// 4. CORE RPG CALCULATIONS & RANKING
// ==========================================
function getRequiredXP(level) {
    return Math.round(650 + 320 * Math.pow(level, 1.48));
}

// Balance 2026: keep XP units, thresholds and saved reward ledgers unchanged.
// Only newly earned Daily Quest rewards receive a bounded progression bonus.
function dailyHunterProgressionFactor(level) { return 2 + Math.min(18, Math.max(0, (Number(level)||1)-1)*0.35); }
function dailyStatProgressionFactor(level, stat) { return (2 + Math.min(20, Math.max(0, (Number(level)||1)-1)*0.40)) * (stat==='CHR'?1.45:1); }
function deathGoldLoss(gold, count) { const value=Math.max(0, Number(gold)||0);const n=Math.max(1,Number(count)||1);return Math.min(value, Math.floor(value*(n===1?.10:n===2?.20:.30)), n===1?500:n===2?1000:1500); }
function getTodayDailyXpEarned() {
    const todayKey = getCurrentGameDateKey();
    const logs = V84History.onDate(gameState,'logs',todayKey);
    return logs
        .filter(l => l.dateStr === todayKey && l.type === 'Daily Quest')
        .reduce((sum, l) => sum + (l.balanceBaseXp ?? l.xp ?? 0), 0);
}

function getAverageStatLevel(statsObj) {
    const s = statsObj || (typeof gameState !== 'undefined' && gameState?.player?.stats) || { STR: 1, INT: 1, WIS: 1, CHR: 1 };
    const total = (s.STR || 1) + (s.INT || 1) + (s.WIS || 1) + (s.CHR || 1);
    return Math.floor(total / 4);
}

const RANKS_CATALOG = [
    {
        minLevel: 1,
        minAvgStat: 1,
        rankCode: 'E-RANK',
        name: 'Novice',
        title: 'E-Rank • Novice',
        perkText: 'Fase Awal Kebangkitan (Lv.1+ • Avg Stat Lv.1+)',
        style: 'color: #cbd5e1; background: rgba(51,65,85,0.45); border: 1px solid #475569;',
        accentColor: '#94a3b8'
    },
    {
        minLevel: 10,
        minAvgStat: 8,
        rankCode: 'D-RANK',
        name: 'Awakened',
        title: 'D-Rank • Awakened',
        perkText: 'Fondasi Kebiasaan Terbentuk (Lv.10+ • Avg Stat Lv.8+)',
        style: 'color: #60a5fa; background: rgba(37,99,235,0.22); border: 1px solid rgba(59,130,246,0.55);',
        accentColor: '#60a5fa'
    },
    {
        minLevel: 25,
        minAvgStat: 18,
        rankCode: 'C-RANK',
        name: 'Vanguard',
        title: 'C-Rank • Vanguard',
        perkText: 'Disiplin Konsisten & Penakluk Harian (Lv.25+ • Avg Stat Lv.18+)',
        style: 'color: #34d399; background: rgba(16,185,129,0.2); border: 1px solid rgba(16,185,129,0.5);',
        accentColor: '#34d399'
    },
    {
        minLevel: 45,
        minAvgStat: 32,
        rankCode: 'B-RANK',
        name: 'Strategist',
        title: 'B-Rank • Strategist',
        perkText: 'Penguasaan Sistem & Eksekusi Deep Work (Lv.45+ • Avg Stat Lv.32+)',
        style: 'color: #67e8f9; background: rgba(6,182,212,0.2); border: 1px solid rgba(6,182,212,0.55);',
        accentColor: '#22d3ee'
    },
    {
        minLevel: 70,
        minAvgStat: 50,
        rankCode: 'A-RANK',
        name: 'Commander',
        title: 'A-Rank • Commander',
        perkText: 'Elit Produktivitas & Ketahanan Mental Tinggi (Lv.70+ • Avg Stat Lv.50+)',
        style: 'color: #d8b4fe; background: rgba(168,85,247,0.22); border: 1px solid rgba(168,85,247,0.55);',
        accentColor: '#c084fc'
    },
    {
        minLevel: 90,
        minAvgStat: 70,
        rankCode: 'S-RANK',
        name: 'Sovereign',
        title: 'S-Rank • Sovereign',
        perkText: 'Hunter Kelas Atas (Lv.90+ • Avg Stat Lv.70+)',
        style: 'color: #fcd34d; background: rgba(245,158,11,0.22); border: 1px solid rgba(251,191,36,0.6); box-shadow: 0 0 10px rgba(251,191,36,0.25);',
        accentColor: '#fbbf24'
    },
    {
        minLevel: 100,
        minAvgStat: 85,
        rankCode: 'NATIONAL',
        name: 'Shadow Monarch',
        title: 'National • Shadow Monarch',
        perkText: 'Puncak Tertinggi Sistem (Lv.100 • Avg Stat Lv.85+)',
        style: 'color: #fda4af; background: linear-gradient(135deg, rgba(225,29,72,0.28), rgba(168,85,247,0.28)); border: 1px solid rgba(251,113,133,0.75); box-shadow: 0 0 14px rgba(244,63,94,0.35);',
        accentColor: '#fb7185'
    }
];

function getPlayerRank(level, statsObj = null) {
    const avgStat = getAverageStatLevel(statsObj);
    let current = RANKS_CATALOG[0];
    let next = null;
    for (let i = 0; i < RANKS_CATALOG.length; i++) {
        const tier = RANKS_CATALOG[i];
        if (level >= tier.minLevel && avgStat >= (tier.minAvgStat || 1)) {
            current = tier;
            next = RANKS_CATALOG[i + 1] || null;
        } else {
            next = tier;
            break;
        }
    }
    return { ...current, avgStat, next };
}

function getActiveTitleObj() {
    return TITLES_CATALOG.find(t => t.id === gameState.player.activeTitle) || TITLES_CATALOG[0];
}

const MAX_STAT_LEVEL = 100;

// V7 Balanced: separate curve version from existing Hunter XP and rank rules.
function legacyStatXP(level) { return Math.max(60, Math.round(60 + level * 40)); }
function balancedStatXP(level) { return Math.max(60, Math.round(60 + 100 * Math.pow(level, 1.48))); }
function statCurveVersion() { return gameState.progressionBalance?.statVersion === 2 ? 2 : 1; }
function getRequiredStatXP(statLevel) {
    return statCurveVersion() === 2 ? balancedStatXP(statLevel) : legacyStatXP(statLevel);
}
function statTotal(level, xp, curve) {
    let total = Math.max(0, Number(xp) || 0);
    for (let i = 1; i < level; i++) total += curve(i);
    return total;
}
function convertLegacyStatTotal(total) {
    let level = 1;
    let left = Math.max(0, total);
    while (level < MAX_STAT_LEVEL && left >= legacyStatXP(level)) {
        left -= legacyStatXP(level++);
    }
    return statTotal(level, level === MAX_STAT_LEVEL ? 0 : Math.min(balancedStatXP(level)-1, Math.round(left * balancedStatXP(level) / legacyStatXP(level))), balancedStatXP);
}
function currentRankIndex(p) {
    return Math.max(0, RANKS_CATALOG.findIndex(r => r.rankCode === getPlayerRank(p.level, p.stats).rankCode));
}
function ensureProgressionBalance(day) {
    if (gameState.progressionBalance) return false;
    const p = gameState.player;
    // Existing growth events can establish previously earned milestones (e.g. after undo).
    let highestLevel = p.level, highestRank = currentRankIndex(p);
    for (const event of V84History.records(gameState,'growthEvents')) {
        if (event?.type === 'hunter' && Number.isFinite(Number(event.to))) highestLevel = Math.max(highestLevel, Number(event.to));
        if (event?.type === 'rank') highestRank = Math.max(highestRank, RANKS_CATALOG.findIndex(r => r.rankCode === event.to));
    }
    gameState.progressionBalance = { statVersion: 1, legacyDay: day, highestHealedLevel: highestLevel, highestHealedRank: highestRank, legacyStatTotals: {} };
    return true;
}
function activateBalancedStats(today) {
    const b = gameState.progressionBalance;
    if (!b || b.statVersion !== 1 || !(today > b.legacyDay)) return false;
    const p = gameState.player;
    for (const st of ['STR', 'INT', 'WIS', 'CHR']) {
        const level = p.stats[st];
        const oldXp = Math.max(0, Number(p.statXp[st]) || 0);
        b.legacyStatTotals[st] = statTotal(level, level >= MAX_STAT_LEVEL ? 0 : oldXp, legacyStatXP);
        // Preserve the existing level and fractional progress, to nearest whole XP.
        p.statXp[st] = level >= MAX_STAT_LEVEL ? 0 : Math.min(balancedStatXP(level)-1, Math.round(oldXp * balancedStatXP(level) / legacyStatXP(level)));
    }
    b.statVersion = 2;
    delete b.legacyDay;
    return true;
}
function statXpForUndo(statType, amount, earnedVersion) {
    const gain = Math.max(0, Number(amount) || 0);
    if (statCurveVersion() !== 2 || earnedVersion === 2) return gain;
    // Old completed Main/Boss quests may be unchecked long after migration.
    // Translate their old XP against the saved legacy total, not the new curve directly.
    const totals = gameState.progressionBalance.legacyStatTotals;
    const before = Math.max(0, Number(totals[statType]) || 0);
    const after = Math.max(0, before - gain);
    totals[statType] = after;
    return convertLegacyStatTotal(before) - convertLegacyStatTotal(after);
}

function getQuestStatXpGain(questOrCategory) {
    const cat = typeof questOrCategory === 'string' ? questOrCategory : (questOrCategory.category || 'Daily Quest');
    const baseXp = typeof questOrCategory === 'object' ? (questOrCategory.xp || 20) : 20;
    if (cat === 'Boss Fight') return 150;
    if (cat === 'Main Quest') return 80;
    if (baseXp >= 30) return 35;
    return 25;
}

function getStatTierInfo(maxStatVal, currentRankObj = null) {
    const rankLabel = currentRankObj ? currentRankObj.rankCode : 'HUNTER';
    const avgStat = getAverageStatLevel();
    if (maxStatVal < 25) return { cap: 25, tier: `${rankLabel} • Avg Lv.${avgStat}` };
    if (maxStatVal < 50) return { cap: 50, tier: `${rankLabel} • Avg Lv.${avgStat}` };
    if (maxStatVal < 75) return { cap: 75, tier: `${rankLabel} • Avg Lv.${avgStat}` };
    return { cap: MAX_STAT_LEVEL, tier: `${rankLabel} • Avg Lv.${avgStat}` };
}
