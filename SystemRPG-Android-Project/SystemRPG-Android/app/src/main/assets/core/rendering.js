/* Global refresh order. Local interaction paths use their existing targeted refresh functions. */

// ==========================================
// 5. UI RENDERING FUNCTIONS
// ==========================================
function renderAll() {
    if(V8Core.batch)return;
    try { v94ApplyTheme(); } catch (_) {}
    V8Core.retireFlexible(gameState);
    renderOracle();
    renderStatus();
    if (typeof renderPenaltyQuestBanner === 'function') renderPenaltyQuestBanner();
    if (typeof renderDailyComboBadge === 'function') renderDailyComboBadge();
    populateDungeonLinkedQuests();
    renderHistory();
    renderQuests();
    renderShop();
    renderRedeemHistory();
    updateAudioIcon();
    updateAmbientButtonsUI();
    if (typeof renderReminderUI === 'function') renderReminderUI();
    if (typeof renderTreasury === 'function') renderTreasury();
    if (typeof renderGrimoireBookmarks === 'function') renderGrimoireBookmarks();
    if (window.V7Raid) window.V7Raid.render();
    if(window.V8) window.V8.refresh();
    window.V96?.refresh();
    questViewsDirty=false;
}
