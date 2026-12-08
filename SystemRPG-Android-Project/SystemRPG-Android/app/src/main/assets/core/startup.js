/* Entry points for startup. The entry script calls them in startup order. */

function bootSystemRPG() {
    currentOracleIndex = pickContextualOracleIndex();
    checkRealDayRollover();
    initTreasuryDefaults();
    renderAll();
    updateDungeonTimerUI();
    syncSystemReminders();
    setTimeout(showPendingDailyReport, 1200);

    if (typeof applyAppLanguage === 'function') {
        applyAppLanguage();
    }

    // Check five web-only reminders every 20 seconds (Android alarms are independent).
    setInterval(checkScheduledReminderTick, 20000);
}

function installForegroundSync() {
    // Auto-cek pergantian hari & paksa sinkron widget saat aplikasi dibuka kembali dari background
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            checkRealDayRollover();
            syncAndroidHomeWidget();
            v97RefreshFreezeClock();
        }
    });
    window.addEventListener('pageshow', () => {
        checkRealDayRollover();
        syncAndroidHomeWidget();
    });
    window.addEventListener('focus', () => {
        checkRealDayRollover();
        syncAndroidHomeWidget();
    });

    // Cek pergantian hari & update sisa waktu Relic tiap 30 detik
    setInterval(() => {
        checkRealDayRollover();
        const shopTab = document.getElementById('tab-shop');
        if (!document.hidden && shopTab && !shopTab.classList.contains('hidden') && typeof renderArmory === 'function') {
            renderArmory();
            v97RefreshFreezeClock();
        }
    }, 30000);

    applySavedFontSettings();
    syncAndroidHomeWidget();
    setTimeout(syncAndroidHomeWidget, 800);
}
