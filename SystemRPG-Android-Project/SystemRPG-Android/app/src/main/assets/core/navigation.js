/* Tab transitions, modal helpers, and the browser/Android Back dispatcher. */

// ==========================================
// 9. NAVIGATION & VISUAL HELPERS
// ==========================================
function switchTab(tabName, silentTutorial = false) {
    if(!silentTutorial&&window.rpgPauseGuideForTab?.(tabName)===false)return;
    if(tabName!=='dungeon')window.V89Academy?.stopSpeech();
    if(window.V7Raid && window.V7Raid.cancelBattle)window.V7Raid.cancelBattle();
    if (!silentTutorial) SoundFX.playClick();
    const panel = document.getElementById(`tab-${tabName}`);
    if (!panel) return;
    if (!silentTutorial) window.R3Navigation?.rememberTab(tabName);
    document.querySelectorAll('.tab-content').forEach(el => el.classList.toggle('hidden', el !== panel));
    if (!silentTutorial && tabName === 'dungeon') switchDungeonSubMode('gateway', true);
    if (!silentTutorial && tabName === 'shop') window.R3Navigation?.showShopPage('store');
    if (!silentTutorial && tabName === 'treasury') window.R3Navigation?.showTreasuryPage('summary', false);
    if(questViewsDirty&&tabName!=='quests')renderAll();

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.removeAttribute('aria-current');
    });

    const activeBtn = document.getElementById(`nav-${tabName}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-current', 'page');
    }

    window.R3Surfaces?.resetPageScroll(panel);
    if(tabName==='shop')v97RefreshFreezeClock();
    if(!silentTutorial)window.systemResumeFirstTutorial?.();
}

function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    window.R3Surfaces?.refresh();
}

function closeModal(id) {
    if (id === 'modal-system-msg') acknowledgeDailyReport();
    SoundFX.playClick();
    document.getElementById(id).classList.add('hidden');
    window.R3Surfaces?.refresh();
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}


function installBackNavigation() {
    window.systemReaderBack=()=>{
        if(document.getElementById("hunter-registration"))return true;
        if(window.SystemDialog?.back())return true;
        if(window.rpgCloseTutorial?.())return true;
        if(window.R3Surfaces?.back())return true;
        if(window.RPGWriting?.back?.())return true;
        if(window.RPGUnified?.colorBack?.())return true;
        const treasuryDialog=document.getElementById('v86-dialog');if(treasuryDialog?.open){treasuryDialog.close();return true;}
        if(window.RPGUnified?.back())return true;
        if(window.HabitAnalytics?.back())return true;
        if(window.V7Raid?.closeCosmeticPreview?.())return true;
        if(window.SanctuaryViewer?.back())return true;
        if(window.V8?.back?.())return true;
        if(window.grimoireBack())return true;
        const menu=document.getElementById('ma-menu');
        if(menu?.open){window.R3Navigation.closeMenu();return true;}
        const settings=document.getElementById('font-settings-modal');
        if(settings&&!settings.classList.contains('hidden')){closeFontSettingsModal();return true;}
        if (typeof V6 !== 'undefined' && V6.back()) return true;
        return window.R3Navigation?.back() ?? false;
    };
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&window.systemReaderBack()){e.preventDefault();e.stopImmediatePropagation();}});
}
