function switchTab(tabName, silentTutorial = false, after = null) {
    // R336: history lives in Status; keep old navigation calls compatible.
    if(tabName==='habit')tabName='status';
    if(!silentTutorial&&window.rpgPauseGuideForTab?.(tabName)===false)return;
    if(!document.getElementById(`tab-${tabName}`))return;
    if(tabName!=='mastery'&&!document.getElementById('tab-mastery')?.classList.contains('hidden')&&window.RPGGrowth?.masterLeave(()=>switchTab(tabName,silentTutorial,after))===false)return false;
    if((tabName!=='dungeon'||!silentTutorial) && window.R363Academy?.beforeLeave(tabName==='dungeon'?'gateway':null,()=>switchTab(tabName,silentTutorial,after))===false)return false;
    if(tabName!=='dungeon'){window.HunterDiscipline?.leave();window.V89Academy?.stopSpeech();window.R352Kana?.stop();window.R355Words?.stop();}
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
    window.R3Navigation?.syncBack?.();
    if(tabName==='shop')v97RefreshFreezeClock();
    if(!silentTutorial)window.systemResumeFirstTutorial?.();
    after?.();
    return true;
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
