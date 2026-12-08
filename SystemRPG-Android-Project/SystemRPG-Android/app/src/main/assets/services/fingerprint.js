/* Awakening hold, audio and haptic lifecycle. Startup installs handlers in the original phase. */

// ==========================================
// MODULE BLOCK 3
// ==========================================

let isSplashUnlocking = false;
let fpHoldTimer = null;
let fpVibrateInterval = null;
let fpNativeScanActive = false;
let fpAudioCtx = null;

// ==========================================
// AUTO FANTASY AMBIENT BGM (SPLASH SCREEN ONLY)
// ==========================================
let splashBgmInterval = null;
let splashBgmMasterGain = null;
let isSplashBgmPlaying = false;
let isStartingSplashBgm = false;

// Original offline audio, played through HTMLAudioElement to avoid oscillator clipping.
let rpgSplashAudio = null;
let fpForeground=true, fpNativeForeground=true, fpFade=null, fpRetry=null, fpPlayGeneration=0;
function fpCanPlay(){return !window.AndroidBridge?.skipNotesAwakeningAudio?.()&&!window.RPGUnified?.quickActive?.()&&fpForeground&&fpNativeForeground&&!document.hidden&&!isSplashUnlocking;}
function fpRamp(to,ms,done){clearInterval(fpFade);fpFade=null;const a=rpgSplashAudio;if(!a){done?.();return;}const from=a.volume,at=performance.now();fpFade=setInterval(()=>{if(a!==rpgSplashAudio){clearInterval(fpFade);fpFade=null;return;}const progress=Math.min(1,(performance.now()-at)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*progress));if(progress===1){clearInterval(fpFade);fpFade=null;done?.();}},16);}
function startAutoSplashFantasyBGM(){
 if(!fpCanPlay()||isSplashBgmPlaying||SoundFX.muted||V8Core.awakeningVolume()<=0)return;
 const url=V8Core.awakeningUrl||'awakening-dark-remaster.mp3';
 if(rpgSplashAudio&&rpgSplashAudio.getAttribute('src')!==url){stopAutoSplashFantasyBGM();rpgSplashAudio=null;}
 if(!rpgSplashAudio){rpgSplashAudio=new Audio(url);rpgSplashAudio.loop=true;rpgSplashAudio.preload='auto';}
 const a=rpgSplashAudio,gen=++fpPlayGeneration;a.volume=0;isSplashBgmPlaying=true;
 a.play().then(()=>{if(gen!==fpPlayGeneration||!fpCanPlay()){if(!fpCanPlay())a.pause();return;}fpRamp(V8Core.awakeningVolume()*(fpHoldTimer?0.25:1),300);}).catch(()=>{if(gen===fpPlayGeneration)isSplashBgmPlaying=false;});
}
function stopAutoSplashFantasyBGM(reset=true){
 ++fpPlayGeneration;isSplashBgmPlaying=false;isStartingSplashBgm=false;clearInterval(fpFade);fpFade=null;clearInterval(fpRetry);fpRetry=null;
 if(splashBgmInterval){clearInterval(splashBgmInterval);splashBgmInterval=null;}
 if(rpgSplashAudio){rpgSplashAudio.pause();if(reset)rpgSplashAudio.currentTime=0;}
}

function installFingerprintBridge() {
    window.rpgFingerprintLifecycle=function(active,native=false){if(native)fpNativeForeground=!!active;else fpForeground=!!active;if(!active){clearFingerprintHoldTimers();stopAutoSplashFantasyBGM(false);if(fpAudioCtx){try{fpAudioCtx.close().catch(()=>{});}catch(_){}fpAudioCtx=null;}if(!isSplashUnlocking)setFingerprintFeedback('[ FINGERPRINT ]','', '#67e8f9',false);}else if(fpCanPlay())initSplashBgmAutoplay();};
}

// Native haptics first: Android WebView does not reliably implement navigator.vibrate.
// The preference is opt-out, and is safe to use even before Settings is opened.
function awakeningHaptic(kind) {
    try {
        if (localStorage.getItem('system_rpg_haptic_enabled') === 'false') return;
        const bridge = window.AndroidBridge;
        if (bridge && typeof bridge.hapticFeedback === 'function') {
            bridge.hapticFeedback(kind === 'success' ? 'levelup' : kind === 'touch' ? 'fingerprint-touch' : 'fingerprint-scan');
            return;
        }
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(kind === 'success' ? [60, 45, 110, 55, 160] : kind === 'touch' ? 85 : 45);
        }
    } catch (_) {}
}

function setFingerprintFeedback(statusText, subText, color = '#67e8f9', scanning = false) {
    const statusEl = document.getElementById('fp-status-text');
    const subEl = document.getElementById('fp-sub-text');
    const padEl = document.getElementById('btn-fingerprint-auth');
    const scanLine = document.getElementById('fp-scan-line');
    const svgIcon = document.getElementById('fp-svg-icon');

    const gateInk=padEl?.style.getPropertyValue('--v976-ink').trim();
    if(/^#[0-9a-f]{6}$/i.test(gateInk||''))color=gateInk;
    if (statusEl && statusText) {
        statusEl.textContent = statusText;
        statusEl.style.color = color;
    }
    if (subEl && subText) {
        subEl.textContent = subText;
    }
    if (padEl) {
        padEl.classList.toggle('is-scanning', scanning);
        padEl.classList.toggle('scanning', scanning);
    }
    if (scanLine) {
        scanLine.style.opacity = scanning ? '1' : '0';
    }
    if (svgIcon) {
        svgIcon.style.stroke = color;
    }
}

let fpScanSound = null;
function stopFingerprintScanSound(){
    const s=fpScanSound;fpScanSound=null;if(!s)return;
    try {const now=s.ctx.currentTime;s.gain.gain.cancelScheduledValues(now);s.gain.gain.setTargetAtTime(0,now,.012);for(const o of s.nodes){try{o.stop(now+.05);}catch(_){}}}catch(_){}
}
function startFingerprintScanSound(){
    stopFingerprintScanSound();if(SoundFX.muted||SoundFX.uiVolume<=0||V8Core.sfxVolume()<=0)return;
    try{SoundFX.init();const ctx=SoundFX.ctx,now=ctx.currentTime,gain=ctx.createGain();gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.055*SoundFX.uiVolume,now+.06);gain.gain.setValueAtTime(.045*SoundFX.uiVolume,now+.76);gain.gain.linearRampToValueAtTime(0,now+.86);gain.connect(SoundFX.sfxOutput);const hum=ctx.createOscillator(),pulse=ctx.createOscillator(),mod=ctx.createGain();hum.type='triangle';hum.frequency.setValueAtTime(420,now);hum.frequency.exponentialRampToValueAtTime(1100,now+.84);pulse.type='sine';pulse.frequency.setValueAtTime(22,now);mod.gain.value=28;pulse.connect(mod);mod.connect(hum.frequency);hum.connect(gain);const beep=ctx.createOscillator(),bg=ctx.createGain();beep.frequency.setValueAtTime(1650,now);bg.gain.setValueAtTime(.055,now);bg.gain.exponentialRampToValueAtTime(.001,now+.09);beep.connect(bg);bg.connect(gain);fpScanSound={ctx,gain,nodes:[hum,pulse,beep]};hum.start(now);pulse.start(now);beep.start(now);beep.stop(now+.1);hum.stop(now+.88);pulse.stop(now+.88);hum.onended=()=>{if(fpScanSound?.gain===gain)fpScanSound=null;try{gain.disconnect();}catch(_){}};}catch(_){}
}
function clearFingerprintHoldTimers() {
    stopFingerprintScanSound();
    if (fpHoldTimer) {
        clearTimeout(fpHoldTimer);
        fpHoldTimer = null;
    }
    if (fpVibrateInterval) {
        clearInterval(fpVibrateInterval);
        fpVibrateInterval = null;
    }
    if (fpNativeScanActive) {
        fpNativeScanActive=false;
        try {
            if (window.AndroidBridge && typeof window.AndroidBridge.stopFingerprintScanning === 'function')
                window.AndroidBridge.stopFingerprintScanning();
        } catch (_) {}
    }
    // Stop any repeating vibration started as a browser fallback.
    try { if (typeof navigator!=='undefined' && navigator.vibrate) navigator.vibrate(0); } catch (_) {}
}

function playFingerprintUnlockSound() {
    if (typeof SoundFX !== 'undefined' && SoundFX.muted) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!fpAudioCtx) fpAudioCtx = new AudioCtx();
        if (fpAudioCtx.state === 'suspended') {
            fpAudioCtx.resume().catch(() => {});
        }

        const now = fpAudioCtx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
            const osc = fpAudioCtx.createOscillator();
            const gain = fpAudioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.07);

            gain.gain.setValueAtTime(0.001, now + idx * 0.07);
            gain.gain.linearRampToValueAtTime(0.30 * V8Core.sfxVolume() * (typeof SoundFX!=='undefined'?SoundFX.uiVolume:0.9), now + idx * 0.07 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.32);

            osc.connect(gain);
            gain.connect(fpAudioCtx.destination);
            osc.start(now + idx * 0.07);
            osc.stop(now + idx * 0.07 + 0.35);
        });
    } catch (_e) {}
}

function unlockSystemSplashScreen() {
    if (isSplashUnlocking) return;
    isSplashUnlocking = true;
    clearFingerprintHoldTimers();
    fpRamp(0,320,()=>stopAutoSplashFantasyBGM());

    setFingerprintFeedback(
        '[ AWAKENING CONFIRMED ]',
        'Memuat antarmuka Hunter...',
        '#34d399',
        false
    );

    playFingerprintUnlockSound();

    awakeningHaptic('success');

    // Resolve a queued Notes deep link while the fingerprint still covers Status.
    const splashEl = document.getElementById('system-splash-screen');
    if (splashEl) {
        splashEl.classList.add('unlocked', 'fade-out');
        splashEl.style.pointerEvents = 'none';
        splashEl.style.transition = 'opacity 0.35s ease, visibility 0.35s ease';
        splashEl.style.opacity = '0';
        splashEl.style.visibility = 'hidden';

        setTimeout(() => {
            splashEl.classList.add('is-hidden','hidden');
            splashEl.style.display = 'none';
        }, 360);
    }

    if(gameState.hunterRegistrationPending)window.showHunterRegistration?.();
    setTimeout(() => { if(!firstAlertPermissionPending()&&!gameState.hunterRegistrationPending)showPendingDailyReport(); },520);
    setTimeout(() => { if(!firstAlertPermissionPending())window.V7Motivation?.offer(); },1100);
    if (typeof window.onSystemUnlocked === 'function') {
        try { window.onSystemUnlocked(); } catch (_e) {}
    } else if (typeof renderAll === 'function') {
        try { renderAll(); } catch (_e) {}
    }
}

function startFingerprintHold(event) {
    if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
    }
    if (!fpCanPlay() || fpHoldTimer) return;

    // Capture the pointer so small finger movements do not cancel the hold.
    try {
        if (event && event.currentTarget && event.pointerId !== undefined &&
            typeof event.currentTarget.setPointerCapture === 'function') {
            event.currentTarget.setPointerCapture(event.pointerId);
        }
    } catch (_e) {}

    clearFingerprintHoldTimers();
    if(!isSplashBgmPlaying)startAutoSplashFantasyBGM();
    fpRamp(SoundFX.muted?0:V8Core.awakeningVolume()*0.25,120);

    setFingerprintFeedback(
        '[ MEMINDAI BIOMETRIK... TAHAN ]',
        'Jangan lepaskan sidik jari hingga verifikasi selesai',
        '#fbbf24',
        true
    );

    awakeningHaptic('touch');
    startFingerprintScanSound();
    try {
        if (window.AndroidBridge && typeof window.AndroidBridge.startFingerprintScanning === 'function' &&
            localStorage.getItem('system_rpg_haptic_enabled')!=='false') {
            window.AndroidBridge.startFingerprintScanning();
            fpNativeScanActive=true;
        }
    } catch (_) { fpNativeScanActive=false; }
    // Browser-only fallback. Native Android owns its repeating vibrator waveform.
    if (!fpNativeScanActive) {
        fpVibrateInterval = setInterval(() => {
            if (isSplashUnlocking || document.hidden) { clearFingerprintHoldTimers(); return; }
            awakeningHaptic('scan');
        }, 145);
    }

    fpHoldTimer = setTimeout(() => {
        unlockSystemSplashScreen();
    }, 850);
}

function cancelFingerprintHold() {
    if (isSplashUnlocking) return;
    if(!fpCanPlay()){clearFingerprintHoldTimers();stopAutoSplashFantasyBGM(false);return;}
    if (!fpHoldTimer && !fpVibrateInterval) return;

    clearFingerprintHoldTimers();
    if(!SoundFX.muted&&SoundFX.uiVolume>0){try{SoundFX.init();const c=SoundFX.ctx,n=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(580,n);o.frequency.exponentialRampToValueAtTime(250,n+.10);g.gain.setValueAtTime(.025*SoundFX.uiVolume,n);g.gain.exponentialRampToValueAtTime(.001,n+.12);o.connect(g);g.connect(SoundFX.sfxOutput);o.start(n);o.stop(n+.13);}catch(_){}}
    setFingerprintFeedback(
        '[ TAP & TAHAN FINGERPRINT UNTUK AWAKENING ]',
        'Pemindaian dibatalkan — tahan lagi untuk masuk',
        '#67e8f9',
        false
    );

    if (!isSplashBgmPlaying) startAutoSplashFantasyBGM();
    else fpRamp(SoundFX.muted?0:V8Core.awakeningVolume(),200);
}

function registerFingerprintEvents() {
    document.addEventListener('visibilitychange',()=>window.rpgFingerprintLifecycle(!document.hidden));
    window.addEventListener('pagehide',()=>window.rpgFingerprintLifecycle(false));
    window.addEventListener('pageshow',()=>window.rpgFingerprintLifecycle(true));
    window.addEventListener('blur',cancelFingerprintHold);
}

function initSplashBgmAutoplay(){
 if(!fpCanPlay())return;startAutoSplashFantasyBGM();if(fpRetry)return;let tries=0;
 fpRetry=setInterval(()=>{if(!fpCanPlay()||isSplashBgmPlaying||++tries>=50){clearInterval(fpRetry);fpRetry=null;return;}startAutoSplashFantasyBGM();},300);
}

function installHunterRegistration() {
    window.showHunterRegistration=function(){
     if(!gameState.hunterRegistrationPending||document.getElementById('hunter-registration'))return;
     const host=document.createElement('section');host.id='hunter-registration';host.setAttribute('translate','no');
     host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-labelledby','hr-title');host.tabIndex=-1;
     host.innerHTML=`<div class="hr-panel"><div class="hr-system" data-hr="system"></div><div class="hr-identity"><svg viewBox="0 0 180 155" aria-hidden="true"><circle cx="90" cy="77" r="60" fill="none" stroke="currentColor" opacity=".35" stroke-dasharray="15 5"/><circle cx="90" cy="77" r="49" fill="none" stroke="currentColor" opacity=".2"/><path d="M47 43V29H61M119 29H133V43M47 111V125H61M119 125H133V111" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="90" cy="57" r="17" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M57 109V100Q57 81 90 81Q123 81 123 100V109Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="hr-scan" d="M43 76H137" stroke="currentColor" stroke-dasharray="4 4"/></svg><small data-hr="registration"></small><h2 id="hr-title" data-hr="welcome"></h2><p data-hr="tagline"></p></div><form class="hr-form"><label for="hr-name" data-hr="name"></label><input id="hr-name" required maxlength="50" autocomplete="off"><label for="hr-lang" data-hr="language"></label><select id="hr-lang"><option value="en">English</option><option value="id">Indonesia</option><option value="ja">日本語</option></select><button type="submit" id="hr-begin" disabled data-hr="begin"></button><p id="hr-error" role="alert"></p></form><small class="hr-system" data-hr="awaiting"></small></div>`;
     document.body.appendChild(host);window.R3Surfaces?.refresh();host.focus({preventScroll:true});const avatarDraft=window.R3Evolution?.registration(host);const input=host.querySelector('#hr-name'),select=host.querySelector('#hr-lang'),button=host.querySelector('#hr-begin'),err=host.querySelector('#hr-error');
     const words={en:['SYSTEM INITIALIZED','HUNTER REGISTRATION','Welcome, Hunter.','Every legend begins with a name.','Hunter Name','System Language','BEGIN ADVENTURE','AWAITING HUNTER IDENTITY','Enter your name','Save failed. Try again.'],id:['SISTEM AKTIF','REGISTRASI HUNTER','Selamat datang, Hunter.','Setiap legenda dimulai dengan sebuah nama.','Nama Hunter','Bahasa Sistem','MULAI PETUALANGAN','MENUNGGU IDENTITAS HUNTER','Masukkan namamu','Gagal menyimpan. Coba lagi.'],ja:['システム起動','ハンター登録','ようこそ、ハンター。','すべての伝説は名前から始まる。','ハンター名','システム言語','冒険を始める','ハンター情報を待機中','名前を入力','保存に失敗しました。再試行してください。']};
     const refresh=()=>{const w=words[select.value];['system','registration','welcome','tagline','name','language','begin','awaiting'].forEach((k,i)=>host.querySelector('[data-hr="'+k+'"]').textContent=w[i]);input.placeholder=w[8];avatarDraft?.refresh(select.value);};
     select.value=gameState.language||'en';if(!words[select.value])select.value='en';refresh();select.onchange=()=>{SoundFX.playClick();refresh();};input.oninput=()=>{button.disabled=!input.value.trim();};
     host.querySelector('form').onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name||button.disabled)return;button.disabled=true;const before=gameState.player.name,oldLang=gameState.language,undoAvatar=avatarDraft?.apply();gameState.player.name=name;gameState.language=select.value;delete gameState.hunterRegistrationPending;if(saveState()!==true){undoAvatar?.();gameState.player.name=before;gameState.language=oldLang;gameState.hunterRegistrationPending=true;err.textContent=words[select.value][9];button.disabled=false;return;}
     const oldQuiet=window.rpgQuietNavigation;window.rpgQuietNavigation=true;try{window.setAppLanguage?.(select.value,true);switchTab('status',true);renderAll();}finally{window.rpgQuietNavigation=oldQuiet;}
     host.replaceChildren();const done=document.createElement('div');done.className='hr-panel rc2-identity-done';const mark=document.createElement('div');mark.className='rc2-identity-check';mark.textContent='✓';const heading=document.createElement('h2');heading.id='hr-title';heading.textContent=v6Text('Identitas terdaftar','Identity Registered','登録完了');const welcome=document.createElement('p');welcome.textContent=v6Text('Selamat datang, ','Welcome, ','ようこそ、')+name;done.append(mark,heading,welcome);host.append(done);try{SoundFX.playQuestComplete();}catch(_){}
     setTimeout(()=>{host.remove();window.R3Surfaces?.refresh();showPendingDailyReport();window.systemResumeFirstTutorial?.();},1000);};
    };
}

function installQuickNotesRoute() {let request=null,timer=null;
 function schedule(){if(!request||timer!==null||document.hidden)return;timer=setTimeout(()=>{timer=null;run();},250);}
 function run(){if(!request)return;if(document.hidden||!fpNativeForeground){schedule();return;}
  if(gameState.hunterRegistrationPending){document.documentElement.classList.remove('native-notes-entry');}
  if(gameState.hunterRegistrationPending||firstAlertPermissionPending()||document.getElementById('hunter-registration')){schedule();return;}
  // Do not dismiss unrelated dialogs or discard unsaved data in a warm session.
  if(document.querySelector('dialog[open]:not(#unified-notes)')||document.getElementById('sysrpg-save-overlay')||document.body.classList.contains('sysrpg-tutorial-active')){schedule();return;}
  const r=request;document.documentElement.classList.add('native-notes-entry');if(!window.RPGUnified?.openQuickNotes?.(r.mode,r.id)){schedule();return;}request=null;
  if(!isSplashUnlocking){clearFingerprintHoldTimers();stopAutoSplashFantasyBGM();}
 }
 window.rpgOpenQuickNotes=function(mode,id){if(!['open','new','checklist','note'].includes(mode))return false;request={mode,id};run();return true;};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
 window.addEventListener('focus',schedule);
}
