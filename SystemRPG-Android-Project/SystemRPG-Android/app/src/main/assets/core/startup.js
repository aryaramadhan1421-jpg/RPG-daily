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
