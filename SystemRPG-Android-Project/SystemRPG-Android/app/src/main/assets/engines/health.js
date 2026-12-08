/* Daily penalty, passive modifiers and shared health calculations. */

function evaluateDailyTier(ratio, maxHp) {
    // V7 trial: HP penalties are independent of the configurable streak target.
    const pct = Math.max(0, Math.min(100, Math.floor((Number(ratio) || 0) * 100 + 1e-9)));
    const rawDamage = pct === 100 ? 0 : pct >= 90 ? 5 : pct >= 80 ? 10 :
        pct >= 70 ? 15 : pct >= 50 ? 20 : 25;
    return {
        rank: pct === 100 ? 'S-Rank (Perfect Clear)' :
            pct >= 90 ? 'A-Rank (Excellent)' :
            pct >= 80 ? 'B-Rank (Great)' :
            pct >= 70 ? 'C-Rank (Good)' :
            pct >= 50 ? 'D-Rank (Struggling)' : 'F-Rank (Critical)',
        penaltyRate: 0, rawDamage,
        regenAmt: 0,
        resetStreak: false // Streak is settled separately against each day's locked target.
    };
}

function getAttributePassives() {
    const s = gameState.player.stats;
    const relicBuffs = getRelicPassiveBonuses();
    const bonusMaxHp = Math.max(0, (s.STR - 1) * 3) + relicBuffs.bonusMaxHp;
    const effectiveMaxHp = 100 + bonusMaxHp;
    const intXpBonus = Math.min(0.40, Math.max(0, (s.INT - 1) * 0.008));
    const wisDmgReduce = Math.min(0.40, Math.max(0, (s.WIS - 1) * 0.008)) + relicBuffs.damageReduction;
    const chrShopDiscount = Math.min(0.25, Math.max(0, Math.floor((s.CHR - 1) / 2) * 0.01)) + relicBuffs.shopDiscount;
    return { bonusMaxHp, effectiveMaxHp, intXpBonus, wisDmgReduce, chrShopDiscount, relicBuffs };
}

function syncPlayerMaxHp() {
    const { effectiveMaxHp } = getAttributePassives();
    const oldMax = gameState.player.maxHp || 100;
    gameState.player.maxHp = effectiveMaxHp;
    if (effectiveMaxHp > oldMax) {
        gameState.player.hp = Math.min(effectiveMaxHp, gameState.player.hp + (effectiveMaxHp - oldMax));
    } else if (gameState.player.hp > effectiveMaxHp) {
        gameState.player.hp = effectiveMaxHp;
    }
}

function getHpCondition() {
    syncPlayerMaxHp();
    const ratio = gameState.player.maxHp > 0 ? (gameState.player.hp / gameState.player.maxHp) : 1;
    if (ratio >= 0.80) {
        return {
            label: statusText('prime'),
            xpMod: 0.10,
            goldMod: 0.10,
            style: 'background: rgba(16,185,129,0.18); color: #34d399; border: 1px solid rgba(16,185,129,0.45);'
        };
    }
    if (ratio < 0.25) {
        return {
            label: statusText('critical'),
            xpMod: -0.25,
            goldMod: -0.20,
            style: 'background: rgba(225,29,72,0.28); color: #fecdd3; border: 1px solid rgba(244,63,94,0.75); box-shadow: 0 0 8px rgba(244,63,94,0.25);'
        };
    }
    if (ratio < 0.50) {
        return {
            label: statusText('tired'),
            xpMod: -0.10,
            goldMod: -0.10,
            style: 'background: rgba(245,158,11,0.20); color: #fcd34d; border: 1px solid rgba(245,158,11,0.50);'
        };
    }
    return {
        label: statusText('stable'),
        xpMod: 0,
        goldMod: 0,
        style: 'background: rgba(56,189,248,0.15); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.35);'
    };
}
