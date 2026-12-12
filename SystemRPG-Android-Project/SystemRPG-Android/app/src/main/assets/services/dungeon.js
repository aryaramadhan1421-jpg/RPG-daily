const ScreenWakeManager = {
    wakeLockSentinel: null,
    isActive: false,

    async enable() {
        this.isActive = true;
        this.updateBadge(true);

        try {
            if (window.AndroidBridge && typeof window.AndroidBridge.setKeepScreenOn === 'function') {
                window.AndroidBridge.setKeepScreenOn(true);
            }
        } catch (e) {}

        try {
            if ('wakeLock' in navigator) {
                this.wakeLockSentinel = await navigator.wakeLock.request('screen');
                this.wakeLockSentinel.addEventListener('release', () => {
                    if (this.isActive) this.updateBadge(false);
                });
            }
        } catch (err) {}
    },

    async disable() {
        this.isActive = false;
        this.updateBadge(false);

        try {
            if (window.AndroidBridge && typeof window.AndroidBridge.setKeepScreenOn === 'function') {
                window.AndroidBridge.setKeepScreenOn(false);
            }
        } catch (e) {}

        try {
            if (this.wakeLockSentinel) {
                await this.wakeLockSentinel.release();
                this.wakeLockSentinel = null;
            }
        } catch (err) {}
    },

    updateBadge(visible) {
        const badge = document.getElementById('wakelock-status-badge');
        if (!badge) return;
        if (visible) badge.classList.remove('hidden');
        else badge.classList.add('hidden');
    }
};

function populateDungeonLinkedQuests() {
    const sel = document.getElementById('dungeon-linked-quest');
    if (!sel) return;
    const prevVal = sel.value;
    const activeQuests = gameState.quests.filter(q => !q.completed);
    sel.innerHTML = `<option value="">-- Fokus Umum (+INT saja) --</option>` +
        activeQuests.map(q => `<option ${isLocalizedQuestTitle(q)?'':'data-user-quest-title translate="no"'} value="${q.id}">[${qualityQuestLabel(q.category,true)}] ${escapeHtml(q.title)}</option>`).join('');
    if (activeQuests.some(q => q.id === prevVal)) {
        sel.value = prevVal;
    }
}

function setDungeonAmbient(mode) {
    SoundFX.ambientMode = mode;
    updateAmbientButtonsUI();
    if (mode !== 'none' && typeof lofiIsPlaying !== 'undefined' && lofiIsPlaying && typeof stopAnimeLofi1Hour === 'function') {
        stopAnimeLofi1Hour();
    }
    if (isDungeonRunning) {
        if (mode === 'none' || SoundFX.muted) SoundFX.stopAmbient();
        else SoundFX.startAmbient(mode);
    } else {
        SoundFX.playClick();
    }
    saveState();
}

function updateAmbientButtonsUI() {
    const modes = ['none', 'synth', 'rain'];
    const labels = { none: 'Mode: Hening', synth: 'Mode: Dark Synth', rain: 'Mode: Suara Hujan' };
    const activeLabel = document.getElementById('ambient-active-label');
    if (activeLabel) activeLabel.textContent = labels[SoundFX.ambientMode] || 'Mode: Hening';

    modes.forEach(m => {
        const btn = document.getElementById(`amb-${m}`);
        if (!btn) return;
        btn.setAttribute('aria-pressed', String(m === SoundFX.ambientMode));
        if (m === SoundFX.ambientMode) {
            btn.style.cssText = 'padding: 6px 4px; border-radius: 0.5rem; font-size: 11px; font-weight: 700; background: rgba(34,211,238,0.2); color: #67e8f9; border: 1px solid rgba(34,211,238,0.5);';
        } else {
            btn.style.cssText = 'padding: 6px 4px; border-radius: 0.5rem; font-size: 11px; font-weight: 700; background: var(--bg-slate-900); color: var(--text-muted); border: 1px solid #334155;';
        }
    });
}

function selectDungeonDuration(seconds, xp, gold, modeKey) {
    if (isDungeonRunning) return;
    SoundFX.playClick();
    dungeonTotalSec = seconds;
    dungeonRemainingSec = seconds;
    dungeonRewardXp = xp;
    dungeonRewardGold = gold;

    ['10m', '25m', '45m', '60m'].forEach(k => {
        const btn = document.getElementById(`mode-${k}`);
        if (!btn) return;
        btn.setAttribute('aria-pressed', String(k === modeKey));
        if (k === modeKey) {
            btn.style.cssText = 'padding: 6px 10px; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 700; background: rgba(168,85,247,0.2); color: #d8b4fe; border: 1px solid rgba(168,85,247,0.5);';
        } else {
            btn.style.cssText = 'padding: 6px 10px; border-radius: 0.75rem; font-size: 0.75rem; font-weight: 700; background: var(--bg-slate-900); color: var(--text-muted); border: 1px solid #334155;';
        }
    });

    document.getElementById('dungeon-reward-xp').textContent = `+${xp} XP`;
    document.getElementById('dungeon-reward-gold').textContent = `+${gold} Gold`;
    updateDungeonTimerUI();
}

function applyCustomDungeonDuration() {
    if (isDungeonRunning) return;
    const input = document.getElementById('custom-dungeon-mins');
    if (!input) return;
    const mins = parseInt(input.value, 10);
    if (isNaN(mins) || mins < 1 || mins > 180) {
        spawnFloatingReward('⚠️ Masukkan durasi antara 1 – 180 menit');
        return;
    }
    const seconds = mins * 60;
    const xp = Math.max(10, Math.round(mins * 4));
    const gold = Math.max(8, Math.round(mins * 3.2));
    selectDungeonDuration(seconds, xp, gold, 'custom');
    spawnFloatingReward(`⏱️ Durasi Dungeon diset ke ${mins} Menit!`);
}

function updateDungeonTimerUI() {
    const mins = Math.floor(dungeonRemainingSec / 60).toString().padStart(2, '0');
    const secs = (dungeonRemainingSec % 60).toString().padStart(2, '0');
    document.getElementById('dungeon-timer-text').textContent = `${mins}:${secs}`;

    const ring = document.getElementById('dungeon-progress-ring');
    const circumference = 276.46;
    const progress = dungeonRemainingSec / dungeonTotalSec;
    const offset = circumference * (1 - progress);
    ring.style.strokeDashoffset = offset;
}

function startDungeon() {
    if (isDungeonRunning || document.getElementById('sysrpg-dungeon-entry-warning')) return;
    if(window.FocusProtection&&!window.FocusProtection.prepare())return;
    SoundFX.playClick();
    const lang = getReminderLang();
    const copy = {
        id: ['⚠️ PERINGATAN DUNGEON', 'Membatalkan sesi sebelum timer selesai menyebabkan penalti dasar -10 HP (dapat berkurang oleh pasif WIS), dan seluruh hadiah sesi ini hangus. Lanjut masuk?', 'Batal', 'Masuk Dungeon'],
        en: ['⚠️ DUNGEON WARNING', 'Cancelling before the timer finishes causes a base -10 HP penalty (reduced by WIS passive) and forfeits all session rewards. Enter?', 'Cancel', 'Enter Dungeon'],
        ja: ['⚠️ ダンジョン警告', 'タイマー終了前に中止すると基本10 HPのペナルティ（WISの軽減あり）を受け、報酬を失います。入場しますか？', 'キャンセル', '入場する']
    }[lang] || [];
    const modal = document.createElement('div');
    modal.id = 'sysrpg-dungeon-entry-warning';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', copy[0]);
    modal.style.cssText = 'position:fixed;inset:0;z-index:1000000;background:rgba(2,6,23,.84);display:flex;align-items:center;justify-content:center;padding:16px;';
    modal.innerHTML = `<div style="width:min(100%,410px);padding:20px;border:1px solid #fb7185;background:#0f172a;border-radius:16px;color:#f8fafc;box-shadow:0 0 30px #be123c44;"><h3 style="color:#fda4af;font-weight:800;margin:0 0 12px;">${copy[0]}</h3><p style="line-height:1.6;font-size:13px;">${copy[1]}</p><div style="display:flex;gap:10px;justify-content:end;margin-top:20px;"><button id="sysrpg-dungeon-entry-cancel" style="background:#334155;color:#fff;padding:10px;border-radius:9px;">${copy[2]}</button><button id="sysrpg-dungeon-entry-confirm" style="background:#be123c;color:#fff;font-weight:800;padding:10px;border-radius:9px;">${copy[3]}</button></div></div>`;
    document.body.appendChild(modal);
    modal.querySelector('#sysrpg-dungeon-entry-cancel').onclick = () => modal.remove();
    modal.querySelector('#sysrpg-dungeon-entry-confirm').onclick = () => {
        modal.remove();
        beginDungeonSession();
    };
}

function dungeonNotice(msg){spawnFloatingReward(msg);}

function nativeDungeonStart(session){
    try{
        const bridge=window.AndroidBackground;
        const silent=!!SoundFX.muted;
        const ok=bridge?.startDungeon(JSON.stringify({...session,lang:getReminderLang(),silent,haptic:localStorage.getItem("system_rpg_haptic_enabled")!=="false"}));
        if(ok===false)dungeonNotice(v6Text('Notifikasi tidak tersedia; timer tetap berjalan.','Notification unavailable; timer still runs.','通知は利用できませんがタイマーは動作します。'));
        else if(!silent&&bridge?.dungeonAlertStatus?.()==='silent')dungeonNotice(v6Text('Bunyi selesai dibisukan di pengaturan notifikasi Android.','Completion sound is muted in Android notification settings.','Androidの通知設定で完了音が消音されています。'));
    }catch(e){console.warn(e);}
}

function nativeDungeonStop(id,cleared,foreground=false){
    window.FocusProtection?.finish(id);
    const bridge=window.AndroidBackground;
    if(!bridge)return 'web';
    try{
        if(cleared&&bridge.completeDungeon)return bridge.completeDungeon(id,foreground);
        bridge.finishDungeon(id,cleared);
    }catch(e){console.warn(e);return 'unavailable';}
    return 'native';
}

function finalizeDungeonPresentation(session){
    isDungeonRunning=false;
    dungeonSettling=false;
    ScreenWakeManager.disable();
    SoundFX.stopAmbient();
    const foreground=!document.hidden;
    const outcome=nativeDungeonStop(session.id,true,foreground);
    if(foreground){window.RPGStability.playDungeonCompletion(session.id,outcome);}
}

function dungeonCanPresent(){
    const gate=document.getElementById('system-splash-screen'),modal=document.getElementById('modal-system-msg');
    return !document.hidden && (!gate||gate.style.display==='none'||gate.classList.contains('is-hidden')) &&
        !document.documentElement.classList.contains('native-notes-entry') && !window.RPGUnified?.quickActive?.() &&
        !gameState.hunterRegistrationPending && !document.getElementById('hunter-registration') &&
        !(typeof firstAlertPermissionPending==='function'&&firstAlertPermissionPending()) &&
        !(typeof fpNativeForeground!=='undefined'&&!fpNativeForeground) &&
        !gameState.pendingDailyReport && (!modal||modal.classList.contains('hidden'));
}
function dungeonTick(){if(!isDungeonRunning||dungeonSettling)return;dungeonRemainingSec=Math.max(0,Math.ceil((dungeonEndTimeMs-Date.now())/1000));updateDungeonTimerUI();if(dungeonRemainingSec===0&&dungeonCanPresent())completeDungeon();}

function activateDungeonSession(session,restore=false){
    dungeonTotalSec=session.seconds;dungeonRewardXp=session.xp;dungeonRewardGold=session.gold;dungeonEndTimeMs=session.end;isDungeonRunning=true;
    const linked=document.getElementById('dungeon-linked-quest');if(linked)linked.value=session.questId||'';
    document.getElementById('dungeon-mode-selector').classList.add('hidden');document.getElementById('btn-start-dungeon').classList.add('hidden');document.getElementById('btn-abort-dungeon').classList.remove('hidden');
    const label=document.getElementById('dungeon-status-label');label.textContent=v6Text('FOKUS BERLANGSUNG','FOCUS IN PROGRESS','集中セッション中');label.style.color='#22d3ee';
    if(!restore){ScreenWakeManager.enable();if(SoundFX.ambientMode!=='none'&&!SoundFX.muted&&!lofiIsPlaying)SoundFX.startAmbient(SoundFX.ambientMode);}
    clearInterval(dungeonInterval);dungeonInterval=setInterval(dungeonTick,500);
    if(session.end>Date.now())nativeDungeonStart(session);if(restore)window.FocusProtection?.restore(session);window.FocusProtection?.render();dungeonTick();
}

function beginDungeonSession(){
    if(isDungeonRunning||gameState.v88Dungeon)return;
    settleDungeonLinkedQuest();
    if(gameState.v88DungeonLinkedPending){dungeonNotice(v6Text('Progres sesi sebelumnya belum tersimpan.','Previous session progress has not been saved.','前回のセッションの進行状況を保存できていません。'));return;}
    const session={id:'focus-'+Date.now()+'-'+Math.random().toString(36).slice(2),seconds:dungeonTotalSec,xp:dungeonRewardXp,gold:dungeonRewardGold,end:Date.now()+dungeonRemainingSec*1000,day:getCurrentGameDateKey(),questId:document.getElementById('dungeon-linked-quest')?.value||''};
    window.FocusProtection?.attach(session);
    gameState.v88Dungeon=session;if(saveState()!==true){delete gameState.v88Dungeon;dungeonNotice(v6Text('Sesi tidak tersimpan.','Session could not be saved.','セッションを保存できません。'));return;}activateDungeonSession(session);window.FocusProtection?.start(session);void offerAndroidAlertSettings();
}

function settleDungeonLinkedQuest(){
    const pending=gameState.v88DungeonLinkedPending;
    if(!pending)return false;
    const quest=gameState.quests.find(q=>String(q.id)===String(pending.questId));
    if(!quest||quest.completed||pending.day!==getCurrentGameDateKey()||!questCanChange(quest)){
        const previous=pending;
        delete gameState.v88DungeonLinkedPending;
        if(saveState()!==true)gameState.v88DungeonLinkedPending=previous;
        return false;
    }
    return questMutation(()=>{
        applyQuestToggle(quest.id);
        delete gameState.v88DungeonLinkedPending;
    });
}

function restoreDungeonSession(){
    settleDungeonLinkedQuest();const q=gameState.v88Dungeon;if(!q||isDungeonRunning)return;if(typeof q.id!=='string'||!Number.isInteger(q.seconds)||q.seconds<60||q.seconds>10800||!Number.isFinite(q.end)||!Number.isFinite(q.xp)||!Number.isFinite(q.gold)||q.xp<0||q.gold<0)return;activateDungeonSession(q,true);}

function completeDungeon(){
    const session=gameState.v88Dungeon;if(!isDungeonRunning||dungeonSettling||!session||Date.now()<session.end||!dungeonCanPresent())return;
    dungeonSettling=true;clearInterval(dungeonInterval);const snapshot=JSON.stringify(gameState),mins=Math.round(session.seconds/60),intXpGain=Math.max(15,Math.round(session.seconds/50));let committed=false;
    // Session removal, base rewards, counters and activity history commit in the same save.
    try{
    const result=addRewards(session.xp,session.gold,'INT',intXpGain,true,r=>{delete gameState.v88Dungeon;if(session.questId)gameState.v88DungeonLinkedPending={sessionId:session.id,questId:session.questId,day:session.day||getCurrentGameDateKey()};gameState.player.dungeonClears=(gameState.player.dungeonClears||0)+1;gameState.player.dungeonMinutesTotal=(gameState.player.dungeonMinutesTotal||0)+mins;recordActivityHistory(`Deep Focus Dungeon (${mins} Menit)`,'Dungeon Clear','INT',r.finalXp,r.finalGold);gameState.history.logs[0].focusMinutes=mins;},ok=>{committed=ok;if(!ok)gameState=JSON.parse(snapshot);},null,true);
    if(!committed){gameState=JSON.parse(snapshot);dungeonSettling=false;dungeonInterval=setInterval(dungeonTick,5000);return;}
    finalizeDungeonPresentation(session);document.getElementById('sysrpg-dungeon-confirm-modal')?.remove();isDungeonConfirmOpen=false;
    const targetQ=gameState.quests.find(q=>String(q.id)===String(session.questId));
    const linkedNote=settleDungeonLinkedQuest()&&targetQ?'\n🎯 '+targetQ.title:'';
    renderHistory();resetDungeonUI();showSystemModal('DUNGEON CLEARED!',v6Text(`Fokus ${mins} menit selesai! +${result.finalXp} XP, +${result.finalGold} Gold, +${intXpGain} INT XP.`,`Completed ${mins} minutes! +${result.finalXp} XP, +${result.finalGold} Gold, +${intXpGain} INT XP.`,`${mins}分の集中完了！ +${result.finalXp} XP、+${result.finalGold} Gold、+${intXpGain} INT XP。`)+linkedNote);
    }catch(e){console.error(e);if(!committed){gameState=JSON.parse(snapshot);dungeonSettling=false;dungeonInterval=setInterval(dungeonTick,5000);}else{finalizeDungeonPresentation(session);resetDungeonUI();}}
}

function getDungeonWarningDict(minsLeft, secsLeft) {
    const lang = typeof getReminderLang === 'function'
        ? getReminderLang()
        : ((typeof gameState !== 'undefined' && gameState.language) || localStorage.getItem('system_rpg_lang') || 'id');

    const dicts = {
        id: {
            title: 'PERINGATAN SISTEM // DUNGEON',
            desc: `Sisa waktu fokusmu masih <strong style="color: #22d3ee;">${minsLeft}:${secsLeft}</strong>. Apakah kamu yakin ingin berhenti dan keluar dari Dungeon sekarang?`,
            penalty: `⚡ Konsekuensi: Kamu akan kehilangan <strong style="color: #fb7185;">-10 HP</strong> dan seluruh reward XP & Gold sesi ini hangus.`,
            btnKeep: '⚔️ TETAP LANJUT FOKUS',
            btnQuit: '🚪 YA, BERHENTI & KELUAR (-10 HP)',
            failTitle: 'DUNGEON FAILED',
            failBody: 'Kamu kabur dari Dungeon sebelum waktunya habis. Sistem memberikan penalti -10 HP!'
        },
        en: {
            title: 'SYSTEM WARNING // DUNGEON',
            desc: `You still have <strong style="color: #22d3ee;">${minsLeft}:${secsLeft}</strong> of focus time remaining. Are you sure you want to stop and exit the Dungeon now?`,
            penalty: `⚡ Consequence: You will lose <strong style="color: #fb7185;">-10 HP</strong> and forfeit all XP & Gold rewards for this session.`,
            btnKeep: '⚔️ KEEP FOCUSING',
            btnQuit: '🚪 YES, STOP & EXIT (-10 HP)',
            failTitle: 'DUNGEON FAILED',
            failBody: 'You fled the Dungeon before time ran out. The System issued a -10 HP penalty!'
        },
        ja: {
            title: 'システム警告 // ダンジョン',
            desc: `残り集中時間はあと <strong style="color: #22d3ee;">${minsLeft}:${secsLeft}</strong> です。本当に今すぐ中断してダンジョンから退出しますか？`,
            penalty: `⚡ ペナルティ：<strong style="color: #fb7185;">-10 HP</strong> を失い、今回のセッションのXPおよびゴールド報酬はすべて無効になります。`,
            btnKeep: '⚔️ 集中を続ける',
            btnQuit: '🚪 はい、中断して退出する (-10 HP)',
            failTitle: 'DUNGEON FAILED',
            failBody: '制限時間終了前にダンジョンから逃走しました。システムにより -10 HP のペナルティが科されました！'
        }
    };

    return dicts[lang] || dicts.id;
}

function abortDungeon() {
    if (!isDungeonRunning || isDungeonConfirmOpen) return;
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();

    // Jeda sementara hitungan mundur saat modal konfirmasi terbuka
    isDungeonConfirmOpen = true;
    const pausedRemainingSec = Math.max(0,Math.ceil((dungeonEndTimeMs-Date.now())/1000));

    // Hapus modal lama jika masih ada
    const oldModal = document.getElementById('sysrpg-dungeon-confirm-modal');
    if (oldModal) oldModal.remove();

    const minsLeft = Math.floor(pausedRemainingSec / 60).toString().padStart(2, '0');
    const secsLeft = (pausedRemainingSec % 60).toString().padStart(2, '0');
    const txt = getDungeonWarningDict(minsLeft, secsLeft);

    const modal = document.createElement('div');
    modal.id = 'sysrpg-dungeon-confirm-modal';
    modal.style.cssText = `
        position: fixed; inset: 0; z-index: 999998;
        background: rgba(2, 6, 23, 0.85); backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        padding: 1rem; animation: fadeIn 0.2s ease;
    `;

    modal.innerHTML = `
        <div style="width: 100%; max-width: 340px; background: linear-gradient(145deg, #0f172a, #020617); border: 1px solid rgba(244, 63, 94, 0.55); border-radius: 1rem; padding: 1.25rem; box-shadow: 0 0 28px rgba(244, 63, 94, 0.25);">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 0.65rem;">
                <span style="font-size: 1.25rem;">⚠️</span>
                <h3 class="font-display" style="font-size: 0.9rem; font-weight: 800; color: #fb7185; letter-spacing: 0.05em; margin: 0;">
                    ${txt.title}
                </h3>
            </div>
            <p style="font-size: 0.8rem; color: #e2e8f0; line-height: 1.5; margin-bottom: 0.6rem;">
                ${txt.desc}
            </p>
            <div style="background: rgba(244, 63, 94, 0.12); border: 1px solid rgba(244, 63, 94, 0.35); border-radius: 0.6rem; padding: 0.55rem 0.7rem; margin-bottom: 1rem; font-size: 0.72rem; color: #fda4af;">
                ${txt.penalty}
            </div>
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                <button type="button" id="btn-dungeon-keep-going" class="font-display"
                    style="width: 100%; padding: 0.65rem; border-radius: 0.65rem; font-size: 0.78rem; font-weight: 800; background: linear-gradient(135deg, #06b6d4, #3b82f6); color: #020617; border: none; cursor: pointer; box-shadow: 0 4px 12px rgba(6, 182, 212, 0.35);">
                    ${txt.btnKeep}
                </button>
                <button type="button" id="btn-dungeon-confirm-quit" class="font-display"
                    style="width: 100%; padding: 0.55rem; border-radius: 0.65rem; font-size: 0.72rem; font-weight: 700; background: rgba(244, 63, 94, 0.14); color: #fb7185; border: 1px solid rgba(244, 63, 94, 0.45); cursor: pointer;">
                    ${txt.btnQuit}
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Typed confirmation only when explicitly abandoning; navigation stays free.
    const phrase=v6Text('Aku memilih berhenti','I choose to stop','ここで終了する');
    const field=document.createElement('div');field.className='r361-confirm-field';
    const prompt=document.createElement('p');prompt.textContent=v6Text('Ketik untuk konfirmasi: ','Type to confirm: ','確認のため入力：')+phrase;
    const input=document.createElement('input');input.className='v96-input';input.autocomplete='off';input.setAttribute('aria-label',prompt.textContent);
    field.append(prompt,input);const quit=document.getElementById('btn-dungeon-confirm-quit');quit.parentElement.before(field);quit.disabled=true;
    const norm=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
    input.addEventListener('input',()=>{quit.disabled=norm(input.value)!==norm(phrase);});
    // Opsi 1: Tetap lanjut fokus -> lanjutkan timer dari detik terakhir
    document.getElementById('btn-dungeon-keep-going').onclick = () => {
        if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
        modal.remove();
        isDungeonConfirmOpen = false;
        if (!isDungeonRunning) return;

        dungeonTick();
    };

    // Opsi 2: Ya, berhenti -> eksekusi keluar & penalti HP
    document.getElementById('btn-dungeon-confirm-quit').onclick = () => {
        if(quit.disabled)return;
        modal.remove();
        isDungeonConfirmOpen = false;
        executeDungeonAbort();
    };
}

function executeDungeonAbort() {
    if (!isDungeonRunning||dungeonSettling) return;
    if(Date.now()>=dungeonEndTimeMs){completeDungeon();return;}
    const session=gameState.v88Dungeon;if(!session)return;const snapshot=JSON.stringify(gameState);
    delete gameState.v88Dungeon;
    const damageResult=takeDamage(10,true,true);
    if(saveState()!==true){gameState=JSON.parse(snapshot);dungeonNotice(v6Text('Gagal menyimpan pembatalan.','Could not save cancellation.','中止を保存できません。'));return;}
    clearInterval(dungeonInterval);isDungeonRunning=false;nativeDungeonStop(session.id,false);ScreenWakeManager.disable();SoundFX.stopAmbient();SoundFX.playDamage();renderAll();resetDungeonUI();
    const txt = getDungeonWarningDict('00', '00');
    if (damageResult && damageResult.deathReport) {
        showSystemModal(
            'YOU DIED // DUNGEON FAILED',
            `${txt.failBody} Damage -${damageResult.mitigatedDamage} HP membuat Vitality mencapai 0. Sistem telah menjatuhkan penalti dan membangkitkan Hunter dalam kondisi kritis.`,
            damageResult.deathReport
        );
    } else {
        showSystemModal(txt.failTitle, txt.failBody);
    }
}

function resetDungeonUI() {
    window.FocusProtection?.render();
    dungeonRemainingSec = dungeonTotalSec;
    updateDungeonTimerUI();
    document.getElementById('dungeon-mode-selector').classList.remove('hidden');
    document.getElementById('btn-start-dungeon').classList.remove('hidden');
    document.getElementById('btn-abort-dungeon').classList.add('hidden');
    const label = document.getElementById('dungeon-status-label');
    label.textContent = 'GATE READY';
    label.style.color = '#c084fc';
}

/* Shared application-picker row; independent selections and a lazy icon source. */
window.SystemAppPicker={row(app,checked,field){const label=document.createElement('label');label.className='r361-app-row';const art=document.createElement('span');art.className='r3611-picker-art';const img=document.createElement('img');img.className='r3611-app-icon';img.alt='';img.loading='lazy';img.dataset.pkg=app.id;if(app.icon)img.src=app.icon;art.append(img);const span=document.createElement('span');span.className='grow';span.textContent=app.name;const input=document.createElement('input');input.type='checkbox';input.checked=checked;if(checked)input.setAttribute('checked','');if(field)input.dataset[field]=app.id;label.append(art,span,input);return label;},icons(list){const fetch=img=>{if(!img.hasAttribute('src'))try{const url=window.DisciplineNative?.focusIcon?.(img.dataset.pkg);if(url)img.src=url;}catch(_){}};if(typeof IntersectionObserver!=='function'){return {observe:fetch,disconnect(){}};}const o=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){fetch(e.target);o.unobserve(e.target);}},{root:list,rootMargin:'64px'});return o;}};
/* R361: optional native focus protection, using the existing discipline service. */
window.FocusProtection=(()=>{
 const N=()=>window.DisciplineNative, t=(id,en,ja)=>v6Text(id,en,ja), $=id=>document.getElementById(id), key='r361_focus_apps';
 let selected=[];try{const v=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(v))selected=v.filter(x=>typeof x==='string');}catch(_){}
 let enabled=false, waiting=false, pending='', dialog=null, requestedPermission='';
 const notify=msg=>{try{dungeonNotice(msg)}catch(_){}};
 const state=()=>{try{return JSON.parse(N().state())}catch(_){return {}}};
 function ready(){const s=state();return !!(s.usage&&s.overlay)}
 function close(){dialog?.close();dialog?.remove();dialog=null;}
 function open(title){close();const d=document.createElement('dialog');d.className='v96-dialog r361-focus-dialog';const header=document.createElement('div');header.className='v96-row';const h=document.createElement('h3');h.textContent=title;const x=document.createElement('button');x.className='v96-btn';x.type='button';x.textContent=t('Tutup','Close','閉じる');x.onclick=close;header.append(h,x);d.append(header);document.body.append(d);dialog=d;d.addEventListener('close',()=>{d.remove();if(dialog===d)dialog=null;});d.showModal();return d;}
 function render(){const root=$('r361-focus-protection');if(!root)return;root.hidden=!N()?.focusApps;if(root.hidden)return;const session=gameState?.v88Dungeon;const running=!!session;const active=running&&!!session.focusApps?.length&&!!N().focusActive(session.id);root.replaceChildren();const row=document.createElement('label');row.className='r361-focus-row';const words=document.createElement('span');const strong=document.createElement('strong');strong.textContent=t('Blokir Distraksi','Block Distractions','気を散らすアプリを制限');const sub=document.createElement('small');sub.textContent=running?(active?t('Perlindungan aktif','Protection active','保護中'):t('Perlindungan tidak aktif','Protection off','保護なし')):t('Opsional selama sesi fokus','Optional during focus','集中時のみ任意で使用');words.append(strong,sub);row.append(words);if(!running){const toggle=document.createElement('input');toggle.type='checkbox';toggle.setAttribute('role','switch');toggle.checked=enabled;toggle.onchange=()=>{try{SoundFX.playClick()}catch(_){}enabled=toggle.checked;render();if(enabled&&(!selected.length||!ready()))pick();};row.append(toggle);}root.append(row);if(!running&&enabled){const b=document.createElement('button');b.type='button';b.className='r3-button r361-focus-action';b.textContent=t('Pilih aplikasi','Blocked Applications','制限するアプリ')+' · '+selected.length+' ›';b.onclick=()=>{try{SoundFX.playClick()}catch(_){}pick();};root.append(b);}if(active){const b=document.createElement('button');b.type='button';b.className='r3-button r361-focus-action';b.textContent=t('Akhiri pembatasan','End Focus Restriction','集中制限を終了');b.onclick=()=>confirmEnd(session.id,false);root.append(b);}}
 function permissions(){const s=state();const next=!s.usage?'usage':!s.overlay?'overlay':'';if(!next){waiting=false;const action=pending;pending='';requestedPermission='';if(action==='pick'||action==='start')pick();return;}waiting=true;const d=open(t('Izin pembatasan','Restriction permissions','制限の権限'));const p=document.createElement('p');p.textContent=next==='usage'?t('Izinkan akses penggunaan aplikasi.','Allow Usage Access.','使用状況へのアクセスを許可してください。'):t('Izinkan tampil di atas aplikasi lain.','Allow Display Over Other Apps.','他のアプリの上に表示を許可してください。');const b=document.createElement('button');b.className='v96-btn selected';b.textContent=t('Berikan izin','Grant access','許可する');b.onclick=()=>{requestedPermission=next;close();window.HunterDiscipline?.syncConfig(true);N().permission(next);};d.append(p,b);}
 function resume(){if(!N()||!waiting||document.hidden||!requestedPermission)return;const s=state();if(s[requestedPermission]){requestedPermission='';permissions();}else{requestedPermission='';waiting=false;pending='';enabled=false;close();render();notify(t('Izin belum diberikan; perlindungan tidak aktif.','Permission not granted; protection is off.','権限がないため保護は無効です。'));}}
 function pick(){if(!ready()){pending='pick';permissions();return;}let list=[];try{list=JSON.parse(N().focusApps());}catch(_){}const d=open(t('Pilih aplikasi','Select Applications','アプリを選択'));const chosen=new Set(selected.filter(id=>list.some(a=>a.id===id))),search=document.createElement('input');search.className='v96-input';search.type='search';search.placeholder=t('Cari aplikasi','Search apps','アプリを検索');const box=document.createElement('div');box.className='r361-app-list';const save=document.createElement('button');save.className='v96-btn selected';const iconObserver=window.SystemAppPicker.icons(box);d.addEventListener('close',()=>iconObserver?.disconnect());const draw=()=>{iconObserver?.disconnect();box.replaceChildren();for(const a of list){if(!a.name.toLowerCase().includes(search.value.toLowerCase()))continue;const row=window.SystemAppPicker.row(a,chosen.has(a.id));const c=row.querySelector('input');c.onchange=()=>{c.checked?chosen.add(a.id):chosen.delete(a.id);save.disabled=!chosen.size;save.textContent=t('Simpan pilihan','Save selection','選択を保存')+' ('+chosen.size+')';};iconObserver.observe(row.querySelector('img'));box.append(row);}if(!box.children.length){const empty=document.createElement('p');empty.className='v96-muted';empty.textContent=t('Aplikasi tidak ditemukan','No apps found','アプリがありません');box.append(empty);}save.disabled=!chosen.size;save.textContent=t('Simpan pilihan','Save selection','選択を保存')+' ('+chosen.size+')';};search.oninput=draw;save.onclick=()=>{if(!chosen.size)return;try{SoundFX.playClick()}catch(_){}selected=[...chosen].filter(id=>list.some(a=>a.id===id));try{localStorage.setItem(key,JSON.stringify(selected));}catch(_){}close();render();};d.append(search,box,save);draw();}
 function prepare(){if(!enabled||!N()?.focusApps)return true;if(!ready()){pending='start';permissions();return false;}if(!selected.length){pick();return false;}return true;}
 function attach(session){if(enabled&&N()?.focusApps&&ready()&&selected.length)session.focusApps=selected.slice();}
 function start(session){if(!session.focusApps?.length)return;try{window.HunterDiscipline?.syncConfig(true);if(!N().startFocus(session.id,session.end,JSON.stringify(session.focusApps)))notify(t('Perlindungan gagal dimulai; timer tetap berjalan.','Protection could not start; timer continues.','保護を開始できません。タイマーは継続します。'));}catch(_){notify(t('Perlindungan tidak tersedia.','Protection unavailable.','保護は利用できません。'));}render();}
 function restore(session){if(session.focusApps?.length&&session.end>Date.now())try{N()?.restoreFocus(session.id);}catch(_){} }
 function finish(id){try{N()?.finishFocus(id);}catch(_){}render();}
 function confirmEnd(id,emergency){if(!gameState.v88Dungeon||gameState.v88Dungeon.id!==id)return;const d=open(emergency?t('Akses darurat','Emergency access','緊急アクセス'):t('Akhiri pembatasan?','End Focus Restriction?','集中制限を終了しますか？'));const p=document.createElement('p');p.textContent=t('Timer Dungeon tetap berjalan. Hanya pembatasan sesi ini yang berakhir.','The Dungeon timer continues. Only this session’s restriction ends.','タイマーは継続し、このセッションの制限のみ終了します。');d.append(p);const b=document.createElement('button');b.className='v96-btn v961-danger';b.textContent=emergency?t('Konfirmasi akses darurat','Confirm emergency access','緊急アクセスを確認'):t('Akhiri pembatasan','End Restriction','制限を終了');if(!emergency){const phrase=t('Aku memilih berhenti','I choose to stop','ここで終了する'),l=document.createElement('label'),i=document.createElement('input');l.textContent=phrase;i.className='v96-input';i.autocomplete='off';l.append(i);d.append(l);b.disabled=true;i.oninput=()=>{b.disabled=i.value.trim().normalize('NFKC').toLowerCase()!==phrase.toLowerCase();};}b.onclick=()=>{if(b.disabled)return;try{SoundFX.playClick()}catch(_){}finish(id);close();notify(t('Pembatasan sesi berakhir','Session restriction ended','セッション制限が終了しました'));};d.append(b);}
 function route(id,help){switchTab('dungeon',true);switchDungeonSubMode('focus',true);render();if(help)confirmEnd(id,true);}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){resume();render();}});window.addEventListener('system-language-changed',render);document.addEventListener('DOMContentLoaded',render);
 return {render,prepare,attach,start,restore,finish,resume,route};
})();
