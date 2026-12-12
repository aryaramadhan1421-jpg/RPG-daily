const SoundFX = {
    ctx: null,
    muted: false,
    ambientMode: 'none', // 'none' | 'synth' | 'rain'
    ambientNodes: [],
    ambientGain: null,
    sfxOutput: null,
    masterSfxGain: null,
    uiVolume: 0.90,
    battleVolume: 0.90,


    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            // Modest boost with dynamics protection, independent of music volume.
            const compressor = this.ctx.createDynamicsCompressor();
            compressor.threshold.value = -18;
            compressor.knee.value = 15;
            compressor.ratio.value = 3;
            compressor.attack.value = 0.005;
            compressor.release.value = 0.12;
            const outputGain = this.ctx.createGain();
            outputGain.gain.value = 1.55 * V8Core.sfxVolume();
            this.masterSfxGain = outputGain;
            compressor.connect(outputGain);
            outputGain.connect(this.ctx.destination);
            this.sfxOutput = compressor;
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    },

   ambientTimer: null,

    triggerHaptic(type) {
        try {
            if(localStorage.getItem("system_rpg_haptic_enabled")==="false")return;
            if (window.AndroidBridge && typeof window.AndroidBridge.hapticFeedback === 'function') {
                window.AndroidBridge.hapticFeedback(type);
                return;
            }
            if (navigator && typeof navigator.vibrate === 'function') {
                const map = {
                    tap: 18,
                    quest: 30,
                    complete: [40, 45, 70],
                    levelup: [55, 45, 80, 50, 140],
                    damage: [110, 55, 110]
                };
                navigator.vibrate(map[type] || 20);
            }
        } catch (e) {}
    },

    playClick() {
        if (window.rpgQuietNavigation) return;
        // Restored Beta 13 UI click sound: one short, clean sine tone.
        // Keep Beta 14/15 independent UI volume and mute controls.
        this.triggerHaptic('tap');
        if (this.muted || this.uiVolume <= 0) return;
        try {
            this.init();
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(1320, now + 0.045);

            // Default 90% reproduces the original Beta 13 amplitude (0.08).
            const volumeFactor = Math.max(0, Math.min(1, this.uiVolume)) / 0.90;
            gain.gain.setValueAtTime(0.08 * volumeFactor, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

            osc.connect(gain);
            gain.connect(this.sfxOutput);
            osc.start(now);
            osc.stop(now + 0.05);
        } catch (_) {} // Sound must never interfere with saving or Quest progress.
    },

    playChoice() { this.playAcademyFeedback('good'); },
    playAcademyFeedback(kind) {
        if(window.rpgQuietNavigation||this.muted||this.uiVolume<=0)return;
        try { this.init(); const ctx=this.ctx; const notes=kind==='bad'?[392,233]:kind==='done'?[523,659,784,1047,1319]:kind==='master'?[659,880,1047,1319]:[880,1175];
            const play=()=>{if(this.muted||this.uiVolume<=0||document.hidden)return;const start=ctx.currentTime;notes.forEach((f,i)=>{const at=start+i*(kind==='done'?.115:.075),o=ctx.createOscillator(),g=ctx.createGain();o.type=kind==='bad'?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(.10*Math.min(1,this.uiVolume/.9),at+.015);g.gain.exponentialRampToValueAtTime(.001,at+(kind==='done'?.27:.15));o.connect(g);g.connect(this.sfxOutput);o.start(at);o.stop(at+(kind==='done'?.28:.16));});};
            if(ctx.state==='suspended')ctx.resume().then(play).catch(()=>{});else play();
        }catch(_){}
    },
    // Original offline sword and Boss sounds. Playing them NEVER writes gameState.
    _combatClips: null,
    primeCombatClips() {
        if (this._combatClips || typeof Audio !== 'function') return;
        this._combatClips = Object.create(null);
        const names = [
            'sword-shadow-swing','sword-shadow-impact',
            'sword-phantom-swing','sword-phantom-impact',
            'sword-abyss-swing','sword-abyss-impact',
            'boss-beast-hit','boss-beast-defeat','boss-stone-hit','boss-stone-defeat',
            'boss-armor-hit','boss-armor-defeat','boss-arcane-hit','boss-arcane-defeat'
        ];
        for (const name of names) {
            try {
                const clip = new Audio('audio/effects/' + name + '.ogg');
                clip.preload = 'auto';
                clip.load();
                this._combatClips[name] = clip;
            } catch (_) { /* Audio remains optional. */ }
        }
    },
    _playCombatClip(name, volume = 0.8, rate = 1) {
        if (this.muted || this.battleVolume <= 0) return false;
        try {
            this.primeCombatClips();
            const template = this._combatClips && this._combatClips[name];
            if (!template || template.readyState < 2) return false;
            const clip = template.cloneNode(true);
            clip.volume = Math.max(0, Math.min(1, volume * this.battleVolume * V8Core.sfxVolume()));
            clip.playbackRate = Math.max(0.55, Math.min(1.6, rate));
            const result = clip.play();
            if (result && typeof result.catch === 'function') result.catch(() => {});
            return true;
        } catch (_) { return false; }
    },
    // Fallback when local audio is still loading or the device cannot decode OGG.
    _battleToneFallback(impact = false) {
        try {
            this.init();
            const ctx = this.ctx, now = ctx.currentTime;
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = impact ? 'triangle' : 'sawtooth';
            osc.frequency.setValueAtTime(impact ? 1650 : 2600, now);
            osc.frequency.exponentialRampToValueAtTime(impact ? 800 : 720, now + (impact ? .19 : .14));
            gain.gain.setValueAtTime(.14 * this.battleVolume, now);
            gain.gain.exponentialRampToValueAtTime(.001, now + (impact ? .24 : .19));
            osc.connect(gain);gain.connect(this.sfxOutput);
            osc.start(now);osc.stop(now + (impact ? .25 : .20));
        } catch (_) {}
    },
    playBattleAttack(moveIndex, phase, family = 'legacy') {
        if (this.muted || this.battleVolume <= 0) return;
        const move = ((Number(moveIndex) || 0) % 3 + 3) % 3;
        const kind = ['shadow','phantom','abyss'][move];
        const impact = phase === 'impact';
        if (family === 'magic' || family === 'polearm') {
            try { this.init();const ctx=this.ctx,now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
                const base=(family==='magic'? (impact?760:420):(impact?190:280))*(1+move*.13),duration=impact?.23:.15;
                osc.type=family==='magic'?'sine':'triangle';osc.frequency.setValueAtTime(base,now);osc.frequency.exponentialRampToValueAtTime(impact?base*.55:base*1.7,now+duration);
                gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.15*this.battleVolume,now+.025);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(this.sfxOutput);osc.start(now);osc.stop(now+duration);return;
            }catch(_){}
        }
        if (!this._playCombatClip('sword-' + kind + (impact ? '-impact' : '-swing'), impact ? .74 : .68)) {
            this._battleToneFallback(impact);
        }
    },
    playBossReaction(bossId, phase = 'hit') {
        if (this.muted || this.battleVolume <= 0) return;
        const voices = {
            fenrir: ['beast',.98], golem:['stone',.86],
            hollow:['armor',1.02], raven:['arcane',1.28],
            dragon:['beast',.64], warden:['armor',.76],
            queen:['arcane',.98], seraph:['arcane',1.43],
            void:['beast',.57], architect:['arcane',.76], scorpion:['beast',1.15], frostrevenant:['armor',.91], graveborn:['stone',.71], executioner:['armor',.69], marionette:['arcane',1.65], minotaur:['beast',.79], leviathan:['beast',.49], hydra:['beast',.89], devourer:['arcane',.59], behemoth:['stone',.61], archangel:['arcane',1.13], chronos:['armor',1.24], chaos:['beast',.42], monarch:['armor',.58], nameless:['arcane',.48]
        };
        const [family,rate] = voices[String(bossId)] || ['armor',1];
        const kind = phase === 'defeat' ? 'defeat' : 'hit';
        if (!this._playCombatClip('boss-' + family + '-' + kind, kind==='defeat'?.85:.43, rate)) {
            // Short synthesized fallback if the offline audio asset is still loading.
            try {
                this.init();
                const ctx=this.ctx, now=ctx.currentTime;
                const osc=ctx.createOscillator(),gain=ctx.createGain();
                const base=family==='beast'?105:family==='stone'?130:family==='armor'?450:650;
                const duration=kind==='defeat'?.55:.20;
                osc.type=family==='armor'||family==='arcane'?'triangle':'sawtooth';
                osc.frequency.setValueAtTime(base*rate,now);
                osc.frequency.exponentialRampToValueAtTime(Math.max(40,base*rate*.48),now+duration);
                gain.gain.setValueAtTime((kind==='defeat'?.18:.10)*this.battleVolume,now);
                gain.gain.exponentialRampToValueAtTime(.001,now+duration);
                osc.connect(gain);gain.connect(this.sfxOutput);
                osc.start(now);osc.stop(now+duration+.01);
            } catch (_) {}
        }
    },

    // R350.3: short, non-punitive Shadow Conquest cues through the existing SFX gain.
    playShadowFeedback(kind) {
        const sequences={awakening:[330,440,587],defense:[392,494,587],complete:[392,494,587,784],relapse:[330,392,440],rise:[330,440,554,659]};
        const notes=sequences[kind];if(!notes||document.hidden||window.rpgQuietNavigation)return;
        this.triggerHaptic(kind==='complete'?'complete':'tap');
        if(this.muted||this.uiVolume<=0)return;
        try {
            this.init();const ctx=this.ctx;
            const play=()=>{if(this.muted||this.uiVolume<=0||document.hidden||ctx!==this.ctx||ctx.state!=='running')return;
                const start=ctx.currentTime;notes.forEach((f,i)=>{const at=start+i*.09,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(.12*Math.min(1,this.uiVolume/.9),at+.018);g.gain.exponentialRampToValueAtTime(.001,at+.19);o.connect(g);g.connect(this.sfxOutput);o.start(at);o.stop(at+.20);});};
            if(ctx.state==='running')play();else {const requested=performance.now();ctx.resume().then(()=>{if(performance.now()-requested<250)play();}).catch(()=>{});}
        }catch(_){}
    },

    playUndo() {
        this.triggerHaptic('tap');
        if (this.muted) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.11);

        gain.gain.setValueAtTime(0.15 * this.uiVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.sfxOutput);
        osc.start(now);
        osc.stop(now + 0.13);
    },

    playQuestComplete() {
        this.triggerHaptic('complete');
        if (this.muted) return;
        this.init();
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.065;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

            osc.connect(gain);
            gain.connect(this.sfxOutput);
            osc.start(now);
            osc.stop(now + 0.23);
        });
    },

    playLevelUp(haptic=true) {
        if(haptic)this.triggerHaptic('levelup');
        if (this.muted) return;
        this.init();
        const melody = [
            { f: 523.25, t: 0, d: 0.12 },
            { f: 659.25, t: 0.12, d: 0.12 },
            { f: 783.99, t: 0.24, d: 0.12 },
            { f: 1046.50, t: 0.36, d: 0.45 }
        ];
        melody.forEach(n => {
            const now = this.ctx.currentTime + n.t;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(n.f, now);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2400, now);

            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + n.d);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxOutput);
            osc.start(now);
            osc.stop(now + n.d + 0.02);
        });
    },

    playCritical() {
        this.triggerHaptic('levelup');
        if (this.muted) return;
        this.init();
        const notes = [659.25, 880, 1174.66, 1567.98];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.05;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.connect(gain);
            gain.connect(this.sfxOutput);
            osc.start(now);
            osc.stop(now + 0.26);
        });
    },

    playCoin() {
        this.triggerHaptic('quest');
        if (this.muted) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.setValueAtTime(1318.51, now + 0.07);

        gain.gain.setValueAtTime(0.12 * this.uiVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        osc.connect(gain);
        gain.connect(this.sfxOutput);
        osc.start(now);
        osc.stop(now + 0.31);
    },

    playDamage(shortFeedback = false) {
        this.triggerHaptic(shortFeedback?'tap':'damage');
        if (this.muted) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(95, now + 0.28);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        osc.connect(gain);
        gain.connect(this.sfxOutput);
        osc.start(now);
        osc.stop(now + 0.31);
    },

    // Rich Offline Ambient Generator for Dungeon Mode
    startAmbient(mode) {
        this.stopAmbient();
        if (mode === 'none' || this.muted) return;
        this.init();

        const masterGain = this.ctx.createGain();
        masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(mode === 'synth' ? 0.38 : 0.28, this.ctx.currentTime + 1.0);
        masterGain.connect(this.ctx.destination);
        this.ambientGain = masterGain;

        if (mode === 'synth') {
            // Ethereal Shadow Temple: Warm Pad Chords + Crystal Chime Arpeggio (Jernih di Speaker HP)
            const chords = [
                [220.00, 261.63, 329.63, 493.88], // Am9
                [174.61, 220.00, 261.63, 329.63], // Fmaj7
                [130.81, 196.00, 246.94, 329.63], // Cmaj7
                [164.81, 196.00, 293.66, 392.00]  // Em7
            ];
            const chimes = [659.25, 783.99, 987.77, 1174.66, 880.00, 659.25];
            let step = 0;

            const playPadCycle = () => {
                if (!this.ambientGain || this.muted) return;
                const now = this.ctx.currentTime;
                const chord = chords[step % chords.length];

                // 1. Warm Stereo-feel Pad Chord
                chord.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const filter = this.ctx.createBiquadFilter();
                    const g = this.ctx.createGain();

                    osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
                    osc.frequency.setValueAtTime(freq, now);
                    osc.detune.setValueAtTime((idx - 1.5) * 7, now);

                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(680, now);
                    filter.frequency.linearRampToValueAtTime(1150, now + 2.2);
                    filter.frequency.linearRampToValueAtTime(620, now + 4.4);

                    g.gain.setValueAtTime(0.0001, now);
                    g.gain.linearRampToValueAtTime(0.11, now + 1.1);
                    g.gain.setValueAtTime(0.11, now + 3.1);
                    g.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);

                    osc.connect(filter);
                    filter.connect(g);
                    g.connect(masterGain);

                    osc.start(now);
                    osc.stop(now + 4.55);
                });

                // 2. Soft Crystal Chime Bell (terdengar jelas di speaker HP)
                const bellFreq = chimes[step % chimes.length];
                const bellOsc = this.ctx.createOscillator();
                const bellGain = this.ctx.createGain();
                bellOsc.type = 'sine';
                bellOsc.frequency.setValueAtTime(bellFreq, now + 0.6);

                bellGain.gain.setValueAtTime(0.0001, now + 0.6);
                bellGain.gain.linearRampToValueAtTime(0.055, now + 0.72);
                bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

                bellOsc.connect(bellGain);
                bellGain.connect(masterGain);
                bellOsc.start(now + 0.6);
                bellOsc.stop(now + 3.25);

                step++;
            };

            playPadCycle();
            this.ambientTimer = setInterval(playPadCycle, 4200);
        } else if (mode === 'rain') {
            const bufferSize = this.ctx.sampleRate * 3;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                data[i] = (lastOut + (0.04 * white)) / 1.04;
                lastOut = data[i];
                data[i] *= 2.8;
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            noise.loop = true;

            const bandpass = this.ctx.createBiquadFilter();
            bandpass.type = 'bandpass';
            bandpass.frequency.setValueAtTime(820, this.ctx.currentTime);
            bandpass.Q.setValueAtTime(0.6, this.ctx.currentTime);

            const highshelf = this.ctx.createBiquadFilter();
            highshelf.type = 'highshelf';
            highshelf.frequency.setValueAtTime(2400, this.ctx.currentTime);
            highshelf.gain.setValueAtTime(-4, this.ctx.currentTime);

            noise.connect(bandpass);
            bandpass.connect(highshelf);
            highshelf.connect(masterGain);
            noise.start();
            this.ambientNodes.push(noise);
        }
    },

    stopAmbient() {
        if (this.ambientTimer) {
            clearInterval(this.ambientTimer);
            this.ambientTimer = null;
        }
        if (this.ambientNodes.length > 0) {
            this.ambientNodes.forEach(node => {
                try { node.stop(); node.disconnect(); } catch (e) {}
            });
            this.ambientNodes = [];
        }
        if (this.ambientGain) {
            try { this.ambientGain.disconnect(); } catch (e) {}
            this.ambientGain = null;
        }
    }
};

function updateAudioIcon() {
    const wrap = document.getElementById('icon-audio-wrap');
    const btn = document.getElementById('btn-audio-toggle');
    if (!wrap || !btn) return;
    btn.setAttribute('aria-pressed',String(!SoundFX.muted));const setting=document.getElementById('r331-sound');if(setting)setting.checked=!SoundFX.muted;
    if (SoundFX.muted) {
        btn.style.color = 'var(--text-muted)';
        wrap.innerHTML = `<svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
    } else {
        btn.style.color = '#22d3ee';
        wrap.innerHTML = `<svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    }
}

function toggleAudio() {
    SoundFX.muted = !SoundFX.muted;
    window.HunterDiscipline?.syncConfig();
    if(gameState.v88Dungeon)window.AndroidBackground?.setDungeonSilent?.(gameState.v88Dungeon.id,SoundFX.muted);
    updateAudioIcon();
    if (SoundFX.muted) {
        SoundFX.stopAmbient();
        if (typeof lofiIsPlaying !== 'undefined' && lofiIsPlaying && typeof stopAnimeLofi1Hour === 'function') {
            stopAnimeLofi1Hour();
        }
    } else {
        SoundFX.playClick();
        if (isDungeonRunning && SoundFX.ambientMode !== 'none') {
            SoundFX.startAmbient(SoundFX.ambientMode);
        }
    }
    saveState();
}

function v91LofiLimit(){try{const n=Number(localStorage.getItem('system_rpg_v91_lofi_limit')??3600);return Number.isInteger(n)&&n>=0&&n<=86400&&(n%60===0)?n:3600;}catch(_){return 3600;}}

function v91LofiReset(){return v91LofiLimit()||Infinity;}

function v94FadeEnabled(){try{return localStorage.getItem('system_rpg_v94_fade')==='true';}catch(_){return false;}}

function v94SetFade(on){try{localStorage.setItem('system_rpg_v94_fade',String(!!on));}catch(_){}window.V8?.nativeTimerFade?.(!!on);if(!on)updateLofiVolume(document.getElementById('lofi-volume-slider')?.value||45);SoundFX.playClick();}

function v91SetMusicTimer(value){
    if(value==='custom'){const n=document.getElementById('v94-custom-min');if(n){n.hidden=false;document.getElementById('v94-custom-apply')?.removeAttribute('hidden');n.focus();}return;}
    if(value===null||value===undefined||String(value).trim()==='')return false;const n=Number(value);if(!Number.isInteger(n)||n<0||n>86400||n%60!==0)return false;
    try{localStorage.setItem('system_rpg_v91_lofi_limit',String(n));}catch(_){return false;}
    lofiRemainingSec=n||Infinity;v94LastTick=Date.now();window.V8?.nativeTimer?.(n===0?-1:n*1000);
    updateLofiVolume(document.getElementById('lofi-volume-slider')?.value||45);
    const timer=document.getElementById('lofi-timer-display');if(timer)timer.textContent=formatLofiTime(lofiRemainingSec);
    const sel=document.getElementById('v91-timer');if(sel)sel.value='';const custom=document.getElementById('v94-custom-min');if(custom)custom.hidden=true;document.getElementById('v94-custom-apply')?.setAttribute('hidden','');
    window.v91RefreshControls?.();SoundFX.playClick();return true;
}

function v94ApplyCustom(){const n=document.getElementById('v94-custom-min'),v=Number(n?.value);if(!Number.isInteger(v)||v<1||v>1440){if(n)n.reportValidity();return;}v91SetMusicTimer(v*60);}

function getCurrentLofiTrackLabel() {
    if (window.V8?.currentTrackLabel) return window.V8.currentTrackLabel();
    if (rpgLofiTrack==='custom' && lofiLocalName) return lofiLocalName;
    const picker = document.getElementById('rpg-lofi-track');
    const selected = picker?.selectedOptions?.[0]?.textContent?.trim();
    if (selected) return selected;
    if (rpgLofiTrack === 'custom') return 'MP3 dari HP';
    if (rpgLofiTrack === 'synth') return 'Classic Synth';
    return 'Moonlit Study';
}

function syncCompactLofiUi() {
    const label = document.getElementById('lofi-current-track-display');
    if (label) {
        const empty = window.V8?.canPlay && !window.V8.canPlay();
        label.textContent = empty ? v6Text('Tambahkan atau pilih lagu','Add or choose a track','曲を追加または選択') : `♪ ${getCurrentLofiTrackLabel()}`;
        label.title = label.textContent;
    }
}

function selectRpgLofiTrack(value) {
    const wasPlaying = lofiIsPlaying;
    if (wasPlaying) stopAnimeLofi1Hour();
    rpgLofiTrack = (Object.hasOwn(RPG_LOFI_LIBRARY,value)||value==='synth'||value==='custom') ? value : 'moonlit';
    try { if (rpgLofiTrack !== 'custom') localStorage.setItem('system_rpg_lofi_track_v2', rpgLofiTrack); } catch (_e) {}
    const picker = document.getElementById('rpg-lofi-track');
    if (picker) picker.value = rpgLofiTrack;
    const audio = document.getElementById('lofi-local-audio-player');
    if (audio && audio.src.startsWith('blob:') && rpgLofiTrack !== 'custom') URL.revokeObjectURL(audio.src);
    if (Object.hasOwn(RPG_LOFI_LIBRARY,rpgLofiTrack)) {
        if (audio) {audio.src = `audio/lofi/${RPG_LOFI_LIBRARY[rpgLofiTrack]}`;audio.load();}
        lofiUseLocalFile = true;
    } else {
        lofiUseLocalFile = !!(audio && audio.src && audio.src.startsWith('blob:'));
        if (!lofiUseLocalFile) { document.getElementById('lofi-local-mp3')?.click(); return; }
    }
    syncCompactLofiUi();
    if (wasPlaying) toggleAnimeLofi1Hour();
}

function cycleRpgLofiTrack(direction) {
    const tracks = Object.keys(RPG_LOFI_LIBRARY);
    const i = tracks.indexOf(rpgLofiTrack);
    const next = tracks[(Math.max(0, i) + (direction < 0 ? tracks.length - 1 : 1)) % tracks.length];
    selectRpgLofiTrack(next);
}

function formatLofiTime(sec) {
    if(sec===Infinity)return "∞";
    sec=Math.max(0,Math.ceil(Number(sec)||0));
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function updateLofiVolume(val) {
    window.V8?.nativeVolume?.(Number(val));
    const num = Number(val);
    const label = document.getElementById('lofi-volume-label');
    if (label) label.textContent = `${num}%`;

    const vol = num / 100;
    if (lofiMasterGain && lofiCtx) {
        lofiMasterGain.gain.setTargetAtTime(vol * 1.25, lofiCtx.currentTime, 0.05);
    }
    const localAudio = document.getElementById('lofi-local-audio-player');
    if (localAudio) {
        localAudio.volume = vol;
    }
}

function startLofiVinylTexture() {
    if (!lofiCtx || !lofiMasterGain || lofiVinylSource) return;
    try {
        const bufferLen = lofiCtx.sampleRate * 3;
        const buffer = lofiCtx.createBuffer(1, bufferLen, lofiCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferLen; i++) {
            // Gabungan noise hujan halus + letupan vinyl tipis acak
            const rain = (Math.random() * 2 - 1) * 0.018;
            const pop = Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.22 : 0;
            data[i] = rain + pop;
        }
        const src = lofiCtx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;

        const filter = lofiCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1800, lofiCtx.currentTime);
        filter.Q.setValueAtTime(0.7, lofiCtx.currentTime);

        const gain = lofiCtx.createGain();
        gain.gain.setValueAtTime(0.16, lofiCtx.currentTime);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(lofiMasterGain);
        src.start();

        lofiVinylSource = src;
        lofiVinylGain = gain;
    } catch (e) {}
}

function stopLofiVinylTexture() {
    if (lofiVinylSource) {
        try { lofiVinylSource.stop(); } catch (e) {}
        lofiVinylSource = null;
        lofiVinylGain = null;
    }
}

function playLofiChordAndBeat(at) {
    if (!lofiCtx || !lofiMasterGain || !lofiIsPlaying) return;
    const stepInBar = lofiStep % 8;
    const barIdx = Math.floor(lofiStep / 8) % ANIME_LOFI_PROGRESSION.length;
    const currentBar = ANIME_LOFI_PROGRESSION[barIdx];

    // Tambahkan sedikit micro-swing pada ketukan ganjil agar terasa manusiawi
    const swingDelay = (stepInBar % 2 === 1) ? 0.025 : 0;
    const now = (Number.isFinite(at)?at:lofiCtx.currentTime) + swingDelay;

    // 1. RHODES ELECTRIC PIANO CHORDS (Awal bar + strum lembut di tengah bar)
    if (stepInBar === 0 || stepInBar === 4) {
        const chordGainScale = stepInBar === 0 ? 1.0 : 0.55;
        currentBar.chords.forEach((f, idx) => {
            const strum = idx * 0.022; // Efek jari menekan tuts piano berurutan
            const osc = lofiCtx.createOscillator();
            const subOsc = lofiCtx.createOscillator();
            const filter = lofiCtx.createBiquadFilter();
            const gain = lofiCtx.createGain();

            osc.type = 'triangle';
            subOsc.type = 'sine';
            // Sedikit detune analog biar hangat
            const detune = 1 + (Math.random() - 0.5) * 0.005;
            osc.frequency.setValueAtTime(f * detune, now + strum);
            subOsc.frequency.setValueAtTime(f * 2, now + strum);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1150, now + strum);
            filter.frequency.exponentialRampToValueAtTime(520, now + strum + 2.4);

            const peak = (0.16 / currentBar.chords.length) * chordGainScale;
            gain.gain.setValueAtTime(0.001, now + strum);
            gain.gain.linearRampToValueAtTime(peak, now + strum + 0.09);
            gain.gain.exponentialRampToValueAtTime(0.001, now + strum + 2.5);

            const overtoneGain = lofiCtx.createGain();
            overtoneGain.gain.setValueAtTime(0.18, now + strum);

            osc.connect(filter);
            subOsc.connect(overtoneGain);
            overtoneGain.connect(filter);
            filter.connect(gain);
            gain.connect(lofiMasterGain);

            osc.start(now + strum);
            subOsc.start(now + strum);
            osc.stop(now + strum + 2.6);
            subOsc.stop(now + strum + 2.6);
        });
    }

    // 2. WARM SUB-BASS (Ketukan 1 dan sinkopasi ketukan 5)
    if (stepInBar === 0 || stepInBar === 5) {
        const bassOsc = lofiCtx.createOscillator();
        const bassFilter = lofiCtx.createBiquadFilter();
        const bassGain = lofiCtx.createGain();

        bassOsc.type = 'sine';
        const bassFreq = stepInBar === 5 ? currentBar.bass * 1.5 : currentBar.bass;
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassFilter.type = 'lowpass';
        bassFilter.frequency.setValueAtTime(260, now);

        const dur = stepInBar === 0 ? 1.5 : 0.7;
        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(stepInBar === 0 ? 0.24 : 0.14, now + 0.06);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        bassOsc.connect(bassFilter);
        bassFilter.connect(bassGain);
        bassGain.connect(lofiMasterGain);
        bassOsc.start(now);
        bassOsc.stop(now + dur + 0.05);
    }

    // 3. ANIME BELL / PIANO LEAD MELODY (Variasi tiap putaran agar tidak monoton)
    const loopCycle = Math.floor(lofiStep / 64);
    const melNote = currentBar.melody[stepInBar];
    const shouldPlayMelody = melNote > 0 && ((loopCycle % 2 === 0) || (stepInBar % 2 === 0));
    if (shouldPlayMelody) {
        const melOsc = lofiCtx.createOscillator();
        const melFilter = lofiCtx.createBiquadFilter();
        const melGain = lofiCtx.createGain();

        melOsc.type = 'sine';
        // Variasi oktaf lembut di putaran tertentu
        const octaveShift = (loopCycle % 3 === 2 && stepInBar === 0) ? 2 : 1;
        melOsc.frequency.setValueAtTime(melNote * octaveShift, now);

        melFilter.type = 'lowpass';
        melFilter.frequency.setValueAtTime(1600, now);

        melGain.gain.setValueAtTime(0.001, now);
        melGain.gain.linearRampToValueAtTime(0.065, now + 0.04);
        melGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

        melOsc.connect(melFilter);
        melFilter.connect(melGain);
        melGain.connect(lofiMasterGain);
        melOsc.start(now);
        melOsc.stop(now + 0.9);
    }

    // 4. BOOM-BAP KICK (Ketukan 0, 3, dan 4 untuk groove chillhop)
    if (stepInBar === 0 || stepInBar === 3 || stepInBar === 4) {
        const kickOsc = lofiCtx.createOscillator();
        const kickGain = lofiCtx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(118, now);
        kickOsc.frequency.exponentialRampToValueAtTime(40, now + 0.13);

        const kickVol = stepInBar === 3 ? 0.16 : 0.28; // Ghost kick lebih pelan
        kickGain.gain.setValueAtTime(kickVol, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

        kickOsc.connect(kickGain);
        kickGain.connect(lofiMasterGain);
        kickOsc.start(now);
        kickOsc.stop(now + 0.19);
    }

    // 5. LOFI RIMSHOT SNARE (Ketukan 2 & 6)
    if (stepInBar === 2 || stepInBar === 6) {
        const bufSize = Math.floor(lofiCtx.sampleRate * 0.09);
        const snareBuf = lofiCtx.createBuffer(1, bufSize, lofiCtx.sampleRate);
        const sData = snareBuf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) sData[i] = Math.random() * 2 - 1;

        const snareSrc = lofiCtx.createBufferSource();
        snareSrc.buffer = snareBuf;

        const bp = lofiCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1450, now);
        bp.Q.setValueAtTime(1.2, now);

        const sGain = lofiCtx.createGain();
        sGain.gain.setValueAtTime(0.11, now);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        snareSrc.connect(bp);
        bp.connect(sGain);
        sGain.connect(lofiMasterGain);
        snareSrc.start(now);
    }

    // 6. SHAKER / HI-HAT SWING (Setiap step dengan dinamika keras-pelan)
    {
        const bufferSize = Math.floor(lofiCtx.sampleRate * 0.035);
        const noiseBuffer = lofiCtx.createBuffer(1, bufferSize, lofiCtx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = lofiCtx.createBufferSource();
        noise.buffer = noiseBuffer;

        const hp = lofiCtx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(5200, now);

        const hatGain = lofiCtx.createGain();
        const hatVol = (stepInBar % 2 === 1) ? 0.045 : 0.02;
        hatGain.gain.setValueAtTime(hatVol, now);
        hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

        noise.connect(hp);
        hp.connect(hatGain);
        hatGain.connect(lofiMasterGain);
        noise.start(now);
    }

    lofiStep++;
}

function startLofiCountdown() {
    clearInterval(lofiCountdownInterval);v94LastTick=Date.now();
    lofiCountdownInterval = setInterval(() => {
        const now=Date.now(),elapsed=Math.max(0,now-v94LastTick)/1000;v94LastTick=now;
        if (!lofiIsPlaying || lofiPendingPlay || (lofiUseLocalFile && document.getElementById('lofi-local-audio-player')?.paused)) return;
        if(Number.isFinite(lofiRemainingSec))lofiRemainingSec=Math.max(0,lofiRemainingSec-elapsed);
        if(v94FadeEnabled()&&lofiRemainingSec<=15){const v=Number(document.getElementById('lofi-volume-slider')?.value||45)/100*Math.max(0,lofiRemainingSec)/15;const a=document.getElementById('lofi-local-audio-player');if(a)a.volume=v;if(lofiMasterGain&&lofiCtx)lofiMasterGain.gain.setTargetAtTime(v*1.25,lofiCtx.currentTime,.1);}
        const timerEl = document.getElementById('lofi-timer-display');
        if (timerEl) timerEl.textContent = formatLofiTime(Math.max(0, lofiRemainingSec));

        if (lofiRemainingSec <= 0) {
            stopAnimeLofi1Hour();
            if (typeof spawnFloatingReward === 'function') {
                spawnFloatingReward('🎧 ' + v6Text('Sesi musik selesai!','Music session complete!','音楽セッション完了！') + '');
            }
        }
    }, 1000);
}

function stopAnimeLofi1Hour() {
    window.V8?.nativeStop?.();
    ++lofiPlaybackEpoch;
    lofiPendingPlay = false;
    lofiIsPlaying = false;
    clearInterval(lofiBeatInterval);
    clearInterval(lofiCountdownInterval);
    stopLofiVinylTexture();
    if(lofiCtx){const ctx=lofiCtx;try{lofiMasterGain?.gain.cancelScheduledValues(ctx.currentTime);lofiMasterGain?.gain.setValueAtTime(0,ctx.currentTime);}catch(_){}lofiCtx=null;lofiMasterGain=null;try{ctx.close().catch(()=>{});}catch(_){}}

    const localAudio = document.getElementById('lofi-local-audio-player');
    if (localAudio) localAudio.pause();

    const status = document.getElementById('lofi-status-text');
    syncLofiPlayToggle();
    if (status) status.textContent = v6Text('Dijeda • Siap dilanjutkan kapan saja','Paused • Ready to resume','一時停止・再開できます');
    syncCompactLofiUi();
}

function syncLofiPlayToggle() {
    const button = document.getElementById('lofi-toggle-btn');
    if (!button) return;
    button.dataset.playing = String(lofiIsPlaying);
    button.setAttribute('aria-label', lofiIsPlaying
        ? v6Text('Jeda musik', 'Pause music', '音楽を一時停止')
        : v6Text('Putar musik', 'Play music', '音楽を再生'));
}

function toggleAnimeLofi1Hour() {
    if(window.V8?.nativeToggle?.())return;
    if (!lofiIsPlaying && window.V8?.canPlay && !window.V8.canPlay()) {
        spawnFloatingReward(v6Text('Playlist kosong. Tambahkan atau pilih lagu.','Playlist is empty. Add or select tracks.','プレイリストが空です。曲を追加または選択してください。'));
        return;
    }
    if (lofiIsPlaying) {
        stopAnimeLofi1Hour();
        return;
    }

    if (lofiRemainingSec <= 0) lofiRemainingSec = v91LofiReset();
    const timerDisplay=document.getElementById('lofi-timer-display');if(timerDisplay)timerDisplay.textContent=formatLofiTime(lofiRemainingSec);
    if (typeof SoundFX !== 'undefined' && SoundFX.stopAmbient) {
        SoundFX.stopAmbient();
    }
    lofiIsPlaying = true;
    const epoch=++lofiPlaybackEpoch;

    const status = document.getElementById('lofi-status-text');
    syncLofiPlayToggle();

    if (lofiUseLocalFile) {
        const localAudio = document.getElementById('lofi-local-audio-player');
        if (localAudio) {
            const slider = document.getElementById('lofi-volume-slider');
            if(slider) localAudio.volume = Math.max(0,Math.min(1,Number(slider.value)/100));
            lofiPendingPlay=true;
            if(status)status.textContent=v6Text('Memuat lagu…','Loading track…','曲を読み込み中…');
            const fail=()=>{if(epoch!==lofiPlaybackEpoch||!lofiIsPlaying)return;stopAnimeLofi1Hour();if(status)status.textContent=v6Text('Audio gagal diputar. Tekan Putar atau pilih lagu lain.','Playback failed. Press Play or choose another track.','再生できません。再生ボタンまたは別の曲を選択してください。');};
            try {
                if(localAudio.ended||(Number.isFinite(localAudio.duration)&&localAudio.duration>0&&localAudio.currentTime>=localAudio.duration-.04))localAudio.currentTime=0;
                Promise.resolve(localAudio.play()).then(()=>{if(epoch!==lofiPlaybackEpoch||!lofiIsPlaying)return;lofiPendingPlay=false;if(status)status.textContent=v6Text('Sedang diputar','Playing','再生中');}).catch(fail);
            } catch(_e){fail();}
            syncCompactLofiUi();
        }
    } else {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!lofiCtx) {
            lofiCtx = new AudioCtx();
            lofiMasterGain = lofiCtx.createGain();
            const slider = document.getElementById('lofi-volume-slider');
            const vol = slider ? Number(slider.value) / 100 : 0.55;
            lofiMasterGain.gain.setValueAtTime(vol * 1.25, lofiCtx.currentTime);
            const compressor = lofiCtx.createDynamicsCompressor();
            compressor.threshold.value = -12;
            compressor.knee.value = 6;
            compressor.ratio.value = 6;
            compressor.attack.value = 0.003;
            compressor.release.value = 0.15;
            lofiMasterGain.connect(compressor);
            compressor.connect(lofiCtx.destination);
        }
        if (lofiCtx.state === 'suspended') lofiCtx.resume();
        updateLofiVolume(document.getElementById('lofi-volume-slider')?.value||45);

        startLofiVinylTexture();
        lofiStep = 0;
        lofiNextBeat=lofiCtx.currentTime+.04;
        clearInterval(lofiBeatInterval);
        const schedule=()=>{if(!lofiCtx||!lofiIsPlaying||lofiCtx.state!=='running')return;const now=lofiCtx.currentTime;if(lofiNextBeat<now-.38)lofiNextBeat=now+.03;let count=0;while(lofiNextBeat<now+.18&&count++<4){playLofiChordAndBeat(lofiNextBeat);lofiNextBeat+=.38;}};
        schedule();lofiBeatInterval=setInterval(schedule,50);
        if (status) status.textContent = v6Text('Sedang memutar: Classic Synth (Offline)','Playing: Classic Synth (Offline)','再生中：Classic Synth（オフライン）');
    }

    syncCompactLofiUi();
    startLofiCountdown();
}

function loadLocalLofiMp3(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if(window.V8?.importPersonalTracks){window.V8.importPersonalTracks([file]);e.target.value='';return;}
    const localAudio = document.getElementById('lofi-local-audio-player');
    if (!localAudio) return;

    stopAnimeLofi1Hour();
    if (localAudio.src && localAudio.src.startsWith('blob:')) {
        URL.revokeObjectURL(localAudio.src);
    }
    lofiUseLocalFile = true;
    rpgLofiTrack = 'custom';
    lofiLocalName=file.name;
    const selector = document.getElementById('rpg-lofi-track');
    if (selector) selector.value = 'custom';
    lofiRemainingSec = v91LofiReset();
    localAudio.src = URL.createObjectURL(file);
    toggleAnimeLofi1Hour();
    const status = document.getElementById('lofi-status-text');
    if (status) status.textContent = v6Text(`Memutar: ${file.name.slice(0,24)}`,`Playing: ${file.name.slice(0,24)}`,`再生中：${file.name.slice(0,24)}`);
    syncCompactLofiUi();
}
