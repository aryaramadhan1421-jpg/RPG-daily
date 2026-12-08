const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const assets = path.resolve(
    __dirname, '../SystemRPG-Android-Project/SystemRPG-Android/app/src/main/assets'
);

function engineContext() {
    const context = vm.createContext({
        gameState: {
            streakThresholdPct: 70,
            activeDayThresholdPct: 75,
            player: { streak: 10, shields: 2 },
            history: { evaluations: {} }
        }
    });
    for (const file of ['core/state.js', 'engines/progression.js', 'engines/health.js', 'engines/streak.js']) {
        vm.runInContext(fs.readFileSync(path.join(assets, file), 'utf8'), context, { filename: file });
    }
    return expression => vm.runInContext(expression, context);
}

test('daily HP tiers are independent of the streak threshold', () => {
    const run = engineContext();
    const boundaries = [0, .49, .5, .69, .7, .79, .8, .89, .9, .99, 1];
    const penalties = [25, 25, 20, 20, 15, 15, 10, 10, 5, 5, 0];
    assert.equal(run('getStreakThresholdPct()'), 70);
    assert.equal(run('getStreakThresholdRatio()'), .75);
    boundaries.forEach((ratio, index) => {
        assert.equal(run(`evaluateDailyTier(${ratio}, 100).rawDamage`), penalties[index]);
    });
    assert.equal(run('getStreakMultiplier()'), 1.5);
    assert.equal(run('gameState.streakThresholdPct = undefined; getStreakThresholdPct()'), 80);
});

test('Freeze purchases count against the local Monday and cap at two', () => {
    const run = engineContext();
    assert.equal(run("v97FreezeWeek('2026-12-13')"), '2026-12-07');
    assert.equal(run("v97FreezeWeek('2026-12-14')"), '2026-12-14');
    run("for (let i = 0; i < 3; i++) v97FreezeLog('purchases', '2026-12-07')");
    assert.equal(run("v97FreezePurchaseCount('2026-12-13')"), 2);
    assert.equal(run("v97FreezePurchaseCount('2026-12-14')"), 0);
    assert.equal(run("v97CanUseFreeze('2026-12-13')"), true);
    run("v97FreezeLog('uses', '2026-12-13')");
    assert.equal(run("v97CanUseFreeze('2026-12-13')"), false);
});

test('XP and death-gold values are stable at progression checkpoints', () => {
    const run = engineContext();
    assert.equal(run('getRequiredXP(1)'), 970);
    assert.equal(run('getRequiredXP(10)'), 10314);
    assert.equal(run('getRequiredXP(50)'), 105273);
    assert.equal(run('deathGoldLoss(3000, 1)'), 300);
    assert.equal(run('deathGoldLoss(10000, 3)'), 1500);
});
