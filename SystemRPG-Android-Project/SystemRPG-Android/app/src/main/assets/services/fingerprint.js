function fpCanPlay(){return !window.AndroidBridge?.skipNotesAwakeningAudio?.()&&!window.RPGUnified?.quickActive?.()&&fpForeground&&fpNativeForeground&&!document.hidden&&!isSplashUnlocking;}

function fpRamp(to,ms,done){clearInterval(fpFade);fpFade=null;const a=rpgSplashAudio;if(!a){done?.();return;}const from=a.volume,at=performance.now();fpFade=setInterval(()=>{if(a!==rpgSplashAudio){clearInterval(fpFade);fpFade=null;return;}const progress=Math.min(1,(performance.now()-at)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*progress));if(progress===1){clearInterval(fpFade);fpFade=null;done?.();}},16);}

function startAutoSplashFantasyBGM(){
 if(!fpCanPlay()||isSplashBgmPlaying||SoundFX.muted||V8Core.awakeningVolume()<=0)return;
 const url=V8Core.awakeningUrl||'audio/awakening/awakening-dark-remaster.mp3';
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
        v6Text('Awakening berhasil','Awakening confirmed','覚醒が完了しました'),
        v6Text('Memuat antarmuka Hunter…','Loading the Hunter interface…','ハンター画面を読み込み中…'),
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
        v6Text('Memindai… tahan','Scanning… keep holding','スキャン中…長押しを続けてください'),
        v6Text('Tahan hingga verifikasi selesai.','Hold until verification is complete.','認証が完了するまで長押ししてください。'),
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
        v6Text('Tahan fingerprint untuk Awakening','Hold fingerprint to awaken','指紋を長押しして覚醒'),
        v6Text('Pemindaian dibatalkan. Tahan lagi untuk masuk.','Scan canceled. Hold again to enter.','スキャンを中止しました。もう一度長押ししてください。'),
        '#67e8f9',
        false
    );

    if (!isSplashBgmPlaying) startAutoSplashFantasyBGM();
    else fpRamp(SoundFX.muted?0:V8Core.awakeningVolume(),200);
}

function initSplashBgmAutoplay(){
 if(!fpCanPlay())return;startAutoSplashFantasyBGM();if(fpRetry)return;let tries=0;
 fpRetry=setInterval(()=>{if(!fpCanPlay()||isSplashBgmPlaying||++tries>=50){clearInterval(fpRetry);fpRetry=null;return;}startAutoSplashFantasyBGM();},300);
}
