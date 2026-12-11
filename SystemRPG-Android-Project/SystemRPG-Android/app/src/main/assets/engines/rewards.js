function addRewards(baseXp, baseGold, statType = null, statXpGain = 15, silentFloat = false, recordReward = null, onCommit = null, source = null, suppressLevelSound = false) {
    ensureProgressionBalance(gameState.lastRealDate || formatDateKey(new Date()));
    const balance = gameState.progressionBalance;
    const player = gameState.player;
    const prevLevel = player.level;
    const prevRankIndex = currentRankIndex(player);
    const version = statCurveVersion();
    const statBefore = statType && player.stats[statType] !== undefined ? statTotal(player.stats[statType], player.statXp?.[statType], getRequiredStatXP) : 0;
    // Capture presentation-only before/after snapshots; do not alter reward rules.
    const growthBefore = window.V7Growth ? window.V7Growth.snapshot(gameState.player) : null;
    const mult = getStreakMultiplier();
    const titleObj = getActiveTitleObj();
    const hpCond = getHpCondition();
    const passives = getAttributePassives();
    const relicBuffs = passives.relicBuffs;

    const totalXpMult = Math.max(0.25, mult + titleObj.xpBonus + hpCond.xpMod + passives.intXpBonus + relicBuffs.xpBonus);
    const totalGoldMult = Math.max(0.25, 1 + titleObj.goldBonus + hpCond.goldMod + relicBuffs.goldBonus);

    const balanceBaseXp = Math.round(baseXp * totalXpMult);
    const isDaily = source === 'daily';
    const finalXp = isDaily ? Math.round(balanceBaseXp * dailyHunterProgressionFactor(player.level)) : balanceBaseXp;
    const finalGold = Math.round(baseGold * totalGoldMult);

    const statBonusMult = (statType && relicBuffs.statMult[statType]) ? (1 + relicBuffs.statMult[statType]) : 1;
    const finalStatXpGain = Math.round(statXpGain * statBonusMult * (isDaily && version===2 && statType ? dailyStatProgressionFactor(player.stats[statType],statType) : 1));

    gameState.player.xp += finalXp;
    gameState.player.gold += finalGold;
    V8Core.recordGold(gameState,finalGold);

    let statLeveledUp = false;
    let newStatLvl = 1;
    if (statType && gameState.player.stats[statType] !== undefined) {
        if (!gameState.player.statXp) gameState.player.statXp = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
        if (gameState.player.stats[statType] < MAX_STAT_LEVEL) {
            gameState.player.statXp[statType] = (gameState.player.statXp[statType] || 0) + finalStatXpGain;
            while (
                gameState.player.stats[statType] < MAX_STAT_LEVEL &&
                gameState.player.statXp[statType] >= getRequiredStatXP(gameState.player.stats[statType])
            ) {
                gameState.player.statXp[statType] -= getRequiredStatXP(gameState.player.stats[statType]);
                gameState.player.stats[statType] += 1;
                statLeveledUp = true;
                newStatLvl = gameState.player.stats[statType];
            }
            if (gameState.player.stats[statType] >= MAX_STAT_LEVEL) {
                gameState.player.stats[statType] = MAX_STAT_LEVEL;
                gameState.player.statXp[statType] = 0;
            }
        }
        syncPlayerMaxHp();
    }

    if (!silentFloat) {
        spawnFloatingReward(`+${finalXp} XP  |  +${finalGold} Gold${statType ? `  |  +${finalStatXpGain} ${statType} XP` : ''}`, {xp:finalXp,gold:finalGold,stat:statType,statXp:finalStatXpGain,quest:isDaily});
    }
    if (statLeveledUp && !silentFloat) {
        setTimeout(() => {
            spawnFloatingReward(`⚡ ${statType} NAIK KE LEVEL ${newStatLvl}!`);
        }, 450);
    }

    let creditedStatXp = 0;
    if (statType && player.stats[statType] !== undefined) {
        creditedStatXp = Math.max(0, statTotal(player.stats[statType], player.statXp[statType], getRequiredStatXP) - statBefore);
    }
    let leveledUp = false, eligibleHeal = false, hpRecovered = 0;
    while (gameState.player.xp >= getRequiredXP(gameState.player.level)) {
        gameState.player.xp -= getRequiredXP(gameState.player.level);
        gameState.player.level += 1;
        syncPlayerMaxHp();
        if (player.level > balance.highestHealedLevel) {
            balance.highestHealedLevel = player.level;
            eligibleHeal = true;
            const beforeHp = player.hp;
            player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.30));
            hpRecovered += player.hp - beforeHp;
        }
        leveledUp = true;
    }

    const rankIndex = currentRankIndex(player);
    const rankBonus = rankIndex > prevRankIndex && rankIndex > balance.highestHealedRank;
    if (rankBonus) {
        balance.highestHealedRank = rankIndex;
        hpRecovered += player.maxHp - player.hp;
        player.hp = player.maxHp;
    }
    if (rankBonus && !leveledUp && !onCommit) spawnFloatingReward(progressionHealText(hpRecovered, true, true));
    if (leveledUp || rankIndex > prevRankIndex) {
        const newLevel = player.level;
        const rank = getPlayerRank(newLevel);
        const promoted = rankIndex > prevRankIndex;
        setTimeout(() => {
            if (gameState.player !== player || rewardsSaved !== true) return;
            if(!suppressLevelSound){if(promoted){SoundFX.triggerHaptic('levelup');SoundFX.playAcademyFeedback?.('done');}else SoundFX.playLevelUp();}
            document.getElementById('levelup-new-lvl').textContent = v6Text(`Level ${newLevel}`,`Level ${newLevel}`,`レベル ${newLevel}`);
            document.getElementById('r348-levelup-intro').textContent=promoted?v6Text('Rank baru ·','New rank ·','新しいランク：'):v6Text('Selamat! Kamu telah mencapai','Congratulations! You reached','おめでとうございます！到達：');if(promoted)document.getElementById('levelup-new-lvl').textContent=rank.rankCode;
            const recoveryLine = document.getElementById('levelup-hp-recovery');
            if (recoveryLine) {
                recoveryLine.textContent = rankBonus ? v6Text(`HP penuh (+${hpRecovered} HP)`,`HP fully restored (+${hpRecovered} HP)`,`HP全回復（+${hpRecovered} HP）`) : hpRecovered>0 ? v6Text(`Pemulihan HP: +${hpRecovered}`,`HP restored: +${hpRecovered}`,`HP回復：+${hpRecovered}`) : eligibleHeal ? v6Text('HP: tidak ada pemulihan','HP: no recovery','HP回復なし') : v6Text('Bonus HP sudah diterima','HP bonus already awarded','HPボーナス受取済み');
                recoveryLine.title=progressionHealText(hpRecovered, rankBonus, eligibleHeal);
            }
            document.getElementById('levelup-new-rank').textContent = rank.title;
            if (window.V7Growth) window.V7Growth.decorateLevelModal(growthEvent);
            window.R3Evolution?.levelModal(rewardsSaved === true ? growthEvent : null);
            window.R357Ascension?.decorate(prevRankIndex,rankIndex,promoted,prevLevel,newLevel);
            openModal('modal-levelup');
        }, 400);
    }

    let growthEvent = null;
    if (growthBefore && window.V7Growth) {
        try { growthEvent = window.V7Growth.capture(growthBefore, window.V7Growth.snapshot(gameState.player)); }
        catch (growthError) { console.warn('Growth capture skipped:', growthError); }
    }
    const result = { finalXp, finalGold, balanceBaseXp, statType, statXpGain: creditedStatXp, statCurveVersion: version };
    // Keep quest reward metadata in the same save as XP/Gold and the heal milestone.
    if (typeof recordReward === 'function') recordReward(result);
    const rewardsSaved = saveState();
    if (onCommit) { onCommit(rewardsSaved === true); if (rewardsSaved !== true) return result; if(rankBonus && !leveledUp) spawnFloatingReward(progressionHealText(hpRecovered,true,true)); }
    renderAll();
    if (rewardsSaved && growthEvent && window.V7Growth) {
        try { if(!V8Core.batch)window.V7Growth.onReward(growthEvent,{silent:silentFloat});else if(questMutationFeedback)questMutationFeedback.push(()=>window.V7Growth.onReward(growthEvent,{silent:silentFloat})); }
        catch (growthError) { console.warn('Optional growth presentation failed:', growthError); }
    }

    return result;
}

function revokeRewards(xpAmount, goldAmount, statType = null, statXpGain = 15, earnedVersion = 1) {
    gameState.player.gold = Math.max(0, gameState.player.gold - goldAmount);
    V8Core.recordGold(gameState,-goldAmount);

    if (statType && gameState.player.stats[statType] !== undefined) {
        if (!gameState.player.statXp) gameState.player.statXp = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
        let remStatXp = statXpForUndo(statType, statXpGain, earnedVersion);
        while (remStatXp > 0) {
            if ((gameState.player.statXp[statType] || 0) >= remStatXp) {
                gameState.player.statXp[statType] -= remStatXp;
                remStatXp = 0;
            } else if (gameState.player.stats[statType] > 1) {
                remStatXp -= (gameState.player.statXp[statType] || 0);
                gameState.player.stats[statType] -= 1;
                gameState.player.statXp[statType] = getRequiredStatXP(gameState.player.stats[statType]);
            } else {
                gameState.player.statXp[statType] = 0;
                remStatXp = 0;
            }
        }
        syncPlayerMaxHp();
    }

    let remainingToSubtract = xpAmount;
    while (remainingToSubtract > 0) {
        if (gameState.player.xp >= remainingToSubtract) {
            gameState.player.xp -= remainingToSubtract;
            remainingToSubtract = 0;
        } else if (gameState.player.level > 1) {
            remainingToSubtract -= gameState.player.xp;
            gameState.player.level -= 1;
            gameState.player.xp = getRequiredXP(gameState.player.level);
        } else {
            gameState.player.xp = 0;
            remainingToSubtract = 0;
        }
    }
}
