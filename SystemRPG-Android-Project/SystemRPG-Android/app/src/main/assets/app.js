// ==========================================
// MODULE BLOCK 1
// ==========================================

// ==========================================
// 1. WEB AUDIO API SYNTHESIZER + DUNGEON AMBIENT
// ==========================================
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
                const clip = new Audio('sfx/' + name + '.ogg');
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
    playBattleAttack(moveIndex, phase) {
        if (this.muted || this.battleVolume <= 0) return;
        const move = ((Number(moveIndex) || 0) % 3 + 3) % 3;
        const kind = ['shadow','phantom','abyss'][move];
        const impact = phase === 'impact';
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

    playLevelUp() {
        this.triggerHaptic('levelup');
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
// Original fixed sound balance. Volume is controlled by the phone and the
// existing app mute switch; obsolete Beta 14/15 slider values are ignored.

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

// ==========================================
// 2. SCREEN WAKE LOCK / KEEP SCREEN ON BRIDGE
// ==========================================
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

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isDungeonRunning && ScreenWakeManager.isActive) {
        ScreenWakeManager.enable();
    }
});


// Offline Library + Oracle language pack. Stable IDs preserve rewards and bookmarks.

const SYSTEM_QUOTES_CATALOG = [
    { text: "Kamu tidak naik ke level tujuanmu. Kamu jatuh ke level sistemmu.", author: "James Clear (Atomic Habits)", tag: "system" },
    { text: "Setiap tindakan yang kamu ambil adalah suara untuk tipe orang yang kamu inginkan.", author: "James Clear", tag: "system" },
    { text: "Kita adalah apa yang kita lakukan berulang kali. Keunggulan bukanlah tindakan, melainkan kebiasaan.", author: "Aristoteles", tag: "system" },
    { text: "Disiplin adalah memilih antara apa yang kamu inginkan sekarang dan apa yang paling kamu inginkan.", author: "Abraham Lincoln", tag: "system" },
    { text: "Orang yang menaklukkan dirinya sendiri adalah pejuang yang paling perkasa.", author: "Konfusius", tag: "system" },
    { text: "Mulailah dari tempatmu berada. Gunakan apa yang kamu miliki. Lakukan apa yang kamu bisa.", author: "Arthur Ashe", tag: "system" },
    { text: "Kemampuan untuk melakukan Deep Work semakin langka, dan pada saat yang sama semakin berharga.", author: "Cal Newport (Deep Work)", tag: "focus" },
    { text: "Pejuang yang sukses adalah manusia biasa dengan fokus setajam laser.", author: "Bruce Lee", tag: "focus" },
    { text: "Ketenangan pikiran adalah puncak dari penguasaan diri.", author: "Marcus Aurelius", tag: "focus" },
    { text: "Bukan karena waktu kita singkat, melainkan karena kita banyak menyia-nyiakannya.", author: "Seneca", tag: "focus" },
    { text: "Hambatan di jalan bukan penghalang jalan; hambatan itu sendiri adalah jalannya.", author: "Marcus Aurelius", tag: "recovery" },
    { text: "Jatuh tujuh kali, bangkit delapan kali.", author: "Pepatah Jepang (Nanakorobi Yaoki)", tag: "recovery" },
    { text: "Kesuksesan bukanlah akhir, kegagalan bukanlah hal yang fatal: keberanian untuk terus melangkah itulah yang terpenting.", author: "Winston Churchill", tag: "recovery" },
    { text: "Jangan berdoa untuk hidup yang mudah, berdoalah untuk kekuatan agar mampu menanggung hidup yang sulit.", author: "Bruce Lee", tag: "recovery" }
];

SYSTEM_QUOTES_CATALOG.push(...[{"text": "Disiplin bukan janji untuk selalu kuat, melainkan keputusan untuk kembali pada hal penting.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Rutinitas kecil mengurangi jarak antara niat dan tindakan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Ketika motivasi turun, sistem yang sederhana akan tetap menuntunmu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Satu tugas yang selesai lebih berharga daripada sepuluh rencana yang tak dimulai.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jadilah orang yang bisa mempercayai janji kecilnya sendiri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Konsistensi tumbuh dari pengulangan, bukan dari hari yang sempurna.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tindakan yang sederhana tetap bernilai ketika dilakukan dengan sadar.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jangan menunggu kondisi ideal untuk melakukan langkah yang mungkin hari ini.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kemajuan dimulai ketika alasan berhenti mengalahkan alasan bertindak.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kebiasaan baik adalah bentuk perhatian kepada dirimu di masa depan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Perhatianmu adalah sumber daya; tempat kamu menaruhnya menentukan apa yang tumbuh.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Selesaikan satu hal penting sebelum membuka pintu bagi sepuluh gangguan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Fokus bukan bekerja tanpa henti, tetapi memilih kapan harus hadir sepenuhnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Keheningan sesaat bisa menjadi ruang bagi gagasan yang lebih jernih.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Tidak semua hal mendesak layak mendapat perhatian pertamamu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Pikiran yang lelah membutuhkan jeda, bukan selalu tekanan tambahan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Pekerjaan mendalam dimulai dengan keberanian menutup gangguan kecil.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Satu jam penuh perhatian bisa mengubah arah satu hari.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Menolak gangguan adalah cara mengatakan ya kepada tujuanmu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Beri pikiranmu kesempatan menyelesaikan satu perjalanan sebelum memulai yang lain.", "author": "SYSTEM RPG · Original Wisdom", "tag": "focus"}, {"text": "Hari yang sulit tidak menghapus usaha pada hari sebelumnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Beristirahat dengan sadar adalah bagian dari perjalanan, bukan lawannya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kegagalan hari ini bisa menjadi informasi untuk strategi besok.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kamu boleh berjalan lambat tanpa harus meninggalkan arah.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kekuatan juga terlihat ketika kamu berani meminta bantuan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Jangan menilai seluruh perjalanan dari satu malam yang berat.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Memulai kembali adalah kemampuan yang pantas dilatih.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Luka pada rencana bukan berarti akhir dari tujuan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Pemulihan membutuhkan kesabaran yang sama besarnya dengan perjuangan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Seorang Hunter tidak kehilangan nilainya hanya karena satu quest gagal.", "author": "SYSTEM RPG · Original Wisdom", "tag": "recovery"}, {"text": "Kemampuan berkembang ketika rasa ingin tahu bertemu latihan yang terarah.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Pertanyaan yang baik kadang lebih berharga daripada jawaban yang cepat.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Belajar berarti bersedia menjadi pemula berkali-kali.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Umpan balik bukan vonis; ia adalah petunjuk untuk langkah berikutnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jangan bandingkan bab pertamamu dengan bab kesepuluh orang lain.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Perubahan besar sering tersembunyi di balik latihan yang tampak biasa.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Pilih kemajuan yang dapat diulang daripada lonjakan yang menguras tenaga.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kesalahan yang dipahami dapat berubah menjadi pengetahuan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tumbuh bukan menjadi orang lain, tetapi memperluas kemampuan diri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Setiap kali mencoba strategi baru, kamu memperbesar kemungkinan berhasil.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tidak semua yang bisa kamu kendalikan perlu kamu kendalikan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Ketenangan muncul ketika kamu membedakan fakta dari dugaan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keputusan yang bijak mempertimbangkan dampak setelah rasa sesaat berlalu.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mendengarkan dengan sungguh-sungguh adalah bentuk kekuatan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Hidup yang bermakna dibangun dari pilihan yang selaras dengan nilai.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mengetahui kapan berhenti sama pentingnya dengan mengetahui kapan mulai.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kesederhanaan dapat menjadi bentuk kecerdasan yang matang.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Jangan biarkan satu emosi sesaat menentukan keputusan jangka panjang.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Memahami alasanmu membantu menjaga arah ketika hasil belum terlihat.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Sikap terbuka tidak berarti kehilangan prinsip.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keberanian kadang hanya berupa satu percobaan lagi.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Langkah pertama tidak harus besar agar tetap berarti.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Ketidakpastian tidak selalu tanda untuk mundur.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Berani berkata tidak dapat melindungi hal yang lebih penting.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mengakui bahwa kamu belum tahu adalah awal keberanian belajar.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Kamu tidak harus merasa siap untuk mulai mempersiapkan diri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Hadapi tugas yang menakutkan dengan membaginya menjadi langkah kecil.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keberanian dan kehati-hatian bisa berjalan bersama.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Keputusan sulit lebih mudah dijalani ketika alasannya jelas.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Suara keraguan boleh ada tanpa harus menjadi pengemudi.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Catatan hari ini adalah percakapan dengan dirimu di masa depan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Syukur tidak menghapus kesulitan, tetapi membantu melihat hal yang masih baik.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Evaluasi yang jujur perlu ditemani belas kasih kepada diri sendiri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tanyakan apa yang bisa diperbaiki, bukan hanya siapa yang salah.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Satu pelajaran yang dicatat dapat menghemat banyak kesalahan berulang.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Hari yang biasa pun menyimpan sesuatu untuk dipelajari.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Perubahan lebih mudah terlihat ketika kamu mencatat prosesnya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Luangkan waktu untuk memahami perasaan sebelum menilainya.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Tujuan besok lebih jelas ketika pengalaman hari ini direnungkan.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}, {"text": "Mengenali batas diri adalah bagian dari mengenali potensi diri.", "author": "SYSTEM RPG · Original Wisdom", "tag": "system"}]);

let currentOracleIndex = 0;

// Additional historical quotations; translations are labeled as adapted translations.
SYSTEM_QUOTES_CATALOG.push(
 {text:'The unexamined life is not worth living.',author:'Socrates (Plato, Apology)',tag:'system'},
 {text:'Well done is better than well said.',author:'Benjamin Franklin',tag:'system'},
 {text:'It is not that we have a short time to live, but that we waste a lot of it.',author:'Seneca (On the Shortness of Life, translation)',tag:'focus'},
 {text:'No man is free who is not master of himself.',author:'Epictetus (Discourses, translation)',tag:'system'},
 {text:'The impediment to action advances action. What stands in the way becomes the way.',author:'Marcus Aurelius (Meditations, translation)',tag:'recovery'},
 {text:'If you want to improve, be content to be thought foolish and stupid.',author:'Epictetus (Enchiridion, translation)',tag:'system'},
 {text:'The happiness of your life depends upon the quality of your thoughts.',author:'Marcus Aurelius (Meditations, traditional translation)',tag:'focus'},
 {text:'A journey of a thousand miles begins with a single step.',author:'Laozi (Tao Te Ching, translation)',tag:'system'}
);
// Oracle translations are indexed only for the original 14 catalogue entries.
// Later quotations and new original lines use explicit three-language entries.
const ORACLE_EXTRA_LOCALIZED = [
    {"id": "Satu langkah kecil yang selesai lebih berarti daripada rencana besar yang terus ditunda.", "en": "One small completed step matters more than a grand plan endlessly postponed.", "ja": "終えた小さな一歩は、先延ばしにした大きな計画より価値がある。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Konsistensi tidak menuntut sempurna; ia meminta kamu kembali mencoba.", "en": "Consistency does not demand perfection; it asks you to try again.", "ja": "継続に完璧さはいらない。もう一度挑戦すればいい。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Fokus adalah keberanian untuk berkata tidak pada gangguan yang tidak penting.", "en": "Focus is the courage to say no to distractions that do not matter.", "ja": "集中とは、大切でない誘惑に「いいえ」と言う勇気。", "tag": "focus", "author": "SYSTEM RPG · Original"},
    {"id": "Hari yang berat bukan akhir perjalanan Hunter.", "en": "A difficult day is not the end of a Hunter’s journey.", "ja": "つらい一日は、ハンターの旅の終わりではない。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Bangun sistem yang tetap bisa dijalankan pada hari biasa, bukan hanya hari penuh semangat.", "en": "Build a system you can follow on ordinary days, not only motivated ones.", "ja": "やる気のある日だけでなく、普通の日にも続けられる仕組みを作ろう。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Istirahat yang terencana adalah bagian dari disiplin.", "en": "Planned rest is part of discipline.", "ja": "計画的な休息も規律の一部だ。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Selesaikan satu Quest, lalu biarkan kemajuan berikutnya mengikuti.", "en": "Finish one quest, then let the next progress follow.", "ja": "まず一つのクエストを終わらせよう。次の進歩はそこから始まる。", "tag": "focus", "author": "SYSTEM RPG · Original"},
    {"id": "Jangan ukur seluruh perjalanan dari satu hari yang kurang berhasil.", "en": "Do not judge your whole journey by one difficult day.", "ja": "うまくいかなかった一日だけで、旅のすべてを判断しないで。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
    {"id": "Catat pelajaran hari ini, bukan hanya hasilnya.", "en": "Record today’s lesson, not just its outcome.", "ja": "今日の結果だけでなく、学びも記録しよう。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Kemajuan yang bisa diulang lebih kuat daripada ledakan semangat sesaat.", "en": "Repeatable progress is stronger than a brief burst of motivation.", "ja": "繰り返せる進歩は、一瞬のやる気より強い。", "tag": "system", "author": "SYSTEM RPG · Original"},
    {"id": "Keberanian kadang hanya berarti memulai selama lima menit.", "en": "Sometimes courage simply means starting for five minutes.", "ja": "勇気とは、まず五分だけ始めることかもしれない。", "tag": "focus", "author": "SYSTEM RPG · Original"},
    {"id": "Kamu boleh memperlambat langkah tanpa menyerah pada tujuan.", "en": "You can slow your pace without giving up your goal.", "ja": "目標を諦めずに、歩みを緩めてもいい。", "tag": "recovery", "author": "SYSTEM RPG · Original"},
 ];
const ORACLE_ADDITIONAL_CLASSICS = [
 {id:'Hidup yang tidak direnungkan tidak layak dijalani.',en:'The unexamined life is not worth living.',ja:'吟味されない人生は生きるに値しない。',author:'Socrates (Plato, Apology)',tag:'system'},
 {id:'Tindakan nyata lebih baik daripada kata-kata indah.',en:'Well done is better than well said.',ja:'立派に語るより、立派に行うほうがよい。',author:'Benjamin Franklin',tag:'system'},
 {id:'Bukan hidup kita yang singkat, melainkan banyak waktu yang kita sia-siakan.',en:'It is not that we have a short time to live, but that we waste a lot of it.',ja:'人生が短いのではない。多くの時間を浪費しているのだ。',author:'Seneca (translation)',tag:'focus'},
 {id:'Orang yang belum mampu menguasai dirinya belum benar-benar bebas.',en:'No man is free who is not master of himself.',ja:'自分を律することができなければ、自由ではない。',author:'Epictetus (translation)',tag:'system'},
 {id:'Hambatan yang menghadang tindakan justru bisa menjadi jalan untuk maju.',en:'The impediment to action advances action. What stands in the way becomes the way.',ja:'行動を妨げるものが、かえって行動を前に進める。障害こそ道になる。',author:'Marcus Aurelius (translation)',tag:'recovery'},
 {id:'Untuk berkembang, terimalah kemungkinan dianggap belum tahu.',en:'If you want to improve, be content to be thought foolish and stupid.',ja:'成長したいなら、愚かだと思われることも受け入れなさい。',author:'Epictetus (translation)',tag:'system'},
 {id:'Kualitas pikiran ikut menentukan kualitas hidupmu.',en:'The happiness of your life depends upon the quality of your thoughts.',ja:'人生の幸福は、思考の質に左右される。',author:'Marcus Aurelius (translation)',tag:'focus'},
 {id:'Perjalanan seribu langkah dimulai dengan satu langkah pertama.',en:'A journey of a thousand miles begins with a single step.',ja:'千里の道も一歩から始まる。',author:'Laozi (translation)',tag:'system'}
];
function getAllQuotesPool() {
    const custom = (gameState.customQuotes || []).map(q => ({text:q.text,author:q.author,tag:'custom'}));
    const lang = typeof v6UiLang === 'function' ? v6UiLang() : (localStorage.getItem('system_rpg_lang') || 'id');
    const key = lang === 'jp' ? 'ja' : lang;
    const original = SYSTEM_QUOTES_CATALOG.slice(0,14);
    const translations = V6_CONTENT_LOCALES.oracle[key];
    const localizedOriginal = original.map((q,i)=>({...q,text:key==='id'?q.text:(translations?.[i] || q.text)}));
    const localizedExtras = [...ORACLE_ADDITIONAL_CLASSICS,...ORACLE_EXTRA_LOCALIZED].map(q=>({text:q[key] || q.id,author:q.author,tag:q.tag}));
    return [...custom,...localizedOriginal,...localizedExtras];
}


function recordActivityHistory(title, type, stat, xp, gold, questId = null, balanceBaseXp = null) {
    if (!gameState.history) {
        gameState.history = { dailyCounts: {}, logs: [] };
    }
    const dateKey = getCurrentGameDateKey();
    gameState.history.dailyCounts[dateKey] = (gameState.history.dailyCounts[dateKey] || 0) + 1;

    gameState.history.logs.unshift({
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        questId: questId,
        title,
        type,
        stat,
        xp,
        ...(Number.isFinite(balanceBaseXp)?{balanceBaseXp}:{}),
        gold,
        dateStr: dateKey
    });

    // No automatic expiry. Older months are archived transactionally on save.
}

let freshProfileTutorial = false;
let gameState = loadState();

// ==========================================
// SYSTEM ORACLE (MOTIVATIONAL QUOTES)
// ==========================================
function pickContextualOracleIndex() {
    const pool = getAllQuotesPool();
    if (pool.length === 0) return 0;

    let preferredTag = 'system';
    if (gameState.player.hp < 50 || gameState.player.streak === 0) {
        preferredTag = 'recovery';
    } else if (isDungeonRunning) {
        preferredTag = 'focus';
    }

    const matchingIndices = [];
    pool.forEach((q, idx) => {
        if (q.tag === preferredTag || q.tag === 'custom') matchingIndices.push(idx);
    });

    const todayKey = getCurrentGameDateKey();
    let hash = 0;
    for (let i = 0; i < todayKey.length; i++) {
        hash = (hash * 31 + todayKey.charCodeAt(i)) % 100000;
    }

    if (matchingIndices.length > 0) {
        return matchingIndices[hash % matchingIndices.length];
    }
    return hash % pool.length;
}

function renderOracle() {
    const pool = getAllQuotesPool();
    if (pool.length === 0) return;
    if (currentOracleIndex >= pool.length) currentOracleIndex = 0;

    const q = pool[currentOracleIndex];
    const textEl = document.getElementById('oracle-quote-text');
    const authorEl = document.getElementById('oracle-quote-author');
    const tagEl = document.getElementById('oracle-context-tag');
    const claimBtn = document.getElementById('btn-claim-oracle');

    if (textEl) textEl.textContent = `“${q.text}”`;
    if (authorEl) authorEl.textContent = q.author;
    if (tagEl) {
        const tagLabels = {
            system: 'Daily Doctrine',
            focus: 'Focus Protocol',
            recovery: 'Iron Resilience',
            custom: 'Personal Doctrine'
        };
        const labels = {
            id:{system:'PETUAH HARIAN',focus:'MODE FOKUS',recovery:'SEMANGAT BANGKIT',custom:'PETUAH PRIBADI'},
            en:tagLabels,
            ja:{system:'今日の教え',focus:'集中モード',recovery:'再起の言葉',custom:'自分の言葉'}
        };
        const lang = typeof v6UiLang === 'function' ? v6UiLang() : 'id';
        tagEl.textContent = (labels[lang] || labels.id)[q.tag] || (labels[lang] || labels.id).system;
    }

    const todayStr = getCurrentGameDateKey();
    const claimedToday = gameState.lastOracleClaimDate === todayStr;
    if (claimBtn) {
        if (claimedToday) {
            claimBtn.textContent = v6Text('✓ Petuah diterima hari ini','✓ Wisdom claimed today','✓ 今日の言葉を受け取りました');
            claimBtn.style.opacity = '0.6';
            claimBtn.disabled = true;
        } else {
            claimBtn.textContent = v6Text('✨ Terima petuah (+5 XP / +5 G)','✨ Claim wisdom (+5 XP / +5 G)','✨ 言葉を受け取る (+5 XP / +5 G)');
            claimBtn.style.opacity = '1';
            claimBtn.disabled = false;
        }
    }
}

function nextOracleQuote() {
    SoundFX.playClick();
    const pool = getAllQuotesPool();
    if (pool.length <= 1) return;
    currentOracleIndex = (currentOracleIndex + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    renderOracle();
}

function claimDailyOracle() {
    const todayStr = getCurrentGameDateKey();
    if (gameState.lastOracleClaimDate === todayStr) return;
    SoundFX.playQuestComplete();
    gameState.lastOracleClaimDate = todayStr;
    addRewards(5, 5, 'WIS', 10, true);
    spawnFloatingReward('📜 Petuah Diterima: +5 XP | +5 Gold | +10 WIS XP');
    saveState();
    renderOracle();
}

function openAddQuoteModal() {
    SoundFX.playClick();
    document.getElementById('custom-quote-text').value = '';
    document.getElementById('custom-quote-author').value = '';
    openModal('modal-add-quote');
}

function handleAddCustomQuote(e) {
    e.preventDefault();
    const text = document.getElementById('custom-quote-text').value.trim();
    const author = document.getElementById('custom-quote-author').value.trim();
    if (!text || !author) return;

    if (!Array.isArray(gameState.customQuotes)) gameState.customQuotes = [];
    gameState.customQuotes.unshift({ text, author });
    currentOracleIndex = 0;
    SoundFX.playQuestComplete();
    closeModal('modal-add-quote');
    saveState();
    renderOracle();
    spawnFloatingReward('📜 Kutipan Pribadi Ditambahkan!');
}

let currentQuestFilter = 'ALL';
let currentTimeSlotFilter = 'ALL';
let currentQuestStatusFilter = 'ALL';
let mainArchiveOpen = false;
let questSearchQuery = '';
let shopSearchQuery = '';
let showAllHistoryLogs = false;
let v84HistoryMonth = '';
let v84HistoryPage = 0;

function loadState() {
    try {
        let raw = V84History.read(STORAGE_KEY);
        // Recover an Android backup before the first startup save can overwrite it.
        if (!raw && window.AndroidBridge?.loadAutoBackup) {
            const backup = window.AndroidBridge.loadAutoBackup();
            if (V84History.validRaw(backup)) {
                V84History.write(STORAGE_KEY, backup);
                raw = backup;
            }
        }
        if (raw) {
            const parsed = JSON.parse(raw);
            SoundFX.muted = !!parsed.muted;
            SoundFX.ambientMode = parsed.ambientMode || 'none';
            if (!parsed.history) {
                parsed.history = { dailyCounts: {}, logs: [] };
                initDemoHistory(parsed);
            }
            const realToday = formatDateKey(new Date());
            if (!parsed.selectedDate) parsed.selectedDate = realToday;
            if (!parsed.lastRealDate) parsed.lastRealDate = realToday;
            if (!parsed.player.activeTitle) parsed.player.activeTitle = 't_novice';
            if (!Array.isArray(parsed.redeemHistory)) parsed.redeemHistory = [];
            if (!Array.isArray(parsed.customQuotes)) parsed.customQuotes = [];
            if (!parsed.history.slotCombosClaimed) parsed.history.slotCombosClaimed = {};
            if (!Array.isArray(parsed.history.journals)) parsed.history.journals = [];
            if (!parsed.reminders) {
                parsed.reminders = { enabled: false, times: { Pagi: '07:30', Sore: '16:30', Malam: '20:30' }, lastFired: {} };
            }
            if (!parsed.treasury) {
                parsed.treasury = { transactions: [], dailyBonusCounts: {} };
            }
            if (!parsed.grimoireBookmarks) {
                parsed.grimoireBookmarks = {};
            }
            if (typeof parsed.lastOracleClaimDate === 'undefined') parsed.lastOracleClaimDate = null;
            if (typeof parsed.player.dungeonClears !== 'number') parsed.player.dungeonClears = 0;
            if (typeof parsed.player.dungeonMinutesTotal !== 'number') {
                parsed.player.dungeonMinutesTotal = (parsed.player.dungeonClears || 0) * 25;
            }
            if (typeof parsed.player.longestStreak !== 'number') {
                parsed.player.longestStreak = parsed.player.streak || 0;
            }
            if ((parsed.player.streak || 0) > parsed.player.longestStreak) {
                parsed.player.longestStreak = parsed.player.streak;
            }
            if (!parsed.player.avatarType) parsed.player.avatarType = 'svg';
            if (!parsed.player.avatarId) parsed.player.avatarId = 'av_shadow_monarch';
            if (!parsed.player.job) {
                const foundAv = CYBER_AVATARS_CATALOG.find(a => a.id === parsed.player.avatarId);
                parsed.player.job = (parsed.player.avatarType !== 'custom' && foundAv) ? foundAv.name : 'Shadow Monarch';
            }
            if (typeof parsed.player.avatarCustomDataUrl === 'undefined') parsed.player.avatarCustomDataUrl = null;
            if (!parsed.tavern) {
                parsed.tavern = { activeUntil: null, weekKey: null, usedThisWeek: false };
            }
            if (!parsed.armory) {
                parsed.armory = { owned: [], expiresAt: {}, equipped: { 'Tome/Tool': null, 'Accessory': null, 'Relic': null } };
            }
            if (!parsed.armory.equipped) {
                parsed.armory.equipped = { 'Tome/Tool': null, 'Accessory': null, 'Relic': null };
            }
            if (!parsed.armory.expiresAt) {
                parsed.armory.expiresAt = {};
            }
            if (typeof parsed.streakThresholdPct !== 'number' || parsed.streakThresholdPct < 10 || parsed.streakThresholdPct > 100) {
                parsed.streakThresholdPct = 80;
            }
            if (!parsed.activeDayThresholdPct) parsed.activeDayThresholdPct = parsed.streakThresholdPct;
            if (Array.isArray(parsed.quests)) {
                parsed.quests = parsed.quests.filter(q => q.category !== 'Recovery Quest');
            }
            if (typeof parsed.player.shields !== 'number') parsed.player.shields = 0;
            if (!Array.isArray(parsed.player.deathHistory)) parsed.player.deathHistory = [];
            parsed.player.deathHistory = parsed.player.deathHistory.filter(ts => Number.isFinite(Number(ts))).map(Number).filter(ts => ts > 0);
            if (parsed.player.shields > 2) parsed.player.shields = 2;
            if (!parsed.player.statXp) {
                parsed.player.statXp = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
                ['STR', 'INT', 'WIS', 'CHR'].forEach(st => {
                    const oldVal = parsed.player.stats[st] || 10;
                    parsed.player.stats[st] = Math.max(1, Math.min(100, oldVal >= 10 ? (oldVal - 9) : oldVal));
                });
            }
            if (Array.isArray(parsed.quests)) {
                parsed.quests.forEach(q => {
                    if (!q.timeSlot) q.timeSlot = inferQuestTimeSlot(q);
                });
            }
            if (Array.isArray(parsed.shop) && !parsed.shopRebalancedV2) {
                const rebalancedMap = {
                    s1: 250,
                    s_elixir: 650,
                    s2: 450,
                    s3: 850,
                    s4: 600
                };
                parsed.shop.forEach(item => {
                    if (rebalancedMap[item.id] !== undefined) {
                        item.cost = rebalancedMap[item.id];
                    }
                });
                const extraDefaultItems = [
                    {
                        id: 's_snack',
                        title: 'Snack / Camilan Favorit',
                        cost: 350,
                        type: 'reward',
                        desc: 'Reward ringan untuk mengapresiasi konsistensi harian.'
                    },
                    {
                        id: 's_cheatmeal',
                        title: 'Makan Enak / Cheat Meal Spesial',
                        cost: 1200,
                        type: 'reward',
                        desc: 'Hidangan spesial setelah disiplin menjaga pola makan & latihan.'
                    },
                    {
                        id: 's_restpass',
                        title: 'Half-Day Rest Pass (Santai Setengah Hari)',
                        cost: 1800,
                        type: 'reward',
                        desc: 'Waktu istirahat total untuk memulihkan fokus & energi mental.'
                    }
                ];
                extraDefaultItems.forEach(defItem => {
                    if (!parsed.shop.some(s => s.id === defItem.id)) {
                        parsed.shop.push(defItem);
                    }
                });
                parsed.shopRebalancedV2 = true;
            }
            V84History.archive(parsed, realToday);
            freshProfileTutorial=parsed.firstTutorialPendingRC3===true;
            if(freshProfileTutorial&&!parsed.contextTutorialTabs&&localStorage.getItem("sysrpg_tutorial_v2")!=="true")parsed.contextTutorialTabs={};
            return parsed;
        }
    } catch (e) {
        V84History.protect(e);
        console.error('Gagal memuat state:', e);
    }
    const fresh = initDemoHistory(JSON.parse(JSON.stringify(DEFAULT_STATE)));
    freshProfileTutorial = !V84History.isBlocked();
    if(freshProfileTutorial){fresh.firstTutorialPendingRC3=true;fresh.defaultNormalFontRC4=true;fresh.hunterRegistrationPending=true;fresh.contextTutorialTabs={};}
    if(freshProfileTutorial)fresh.quests.push({id:'starter_journal',starterKey:'journal',title:'Evening Journaling',category:'Daily Quest',timeSlot:'Malam',stat:'WIS',xp:20,gold:15,trackingType:'check',activeDays:[0,1,2,3,4,5,6],completed:false});
    return fresh;
}


// Pending daily reports are stored with the game state so an interrupted splash
// cannot silently consume a report or re-apply its HP penalty.
let dailyReportOpen = false;
function showPendingDailyReport() {
    if (!gameState || gameState.hunterRegistrationPending || !gameState.pendingDailyReport || dailyReportOpen) return;
    const splash = document.getElementById('system-splash-screen');
    if (splash && splash.style.display !== 'none' && !splash.classList.contains('hidden') && !splash.classList.contains('is-hidden')) return;
    const report = gameState.pendingDailyReport;
    if (!document.getElementById('modal-system-msg')) return;
    dailyReportOpen = true;
    const rows = (report.days || []).map(day => {
        const state = day.status === 'no_quests' ? '➖ No scheduled quests' : day.status === 'protected' ? '🛡️ Shield' : day.status === 'completed' ? '✅' : '❌';
        return [day.date, `${day.done}/${day.total} (${day.pct}%) ${state}${day.estimated ? ' ⚠️ estimasi (data lama)' : ''} · -${day.damage} HP`, '📅'];
    });
    rows.push(['TOTAL HP LOST', `-${report.damage} HP`, '💔']);
    rows.push(['CURRENT HP', `${gameState.player.hp}/${gameState.player.maxHp}`, '❤️']);
    showSystemModal('📊 DAILY SYSTEM REPORT',
        `${report.days.length} hari dievaluasi. Penalti sudah diterapkan satu kali dan tidak akan dihitung ulang.`,
        null, {type:'daily', cards:rows, hint:'Tekan OK untuk menandai laporan telah dibaca.'});
}
function acknowledgeDailyReport() {
    if (!dailyReportOpen) return;
    dailyReportOpen = false;
    if (gameState && gameState.pendingDailyReport) {
        delete gameState.pendingDailyReport;
        saveState();
    }
    setTimeout(() => { window.systemResumeFirstTutorial?.(); if (window.V7Motivation) window.V7Motivation.offer(); }, 500);
}
function checkRealDayRollover() {
    // Calendar-based, idempotent settlement. All data stays local/offline.
    if (!gameState || !gameState.player || !Array.isArray(gameState.quests)) return;
    const today = formatDateKey(new Date());
    if (!gameState.history) gameState.history = { dailyCounts: {}, logs: [] };
    if (!gameState.history.evaluations) gameState.history.evaluations = {};
    let cursor = gameState.lastRealDate || gameState.selectedDate || today;
    if (cursor > today) return; // Device clock rolled back: never rewind or pay twice.
    const rolloverSnapshot=cursor<today?JSON.stringify(gameState):null;
    let rolloverCommitted=false;
    try {
    const balanceCreated = ensureProgressionBalance(cursor);
    if (cursor === today) {
        const migrated = activateBalancedStats(today);
        if (balanceCreated || migrated) { saveState(); if (migrated) renderAll(); }
        if (window.V7Raid && window.V7Raid.advance(today)) saveState();
        if (gameState.selectedDate !== today) { gameState.selectedDate = today; saveState(); renderAll(); }
        return;
    }
    const diff = Math.round((Date.UTC(+today.slice(0,4), +today.slice(5,7)-1, +today.slice(8)) - Date.UTC(+cursor.slice(0,4), +cursor.slice(5,7)-1, +cursor.slice(8))) / 86400000);
    if (diff <= 0) return;
    // Use per-day snapshot when available; older saves may lack historical records.
    let settled = 0, protectedDays = 0, brokenDays = 0, totalDamage = 0;
    const dailyReportDays = [];
    for (let i = 0; i < Math.min(diff, 3660); i++) {
        const date = new Date(Date.UTC(+cursor.slice(0,4), +cursor.slice(5,7)-1, +cursor.slice(8)+i));
        const key = date.toISOString().slice(0,10);
        if (gameState.history.evaluations[key]) continue;
        const snap = gameState.dailyScheduleSnapshots && gameState.dailyScheduleSnapshots[key];
        const schedule = (window.V7Quality && window.V7Quality.questsForDate) ? window.V7Quality.questsForDate(key) : gameState.quests;
        const quests = schedule.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q,key));
        const total = snap && Array.isArray(snap.questIds) ? snap.questIds.length : quests.length;
        const done = snap && Array.isArray(snap.completedIds) ?
            snap.completedIds.filter(id => snap.questIds.includes(id)).length :
            (i === 0 ? quests.filter(q => V8Core.credit(q)===1).length : 0);
        const threshold = snap && Number(snap.thresholdPct) >= 10 && Number(snap.thresholdPct) <= 100 ?
            Number(snap.thresholdPct) : (Number(gameState.activeDayThresholdPct) || getStreakThresholdPct());
        const weighted = snap ? V8Core.snapshotCredit(snap, done, total) : i===0 ? V8Core.sum(quests) : 0;
        const ratio = total ? weighted / total : 0;
        const pct = total ? Math.floor(100*ratio + 1e-9) : 0;
        const met = total > 0 && ratio*100 + 1e-9 >= threshold;
        const estimated = !snap; // Legacy history has no immutable schedule. Warn instead of claiming certainty.
        const tier = evaluateDailyTier(ratio, gameState.player.maxHp);
        const damage = total > 0 ? tier.rawDamage : 0; // Independent of streak threshold.
        let status = total === 0 ? 'no_quests' : met ? 'completed' : 'broken';
        if (total === 0) {
            // No scheduled habits: do not punish HP or break streak.
        } else if (met) {
            // Quest handler already awarded today's streak when target was reached.
            if (gameState.lastStreakDate !== key) {
                gameState.player.streak = (gameState.player.streak || 0)+1;
                gameState.player.longestStreak = Math.max(gameState.player.longestStreak || 0, gameState.player.streak);
            }
        } else if (v97CanUseFreeze(key)) {
            gameState.player.shields -= 1; v97FreezeLog('uses',key);
            status = 'protected'; protectedDays++;
        } else {
            gameState.player.streak = 0;
            status = 'broken'; brokenDays++;
        }
        let appliedDamage = 0;
        if (damage > 0) {
            // Process once per date. takeDamage also honors existing mitigation/death rules.
            const result = takeDamage(damage, true, true);
            appliedDamage = result.mitigatedDamage || 0;
            totalDamage += appliedDamage;
        }
        dailyReportDays.push({date:key, done:weighted, total, pct, status, damage:appliedDamage, estimated});
        gameState.history.evaluations[key] = {dateStr:key, doneCount:done, weightedDone:weighted, totalDaily:total, pct, thresholdPct:threshold, streakStatus:status, evaluatedAt:new Date().toISOString(), automatic:true, estimated};
        settled++;
    }
    // Apply confirmed bulk Quest changes only AFTER evaluating the old day,
    // but BEFORE creating the new weekly/day plan. Daily snapshots stay intact.
    if (window.V7Quality && window.V7Quality.applyPendingQuestOps) window.V7Quality.applyPendingQuestOps(today);
    // Finalize the previous raid after all pending Daily Evaluations.
    if (window.V7Raid) window.V7Raid.advance(today);
    // Chronicle archives are derived from settled evaluations and stored in
    // this same transaction; they never modify rewards, HP or Streak.
    if (window.V7Chronicle) window.V7Chronicle.captureClosedWeeks(today);
    // Reset only after settlement, never before snapshotting yesterday.
    gameState.quests.forEach(q => { if(q.category === 'Daily Quest' || q.repeatType === 'recurring') { q.completed=false; if(q.trackingType === 'count') q.currentCount=0; delete q.lastReward; delete q.v8Tier; delete q.v8Partial; } });
    gameState.selectedDate = today;
    gameState.lastRealDate = today;
    gameState.lastStreakDate = null;
    gameState.activeDayThresholdPct = getStreakThresholdPct();
    activateBalancedStats(today); // Only after the previous day has settled.
    if (dailyReportDays.length) {
        const previous = gameState.pendingDailyReport;
        const days = [...(previous && Array.isArray(previous.days) ? previous.days : []), ...dailyReportDays];
        gameState.pendingDailyReport = {days:days.slice(-3660), damage:days.reduce((n,d)=>n+(Number(d.damage)||0),0)};
    }
    if(saveState()!==true){gameState=JSON.parse(rolloverSnapshot);return;}
    rolloverCommitted=true;
    renderAll();
    // The full persistent report appears after the fingerprint splash is dismissed.
    if (settled) setTimeout(showPendingDailyReport, 500);
    } catch(e){
        if(rolloverSnapshot!==null&&!rolloverCommitted){gameState=JSON.parse(rolloverSnapshot);V84History.notice(e);}
        else console.error('Rollover refresh:',e);
    }
}

function captureActiveDaySnapshot() {
    if (!gameState || !Array.isArray(gameState.quests)) return;
    const key = gameState.lastRealDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ''))) return;
    if (key !== formatDateKey(new Date())) return; // Never rewrite a previous day's snapshot with today's quest state.
    if (!gameState.dailyScheduleSnapshots || typeof gameState.dailyScheduleSnapshots !== 'object')
        gameState.dailyScheduleSnapshots = {};
    const scheduled = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, key));
    gameState.dailyScheduleSnapshots[key] = {
        questIds: [...new Set(scheduled.map(q => String(q.id)))],
        completedIds: [...new Set(scheduled.filter(q => V8Core.credit(q)===1).map(q => String(q.id)))],
        partialIds: scheduled.filter(q => V8Core.credit(q)===0.4).map(q=>String(q.id)),
        questMeta: Object.fromEntries(scheduled.map(q=>[String(q.id),{title:q.title,slot:inferQuestTimeSlot(q)}])),
        thresholdPct: Number(gameState.activeDayThresholdPct) || getStreakThresholdPct()
    };
}
var questCommitInProgress = false, questViewsDirty = false, questWidgetTimer = null;
function syncCommittedQuestWidgets() {
    if(questWidgetTimer!==null){clearTimeout(questWidgetTimer);questWidgetTimer=null;}
    try {
        if (typeof syncHomeScreenWidget === 'function') syncHomeScreenWidget();
        else if (typeof syncAndroidHomeWidget === 'function') syncAndroidHomeWidget();
    } catch (e) { console.warn('Widget sync:',e); }
    try { window.V96?.syncWidget(); } catch (_) {}
}
function queueCommittedQuestWidgets(){
    if(questWidgetTimer!==null)clearTimeout(questWidgetTimer);
    questWidgetTimer=setTimeout(()=>{syncCommittedQuestWidgets();syncSystemReminders();},120);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&questWidgetTimer!==null){syncCommittedQuestWidgets();syncSystemReminders();}});
window.addEventListener('pagehide',()=>{if(questWidgetTimer!==null){syncCommittedQuestWidgets();syncSystemReminders();}});
function saveState() {
    if (V8Core.batch) return true;
    try {
        V8Core.retireFlexible(gameState);
        captureActiveDaySnapshot();
        V8Core.captureDay(gameState);
        if (window.V7Raid && typeof window.V7Raid.prepareSave === 'function') window.V7Raid.prepareSave();
        gameState.muted = SoundFX.muted;
        gameState.ambientMode = SoundFX.ambientMode;
        if (!Array.isArray(gameState.quests) || gameState.quests.some(q => !q || typeof q !== 'object' || q.id == null)) {
            console.error('Save blocked: malformed quest data. Existing saved progress was not overwritten.');
            return false;
        }
        V84History.archive(gameState, formatDateKey(new Date()));
        const serialized = JSON.stringify(gameState);
        const storageMode = V84History.write(STORAGE_KEY, serialized);
        // The local save has committed. Nonessential Android bridges must not make
        // this operation appear to fail after progress is already persisted.
        try {
            if (storageMode === 'local' && window.AndroidBridge && typeof window.AndroidBridge.saveAutoBackup === 'function') {
                window.AndroidBridge.saveAutoBackup(serialized);
            }
        } catch (bridgeError) { console.error('Auto-backup Android gagal:', bridgeError); }
        try { window.v91AutoBackup?.(serialized); } catch(e) { console.warn('External backup:',e); }
        try {
            if (questCommitInProgress) queueCommittedQuestWidgets();
            else {
                const pending=questWidgetTimer!==null;
                syncCommittedQuestWidgets();
                if(pending)syncSystemReminders();
            }
        } catch(e){console.warn('Saved; widget/reminder refresh failed:',e);}
        return true;
    } catch (e) {
        V84History.notice(e);
        return false;
    }
}

// Silent Auto-Restore saat halaman dimuat jika localStorage ter-reset
// Silent Auto-Restore saat halaman selesai dimuat jika localStorage ter-reset
function runSilentAutoRestore() {
    try {
        if (!window.AndroidBridge || typeof window.AndroidBridge.loadAutoBackup !== 'function') return;
        const currentLocal = V84History.read(STORAGE_KEY);
        const backupStr = window.AndroidBridge.loadAutoBackup();
        if (!backupStr || backupStr.length < 20) return;
        // Never silently restore a malformed Android backup over valid local progress.
        const safeBackup = JSON.parse(backupStr);
        if (!safeBackup || typeof safeBackup !== 'object' ||
            !safeBackup.player || typeof safeBackup.player !== 'object' ||
            !Array.isArray(safeBackup.quests) ||
            safeBackup.quests.some(q => !q || typeof q !== 'object' || q.id == null)) return;

        let shouldRestore = !currentLocal;
        if (!shouldRestore) {
            try {
                const parsedLocal = JSON.parse(currentLocal);
                const parsedBackup = JSON.parse(backupStr);
                const localLvl = parsedLocal?.player?.level || 1;
                const backupLvl = parsedBackup?.player?.level || 1;
                const localLogs = V84History.count(parsedLocal,'logs');
                const backupLogs = V84History.count(parsedBackup,'logs');
                if (localLvl === 1 && localLogs === 0 && (backupLvl > 1 || backupLogs > 0)) {
                    shouldRestore = true;
                }
            } catch (_) {}
        }

        if (shouldRestore) {
            V84History.write(STORAGE_KEY, backupStr);
            // Re-boot through loadState() + rollover: never mix two different saves.
            window.location.reload();
            return;
        }
        if (typeof syncHomeScreenWidget === 'function') syncHomeScreenWidget();
    } catch (_) {}
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(runSilentAutoRestore, 150));
} else {
    setTimeout(runSilentAutoRestore, 150);
}

function openRankRoadmapModal() {
    SoundFX.playClick();
    const listEl = document.getElementById('rank-roadmap-list');
    if (!listEl) return;
    const curLvl = gameState.player.level;
    const avgStat = getAverageStatLevel(gameState.player.stats);
    const currentRank = getPlayerRank(curLvl, gameState.player.stats);

    listEl.innerHTML = RANKS_CATALOG.map((r) => {
        const requirement = v6Text(
            `Lv. ${r.minLevel} · Rata-rata atribut ${r.minAvgStat}`,
            `Level ${r.minLevel} · Avg stat ${r.minAvgStat}`,
            `レベル ${r.minLevel} · 平均能力値 ${r.minAvgStat}`
        );
        const isUnlocked = curLvl >= r.minLevel && avgStat >= r.minAvgStat;
        const isCurrent = r.minLevel === currentRank.minLevel;
        const status = isCurrent ? v6Text('Saat ini', 'Current', '現在')
            : isUnlocked ? v6Text('Diraih', 'Reached', '到達') : v6Text('Terkunci', 'Locked', 'ロック');
        return `
            <div class="r3-rank-row" data-current="${isCurrent}">
                <svg class="icon" width="20" height="20" aria-hidden="true"><use href="#r3-icon-shield"/></svg>
                <div>
                    <strong>${r.title}</strong>
                    <small>${requirement}</small>
                    <small>${r.perkText}</small>
                </div>
                <span>${status}</span>
            </div>
        `;
    }).join('');

    if (typeof applyAppLanguage === 'function') applyAppLanguage();
    openModal('modal-rank-roadmap');
}


function progressionHealText(actual, rankBonus, eligible) {
    const lang = statusLocale();
    const text = {
        id: rankBonus ? `Rank baru: HP penuh (+${actual} HP)` : eligible ? `Pemulihan level-up: +${actual} HP (maks. 30% Max HP per level)` : 'Bonus pemulihan level ini sudah pernah diterima.',
        en: rankBonus ? `New rank: full recovery (+${actual} HP)` : eligible ? `Level-up recovery: +${actual} HP (up to 30% Max HP per level)` : 'Recovery for this level was already awarded.',
        ja: rankBonus ? `新ランク：HP全回復（+${actual} HP）` : eligible ? `レベルアップ回復：+${actual} HP（各レベルで最大HPの30%まで）` : 'このレベルの回復ボーナスは受取済みです。'
    };
    return text[lang] || text.id;
}


function v6UiLang(){try{const lang=window.__v6ActiveLanguage||localStorage.getItem('system_rpg_lang')||localStorage.getItem('sysrpg_lang')||document.documentElement.lang||(typeof gameState!=='undefined'&&gameState.language)||'id';return ['id','en','ja'].includes(lang)?lang:'id';}catch(_){return 'id';}}
function v6Text(id,en,ja){const l=v6UiLang();return l==='en'?en:l==='ja'?ja:id;}
function updateStreakThreshold(rawVal) {
    let num = Math.round(Number(rawVal));
    if (!Number.isFinite(num)) num = 80;
    num = Math.max(10, Math.min(100, num));
    gameState.streakThresholdPct = num;

    // Target baru berlaku besok; hari ini memakai snapshot yang dikunci.
    if (!gameState.activeDayThresholdPct) gameState.activeDayThresholdPct = getStreakThresholdPct();
    saveState();
    renderAll();
    syncSystemReminders();
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    spawnFloatingReward(v6Text(`🎯 Target streak ${num}% mulai besok; target hari ini tetap terkunci.`,`🎯 New streak target ${num}% starts tomorrow; today's target remains locked.`,`🎯 新しいストリーク目標${num}%は明日から適用。今日の目標は変更されません。`));
}

function syncArmoryExpirations() {
    if (!gameState || !gameState.armory) return;
    if (!gameState.armory.expiresAt) gameState.armory.expiresAt = {};
    const now = Date.now();
    let changed = false;

    (gameState.armory.owned || []).forEach(id => {
        if (ARMORY_RELICS_CATALOG.some(r=>r.id===id&&r.permanent)) return;
        if (!gameState.armory.expiresAt[id]) {
            gameState.armory.expiresAt[id] = now + RELIC_DURATION_MS;
            changed = true;
        }
    });

    const validOwned = [];
    (gameState.armory.owned || []).forEach(id => {
        const exp = gameState.armory.expiresAt[id] || 0;
        if (ARMORY_RELICS_CATALOG.some(r=>r.id===id&&r.permanent) || exp > now) {
            validOwned.push(id);
        } else {
            delete gameState.armory.expiresAt[id];
            changed = true;
        }
    });
    gameState.armory.owned = validOwned;

    if (gameState.armory.equipped) {
        Object.keys(gameState.armory.equipped).forEach(slot => {
            const eqId = gameState.armory.equipped[slot];
            if (eqId && !validOwned.includes(eqId)) {
                gameState.armory.equipped[slot] = null;
                changed = true;
            }
        });
    }
    if (changed && typeof syncPlayerMaxHp === 'function') {
        syncPlayerMaxHp();
    }
}

function formatRemainingRelicTime(expiresAt) {
    const remMs = Math.max(0, expiresAt - Date.now());
    const totalMins = Math.ceil(remMs / 60000);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hrs > 0) return v6Text(`${hrs}j ${mins}m`,`${hrs}h ${mins}m`,`${hrs}時間${mins}分`);
    return v6Text(`${mins}m`,`${mins}m`,`${mins}分`);
}

function getEquippedRelics() {
    syncArmoryExpirations();
    const eq = (gameState.armory && gameState.armory.equipped) || {};
    return ['Tome/Tool','Accessory','Relic']
        .map(slot => ARMORY_RELICS_CATALOG.find(r=>r.id===eq[slot]&&r.slot===slot&&gameState.armory.owned.includes(r.id)))
        .filter(Boolean);
}

function getRelicPassiveBonuses() {
    const relics = getEquippedRelics();
    let xpBonus = 0;
    let goldBonus = 0;
    let bonusMaxHp = 0, damageReduction = 0, shopDiscount = 0;
    const statMult = { STR: 0, INT: 0, WIS: 0, CHR: 0 };

    relics.forEach(r => {
        xpBonus += (r.xpBonus || 0);
        goldBonus += (r.goldBonus || 0);
        bonusMaxHp += (r.bonusMaxHp || 0);
        damageReduction += r.damageReduction || 0; shopDiscount += r.shopDiscount || 0;
        if (r.statBonus) {
            Object.keys(r.statBonus).forEach(st => {
                if (statMult[st] !== undefined) statMult[st] += r.statBonus[st];
            });
        }
    });

    return { relics, xpBonus, goldBonus, bonusMaxHp, statMult, damageReduction, shopDiscount };
}


// Status locale strings: dynamic UI is rendered in the selected language, not translated from stale DOM.
function statusLocale() {
    const lang = v6UiLang();
    return ['id', 'en', 'ja'].includes(lang) ? lang : 'id';
}
function statusText(id, params = {}) {
    const dict = {
        rankNext: {id: 'Menuju {rank}: butuh Lv.{level} & Avg Stat {stat}', en: 'To {rank}: requires Lv.{level} & Avg Stat {stat}', ja: '{rank}まで：Lv.{level}・平均ステータス {stat} が必要'},
        rankMax: {id: '👑 PUNCAK TERTINGGI TERCAPAI (SHADOW MONARCH)', en: '👑 HIGHEST RANK REACHED (SHADOW MONARCH)', ja: '👑 最高ランク到達（シャドウモナーク）'},
        prime: {id: 'PRIMA (+10%)', en: 'PRIME (+10%)', ja: '絶好調 (+10%)'},
        critical: {id: 'SEKARAT (-25% EXP)', en: 'CRITICAL (-25% EXP)', ja: '瀕死 (-25% EXP)'},
        tired: {id: 'LELAH (-10% EXP)', en: 'TIRED (-10% EXP)', ja: '疲労 (-10% EXP)'},
        stable: {id: 'STABIL (1.0x)', en: 'STABLE (1.0x)', ja: '安定 (1.0x)'},
        today: {id: 'Hari Ini', en: 'Today', ja: '今日'},
        completed: {id: '{count} Selesai', en: '{count} Completed', ja: '{count}件完了'},
        allHistory: {id: 'Semua Riwayat ({count})', en: 'All History ({count})', ja: 'すべての履歴 ({count})'},
        dateHistory: {id: 'Riwayat {date} ({count})', en: 'History {date} ({count})', ja: '{date} の履歴 ({count})'},
        filterDate: {id: 'Filter Tanggal Ini', en: 'Filter This Date', ja: 'この日付で絞り込む'},
        viewAll: {id: 'Lihat Semua', en: 'View All', ja: 'すべて表示'},
        noQuests: {id: 'Tidak ada misi selesai pada tanggal {date}.', en: 'No quests completed on {date}.', ja: '{date} に完了したクエストはありません。'},
        passiveStr: {id: 'Pasif: +{value} Max HP (Fisik & Vitality)', en: 'Passive: +{value} Max HP (Physical & Vitality)', ja: 'パッシブ：最大HP +{value}（体力・生命力）'},
        passiveInt: {id: 'Pasif: +{value}% XP (Belajar & Fokus)', en: 'Passive: +{value}% XP (Learning & Focus)', ja: 'パッシブ：経験値 +{value}%（学習・集中力）'},
        passiveWis: {id: 'Pasif: -{value}% Damage Penalti (Mindfulness)', en: 'Passive: -{value}% Penalty Damage (Mindfulness)', ja: 'パッシブ：ペナルティダメージ -{value}%（マインドフルネス）'},
        passiveChr: {id: 'Pasif: Diskon Shop {value}% (Relasi & Sosial)', en: 'Passive: Shop Discount {value}% (Relationships & Social)', ja: 'パッシブ：ショップ割引 {value}%（人間関係・交流）'},
        radarAll: {id: 'Distribusi Level Atribut (All-Time)', en: 'Attribute Level Distribution (All-Time)', ja: '能力値レベル分布（全期間）'},
        radar7d: {id: 'Aktivitas 7 Hari (STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr})', en: '7-Day Activity (STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr})', ja: '直近7日間の活動（STR:{str} • INT:{int} • WIS:{wis} • CHR:{chr}）'},
        autoDescription: {
            id: 'Evaluasi harian berjalan otomatis sesuai tanggal. HP berkurang jika Habits selesai kurang dari 100% (penalti progresif). Streak tetap bertahan jika minimal {pct}% Daily Quest selesai; Shield hanya melindungi Streak.',
            en: 'Daily evaluations run automatically by date. HP decreases if under 100% of Habits are completed (progressive penalty). Your Streak survives at ≥{pct}% Daily Quest completion; Shields only protect Streak.',
            ja: '日次評価は日付に沿って自動実行されます。習慣達成率が100%未満ならHPが減少します（段階的ペナルティ）。デイリークエストを{pct}%以上達成するとストリークを維持できます。シールドはストリークのみを保護します。'
        },
        autoSub: {id: '日付', en: 'Quests reset automatically when the date changes. Daily reports are saved in History; journaling is optional.', ja: '日付が変わるとクエストは自動的にリセットされます。日次レポートは履歴に保存され、日記の記入は任意です。'},
        autoTitle: {id: 'AUTO DAY ACTIVE', en: 'AUTO DAY ACTIVE', ja: '自動日付更新：有効'}
    };
    const lang = statusLocale();
    return (dict[id]?.[lang] || dict[id]?.id || id).replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
}
function updateStatusLocaleNodes() {
    const description = document.getElementById('v6-auto-day-description');
    const pct = typeof getStreakThresholdPct === 'function' ? getStreakThresholdPct() : 80;
    if (description) description.textContent = statusText('autoDescription', {pct});
    const sub = document.getElementById('v6-auto-day-subtext');
    if (sub) sub.textContent = statusLocale() === 'id' ? 'Quest direset otomatis saat tanggal berubah. Laporan harian tersimpan di History; jurnal tetap opsional.' : statusText('autoSub');
    const title = document.getElementById('v6-auto-day-title');
    if (title) title.textContent = statusText('autoTitle');
}

function getDiscountedShopCost(baseCost) {
    const { chrShopDiscount } = getAttributePassives();
    return Math.max(5, Math.round(baseCost * (1 - chrShopDiscount)));
}


function ensureRpgExtendedState() {
    if (!gameState.penaltyQuest || typeof gameState.penaltyQuest !== 'object') {
        gameState.penaltyQuest = {
            active: false,
            progress: 0,
            targetCount: 2,
            rewardHp: 25,
            rewardGold: 15
        };
    } else {
        gameState.penaltyQuest.active = Boolean(gameState.penaltyQuest.active);
        gameState.penaltyQuest.progress = Math.max(0, Number(gameState.penaltyQuest.progress) || 0);
        gameState.penaltyQuest.targetCount = Math.max(1, Number(gameState.penaltyQuest.targetCount) || 2);
        gameState.penaltyQuest.rewardHp = Math.max(1, Number(gameState.penaltyQuest.rewardHp) || 25);
        gameState.penaltyQuest.rewardGold = Math.max(0, Number(gameState.penaltyQuest.rewardGold) || 15);
    }

    if (!gameState.dailyCombo || typeof gameState.dailyCombo !== 'object') {
        gameState.dailyCombo = {
            dateKey: getCurrentGameDateKey(),
            count: 0
        };
    } else {
        gameState.dailyCombo.count = Math.max(0, Number(gameState.dailyCombo.count) || 0);
    }
}

function assignPenaltyQuestOnDeath() {
    ensureRpgExtendedState();
    const maxHp = Math.max(50, Number(gameState.player.maxHp) || 100);
    const healAmt = Math.max(20, Math.round(maxHp * 0.25));
    gameState.penaltyQuest = {
        active: true,
        progress: 0,
        targetCount: 2,
        rewardHp: healAmt,
        rewardGold: 15
    };
}

function advancePenaltyQuestProgress(questId,dateKey=getCurrentGameDateKey()) {
    ensureRpgExtendedState();
    const pq = gameState.penaltyQuest;
    if (!pq.active) return null;

    // Retain old progress; only distinct dated clears can advance a new penalty.
    if(!Array.isArray(pq.creditedQuestKeys))pq.creditedQuestKeys=[];
    const key=JSON.stringify([dateKey,String(questId)]);
    if(pq.creditedQuestKeys.includes(key))return null;
    pq.creditedQuestKeys.push(key);
    pq.progress += 1;
    if (pq.progress >= pq.targetCount) {
        const rewardHp = pq.rewardHp;
        const rewardGold = pq.rewardGold;
        gameState.player.hp = Math.min(gameState.player.maxHp, (gameState.player.hp || 0) + rewardHp);
        gameState.player.gold = (gameState.player.gold || 0) + rewardGold;
        V8Core.recordGold(gameState,rewardGold);
        pq.active = false;
        pq.progress = 0;
        delete pq.creditedQuestKeys;
        return { completed: true, rewardHp, rewardGold };
    }
    return { completed: false, progress: pq.progress, targetCount: pq.targetCount };
}

function getDailyComboBonus() {
    ensureRpgExtendedState();
    const todayKey = getCurrentGameDateKey();
    const dc = gameState.dailyCombo;
    const count = (dc && dc.dateKey === todayKey) ? (dc.count || 0) : 0;

    if (count >= 6) return { count, mult: 0.25, label: `${count}x OVERDRIVE (+25% XP)` };
    if (count >= 4) return { count, mult: 0.15, label: `${count}x COMBO (+15% XP)` };
    if (count >= 2) return { count, mult: 0.08, label: `${count}x STREAK (+8% XP)` };
    return { count, mult: 0, label: '' };
}

function getPenaltyQuestBannerHtml() {
    ensureRpgExtendedState();
    const pq = gameState.penaltyQuest;
    if (!pq || !pq.active) return '';
    const cur = pq.progress || 0;
    const target = pq.targetCount || 2;
    return `
        <div style="margin-bottom: 0.75rem; padding: 0.65rem 0.8rem; border-radius: 0.75rem; background: rgba(225,29,72,0.16); border: 1px solid rgba(244,63,94,0.65); box-shadow: 0 0 12px rgba(244,63,94,0.2);">
            <div class="flex items-center justify-between gap-2">
                <span class="font-display" style="font-size: 0.78rem; font-weight: 800; color: #fda4af; letter-spacing: 0.04em;">⚠️ PENALTY ZONE AKTIF</span>
                <span class="font-display" style="font-size: 0.75rem; font-weight: 800; color: #fecdd3;">${cur}/${target} QUEST</span>
            </div>
            <p style="font-size: 11px; color: #ffe4e6; margin-top: 3px;">
                Selesaikan ${target} Daily Quest untuk keluar dari Penalty Zone, pulih hingga +${pq.rewardHp} HP & +${pq.rewardGold} Gold.
            </p>
        </div>
    `;
}

function renderPenaltyQuestBanner() {
    const el = document.getElementById('penalty-quest-banner');
    if (!el) return;
    el.innerHTML = getPenaltyQuestBannerHtml();
}

function renderDailyComboBadge() {
    const box = document.getElementById('daily-combo-badge');
    const lbl = document.getElementById('daily-combo-label');
    if (!box || !lbl) return;
    const combo = typeof getDailyComboBonus === 'function' ? getDailyComboBonus() : { count: 0, label: '' };
    if (combo.count >= 2 && combo.label) {
        box.style.display = 'flex';
        box.classList.remove('hidden');
        lbl.textContent = combo.label;
    } else {
        box.style.display = 'none';
        box.classList.add('hidden');
    }
}

function takeDamage(amount, suppressDeathModal = false, deferPersistence = false) {
    const rawDamage = Number(amount);
    if (!Number.isFinite(rawDamage) || rawDamage <= 0) {
        return { mitigatedDamage: 0, deathReport: null };
    }

    if (!deferPersistence) SoundFX.playDamage();
    syncPlayerMaxHp();
    ensureRpgExtendedState();

    const { wisDmgReduce } = getAttributePassives();
    const safeReduction = Math.min(0.9, Math.max(0, Number(wisDmgReduce) || 0));
    const mitigatedDamage = Math.max(1, Math.round(rawDamage * (1 - safeReduction)));
    const hpBeforeDamage = Math.max(0, Number(gameState.player.hp) || 0);
    gameState.player.hp = Math.max(0, hpBeforeDamage - mitigatedDamage);
    if (!deferPersistence) spawnFloatingReward(`⚠️ -${mitigatedDamage} HP!${mitigatedDamage < rawDamage ? ` (WIS menahan ${Math.round(rawDamage - mitigatedDamage)} HP)` : ''}`);

    let deathReport = null;
    if (gameState.player.hp <= 0) {
        const now = Date.now();
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
        const history = Array.isArray(gameState.player.deathHistory) ? gameState.player.deathHistory : [];
        const recentDeaths = history.map(Number).filter(ts => Number.isFinite(ts) && ts > now - sevenDaysMs && ts <= now);
        recentDeaths.push(now);
        gameState.player.deathHistory = recentDeaths;

        const deathCount7d = recentDeaths.length;
        const goldPenaltyRate = deathCount7d === 1 ? 0.10 : deathCount7d === 2 ? 0.20 : 0.30;
        const xpPenaltyRate = deathCount7d === 1 ? 0 : deathCount7d === 2 ? 0.05 : 0.10;
        const prevLevel = Math.max(1, Number(gameState.player.level) || 1);
        const prevXp = Math.max(0, Number(gameState.player.xp) || 0);
        const prevGold = Math.max(0, Number(gameState.player.gold) || 0);
        const prevStreak = Math.max(0, Number(gameState.player.streak) || 0);
        const lostGold = deathGoldLoss(prevGold, deathCount7d);
        const lostXp = Math.min(prevXp, Math.floor(prevXp * xpPenaltyRate));

        // Death never lowers the Hunter's level or rank: only current-level XP progress is reduced.
        gameState.player.gold = Math.max(0, prevGold - lostGold);
        gameState.player.xp = Math.max(0, prevXp - lostXp);
        // Death penalties affect Gold and XP only; the daily evaluation owns streak changes.

        const maxHp = Math.max(1, Number(gameState.player.maxHp) || 100);
        gameState.player.hp = Math.max(1, Math.round(maxHp * 0.30));
        const penaltyWasActive = Boolean(gameState.penaltyQuest && gameState.penaltyQuest.active);
        if (!penaltyWasActive) assignPenaltyQuestOnDeath();

        const penaltyHealAmt = Math.max(20, Math.round(maxHp * 0.25));
        const streakLost = 0;
        deathReport = {
            repeatKnockout: false,
            deathCount7d,
            goldPenaltyRate,
            goldPenaltyCap: deathCount7d===1?500:deathCount7d===2?1000:1500,
            xpPenaltyRate,
            lostGold,
            remainingGold: gameState.player.gold,
            prevGold,
            lostXp,
            remainingXp: gameState.player.xp,
            prevXp,
            level: prevLevel,
            prevLevel,
            newLevel: prevLevel,
            levelLost: 0,
            prevStreak,
            newStreak: gameState.player.streak,
            streakLost,
            revivedHp: gameState.player.hp,
            maxHp,
            penaltyQuestProgress: gameState.penaltyQuest.progress || 0,
            penaltyQuestTarget: gameState.penaltyQuest.targetCount || 2,
            penaltyQuestWasActive: penaltyWasActive,
            summaryText: `Kematian ke-${deathCount7d} dalam 7 hari. Gold -${lostGold} G, EXP -${Math.round(xpPenaltyRate * 100)}% (-${lostXp}), Rank dan Level tetap. ${streakLost ? `Streak berkurang ${streakLost} hari. ` : ''}Bangkit dengan ${gameState.player.hp}/${maxHp} HP.`
        };

        if (!suppressDeathModal) {
            showSystemModal(
                'YOU DIED // RESURRECTION',
                'Vitality mencapai 0. Sistem mencatat kematian dan menerapkan penalti bertahap.',
                deathReport
            );
        }
    }

    // Day rollover commits HP changes and the corresponding evaluation ledger
    // in ONE save. Never persist a penalty before recording its date.
    if (!deferPersistence) { saveState(); renderAll(); }
    return { mitigatedDamage, deathReport };
}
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

function renderStatus(questOnly=false) {
    const habitProgress=document.getElementById('r331-habit-progress');
    if(habitProgress){const q=gameState.quests.filter(q=>q.category==='Daily Quest'&&isQuestActiveOnDate(q,getCurrentGameDateKey()));const done=V8Core.sum(q);const pct=q.length?Math.round(done/q.length*100):0;document.getElementById('r331-habit-count').textContent=`${Number(done.toFixed(2))} / ${q.length}`;document.getElementById('r331-habit-percent').textContent=q.length?`${pct}%`:'—';habitProgress.value=pct;}

    const p = gameState.player;
    const reqXp = getRequiredXP(p.level);
    const rank = getPlayerRank(p.level);
    const mult = getStreakMultiplier();
    const balanceStatus = document.getElementById('progression-balance-status');
    if (balanceStatus) balanceStatus.textContent = statCurveVersion() === 2
        ? v6Text('Bonus EXP Daily aktif', 'Daily EXP bonus active', 'デイリーEXPボーナス有効')
        : v6Text('Balanced Stat mulai besok', 'Balanced Stat starts next day', 'バランス型能力値：翌日開始');

    const hudGoldEl = document.getElementById('header-gold');
    if (hudGoldEl) {
        const exactGold = Math.max(0, Math.floor(Number(p.gold) || 0));
        const compactGold = (amount) => {
            if (amount < 10000) return String(amount);
            const units = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
            const [divisor, symbol] = units.find(([value]) => amount >= value);
            const whole = amount / divisor;
            // Always round DOWN: never overstate the player's real Gold balance.
            const roundedDown = whole < 10 ? Math.floor(whole * 10) / 10 : Math.floor(whole);
            return String(roundedDown) + symbol;
        };
        hudGoldEl.textContent = compactGold(exactGold);
        const hudGoldPill = hudGoldEl.closest('.pill-gold');
        if (hudGoldPill) {
            hudGoldPill.title = 'Gold: ' + exactGold.toLocaleString();
            hudGoldPill.setAttribute('aria-label', 'Gold: ' + exactGold.toLocaleString());
        }
    }
    document.getElementById('header-streak').textContent = p.streak;
    document.getElementById('r3-score-streak').textContent = p.streak;
    document.getElementById('r3-score-shields').textContent = p.shields || 0;
    document.getElementById('r3-score-gold').textContent = Math.max(0, Math.floor(Number(p.gold) || 0)).toLocaleString(statusLocale());
    document.getElementById('r3-shop-gold').textContent = document.getElementById('r3-score-gold').textContent;
    const shieldWrap = document.getElementById('header-shield-wrap');
    const shieldCountEl = document.getElementById('header-shields');
    if (shieldWrap && shieldCountEl) {
        const shields = p.shields || 0;
        shieldCountEl.textContent = shields;
        if (shields > 0) shieldWrap.classList.remove('hidden');
        else shieldWrap.classList.add('hidden');
    }

    document.getElementById('player-name-display').textContent = p.name||v6Text("Nama Hunter","Hunter Name","ハンター名");
    const jobDisp = document.getElementById('player-job-display');
    if (jobDisp) jobDisp.textContent = p.job || 'Shadow Monarch';
    document.getElementById('player-level').textContent = p.level;

    const rankBadge = document.getElementById('player-rank-badge');
    rankBadge.textContent = rank.rankCode === 'NATIONAL' ? 'National' : rank.rankCode.replace('-RANK', '-Rank');
    rankBadge.dataset.fullRank = rank.title;
    rankBadge.title = rank.title;
    rankBadge.setAttribute('aria-label', rank.title);
    rankBadge.style.cssText = `font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 2px 8px; border-radius: 4px; cursor: pointer; ${rank.style}`;
    // Rank frames are earned immediately on rank-up, not bought with Crystals.
    // Reconcile entitlements only when Rank actually changed; the operation is idempotent.
    if (window.V7Raid && typeof window.V7Raid.syncRankFrames === 'function') {
        const granted = window.V7Raid.syncRankFrames();
        if (granted) {
            if (typeof window.V7Raid.applyCosmetics === 'function') window.V7Raid.applyCosmetics();
            if (typeof window.V7Raid.renderAppearance === 'function') window.V7Raid.renderAppearance();
        }
    }


    if(questOnly)return;
    const rankNextLabel = document.getElementById('rank-next-label');
    const rankTargetLvl = document.getElementById('rank-target-lvl');
    const rankProgBar = document.getElementById('rank-progress-bar');
    if (rankNextLabel && rankTargetLvl && rankProgBar) {
        if (rank.next) {
            const lvlPct = Math.min(1, p.level / Math.max(1, rank.next.minLevel));
            const statPct = Math.min(1, rank.avgStat / Math.max(1, rank.next.minAvgStat));
            const pctRank = Math.min(99, Math.max(8, Math.round(((lvlPct + statPct) / 2) * 100)));
            rankNextLabel.textContent = v6Text('Rank berikutnya', 'Next rank', '次のランク') + ' · ' + (rank.next.rankCode === 'NATIONAL' ? 'National' : rank.next.rankCode.replace('-RANK', ''));
            rankNextLabel.title = statusText('rankNext', {rank:rank.next.rankCode, level:rank.next.minLevel, stat:rank.next.minAvgStat});
            rankTargetLvl.textContent = `Lv. ${p.level}/${rank.next.minLevel} · Stat ${rank.avgStat}/${rank.next.minAvgStat}`;
            rankProgBar.style.width = `${pctRank}%`;
        } else {
            rankNextLabel.textContent = statusText('rankMax');
            rankNextLabel.removeAttribute('title');
            rankTargetLvl.textContent = `Lv.${p.level} • Avg Stat ${rank.avgStat}`;
            rankProgBar.style.width = '100%';
        }
    }

    const multBadge = document.getElementById('xp-multiplier-badge');
    if (mult > 1) {
        multBadge.textContent = `${mult}x XP`;
        multBadge.classList.remove('hidden');
    } else {
        multBadge.classList.add('hidden');
    }

    const hpCond = getHpCondition();
    const hpPct = Math.min(100, Math.round((p.hp / p.maxHp) * 100));
    document.getElementById('hp-text').textContent = `${p.hp} / ${p.maxHp}`;
    document.getElementById('hp-bar').style.width = `${hpPct}%`;
    const hpCondBadge = document.getElementById('hp-condition-badge');
    if (hpCondBadge) {
        hpCondBadge.textContent = hpCond.label;
        hpCondBadge.style.cssText = `font-size: 9px; font-weight: 700; padding: 1px 6px; border-radius: 4px; ${hpCond.style}`;
    }

    const xpPct = Math.min(100, Math.round((p.xp / reqXp) * 100));
    document.getElementById('xp-text').textContent = `${p.xp} / ${reqXp} XP`;
    document.getElementById('xp-bar').style.width = `${xpPct}%`;

    const maxCurrentStat = Math.max(p.stats.STR, p.stats.INT, p.stats.WIS, p.stats.CHR);
    const tierInfo = getStatTierInfo(maxCurrentStat, rank);
    const scaleBadge = document.getElementById('stat-scale-badge');
    if (scaleBadge) {
        scaleBadge.textContent = tierInfo.tier;
    }

    if (!p.statXp) p.statXp = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
    ['STR', 'INT', 'WIS', 'CHR'].forEach(stat => {
        const lvl = p.stats[stat] || 1;
        const curStatXp = p.statXp[stat] || 0;
        const reqStatXp = getRequiredStatXP(lvl);
        const isMax = lvl >= MAX_STAT_LEVEL;
        const barPct = isMax ? 100 : Math.min(100, Math.round((curStatXp / reqStatXp) * 100));
        document.getElementById(`stat-${stat}-val`).textContent = `Lv.${lvl}`;
        const xpLbl = document.getElementById(`stat-${stat}-xp`);
        if (xpLbl) xpLbl.textContent = isMax ? 'MAX LEVEL' : `${curStatXp} / ${reqStatXp} XP`;
        document.getElementById(`stat-${stat}-bar`).style.width = `${barPct}%`;
    });

    const passives = getAttributePassives();
    const pStrEl = document.getElementById('perk-STR-text');
    const pIntEl = document.getElementById('perk-INT-text');
    const pWisEl = document.getElementById('perk-WIS-text');
    const pChrEl = document.getElementById('perk-CHR-text');
    if (pStrEl) pStrEl.textContent = statusText('passiveStr', {value: passives.bonusMaxHp});
    if (pIntEl) pIntEl.textContent = statusText('passiveInt', {value: (passives.intXpBonus * 100).toFixed(1)});
    if (pWisEl) pWisEl.textContent = statusText('passiveWis', {value: (passives.wisDmgReduce * 100).toFixed(1)});
    if (pChrEl) pChrEl.textContent = statusText('passiveChr', {value: (passives.chrShopDiscount * 100).toFixed(0)});

    renderPlayerPortrait();
    updateRadarChart(p.stats, tierInfo.cap);
    renderAnalyticsMetrics();
    if (window.V7Growth) {
        try { window.V7Growth.render(); } catch (growthError) { console.warn('Growth card render:', growthError); }
    }

    const activeTitle = getActiveTitleObj();
    const unlockedCount = TITLES_CATALOG.filter(t => t.checkUnlocked(gameState)).length;
    const titleNameEl = document.getElementById('active-title-name');
    const unlockedCountEl = document.getElementById('unlocked-titles-count');
    const totalTitlesEl = document.getElementById('total-titles-count');
    if (titleNameEl) titleNameEl.textContent = activeTitle.name;
    if (unlockedCountEl) unlockedCountEl.textContent = unlockedCount;
    if (totalTitlesEl) totalTitlesEl.textContent = TITLES_CATALOG.length;
}

let currentRadarMode = 'ALL';

function setRadarChartMode(mode) {
    SoundFX.playClick();
    currentRadarMode = mode;
    const btnAll = document.getElementById('radar-toggle-all');
    const btn7d = document.getElementById('radar-toggle-7d');
    if (btnAll && btn7d) {
        btnAll.setAttribute('aria-pressed', String(mode === 'ALL'));
        btn7d.setAttribute('aria-pressed', String(mode !== 'ALL'));
        if (mode === 'ALL') {
            btnAll.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: rgba(6,182,212,0.25); color: #67e8f9; border: 1px solid rgba(34,211,238,0.5);';
            btn7d.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: transparent; color: #94a3b8; border: 1px solid transparent;';
        } else {
            btn7d.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: rgba(168,85,247,0.25); color: #e9d5ff; border: 1px solid rgba(192,132,252,0.55);';
            btnAll.style.cssText = 'font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 0.4rem; background: transparent; color: #94a3b8; border: 1px solid transparent;';
        }
    }
    const maxCurrentStat = Math.max(gameState.player.stats.STR, gameState.player.stats.INT, gameState.player.stats.WIS, gameState.player.stats.CHR);
    const tierInfo = getStatTierInfo(maxCurrentStat);
    updateRadarChart(gameState.player.stats, tierInfo.cap);
}

function getLast7DaysStatActivity() {
    const counts = { STR: 0, INT: 0, WIS: 0, CHR: 0 };
    const baseDate = parseDateKey(getCurrentGameDateKey());
    const validDates = new Set();
    for (let i = 0; i < 7; i++) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() - i);
        validDates.add(formatDateKey(d));
    }
    const logs = [...validDates].flatMap(day=>V84History.onDate(gameState,'logs',day));
    logs.forEach(l => {
        if (validDates.has(l.dateStr) && l.stat && counts[l.stat] !== undefined) {
            counts[l.stat] += 1;
        }
    });
    return counts;
}

function updateRadarChart(stats, dynamicCap = 100) {
    const poly = document.getElementById('radar-data-poly');
    if (!poly) return;
    const cx = 120, cy = 92, maxR = 62;
    const subEl = document.getElementById('radar-mode-subtitle');

    let rSTR, rINT, rWIS, rCHR;
    if (currentRadarMode === '7D') {
        const counts = getLast7DaysStatActivity();
        const peak = Math.max(5, counts.STR, counts.INT, counts.WIS, counts.CHR);
        const norm7 = (v) => Math.min(1, Math.max(0.15, v / peak));
        rSTR = norm7(counts.STR) * maxR;
        rINT = norm7(counts.INT) * maxR;
        rWIS = norm7(counts.WIS) * maxR;
        rCHR = norm7(counts.CHR) * maxR;
        poly.setAttribute('fill', 'rgba(168, 85, 247, 0.26)');
        poly.setAttribute('stroke', '#c084fc');
        if (subEl) subEl.textContent = statusText('radar7d', {str: counts.STR, int: counts.INT, wis: counts.WIS, chr: counts.CHR});
    } else {
        const maxVal = dynamicCap;
        const norm = (v) => Math.min(1, Math.max(0.15, v / maxVal));
        rSTR = norm(stats.STR) * maxR;
        rINT = norm(stats.INT) * maxR;
        rWIS = norm(stats.WIS) * maxR;
        rCHR = norm(stats.CHR) * maxR;
        poly.setAttribute('fill', 'rgba(0, 240, 255, 0.24)');
        poly.setAttribute('stroke', '#00f0ff');
        if (subEl) subEl.textContent = statusText('radarAll');
    }

    const pSTR = `${cx},${(cy - rSTR).toFixed(1)}`;
    const pINT = `${(cx + rINT).toFixed(1)},${cy}`;
    const pWIS = `${cx},${(cy + rWIS).toFixed(1)}`;
    const pCHR = `${(cx - rCHR).toFixed(1)},${cy}`;

    poly.setAttribute('points', `${pSTR} ${pINT} ${pWIS} ${pCHR}`);
    document.getElementById('node-STR').setAttribute('cy', (cy - rSTR).toFixed(1));
    document.getElementById('node-INT').setAttribute('cx', (cx + rINT).toFixed(1));
    document.getElementById('node-WIS').setAttribute('cy', (cy + rWIS).toFixed(1));
    document.getElementById('node-CHR').setAttribute('cx', (cx - rCHR).toFixed(1));
}

function renderAnalyticsMetrics() {
    const p = gameState.player;
    if ((p.streak || 0) > (p.longestStreak || 0)) {
        p.longestStreak = p.streak;
    }
    const longestEl = document.getElementById('metric-longest-streak');
    if (longestEl) {
        const longest = p.longestStreak || p.streak || 0;
        longestEl.textContent = v6Text(`${longest} hari`, `${longest} ${longest === 1 ? 'day' : 'days'}`, `${longest}日`);
    }

    const totalMins = typeof p.dungeonMinutesTotal === 'number'
        ? p.dungeonMinutesTotal
        : ((p.dungeonClears || 0) * 25);
    const hoursEl = document.getElementById('metric-dungeon-hours');
    if (hoursEl) hoursEl.textContent = v97Duration(totalMins);

    const rateEl = document.getElementById('metric-weekly-rate');
    if (rateEl) {
        const dailyQuests = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, getCurrentGameDateKey()));
        const baseDate=parseDateKey(getCurrentGameDateKey());
        const monday=new Date(baseDate);monday.setDate(baseDate.getDate()-((baseDate.getDay()+6)%7));
        let done=V8Core.sum(dailyQuests),total=dailyQuests.length;
        for(const [key,e] of Object.entries(gameState.history?.evaluations||{})){
            if(key>=formatDateKey(monday)&&key<getCurrentGameDateKey()&&Number.isInteger(e.totalDaily)&&e.totalDaily>=0&&Number.isInteger(e.doneCount)&&e.doneCount>=0&&e.doneCount<=e.totalDaily){total+=e.totalDaily;done+=V8Core.evaluationCredit(e);}
        }
        rateEl.textContent=total?`${Math.round(done/total*100)}%`:'—';
    }
}

function renderPlayerPortrait() {
    const container = document.getElementById('player-portrait-render');
    if (!container || typeof gameState === 'undefined' || !gameState.player) return;

    const p = gameState.player;
    if (window.R3Evolution?.portrait(container,p)) return;
    if (p.avatarType === 'custom' && p.avatarCustomDataUrl) {
        container.innerHTML = `<img src="${p.avatarCustomDataUrl}" alt="Hunter Avatar" style="width: 100%; height: 100%; object-fit: cover;">`;
    } else {
        const found = CYBER_AVATARS_CATALOG.find(a => a.id === p.avatarId) || CYBER_AVATARS_CATALOG[0];
        container.innerHTML = found ? found.svg : '';
    }
}

function openAvatarModal() {
    SoundFX.playClick();
    const grid = document.getElementById('avatar-preset-grid');
    if (grid) {
        const p = gameState.player;
        grid.innerHTML = CYBER_AVATARS_CATALOG.map(av => {
            const isSelected = p.avatarType === 'svg' && p.avatarId === av.id;
            return `
                <button type="button" onclick="selectCyberAvatar('${av.id}')" style="padding: 0.45rem; border-radius: 0.75rem; background: ${isSelected ? 'rgba(6,182,212,0.22)' : 'rgba(15,23,42,0.85)'}; border: 1.5px solid ${isSelected ? '#22d3ee' : '#334155'}; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer;">
                    <div style="width: 3.1rem; height: 3.1rem; border-radius: 0.6rem; overflow: hidden; border: 1px solid rgba(255,255,255,0.12);">${av.svg}</div>
                    <span class="font-display truncate" style="font-size: 9px; font-weight: 700; color: ${isSelected ? '#67e8f9' : '#cbd5e1'}; max-width: 100%;">${av.name}</span>
                </button>
            `;
        }).join('');
    }
    window.R3Evolution?.open();
    openModal('modal-avatar-picker');
}

function selectCyberAvatar(avatarId) {
    const foundAv = CYBER_AVATARS_CATALOG.find(a => a.id === avatarId);
    if(!foundAv) return;
    const before = {...gameState.player};
    gameState.player.avatarType = 'svg';
    gameState.player.avatarId = avatarId;
    if (foundAv) {
        gameState.player.job = foundAv.name;
    }
    if(saveState()!==true){Object.assign(gameState.player,before);window.R3Evolution?.error();return;}
    SoundFX.playQuestComplete();
    renderStatus();
    window.R3Evolution?.refreshClassic();
    spawnFloatingReward(`🎭 Avatar & Job: ${foundAv.name}!`);
}

function handleAvatarFileUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const SIZE = 160;
            canvas.width = SIZE;
            canvas.height = SIZE;
            const ctx = canvas.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, SIZE, SIZE);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
            gameState.player.avatarType = 'custom';
            gameState.player.avatarCustomDataUrl = compressedDataUrl;
            SoundFX.playQuestComplete();
            saveState();
            renderPlayerPortrait();
            closeModal('modal-avatar-picker');
            spawnFloatingReward('📸 Foto Hunter Berhasil Diunggah & Dikompres!');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
}

function renderHistory() {
    const heatmapEl = document.getElementById('habit-heatmap');
    const logListEl = document.getElementById('history-log-list');
    const totalBadgeEl = document.getElementById('total-completed-badge');
    const datePickerEl = document.getElementById('custom-date-picker');
    const dateLabelEl = document.getElementById('active-date-label');
    const logTitleEl = document.getElementById('history-log-title');
    const toggleAllBtn = document.getElementById('btn-toggle-all-logs');
    if (!heatmapEl || !logListEl) return;

    const activeDateStr = gameState.selectedHistoryDate || getCurrentGameDateKey();
    const todayStr = formatDateKey(new Date());
    const dailyCounts = gameState.history?.dailyCounts || {};
    const rawLogs = showAllHistoryLogs ? V84History.records(gameState,'logs',v84HistoryMonth||undefined) : V84History.onDate(gameState,'logs',activeDateStr);
    const logs = window.V86Treasury ? V86Treasury.filterHistory(rawLogs) : rawLogs;

    if (datePickerEl) datePickerEl.value = activeDateStr;
    if (dateLabelEl) {
        dateLabelEl.textContent = activeDateStr === todayStr 
            ? `${formatReadableDate(activeDateStr)} (${statusText('today')})` 
            : formatReadableDate(activeDateStr);
    }

    const totalDone = Object.values(dailyCounts).reduce((acc, val) => acc + (Number(val) || 0), 0);
    totalBadgeEl.textContent = statusText('completed', {count:totalDone});

    heatmapEl.innerHTML = '';
    const baseDate = parseDateKey(activeDateStr);
    const dayFmt = new Intl.DateTimeFormat(historyDateLocale(), {weekday: 'short'});

    for (let i = 13; i >= 0; i--) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() - i);
        const key = formatDateKey(d);
        const count = dailyCounts[key] || 0;
        const isSelected = key === activeDateStr;

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.onclick = () => selectHistoryDate(key);
        cell.dataset.activity = count >= 4 ? '4' : count >= 2 ? '2' : count ? '1' : '0';
        cell.setAttribute('aria-pressed', String(isSelected));
        const missionsText = typeof v6Text === 'function' ? v6Text('misi selesai', 'missions completed', 'クエスト完了') : 'misi selesai';
        cell.title = `${formatReadableDate(key)}: ${count} ${missionsText}`;
        cell.innerHTML = `
            <span class="font-display" style="font-size: 9px; text-transform: uppercase; opacity: 0.85;">${dayFmt.format(d)}</span>
            <span class="font-display" style="font-size: 0.75rem; font-weight: 700; line-height: 1.2;">${d.getDate()}</span>
            <span style="font-size: 9px; font-weight: 700; margin-top: 2px;">${count > 0 ? count + 'x' : '-'}</span>
        `;
        heatmapEl.appendChild(cell);
    }

    const pageSize=50;
    v84HistoryPage=Math.min(v84HistoryPage,Math.max(0,Math.ceil(logs.length/pageSize)-1));
    const displayedLogs = showAllHistoryLogs ? logs.slice(v84HistoryPage*pageSize,(v84HistoryPage+1)*pageSize) : logs;
    let archiveControls=document.getElementById('v84-history-controls');
    if(!archiveControls){archiveControls=document.createElement('div');archiveControls.id='v84-history-controls';archiveControls.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0;font-size:12px;';logListEl.before(archiveControls);}
    archiveControls.hidden=!showAllHistoryLogs;
    archiveControls.style.display=showAllHistoryLogs?'flex':'none';archiveControls.replaceChildren();
    if(showAllHistoryLogs){
        const select=document.createElement('select');select.style.cssText='max-width:100%;background:var(--bg-slate-900);color:var(--cyan-400);border:1px solid #334155;border-radius:6px;padding:6px;';
        select.setAttribute('aria-label',v6Text('Bulan arsip','Archive month','記録月'));
        const months=new Set(V84History.listMonths(gameState));
        try{for(const d of Object.keys(JSON.parse(localStorage.getItem('system_rpg_v6_journal')||'{}')))if(/^\d{4}-\d{2}-\d{2}$/.test(d))months.add(d.slice(0,7));}catch(_){}
        for(const m of ['',...[...months].sort().reverse()]){const o=document.createElement('option');o.value=m;o.textContent=m||v6Text('Semua bulan','All months','全期間');select.append(o);}select.value=v84HistoryMonth;
        select.onchange=()=>{SoundFX.playClick();v84HistoryMonth=select.value;v84HistoryPage=0;renderHistory();};archiveControls.append(select);
        const pages=Math.max(1,Math.ceil(logs.length/pageSize));
        for(const dir of [-1,1]){const b=document.createElement('button');b.type='button';b.textContent=dir<0?'‹':'›';b.style.cssText='min-width:44px;min-height:36px;border:1px solid #334155;border-radius:6px;';b.disabled=dir<0?v84HistoryPage===0:v84HistoryPage>=pages-1;b.setAttribute('aria-label',dir<0?v6Text('Sebelumnya','Previous','前へ'):v6Text('Berikutnya','Next','次へ'));b.onclick=()=>{SoundFX.playClick();v84HistoryPage+=dir;renderHistory();};archiveControls.append(b);}
        const label=document.createElement('span');label.textContent=`${v84HistoryPage+1}/${pages}`;archiveControls.append(label);
    }

    if(window.V86Treasury) V86Treasury.historyControls(logListEl);
    if (logTitleEl) {
        logTitleEl.textContent = showAllHistoryLogs 
            ? statusText('allHistory', {count:logs.length}) 
            : statusText('dateHistory', {date:activeDateStr, count:displayedLogs.length});
    }
    if (toggleAllBtn) {
        toggleAllBtn.textContent = showAllHistoryLogs ? statusText('filterDate') : statusText('viewAll');
    }

    logListEl.innerHTML = '';
    const journals = (gameState.history?.journals || []).filter(j => (!window.V86Treasury || V86Treasury.showJournal(j)) && (showAllHistoryLogs ? (!v84HistoryMonth || String(j.dateStr).startsWith(v84HistoryMonth)) : j.dateStr === activeDateStr));
    if (!window.V86Treasury && displayedLogs.length === 0 && journals.length === 0 && !Object.keys((()=>{try{return JSON.parse(localStorage.getItem("system_rpg_v6_journal")||"{}")}catch(_){return {}}})()).some(day => showAllHistoryLogs ? (!v84HistoryMonth || day.startsWith(v84HistoryMonth)) : day === activeDateStr)) {
        logListEl.innerHTML = `<p style="font-size: 0.75rem; color: #64748b; text-align: center; padding: 0.75rem 0;">${statusText('noQuests', {date:activeDateStr})}</p>`;
        return;
    }

    journals.forEach(j => {
        const jCard = document.createElement('div');
        jCard.style.cssText = 'background: rgba(88,28,135,0.22); border: 1px solid rgba(168,85,247,0.45); border-radius: 0.75rem; padding: 0.55rem 0.75rem; margin-bottom: 0.375rem;';
        jCard.innerHTML = `
            <div class="flex items-center justify-between" style="font-size: 10px; color: #d8b4fe; margin-bottom: 3px;">
                <span class="font-display" style="font-weight: 700;">📜 AWAKENING JOURNAL (${j.dateStr})</span>
                <span class="font-display" style="color: #34d399; font-weight: 700;">+15 WIS</span>
            </div>
            ${j.gratitude ? `<p style="font-size: 11px; color: #f1f5f9;">✨ Syukur: ${escapeHtml(j.gratitude)}</p>` : ''}
            ${j.improve ? `<p style="font-size: 11px; color: #cbd5e1; margin-top: 2px;">🎯 Besok: ${escapeHtml(j.improve)}</p>` : ''}
        `;
        logListEl.appendChild(jCard);
    });

    // Full Hunter Journal is independent of the short Habit Tracker journal.
    // Read-only here: browsing history must never change the active game day.
    try {
        const hunterEntries = JSON.parse(localStorage.getItem('system_rpg_v6_journal') || '{}');
        const selectedEntries = Object.entries(hunterEntries)
            .filter(([day,j]) => (!window.V86Treasury || V86Treasury.showJournal(j)) && (showAllHistoryLogs ? (!v84HistoryMonth || day.startsWith(v84HistoryMonth)) : day === activeDateStr))
            .sort(([a],[b]) => b.localeCompare(a));
        const lang = typeof v6UiLang === 'function' ? v6UiLang() : 'id';
        const translations = {
            id: ['📓 HUNTER JOURNAL', 'Hal baik hari ini', 'Refleksi singkat', 'Harapan besok', 'Catatan lama', 'Buka jurnal lengkap'],
            en: ['📓 HUNTER JOURNAL', 'Good things today', 'Short reflection', 'Tomorrow’s intention', 'Older notes', 'Open full journal'],
            ja: ['📓 ハンター日記', '今日のよかったこと', '短い振り返り', '明日の目標', '以前の記録', '日記をすべて開く']
        };
        const t = translations[lang] || translations.id;
        selectedEntries.forEach(([day, j]) => {
            const card = document.createElement('div');
            card.style.cssText = 'background:rgba(8,47,73,.38);border:1px solid rgba(34,211,238,.4);border-radius:.75rem;padding:.75rem;margin-bottom:.5rem;overflow-wrap:anywhere';
            const mood = {'Very Happy':'🤩','Happy':'😊','Neutral':'😐','Sad':'😔','Stressed':'😣'}[j.mood] || '📖';
            const lines = [[lang==='ja'?'タイトル':lang==='en'?'Title':'Judul',j.title],[lang==='ja'?'自由記述':lang==='en'?'Free writing':'Tulisan bebas',j.body],[t[1],j.good],[t[2],j.improve],[t[3],j.tomorrow],['Activities',j.activities],['Achievements',j.achievements]]
                .filter(([,value]) => value && String(value).trim());
            const heading = document.createElement('div');
            heading.style.cssText='color:#67e8f9;font-size:12px;font-weight:700;margin-bottom:8px';
            heading.textContent=`${mood} ${t[0]} · ${day}`;
            card.appendChild(heading);
            lines.forEach(([label,value])=>{
                const labelNode=document.createElement('div');labelNode.style.cssText='color:#c4b5fd;font-size:11px;font-weight:700;margin-top:8px';labelNode.textContent=label;
                const contentNode=document.createElement('p');contentNode.style.cssText='color:#e2e8f0;font-size:12px;line-height:1.65;white-space:pre-wrap;margin:3px 0';contentNode.textContent=String(value);
                card.append(labelNode,contentNode);
            });
            const open=document.createElement('button');open.type='button';open.textContent=t[5]+' →';
            open.style.cssText='margin-top:10px;color:#67e8f9;font-size:12px;text-decoration:underline';
            open.onclick=()=>{if(typeof V6!=='undefined'&&V6.openJournalAt)V6.openJournalAt(day);};
            card.appendChild(open);logListEl.appendChild(card);
        });
    } catch (error) { console.warn('Journal history could not be loaded',error); }

    displayedLogs.forEach(item => {
        const row = document.createElement('div');
        row.style.cssText = 'background: rgba(15,23,42,0.75); border: 1px solid rgba(30,41,59,0.9); border-radius: 0.75rem; padding: 0.5rem 0.75rem;';
        row.className = 'flex items-center justify-between gap-2';
        row.innerHTML = `
            <div class="min-w-0 flex-1">
                <p class="truncate" style="font-size: 0.75rem; font-weight: 500; color: #e2e8f0;">${escapeHtml(item.title)}</p>
                <div class="flex items-center gap-2" style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">
                    <span class="font-display" style="color: var(--cyan-400); font-weight: 700;">${item.type}</span>
                    <span>•</span>
                    <span>${item.dateStr}</span>
                </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <div class="text-right font-display" style="font-weight: 700; font-size: 11px;">
                    <span style="color: var(--cyan-400); display: block;">+${item.xp} XP</span>
                    <span style="color: var(--purple-400); font-size: 10px;">+${item.stat}</span>
                </div>

            </div>
        `;
        logListEl.appendChild(row);
    });
    if(window.V86Treasury) V86Treasury.appendHistory(logListEl,activeDateStr,showAllHistoryLogs,v84HistoryMonth);
    // History analytics is display-only; no Quest or reward settlement here.
    if (window.V7Chronicle) window.V7Chronicle.render();
}

function deleteHistoryLog(logId) { /* Activity records are read-only in V8.6. */ }

function handleDateChange(newDateStr) {
    if (!newDateStr) return;
    selectHistoryDate(newDateStr);
}

function selectHistoryDate(dateStr) {
    SoundFX.playClick();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
    gameState.selectedHistoryDate = dateStr;
    showAllHistoryLogs = false;
    v84HistoryPage=0;
    saveState();
    renderHistory();
    spawnFloatingReward(`📅 Tanggal Sistem: ${formatReadableDate(dateStr)}`);
}

function resetToTodayDate() {
    const todayStr = formatDateKey(new Date());
    selectHistoryDate(todayStr);
}

function toggleShowAllLogs() {
    SoundFX.playClick();
    showAllHistoryLogs = !showAllHistoryLogs;
    v84HistoryMonth = '';v84HistoryPage=0;
    renderHistory();
}

window.addEventListener('system-language-changed',localizeQuestSearch);
// Android WebView: stop native page scrolling only after long-press has activated.
document.addEventListener('touchmove', event => {
    if (questSort.active && event.cancelable) event.preventDefault();
}, {passive:false, capture:true});
document.addEventListener('pointermove',questSortMove,{passive:false});
document.addEventListener('pointerup',questSortFinish);
document.addEventListener('pointercancel',()=>questSortAbort(true));
window.addEventListener('blur',()=>questSortAbort(true));
document.addEventListener('click',event=>{
    if (Date.now()<questSort.suppressUntil && event.target.closest('#quest-list')) {
        event.preventDefault();event.stopImmediatePropagation();
    }
},true);


// ==========================================
// 6. QUEST ACTIONS & SHOP FORM + GACHA CHEST
// ==========================================
// ==========================================
// 7. DUNGEON FOCUS TIMER + AMBIENT + WAKE LOCK
// ==========================================
let dungeonTotalSec = 1500;
let dungeonRemainingSec = 1500;
let dungeonEndTimeMs = 0;
let dungeonRewardXp = 100;
let dungeonRewardGold = 80;
let dungeonInterval = null;
let isDungeonRunning = false;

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

// V8.8: deadline and reward metadata travel with the active save.
let dungeonSettling=false;
function dungeonNotice(msg){spawnFloatingReward(msg);}
function nativeDungeonStart(session){
    try{
        const bridge=window.AndroidBackground;
        const silent=!!SoundFX.muted;
        const ok=bridge?.startDungeon(JSON.stringify({...session,lang:getReminderLang(),silent}));
        if(ok===false)dungeonNotice(v6Text('Notifikasi tidak tersedia; timer tetap berjalan.','Notification unavailable; timer still runs.','通知は利用できませんがタイマーは動作します。'));
        else if(!silent&&bridge?.dungeonAlertStatus?.()==='silent')dungeonNotice(v6Text('Bunyi selesai dibisukan di pengaturan notifikasi Android.','Completion sound is muted in Android notification settings.','Androidの通知設定で完了音が消音されています。'));
    }catch(e){console.warn(e);}
}
function nativeDungeonStop(id,cleared,foreground=false){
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
    if(foreground&&['web','foreground','silent','missing','unavailable','native'].includes(outcome)){
        window.RPGStability.playDungeonCompletion(session.id);
    }
}
function dungeonTick(){if(!isDungeonRunning||dungeonSettling)return;dungeonRemainingSec=Math.max(0,Math.ceil((dungeonEndTimeMs-Date.now())/1000));updateDungeonTimerUI();if(dungeonRemainingSec===0&&!document.hidden)completeDungeon();}
function activateDungeonSession(session,restore=false){
    dungeonTotalSec=session.seconds;dungeonRewardXp=session.xp;dungeonRewardGold=session.gold;dungeonEndTimeMs=session.end;isDungeonRunning=true;
    const linked=document.getElementById('dungeon-linked-quest');if(linked)linked.value=session.questId||'';
    document.getElementById('dungeon-mode-selector').classList.add('hidden');document.getElementById('btn-start-dungeon').classList.add('hidden');document.getElementById('btn-abort-dungeon').classList.remove('hidden');
    const label=document.getElementById('dungeon-status-label');label.textContent=v6Text('FOKUS BERLANGSUNG','FOCUS IN PROGRESS','集中セッション中');label.style.color='#22d3ee';
    if(!restore){ScreenWakeManager.enable();if(SoundFX.ambientMode!=='none'&&!SoundFX.muted&&!lofiIsPlaying)SoundFX.startAmbient(SoundFX.ambientMode);}
    clearInterval(dungeonInterval);dungeonInterval=setInterval(dungeonTick,500);
    if(session.end>Date.now())nativeDungeonStart(session);dungeonTick();
}
function beginDungeonSession(){
    if(isDungeonRunning||gameState.v88Dungeon)return;
    settleDungeonLinkedQuest();
    if(gameState.v88DungeonLinkedPending){dungeonNotice(v6Text('Progres sesi sebelumnya belum tersimpan.','Previous session progress has not been saved.','前回のセッションの進行状況を保存できていません。'));return;}
    const session={id:'focus-'+Date.now()+'-'+Math.random().toString(36).slice(2),seconds:dungeonTotalSec,xp:dungeonRewardXp,gold:dungeonRewardGold,end:Date.now()+dungeonRemainingSec*1000,day:getCurrentGameDateKey(),questId:document.getElementById('dungeon-linked-quest')?.value||''};
    gameState.v88Dungeon=session;if(saveState()!==true){delete gameState.v88Dungeon;dungeonNotice(v6Text('Sesi tidak tersimpan.','Session could not be saved.','セッションを保存できません。'));return;}activateDungeonSession(session);void offerAndroidAlertSettings();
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
    const session=gameState.v88Dungeon;if(!isDungeonRunning||dungeonSettling||!session||Date.now()<session.end)return;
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
window.addEventListener('pageshow',()=>{restoreDungeonSession();dungeonTick();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){restoreDungeonSession();dungeonTick();}});
window.addEventListener('DOMContentLoaded',()=>setTimeout(restoreDungeonSession,350));

let isDungeonConfirmOpen = false;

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
// Proteksi tambahan jika pengguna mencoba menutup/refresh browser saat Dungeon berjalan
window.addEventListener('beforeunload', (e) => {
    if (isDungeonRunning) {
        e.preventDefault();
        e.returnValue = '';
    }
});

function resetDungeonUI() {
    dungeonRemainingSec = dungeonTotalSec;
    updateDungeonTimerUI();
    document.getElementById('dungeon-mode-selector').classList.remove('hidden');
    document.getElementById('btn-start-dungeon').classList.remove('hidden');
    document.getElementById('btn-abort-dungeon').classList.add('hidden');
    const label = document.getElementById('dungeon-status-label');
    label.textContent = 'GATE READY';
    label.style.color = '#c084fc';
}

// ==========================================
// 8. DAILY SIMULATION, TITLES & MODALS
// ==========================================
function openTitlesModal() {
    SoundFX.playClick();
    const listEl = document.getElementById('titles-list');
    listEl.innerHTML = '';

    TITLES_CATALOG.forEach(t => {
        const unlocked = t.checkUnlocked(gameState);
        const isActive = gameState.player.activeTitle === t.id;

        const card = document.createElement('div');
        card.style.cssText = `padding: 0.75rem; border-radius: 0.75rem; border: 1px solid ${isActive ? '#fbbf24' : (unlocked ? '#334155' : '#1e293b')}; background: ${isActive ? 'rgba(245,158,11,0.12)' : (unlocked ? 'rgba(15,23,42,0.85)' : 'rgba(2,6,23,0.6)')}; ${!unlocked ? 'opacity: 0.55;' : ''}`;
        card.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <div>
                    <div class="flex items-center gap-1-5">
                        <span style="font-size: 0.875rem;">${unlocked ? '👑' : '🔒'}</span>
                        <h4 class="font-display" style="font-size: 0.875rem; font-weight: 700; color: ${isActive ? '#fcd34d' : '#fff'};">${t.name}</h4>
                    </div>
                    <p style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${t.reqText}</p>
                    <p class="font-display" style="font-size: 10px; font-weight: 700; color: var(--cyan-400); margin-top: 4px;">${t.buffText}</p>
                </div>
                <button onclick="selectActiveTitle('${t.id}')" ${!unlocked || isActive ? 'disabled' : ''} class="font-display shrink-0"
                    style="padding: 6px 10px; border-radius: 0.5rem; font-size: 11px; font-weight: 700; ${isActive ? 'background: var(--amber-500); color: #020617;' : (unlocked ? 'background: var(--bg-slate-800); color: #67e8f9; border: 1px solid #334155;' : 'background: var(--bg-slate-900); color: #475569;')}">
                    ${isActive ? 'Aktif' : (unlocked ? 'Pakai' : 'Terkunci')}
                </button>
            </div>
        `;
        listEl.appendChild(card);
    });

    if (typeof applyAppLanguage === 'function') applyAppLanguage();
    openModal('modal-titles');
}

function selectActiveTitle(titleId) {
    const titleObj = TITLES_CATALOG.find(t => t.id === titleId);
    if (!titleObj || !titleObj.checkUnlocked(gameState)) return;
    SoundFX.playQuestComplete();
    gameState.player.activeTitle = titleId;
    saveState();
    renderStatus();
    openTitlesModal();
    spawnFloatingReward(`👑 Gelar Aktif: ${titleObj.name}`);
}

function cycleActiveTitle() {
    const unlockedList = TITLES_CATALOG.filter(t => t.checkUnlocked(gameState));
    if (unlockedList.length <= 1) {
        openTitlesModal();
        spawnFloatingReward('ℹ️ Selesaikan misi & streak untuk membuka Title baru!');
        return;
    }
    const currentIdx = unlockedList.findIndex(t => t.id === gameState.player.activeTitle);
    const nextIdx = (currentIdx + 1) % unlockedList.length;
    const nextTitle = unlockedList[nextIdx];

    SoundFX.playQuestComplete();
    gameState.player.activeTitle = nextTitle.id;
    saveState();
    renderStatus();
    spawnFloatingReward(`👑 Title: ${nextTitle.name} (${nextTitle.buffText})`);
}

function getDayAdvanceBlockedMessage() {
    const lang = (typeof gameState !== 'undefined' && gameState.language) ||
        localStorage.getItem('system_rpg_lang') || document.documentElement.lang || 'id';
    const messages = {
        id: 'Tanggal yang dipilih bukan hari aktif yang bisa dievaluasi. Pilih hari aktif; HP dan progres tetap aman.',
        en: 'The selected date is not the active day eligible for evaluation. Select the active day; your HP and progress remain safe.',
        ja: '選択した日付は評価できるアクティブな日付ではありません。アクティブな日付を選択してください。HPと進行状況は保持されます。'
    };
    return messages[String(lang).slice(0, 2)] || messages.id;
}

function canAdvancePastRealDate() {
    const key = getCurrentGameDateKey();
    return key === gameState.lastRealDate && !(gameState.history?.evaluations || {})[key];
}
function advanceEvaluatedDay() {
    spawnFloatingReward("Hari berganti otomatis mengikuti kalender."); return;
    const key = getCurrentGameDateKey();
    if (key !== gameState.lastRealDate || !(gameState.history?.evaluations || {})[key]) {
        spawnFloatingReward('Evaluasi hari aktif terlebih dahulu sebelum Next Day.'); return;
    }
    gameState.quests.forEach(q => {
        if (q.category === 'Daily Quest') {
            q.completed = false;
            if (q.trackingType === 'count') q.currentCount = 0;
            delete q.lastReward;
        }
    });
    const next = parseDateKey(key); next.setDate(next.getDate()+1);
    gameState.selectedDate = formatDateKey(next);
    gameState.lastRealDate = gameState.selectedDate;
    saveState(); renderAll();
    spawnFloatingReward('Hari game berikutnya dimulai!');
}

function simulateNextDay() {
    spawnFloatingReward("Hari berganti otomatis; lihat Daily Report di History."); return;
    SoundFX.playClick();
    if (!canAdvancePastRealDate()) {
        spawnFloatingReward(getDayAdvanceBlockedMessage());
        return;
    }
    const gEl = document.getElementById('journal-gratitude');
    const iEl = document.getElementById('journal-improve');
    if (gEl) gEl.value = '';
    if (iEl) iEl.value = '';
    openModal('modal-daily-journal');
}

function confirmJournalAndAdvance(saveJournal) {
    closeModal('modal-daily-journal');
    spawnFloatingReward(v6Text('Evaluasi berjalan otomatis saat hari berganti.','Evaluation runs automatically at day rollover.','日付変更時に自動評価します。'));return;
    const currentKey = getCurrentGameDateKey();
    // Re-check before any journal reward, quest reset, date change, or HP penalty.
    if (!canAdvancePastRealDate()) {
        spawnFloatingReward(getDayAdvanceBlockedMessage());
        return;
    }
    closeModal('modal-daily-journal');

    if (saveJournal) {
        const gratitude = (document.getElementById('journal-gratitude')?.value || '').trim();
        const improve = (document.getElementById('journal-improve')?.value || '').trim();
        if (gratitude || improve) {
            if (!gameState.history.journals) gameState.history.journals = [];
            gameState.history.journals.unshift({ dateStr: currentKey, gratitude, improve });
            addRewards(10, 5, 'WIS', 15, true);
            spawnFloatingReward('📜 Jurnal Tersimpan: +15 WIS XP & +10 XP!');
        }
    }

    const dailyQuests = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, getCurrentGameDateKey()));
    const doneCount = V8Core.sum(dailyQuests);
    const totalDaily = dailyQuests.length;
    const ratio = totalDaily > 0 ? (doneCount / totalDaily) : 1;
    const pct = Math.round(ratio * 100);

    // Snapshot recorded before effects, preventing duplicate evaluation.
    if (!gameState.history.evaluations) gameState.history.evaluations = {};
    gameState.history.evaluations[currentKey] = {dateStr:currentKey, doneCount:dailyQuests.filter(q=>V8Core.credit(q)===1).length, weightedDone:doneCount, totalDaily, pct, evaluatedAt:new Date().toISOString()};
    const nextDateKey = currentKey; // Keep game date until explicit Next Day.

    syncPlayerMaxHp();
    const tier = evaluateDailyTier(ratio, gameState.player.maxHp);

   if (tier.rawDamage > 0) {
        let streakStatusText = '';
        let streakIcon = '🔥';
        if (tier.resetStreak) {
            if (v97CanUseFreeze(currentKey)) {
                gameState.player.shields -= 1; v97FreezeLog('uses',currentKey); gameState.history.evaluations[currentKey].streakStatus='protected';
                streakStatusText = `Ditahan Shield (${gameState.player.streak} hr • Sisa: ${gameState.player.shields})`;
                streakIcon = '🛡️';
            } else {
                const oldStreak = gameState.player.streak;
                gameState.player.streak = 0;
                gameState.lastStreakDate = null;
                streakStatusText = oldStreak > 0 ? `${oldStreak} → 0 Hari (Reset)` : '0 Hari';
                streakIcon = '💔';
            }
        } else {
            streakStatusText = `${gameState.player.streak} Hari (Aman ≥${getStreakThresholdPct()}%)`;
        }

        const damageResult = takeDamage(tier.rawDamage, true);
        const actualDmg = damageResult.mitigatedDamage;

        if (damageResult.deathReport) {
            showSystemModal(
                `YOU DIED // ${tier.rank.toUpperCase()}`,
                `Progres Daily Quest (${currentKey}) hanya ${pct}% (${doneCount}/${totalDaily}). Penalti -${actualDmg} HP menyebabkan Hunter KO!`,
                damageResult.deathReport
            );
        } else {
            showSystemModal(
                `EVALUASI HARIAN // ${tier.rank.toUpperCase()}`,
                `Laporan evaluasi harian untuk tanggal ${currentKey} telah dicatat oleh Sistem.`,
                null,
                {
                    type: 'penalty',
                    cards: [
                        ['DAILY QUEST', `${doneCount}/${totalDaily} (${pct}%)`, '📋'],
                        ['RANK HARIAN', tier.rank.toUpperCase(), '⚔️'],
                        ['PENALTI HP', `-${actualDmg} HP (${Math.round(tier.penaltyRate * 100)}%)`, '🩸'],
                        ['SISA HP', `${gameState.player.hp}/${gameState.player.maxHp}`, '❤️'],
                        ['STATUS STREAK', streakStatusText, streakIcon],
                        ['STATUS HARI', 'Sudah dievaluasi • Klik Next Day', '📅']
                    ],
                    hint: pct < getStreakThresholdPct()
                        ? `Target minimal ${getStreakThresholdPct()}% tidak tercapai. Tingkatkan konsistensi besok!`
                        : `Streak tetap terjaga (≥${getStreakThresholdPct()}%).`
                }
            );
        }
    } else {
        SoundFX.playQuestComplete();
        if (gameState.lastStreakDate !== currentKey) {
            gameState.player.streak += 1;
            if (gameState.player.streak > (gameState.player.longestStreak || 0)) {
                gameState.player.longestStreak = gameState.player.streak;
            }
        }
        gameState.lastStreakDate = null;

        showSystemModal(
            'EVALUASI HARIAN // S-RANK PERFECT!',
            `Luar biasa! Seluruh misi harian pada ${currentKey} berhasil diselesaikan tanpa celah.`,
            null,
            {
                type: 'perfect',
                cards: [
                    ['DAILY QUEST', `${doneCount}/${totalDaily} (100%)`, '✅'],
                    ['RANK HARIAN', 'S-RANK CLEAR', '👑'],
                    [v6Text('PERUBAHAN HP','HP CHANGE','HPの変化'), '0 HP', '💚'],
                    ['TOTAL HP', `${gameState.player.hp}/${gameState.player.maxHp}`, '❤️'],
                    ['STREAK AKTIF', `${gameState.player.streak} Hari (+1)`, '🔥'],
                    ['STATUS HARI', 'Sudah dievaluasi • Klik Next Day', '📅']
                ],
                hint: 'PERFECT CLEAR • Pertahankan rekor streak untuk membuka Title & bonus EXP!'
            }
        );
    }

    saveState();
    renderAll();
}

function openEditNameModal() {
    SoundFX.playClick();
    document.getElementById('input-player-name').value = gameState.player.name || '';
    const jobInput = document.getElementById('input-player-job');
    if (jobInput) jobInput.value = gameState.player.job || 'Shadow Monarch';
    openModal('modal-edit-name');
}

function savePlayerName() {
    const val = document.getElementById('input-player-name').value.trim();
    const jobVal = document.getElementById('input-player-job')?.value.trim();
    if (val) gameState.player.name = val;
    if (jobVal) gameState.player.job = jobVal;
    if (val || jobVal) {
        SoundFX.playCoin();
        saveState();
        renderStatus();
    }
    closeModal('modal-edit-name');
}

function openResetModal() {
    SoundFX.playClick();
    const confirmInput = document.getElementById('reset-confirm-input');
    if (confirmInput) confirmInput.value = '';
    openModal('modal-reset');
}

function confirmResetData() {
    if(isDungeonRunning||gameState.v88Dungeon){dungeonNotice(v6Text('Selesaikan atau batalkan Dungeon terlebih dahulu.','Finish or cancel Dungeon first.','先にダンジョンを完了または中止してください。'));return;}
    const confirmInput = document.getElementById('reset-confirm-input');
    if (!confirmInput || confirmInput.value.trim().toUpperCase() !== 'RESET') {
        spawnFloatingReward('⚠️ Ketik RESET untuk mengonfirmasi penghapusan seluruh progres.');
        if (confirmInput) confirmInput.focus();
        return;
    }
    if(V84History.isBlocked()){V84History.notice('Recover backup before reset');return;}
    SoundFX.playDamage();
    localStorage.removeItem(STORAGE_KEY);
    gameState = initDemoHistory(JSON.parse(JSON.stringify(DEFAULT_STATE)));
    gameState.hunterRegistrationPending=true;gameState.contextTutorialTabs={};delete gameState.rc2TutorialProgress;gameState.firstTutorialPendingRC3=true;
    saveState();
    closeModal('modal-reset');
    renderAll();
    spawnFloatingReward('🔄 Sistem Di-reset ke Awal');
    window.showHunterRegistration?.();
}


function spawnFloatingReward(text) {
    if(questMutationFeedback){questMutationFeedback.push(()=>spawnFloatingReward(text));return;}
    const container = document.getElementById('floating-container');
    const badge = document.createElement('div');
    badge.className = 'animate-float-reward font-display shadow-neon-blue';
    badge.style.cssText = 'padding: 0.5rem 1rem; border-radius: 9999px; background: rgba(15,23,42,0.95); border: 1px solid #22d3ee; color: #67e8f9; font-weight: 700; font-size: 0.75rem; text-align: center;';
    badge.textContent = text;
    container.appendChild(badge);
    setTimeout(() => badge.remove(), 1850);
}

function playDeathCinematic(onComplete) {
    const existing = document.getElementById('death-cinematic-overlay');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'death-cinematic-overlay';
    overlay.className = 'death-cinematic-overlay';
    overlay.innerHTML = `
        <div class="death-cinematic-vignette"></div>
        <div class="death-cinematic-content">
            <div class="death-cinematic-kicker">SYSTEM ALERT // VITALITY CRITICAL</div>
            <div class="death-cinematic-main">YOU DIED</div>
            <div class="death-cinematic-sub">YOUR SOUL IS LEAVING THE BODY</div>
            <div class="death-cinematic-resurrect">✦ RESURRECTION IN PROGRESS ✦</div>
        </div>`;
    document.body.appendChild(overlay);
    try { if (navigator.vibrate) navigator.vibrate([90, 50, 180]); } catch (_) {}
    window.setTimeout(() => {
        overlay.classList.add('is-resurrecting');
    }, 1250);
    window.setTimeout(() => {
        overlay.classList.add('is-fading');
        window.setTimeout(() => {
            overlay.remove();
            if (typeof onComplete === 'function') onComplete();
        }, 350);
    }, 2250);
}

function showSystemModal(title, body, deathReport = null, evalReport = null) {
    const titleEl = document.getElementById('sys-msg-title');
    const bodyEl = document.getElementById('sys-msg-body');
    const detailEl = document.getElementById('sys-msg-details');
    const iconEl = document.getElementById('sys-msg-icon');
    const cardEl = document.getElementById('sys-msg-card');
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.textContent = body;

    if (detailEl) {
        if (deathReport) {
            const deathCount = Math.max(1, Number(deathReport.deathCount7d) || 1);
            const cards = [
                ['KEMATIAN / 7 HARI', `${deathCount}x`, '☠️'],
                ['GOLD DIPOTONG', `-${deathReport.lostGold} G`, '🪙'],
                ['SISA GOLD', `${deathReport.remainingGold} G`, '💰'],
                ['EXP DIPOTONG', `-${Math.round((deathReport.xpPenaltyRate || 0) * 100)}% (-${deathReport.lostXp} XP)`, '✦'],
                ['SISA EXP', `${deathReport.remainingXp} XP`, '✨'],
                ['LEVEL / RANK', `Lv.${deathReport.level} (AMAN)`, '🛡️'],
                ['STREAK', deathReport.streakLost ? `${deathReport.prevStreak} → ${deathReport.newStreak} (-1)` : `${deathReport.newStreak} hari (aman)`, '🔥'],
                ['HP KEBANGKITAN', `${deathReport.revivedHp}/${deathReport.maxHp}`, '❤️']
            ];
            detailEl.innerHTML = cards.map(([label, value, icon]) => `<div class="death-stat-card"><span class="death-stat-icon">${icon}</span><span class="death-stat-label">${label}</span><strong>${value}</strong></div>`).join('');
            detailEl.classList.remove('hidden');
            if (iconEl) { iconEl.textContent = '☠'; iconEl.style.background = 'rgba(127,29,29,.45)'; iconEl.style.borderColor = '#f87171'; }
            if (cardEl) { cardEl.style.borderColor = '#ef4444'; cardEl.style.boxShadow = '0 0 35px rgba(239,68,68,.16)'; }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = deathReport.penaltyQuestWasActive ? `PENALTY ZONE AKTIF • Progres ${deathReport.penaltyQuestProgress}/${deathReport.penaltyQuestTarget} tetap tersimpan.` : 'PENALTY ZONE AKTIF • Selesaikan 2 Daily Quest untuk memulihkan HP dan mendapat Gold.';
        } else if (evalReport && Array.isArray(evalReport.cards)) {
            const isPerfect = evalReport.type === 'perfect';
            detailEl.innerHTML = evalReport.cards.map(([label, value, icon]) => `<div class="death-stat-card"><span class="death-stat-icon">${icon}</span><span class="death-stat-label">${label}</span><strong>${value}</strong></div>`).join('');
            detailEl.classList.remove('hidden');
            if (iconEl) {
                iconEl.textContent = isPerfect ? '👑' : '📊';
                iconEl.style.background = isPerfect ? 'rgba(16,185,129,.22)' : 'rgba(245,158,11,.22)';
                iconEl.style.borderColor = isPerfect ? '#34d399' : '#fbbf24';
            }
            if (cardEl) {
                cardEl.style.borderColor = isPerfect ? '#10b981' : '#f59e0b';
                cardEl.style.boxShadow = isPerfect ? '0 0 35px rgba(16,185,129,.18)' : '0 0 35px rgba(245,158,11,.15)';
            }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = evalReport.hint || '';
        } else {
            detailEl.innerHTML = '';
            detailEl.classList.add('hidden');
            if (iconEl) { iconEl.textContent = 'ⓘ'; iconEl.style.background = 'rgba(6,182,212,.18)'; iconEl.style.borderColor = '#22d3ee'; }
            if (cardEl) { cardEl.style.borderColor = '#475569'; cardEl.style.boxShadow = ''; }
            const hint = document.getElementById('sys-msg-hint');
            if (hint) hint.textContent = '';
        }
    }
    if (deathReport) playDeathCinematic(() => openModal('modal-system-msg'));
    else openModal('modal-system-msg');
}

// ==========================================
// Health, Death & Shield Guide: strictly mirrors evaluateDailyTier, takeDamage, and rollover.
const HUNTER_HEALTH_GUIDE = {
    id: {
        summary: 'Aturan HP, penalti, Shield, kematian dan respawn', open: 'Baca Panduan →', close: 'Tutup',
        title: 'HUNTER SURVIVAL GUIDE',
        sections: [
            ['🩸 Kerusakan HP Harian', [
                'Evaluasi otomatis ketika tanggal lokal berganti. Penyelesaian 100% (S): HP tetap.',
                '90–99%: −5 HP; 80–89%: −10 HP (sebelum mitigasi WIS). Target streak tidak memengaruhi HP.',
                '70–79%: −15 HP; 50–69%: −20 HP (sebelum mitigasi WIS).',
                '0–49%: −25 HP (sebelum mitigasi WIS). Hari benar-benar tanpa Habits terjadwal tidak dikenai penalti.',
                'Hari yang terlewat diproses satu kali per tanggal saat aplikasi dibuka lagi. Jika target tidak terpenuhi, Shield dapat melindungi streak, tetapi bukan HP.'
            ]],
            ['⚔️ Dungeon & Pengurangan Damage', [
                'Menyelesaikan timer Dungeon: tidak ada penalti HP; reward XP dan Gold diperoleh.',
                'Menyerah sebelum timer habis: damage dasar 10 HP dan reward sesi hangus.',
                'Pasif atribut WIS mengurangi damage sebelum HP dikurangi (maksimal pengurangan 90%, minimal 1 HP).'
            ]],
            ['🛡️ Shield & Pemulihan', [
                'Streak Shield/Freeze otomatis digunakan hanya saat target harian gagal dan streak masih aktif. Stok maksimal 2. Shield tidak meniadakan penalti HP.',
                'Potion/Elixir di Shop dan penyelesaian Penalty Quest bisa memulihkan HP; pemulihan tidak melebihi Max HP.',
                'Level Hunter baru memulihkan hingga 30% Max HP; kenaikan Rank baru memulihkan HP penuh. Bonus tiap level/rank hanya sekali, tidak berulang setelah pembatalan quest.'
            ]],
            ['☠️ Jika HP Mencapai Nol', [
                'HP 0 menyebabkan YOU DIED. Dalam 7 hari: kematian pertama mengurangi 10% Gold dan 0% XP; kedua 20% Gold dan 5% XP; ketiga dan seterusnya 30% Gold dan 10% XP. Maksimum Gold hilang masing-masing 500, 1.000 dan 1.500 G.',
                'Kematian tidak mengurangi streak atau menghabiskan Shield. Level dan Rank tidak turun. Streak tetap mengikuti evaluasi harian.',
                'Hunter bangkit otomatis dengan 30% Max HP (minimal 1 HP). Penalty Quest: selesaikan 2 Daily Quest untuk pemulihan sekitar 25% Max HP (minimal 20 HP) dan +15 Gold.'
            ]]
        ]
    },
    en: {
        summary: 'HP damage, penalties, Shields, death and revival', open: 'Read Guide →', close: 'Close',
        title: 'HUNTER SURVIVAL GUIDE',
        sections: [
            ['🩸 Daily HP Damage', [
                'Automatic evaluation runs when the local date changes. 100% completion (S): HP stays unchanged.',
                '90–99%: −5 HP; 80–89%: −10 HP (before WIS mitigation). Streak target never changes HP loss.',
                '70–79%: −15 HP; 50–69%: −20 HP (before WIS mitigation).',
                '0–49%: −25 HP (before WIS mitigation). Days with no scheduled habits incur no penalty.',
                'Missed days settle once per date when you return. Shields may protect the streak, but not HP.'
            ]],
            ['⚔️ Dungeon & Mitigation', [
                'Finishing the Dungeon timer causes no HP penalty and awards XP/Gold.',
                'Aborting early causes a base 10 HP penalty and forfeits the session rewards.',
                'WIS passive reduces incoming damage (up to 90% reduction, minimum 1 HP).'
            ]],
            ['🛡️ Shields & Healing', [
                'Streak Shield/Freeze is used automatically when the daily target is missed and you still have a streak. Maximum stock: 2. It does not prevent HP damage.',
                'Shop potions/elixirs and Penalty Quest completion heal HP, without exceeding Max HP.',
                'A new Hunter level restores up to 30% Max HP; a new Rank restores full HP. Each milestone grants recovery only once, even after undoing quests.'
            ]],
            ['☠️ When HP Reaches Zero', [
                'At 0 HP, YOU DIED triggers. Deaths within 7 days: first loses 10% Gold and 0% XP; second 20% Gold and 5% XP; third+ 30% Gold and 10% XP. Gold loss is capped at 500, 1,000 and 1,500 G respectively.',
                'Death does not reduce streak or consume a Shield. Level and Rank remain unchanged. Daily streak evaluation still applies.',
                'Revive automatically with 30% Max HP (minimum 1 HP). The Penalty Quest requires 2 Daily Quests to earn roughly 25% Max HP healing (at least 20 HP) and +15 Gold.'
            ]]
        ]
    },
    ja: {
        summary: 'HPダメージ・ペナルティ・シールド・復活のルール', open: 'ガイドを読む →', close: '閉じる',
        title: 'ハンター生存ガイド',
        sections: [
            ['🩸 毎日のHPダメージ', [
                '日付が変わると自動評価されます。達成率100%（S）：HPは変化しません。',
                '達成率90～99%：基本5 HP、80～89%：基本10 HPのダメージ。ストリーク目標とは独立しています。',
                '達成率70～79%：基本15 HP、50～69%：基本20 HPのダメージです。',
                '達成率0～49%：基本25 HPのダメージ。予定した習慣がない日はペナルティなし。',
                '未確認の日は次回起動時に1日につき一度だけ評価されます。シールドは連続記録のみ保護し、HPダメージは防ぎません。'
            ]],
            ['⚔️ ダンジョンと軽減', [
                'タイマー完了時はHPペナルティなしでXPとゴールドがもらえます。',
                '途中で中止すると基本10 HPのダメージを受け、報酬は失われます。',
                'WISのパッシブ効果でダメージが軽減されます（最大90%軽減、最低1 HP）。'
            ]],
            ['🛡️ シールドと回復', [
                'デイリー目標未達でストリークがある場合、シールドが自動使用されます（最大2個）。HPダメージは無効化しません。',
                'ショップのポーション／エリクサーやペナルティクエストでHPを回復できます。最大HPは超えません。',
                '新しいハンターレベルに到達すると最大HPの30%まで回復し、新ランクに到達するとHPが全回復します。クエストを取り消しても各到達ボーナスは一度限りです。'
            ]],
            ['☠️ HPが0になると', [
                'HPが0になるとYOU DIEDが発生します。7日間の死亡回数：1回目はゴールド10%、XP0%；2回目はゴールド20%、XP5%；3回目以降はゴールド30%、XP10%を失います。ゴールド損失の上限は順に500、1,000、1,500 Gです。',
                '死亡によってストリークやシールドは減りません。レベルとランクも下がりません。ストリークは日次評価に従います。',
                '最大HPの30%（最低1 HP）で自動復活します。ペナルティクエストでデイリークエスト2件を完了すると、最大HPの約25%（最低20 HP）と15ゴールドを獲得します。'
            ]]
        ]
    }
};
function openHunterHealthGuide() {
    const modal = document.getElementById('hunter-health-guide-modal');
    const lang = typeof getReminderLang === 'function' ? getReminderLang() : 'id';
    const data = HUNTER_HEALTH_GUIDE[lang] || HUNTER_HEALTH_GUIDE.id;
    if (!modal) return;
    document.getElementById('hunter-health-guide-heading').textContent = data.title;
    document.getElementById('hunter-health-close').textContent = data.close;
    const content = document.getElementById('hunter-health-guide-content');
    content.replaceChildren();
    data.sections.forEach(([heading, facts]) => {
        const section = document.createElement('section');
        const h3 = document.createElement('h3'); h3.textContent = heading;
        const list = document.createElement('ul');
        facts.forEach(fact => { const li = document.createElement('li'); li.textContent = fact; list.appendChild(li); });
        section.append(h3, list); content.appendChild(section);
    });
    modal.classList.remove('hidden');
}
function closeHunterHealthGuide() {
    document.getElementById('hunter-health-guide-modal')?.classList.add('hidden');
}
function updateHunterHealthGuideLanguage() {
    const lang = typeof getReminderLang === 'function' ? getReminderLang() : 'id';
    document.querySelectorAll('[data-health-i18n]').forEach(el => {
        const value = HUNTER_HEALTH_GUIDE[lang]?.[el.getAttribute('data-health-i18n')];
        if (typeof value === 'string') el.textContent = value;
    });
    if (!document.getElementById('hunter-health-guide-modal')?.classList.contains('hidden')) openHunterHealthGuide();
}
window.addEventListener('DOMContentLoaded', updateHunterHealthGuideLanguage);

// 10. MOBILE PUSH NOTIFICATION REMINDERS
// ==========================================
// Five independent local-time reminder slots. Earlier three-slot settings are migrated once.
const SYSTEM_REMINDER_DEFAULT_TIMES = Object.freeze({
    Pagi: '04:00', Siang: '12:00', Sore: '15:30', Petang: '18:00', Malam: '20:00'
});
const SYSTEM_REMINDER_SLOTS = Object.keys(SYSTEM_REMINDER_DEFAULT_TIMES);
function ensureReminderState() {
    if (!gameState.reminders || typeof gameState.reminders !== 'object') {
        gameState.reminders = { enabled: false, times: {}, lastFired: {} };
    }
    const rem = gameState.reminders;
    if (!rem.times || typeof rem.times !== 'object') rem.times = {};
    if (!rem.lastFired || typeof rem.lastFired !== 'object') rem.lastFired = {};
    if ((rem.scheduleVersion || 0) < 2) {
        // Keep manually customized legacy slots; replace only the historical stock values.
        const oldDefaults = { Pagi: '07:30', Sore: '16:30', Malam: '20:30' };
        for (const slot of Object.keys(oldDefaults)) {
            if (!rem.times[slot] || rem.times[slot] === oldDefaults[slot]) {
                rem.times[slot] = SYSTEM_REMINDER_DEFAULT_TIMES[slot];
            }
        }
        rem.scheduleVersion = 2;
    }
    for (const slot of SYSTEM_REMINDER_SLOTS) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(rem.times[slot] || ''))) {
            rem.times[slot] = SYSTEM_REMINDER_DEFAULT_TIMES[slot];
        }
    }
    return rem;
}

function getReminderLang() {
    const saved = (typeof gameState !== 'undefined' && gameState.language) ||
                  localStorage.getItem('system_rpg_lang') ||
                  (typeof appLanguage !== 'undefined' ? appLanguage : 'id');
    if (saved.startsWith('ja')) return 'ja';
    if (saved.startsWith('en')) return 'en';
    return 'id';
}

function getReminderDict() {
    const lang = getReminderLang();
    const dicts = {
        id: {
            active: 'AKTIF',
            inactive: 'NONAKTIF',
            turnOff: '🔕 Matikan Notifikasi',
            turnOn: '🔔 Aktifkan Notifikasi',
            saved: '⏰ Jadwal Reminder Disimpan',
            permTitle: 'IZIN NOTIFIKASI DIBUTUHKAN',
            permBody: 'Browser / HP memblokir izin notifikasi. Buka Pengaturan Browser / Info Aplikasi Android → Notifikasi → Izinkan agar pengingat layar atas muncul.',
            deniedTitle: 'NOTIFIKASI DIBLOKIR SISTEM',
            deniedBody: 'Izin notifikasi saat ini berstatus Diblokir. Silakan aktifkan izin Notifikasi untuk aplikasi/situs ini di Pengaturan HP Anda.',
            enabledToast: '🔔 Reminder Notifikasi HP Aktif!',
            disabledToast: '🔕 Reminder Notifikasi Dimatikan',
            slots: { Pagi: 'Subuh', Siang: 'Siang', Sore: 'Sore', Petang: 'Petang', Malam: 'Malam' },
            testPending: (name, count, list) => `Hunter ${name}, masih ada ${count} Daily Quest belum selesai (${list})!`,
            testDone: (name) => `Luar biasa Hunter ${name}! Semua Daily Quest hari ini sudah selesai 100%!`,
            testTitle: '⚔️ SYSTEM // Pengingat Daily Quest',
            testSent: '📲 Notifikasi Terkirim ke Layar Atas HP!',
            previewTitle: 'PREVIEW NOTIFIKASI',
            previewBody: (body) => `Izin notifikasi OS belum diizinkan di browser ini, namun isi pesan pengingatmu adalah:\n\n"${body}"`,
            slotFocus: (cnt, slotLbl, list) => `${cnt} misi ${slotLbl} menunggumu (${list})`,
            dayFocus: (cnt) => `${cnt} Daily Quest hari ini masih menunggu diselesaikan`,
            schedTitle: (slotLbl) => `⚔️ SYSTEM // Pengingat ${slotLbl}`,
            schedBody: (name, focus, streak) => `Hunter ${name}, ${focus}. Jaga Streak ${streak} harimu!`
        },
        en: {
            active: 'ACTIVE',
            inactive: 'INACTIVE',
            turnOff: '🔕 Disable Notifications',
            turnOn: '🔔 Enable Notifications',
            saved: '⏰ Reminder Schedule Saved',
            permTitle: 'NOTIFICATION PERMISSION REQUIRED',
            permBody: 'Your browser/device blocked notifications. Open Browser Settings / Android App Info → Notifications → Allow to receive top-bar alerts.',
            deniedTitle: 'NOTIFICATIONS BLOCKED BY SYSTEM',
            deniedBody: 'Notifications are currently blocked. Please enable Notification permission for this app/site in your phone Settings.',
            enabledToast: '🔔 Mobile Push Reminders Enabled!',
            disabledToast: '🔕 Push Reminders Disabled',
            slots: { Pagi: 'Early Morning', Siang: 'Noon', Sore: 'Afternoon', Petang: 'Evening', Malam: 'Night' },
            testPending: (name, count, list) => `Hunter ${name}, you still have ${count} unfinished Daily Quests (${list})!`,
            testDone: (name) => `Outstanding, Hunter ${name}! All Daily Quests for today are 100% complete!`,
            testTitle: '⚔️ SYSTEM // Daily Quest Alert',
            testSent: '📲 Notification Sent to Phone Status Bar!',
            previewTitle: 'NOTIFICATION PREVIEW',
            previewBody: (body) => `OS notification permission is not granted in this browser, but your reminder message is:\n\n"${body}"`,
            slotFocus: (cnt, slotLbl, list) => `${cnt} ${slotLbl} quests await you (${list})`,
            dayFocus: (cnt) => `${cnt} Daily Quests today are still waiting to be completed`,
            schedTitle: (slotLbl) => `⚔️ SYSTEM // ${slotLbl} Reminder`,
            schedBody: (name, focus, streak) => `Hunter ${name}, ${focus}. Protect your ${streak}-day Streak!`
        },
        ja: {
            active: '有効',
            inactive: '無効',
            turnOff: '🔕 通知をオフにする',
            turnOn: '🔔 通知をオンにする',
            saved: '⏰ リマインダー時間を保存しました',
            permTitle: '通知の許可が必要です',
            permBody: 'ブラウザまたは端末で通知がブロックされています。設定 → 通知 → 許可をオンにしてください。',
            deniedTitle: 'システムにより通知がブロックされています',
            deniedBody: '現在通知がブロックされています。端末の設定からこのアプリ/サイトの通知を許可してください。',
            enabledToast: '🔔 スマホ通知リマインダーを有効にしました！',
            disabledToast: '🔕 通知リマインダーをオフにしました',
            slots: { Pagi: '早朝', Siang: '昼', Sore: '午後', Petang: '夕方', Malam: '夜' },
            testPending: (name, count, list) => `ハンター ${name}、未完了のデイリークエストが残り ${count} 件あります（${list}）！`,
            testDone: (name) => `素晴らしい、ハンター ${name}！本日のデイリークエストは100%完了しています！`,
            testTitle: '⚔️ SYSTEM // デイリークエスト通知',
            testSent: '📲 ステータスバーに通知を送信しました！',
            previewTitle: '通知プレビュー',
            previewBody: (body) => `このブラウザではOS通知が許可されていません。送信されるメッセージ内容：\n\n「${body}」`,
            slotFocus: (cnt, slotLbl, list) => `${slotLbl}のクエスト ${cnt} 件が待機中です（${list}）`,
            dayFocus: (cnt) => `本日のデイリークエスト ${cnt} 件がまだ未完了です`,
            schedTitle: (slotLbl) => `⚔️ SYSTEM // ${slotLbl}のリマインダー`,
            schedBody: (name, focus, streak) => `ハンター ${name}、${focus}。${streak}日連続ストリークを守り抜け！`
        }
    };
    return dicts[lang] || dicts.id;
}

function renderReminderUI() {
    const rem = ensureReminderState();
    if (typeof updateHunterHealthGuideLanguage === 'function') updateHunterHealthGuideLanguage();
    const d = getReminderDict();
    const badge = document.getElementById('notif-status-badge');
    const btn = document.getElementById('btn-toggle-notif');
    for (const slot of SYSTEM_REMINDER_SLOTS) {
        const el = document.getElementById('rem-time-' + slot.toLowerCase());
        if (el) el.value = rem.times[slot];
    }

    document.querySelectorAll('[data-rem-label]').forEach(label => {
        const slot = label.getAttribute('data-rem-label');
        const icon = {Pagi:'🌄', Siang:'☀️', Sore:'🌤️', Petang:'🌇', Malam:'🌙'}[slot] || '⏰';
        label.textContent = `${icon} ${d.slots[slot] || slot}`;
    });
    if (badge && btn) {
        if (rem.enabled) {
            badge.textContent = d.active;
            badge.style.cssText = 'font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 9999px; background: rgba(16,185,129,0.2); color: #34d399; border: 1px solid rgba(16,185,129,0.45);';
            btn.textContent = d.turnOff;
            btn.style.cssText = 'flex: 1; font-weight: 700; font-size: 0.75rem; padding: 0.55rem 0.65rem; border-radius: 0.75rem; background: rgba(244,63,94,0.16); color: #fda4af; border: 1px solid rgba(244,63,94,0.45);';
        } else {
            badge.textContent = d.inactive;
            badge.style.cssText = 'font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 9999px; background: rgba(100,116,139,0.2); color: #94a3b8; border: 1px solid #475569;';
            btn.textContent = d.turnOn;
            btn.style.cssText = 'flex: 1; font-weight: 700; font-size: 0.75rem; padding: 0.55rem 0.65rem; border-radius: 0.75rem; background: rgba(6,182,212,0.18); color: #67e8f9; border: 1px solid rgba(6,182,212,0.45);';
        }
    }

    if (rem.enabled && typeof syncSystemReminders === 'function') {
        syncSystemReminders();
    }
}

function saveReminders() {
    const rem = ensureReminderState();
    const d = getReminderDict();
    for (const slot of SYSTEM_REMINDER_SLOTS) {
        const value = document.getElementById('rem-time-' + slot.toLowerCase())?.value;
        if (value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)) rem.times[slot] = value;
    }
    saveState();
    syncSystemReminders();
    spawnFloatingReward(d.saved);
    if(rem.enabled)void offerAndroidAlertSettings();
}

async function togglePushReminder() {
    SoundFX.playClick();
    const rem = ensureReminderState();
    const d = getReminderDict();

    if (!rem.enabled) {
        if (!window.AndroidBridge && 'Notification' in window) {
            if (Notification.permission === 'default') {
                const perm = await Notification.requestPermission();
                if (perm !== 'granted') {
                    showSystemModal(d.permTitle, d.permBody);
                    return;
                }
            } else if (Notification.permission === 'denied') {
                showSystemModal(d.deniedTitle, d.deniedBody);
                return;
            }
        }
        rem.enabled = true;
        saveState();
        renderReminderUI();
        syncSystemReminders();
        spawnFloatingReward(d.enabledToast);
        if(!requestFirstNotificationPermission())void offerAndroidAlertSettings();
    } else {
        rem.enabled = false;
        saveState();
        renderReminderUI();
        cancelNativeSystemReminders();
        spawnFloatingReward(d.disabledToast);
    }
}
function getPendingDailySummary() {
    const dailyQuests = gameState.quests.filter(q => q.category === 'Daily Quest' && isQuestActiveOnDate(q, getCurrentGameDateKey()));
    const pending = dailyQuests.filter(q => !q.completed);
    return {
        total: dailyQuests.length,
        done: V8Core.sum(dailyQuests),
        fullDone: dailyQuests.filter(q=>V8Core.credit(q)===1).length,
        pendingCount: dailyQuests.filter(q=>V8Core.credit(q)<1).length,
        sampleTitles: dailyQuests.filter(q=>V8Core.credit(q)<1).slice(0, 3).map(q => q.title)
    };
}

async function fireOsNotification(title, body, tag = 'system-rpg-reminder') {
    if (window.AndroidBridge && typeof window.AndroidBridge.showNotification === 'function') {
        window.AndroidBridge.showNotification(title, body);
        return true;
    }
    if (!('Notification' in window) || Notification.permission !== 'granted') {
        return false;
    }
    try {
        if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(title, {
                    body,
                    tag,
                    renotify: true,
                    vibrate: [200, 100, 200]
                });
                return true;
            }
        }
    } catch (e) {}

    try {
        new Notification(title, { body, tag });
        return true;
    } catch (e) {
        return false;
    }
}

async function sendTestSystemNotification() {
    SoundFX.playClick();
    const d = getReminderDict();
    if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
    }
    const summary = getPendingDailySummary();
    const body = summary.pendingCount > 0
        ? d.testPending(gameState.player.name, summary.pendingCount, summary.sampleTitles.join(', '))
        : d.testDone(gameState.player.name);

    const ok = await fireOsNotification(d.testTitle, body, 'system-rpg-test');
    if (ok) {
        spawnFloatingReward(d.testSent);
    } else {
        showSystemModal(d.previewTitle, d.previewBody(body));
    }
}

function syncSystemReminders() {
    if(V8Core.batch)return;
    const rem = ensureReminderState();
    if (!rem.enabled) { cancelNativeSystemReminders(); return; }
    const summary = getPendingDailySummary();
    const pct = summary.total > 0 ? Math.floor((summary.done / summary.total) * 100 + 1e-9) : 0;
    const thresholdPct = getStreakThresholdPct();
    const lang = getReminderLang();
    try {
        if (window.AndroidBridge) {
            if (typeof window.AndroidBridge.scheduleDailyRemindersFull === 'function') {
                window.AndroidBridge.scheduleDailyRemindersFull(JSON.stringify({
                    times: rem.times,
                    pendingCount: summary.pendingCount,
                    doneCount: summary.fullDone,
                    totalCount: summary.total,
                    pct: pct,
                    thresholdPct: thresholdPct,
                    playerName: gameState.player.name,
                    streak: gameState.player.streak,
                    language: lang
                }));
            }
            else if (typeof window.AndroidBridge.scheduleDailyReminders === 'function') {
                // Fallback for older APKs only; avoid scheduling all alarms twice.
                window.AndroidBridge.scheduleDailyReminders(
                    JSON.stringify(rem.times), summary.pendingCount, gameState.player.name
                );
            }
        }
    } catch (e) {}
}

function cancelNativeSystemReminders() {
    try {
        if (window.AndroidBridge && typeof window.AndroidBridge.cancelDailyReminders === 'function') {
            window.AndroidBridge.cancelDailyReminders();
        }
    } catch (e) {}
}

function v91StreakDays(start, length=7) {
    const actual=formatDateKey(new Date()), active=getCurrentGameDateKey();
    const map={completed:'1',protected:'2',broken:'3',no_quests:'4'};
    return Array.from({length},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);const key=formatDateKey(d);if(key>actual)return '0';const e=gameState.history?.evaluations?.[key];if(e&&!e.estimated&&map[e.streakStatus])return map[e.streakStatus];if(key===actual&&key===active){const q=getPendingDailySummary();return !q.total?'4':q.done/q.total>=getStreakThresholdRatio()?'1':'0';}return '0';}).join('');
}
function syncHomeScreenWidget() {
    try {
        if (!window.AndroidBridge || typeof gameState === 'undefined' || !gameState.player) return;
        const p = gameState.player;
        const rankObj = (typeof getPlayerRank === 'function') ? getPlayerRank(p.level) : { title: 'E-Rank' };
        const summary = (typeof getPendingDailySummary === 'function') ? getPendingDailySummary() : { done: 0, total: 0 };
        const dailyPct = summary.total > 0 ? Math.floor((summary.done / summary.total) * 100 + 1e-9) : 0;

       if (typeof window.AndroidBridge.setAppLanguage === 'function') {
            window.AndroidBridge.setAppLanguage(v6UiLang());
        }
        window.AndroidBridge.setWidgetTheme?.(gameState.uiTheme||'cyber',gameState.uiMode||'dark');
        if (typeof window.AndroidBridge.updateWidgetDataWithHistory === 'function') {
            const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);
            const rolling=new Date();rolling.setDate(rolling.getDate()-6);
            if(typeof window.AndroidBridge.updateWidgetDataRolling==='function')window.AndroidBridge.updateWidgetDataRolling(p.streak||0,rankObj.title||'E-Rank',p.level||1,p.hp??100,p.maxHp??100,dailyPct,v91StreakDays(d),v91StreakDays(rolling));
            else window.AndroidBridge.updateWidgetDataWithHistory(p.streak||0,rankObj.title||'E-Rank',p.level||1,p.hp??100,p.maxHp??100,dailyPct,v91StreakDays(d));
        } else if (typeof window.AndroidBridge.updateWidgetData === 'function') {
            window.AndroidBridge.updateWidgetData(
                p.streak || 0,
                rankObj.title || 'E-Rank',
                p.level || 1,
                p.hp ?? 100,
                p.maxHp ?? 100,
                dailyPct
            );
        }
    } catch (e) {}
}

const V82_REMINDER_PROMPTS={"Pagi": [["Mulai hari dengan satu quest ringan.", "Start with one easy quest.", "簡単なクエストから始めよう。"], ["Hari baru, kesempatan baru.", "A new day, a new opportunity.", "新しい一日、新しい機会。"], ["Bangun ritme sebelum mengejar target.", "Build your rhythm before chasing targets.", "目標の前にリズムを整えよう。"], ["Satu langkah kecil membuka perjalanan hari ini.", "One small step opens today’s journey.", "小さな一歩から今日の旅が始まる。"], ["Pilih misi pertama yang paling mudah dimulai.", "Choose the mission that is easiest to start.", "最も始めやすい任務を選ぼう。"], ["Awali pagi dengan fokus dan tenang.", "Begin the morning calmly and focused.", "落ち着いて集中し朝を始めよう。"], ["Periksa jadwal sebelum memulai aktivitas.", "Check your schedule before getting started.", "始める前に予定を確認しよう。"], ["Momentum tumbuh dari langkah pertama.", "Momentum grows from the first step.", "勢いは最初の一歩から生まれる。"], ["Hunter, siapkan perlengkapan dan prioritasmu.", "Hunter, prepare your gear and priorities.", "ハンター、準備と優先順位を整えよう。"], ["Tidak perlu sempurna untuk mulai.", "You need not be perfect to begin.", "完璧でなくても始められる。"]], "Siang": [["Cek progres dan ambil jeda sejenak.", "Check progress and take a short break.", "進捗を確認し少し休憩しよう。"], ["Setengah hari telah berlalu; pilih prioritas berikutnya.", "Half the day has passed; choose your next priority.", "一日の半分が過ぎた。次の優先課題を選ぼう。"], ["Isi energi sebelum melanjutkan misi.", "Refuel before continuing your missions.", "任務の続きの前にエネルギーを補給しよう。"], ["Pencapaian kecil tetap berarti.", "Small achievements still count.", "小さな達成にも意味がある。"], ["Periksa quest yang paling memungkinkan dikerjakan.", "Look for the quest you can realistically tackle.", "今取り組めるクエストを探そう。"], ["Atur ulang fokus untuk sisa hari.", "Reset your focus for the rest of the day.", "残りの一日に向け集中を整えよう。"], ["Jangan lupa makan dan beristirahat.", "Remember to eat and rest.", "食事と休憩を忘れずに。"], ["Checkpoint siang: tinjau daftar misi.", "Midday checkpoint: review your missions.", "昼の確認：任務一覧を見直そう。"], ["Selesaikan satu tugas pada satu waktu.", "Finish one task at a time.", "一つずつ取り組もう。"], ["Kemajuan bukan perlombaan.", "Progress is not a race.", "成長は競争ではない。"]], "Sore": [["Masih ada waktu untuk mengubah hasil hari ini.", "There is still time to shape today’s outcome.", "今日の結果を変える時間はまだある。"], ["Pilih satu quest yang tertunda.", "Choose one pending quest.", "残っているクエストを一つ選ぼう。"], ["Lanjutkan ritme yang sudah dibangun.", "Continue the rhythm you have built.", "積み上げたリズムを続けよう。"], ["Coba selesaikan tugas ringan terlebih dahulu.", "Try finishing a lighter task first.", "まず軽い課題から終えよう。"], ["Sore adalah kesempatan untuk kembali fokus.", "The afternoon is a chance to refocus.", "午後は集中を取り戻す機会。"], ["Tinjau rencana dan sesuaikan dengan tenaga.", "Review your plan and match it to your energy.", "計画を見直し体力に合わせよう。"], ["Satu misi selesai lebih baik daripada menunda semuanya.", "One mission finished beats postponing them all.", "一つの達成は全ての先延ばしより良い。"], ["Bergerak sedikit sebelum kembali belajar.", "Move a little before returning to study.", "学習に戻る前に少し体を動かそう。"], ["Checkpoint sore: lanjutkan yang memungkinkan.", "Afternoon checkpoint: continue what is manageable.", "午後の確認：無理なくできることを続けよう。"], ["Tetap tenang dan kerjakan prioritasmu.", "Stay calm and work on your priorities.", "落ち着いて優先課題に取り組もう。"]], "Petang": [["Review perjalanan hari ini.", "Review today’s journey.", "今日の歩みを振り返ろう。"], ["Cahaya memudar; periksa misi yang tersisa.", "The light fades; check remaining missions.", "日が暮れる。残る任務を確認しよう。"], ["Siapkan langkah terakhir yang realistis.", "Prepare a realistic final step.", "無理のない最後の一歩を準備しよう。"], ["Hargai usaha yang sudah kamu lakukan.", "Acknowledge the effort you have made.", "ここまでの努力を認めよう。"], ["Tinjau prioritas sebelum memasuki malam.", "Review priorities before nightfall.", "夜の前に優先順位を見直そう。"], ["Rapikan rencana dan ruang istirahatmu.", "Organize your plan and resting space.", "計画と休む場所を整えよう。"], ["Selesaikan yang penting, bukan semua sekaligus.", "Focus on what matters, not everything at once.", "一度に全部ではなく大切なことを。"], ["Perhatikan energi yang tersisa.", "Notice how much energy you have left.", "残りの体力に気を配ろう。"], ["Checkpoint petang: lihat perkembangan Hunter.", "Evening checkpoint: review Hunter progress.", "夕暮れの確認：ハンターの進捗を見よう。"], ["Catat satu hal baik dari hari ini.", "Note one good thing from today.", "今日の良かったことを一つ記そう。"]], "Malam": [["Pemeriksaan terakhir sebelum tengah malam.", "Final check before midnight.", "深夜前の最終確認。"], ["Hari hampir berakhir; tinjau misi hari ini.", "The day is nearly over; review today’s missions.", "一日が終わる前に今日の任務を確認しよう。"], ["Selesaikan yang memungkinkan lalu beristirahat.", "Finish what is manageable, then rest.", "無理なくできることを終え、休もう。"], ["Siapkan diri untuk hari esok.", "Prepare for tomorrow.", "明日に備えよう。"], ["Jangan korbankan waktu tidur untuk mengejar angka.", "Do not sacrifice sleep to chase numbers.", "数字のために睡眠を犠牲にしないで。"], ["Tutup perjalanan hari ini dengan tenang.", "Close today’s journey calmly.", "今日の旅を穏やかに締めくくろう。"], ["Periksa daftar misi untuk terakhir kali.", "Check the mission list one last time.", "任務一覧を最後に確認しよう。"], ["Refleksikan satu pelajaran dari hari ini.", "Reflect on one lesson from today.", "今日の学びを一つ振り返ろう。"], ["Persiapkan misi pertama besok.", "Prepare tomorrow’s first mission.", "明日の最初の任務を準備しよう。"], ["Istirahat adalah bagian dari perjalanan Hunter.", "Rest is part of a Hunter’s journey.", "休息もハンターの旅の一部。"]]};
function reminderSlotPrompt(slot) {const list=V82_REMINDER_PROMPTS[slot];if(!list)return '';const n=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000);return v6Text(...list[n%list.length]);}
function v84ClearReminder(slot){const bank=[['Nikmati istirahatmu.','Enjoy your rest.','ゆっくり休もう。'],['Hargai usaha hari ini.','Celebrate your effort today.','今日の努力を認めよう。'],['Misi hari ini berhasil dituntaskan.','Today’s missions are complete.','今日の任務は完了した。'],['Isi kembali energimu.','Recharge your energy.','エネルギーを回復しよう。'],['Perjalanan berlanjut esok hari.','The journey continues tomorrow.','旅は明日も続く。']];const n=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000);return v6Text(...bank[(n+Math.max(0,SYSTEM_REMINDER_SLOTS.indexOf(slot)))%bank.length]);}
function checkScheduledReminderTick() {
    const rem = ensureReminderState();
    if (!rem.enabled) return;
    // The Android AlarmManager owns background and foreground delivery inside the APK.
    if (window.AndroidBridge && typeof window.AndroidBridge.scheduleDailyRemindersFull === 'function') return;
    const d = getReminderDict();

    const now = new Date();
    const todayKey = formatDateKey(now);
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const nowTime = `${hh}:${mm}`;

    if (!rem.lastFired) rem.lastFired = {};

    SYSTEM_REMINDER_SLOTS.forEach(slot => {
        const targetTime = rem.times[slot];
        const fireKey = `${todayKey}_${slot}`;
        if (targetTime && nowTime === targetTime && !rem.lastFired[fireKey]) {
            const summary = getPendingDailySummary();
            {
                rem.lastFired[fireKey] = true;
                saveState();
                const slotLbl = d.slots[slot] || slot;
                const slotPending = gameState.quests.filter(
                    q => q.category === 'Daily Quest' && !q.completed && isQuestActiveOnDate(q,getCurrentGameDateKey()) && inferQuestTimeSlot(q) === slot
                );
                const focusText = slotPending.length > 0
                    ? d.slotFocus(slotPending.length, slotLbl, slotPending.slice(0, 2).map(q => q.title).join(', '))
                    : d.dayFocus(summary.pendingCount);

                fireOsNotification(
                    d.schedTitle(slotLbl),
                    summary.total===0 ? v6Text('Tidak ada Daily Quest terjadwal hari ini.','No daily quests scheduled today.','本日はデイリークエストの予定がありません。') : summary.pendingCount ? `${reminderSlotPrompt(slot)} ${d.schedBody(gameState.player.name, focusText, gameState.player.streak)}` : `${d.testDone(gameState.player.name)} ${v84ClearReminder(slot)}`,
                    `system-rpg-${slot.toLowerCase()}`
                );
            }
        }
    });
}

// ==========================================
// 12. ANCIENT GRIMOIRE READER (PDF IN DUNGEON)
// ==========================================
let grimoirePdfDoc = null;
let grimoireCurrentPage = 1;
let grimoireTotalPages = 1;
let grimoireScale = 1.0;
let grimoireCurrentFileName = '';
let grimoireRenderTask = null;
let grimoireWarmPage=null,grimoireWarmTimer=null;
function grimoireClearWarm(){if(grimoireWarmTimer!==null)clearTimeout(grimoireWarmTimer);grimoireWarmTimer=null;grimoireWarmPage=null;}
function grimoireWarmNext(doc,target,version){
    grimoireClearWarm();
    if(target>=doc.numPages)return;
    grimoireWarmTimer=setTimeout(()=>{
        grimoireWarmTimer=null;
        if(doc!==grimoirePdfDoc||version!==grimoireRenderVersion||!grimoireReady)return;
        const next=target+1;
        const promise=doc.getPage(next).catch(()=>null);
        grimoireWarmPage={doc,target:next,promise};
    },180);
}
async function grimoireGetPage(doc,target){
    const warm=grimoireWarmPage;
    grimoireClearWarm();
    if(warm?.doc===doc&&warm.target===target){const page=await warm.promise;if(page)return page;}
    return doc.getPage(target);
}
let grimoireTextTask = null, grimoireReady = false, grimoirePinch = null;
let grimoireFitScale = 1, grimoireCopyAllowed = true, grimoireTextState = 'loading';
function grimoireTextHint(state=grimoireTextState){
    grimoireTextState=state;
    const hint=document.getElementById('grimoire-text-hint'),gesture=document.getElementById('grimoire-gesture-hint');
    if(gesture)gesture.textContent=grimoireT('Geser kiri/kanan saat Fit untuk ganti halaman. Cubit untuk zoom.','Swipe left/right at Fit to turn pages. Pinch to zoom.','幅に合わせた表示で左右にスワイプするとページ移動。ピンチで拡大・縮小。');
    const close=document.getElementById('grimoire-close-reader');if(close)close.textContent=grimoireT('Tutup menu ×','Close menu ×','メニューを閉じる ×');const exit=document.getElementById('grimoire-exit-reader');if(exit)exit.textContent=grimoireT('Keluar dari PDF Reader','Exit PDF Reader','PDFリーダーを終了');
    const more=document.getElementById('grimoire-more-pdfs');if(more)more.textContent=grimoireT('Pilih PDF','Choose PDFs','PDFを選択');
    const select=document.getElementById('grimoire-reader-books');if(select?.options[0])select.options[0].textContent=grimoireT('Riwayat PDF','PDF history','PDF履歴');
    const jump=document.getElementById('grimoire-jump-label');if(jump)jump.textContent=grimoireT('Hal','Page','ページ');
    const input=document.getElementById('grimoire-page-number');if(input){input.setAttribute('aria-label',grimoireT('Nomor halaman PDF','PDF page number','PDFページ番号'));input.title=grimoireT('Ketik nomor halaman','Enter page number','ページ番号を入力');}
    const mark=document.getElementById('grimoire-quick-mark');if(mark)mark.setAttribute('aria-label',grimoireT('Tandai halaman','Bookmark page','ページにしおり'));for(const [id,labels] of [['grimoire-fit-page',['Satu halaman','Fit Page','ページ全体']],['grimoire-fit-width',['Sesuai lebar','Fit Width','幅に合わせる']]]){const el=document.getElementById(id);if(el)el.textContent=grimoireT(...labels);}
    const go=document.getElementById('grimoire-page-go');if(go)go.textContent=grimoireT('Ke','Go','移動');
    if(!hint)return;
    const labels={loading:grimoireT('Memuat teks…','Loading text…','テキストを読み込み中…'),ready:grimoireT('Tekan lama kata untuk memilih dan menyalin. Di desktop, seret teks lalu Ctrl+C.','Long-press a word to select and copy. On desktop, drag to select and press Ctrl+C.','単語を長押しして選択・コピー。PCではドラッグしてCtrl+C。'),empty:grimoireT('Tidak ada teks yang dapat dipilih di halaman ini (misalnya hasil scan).','No selectable text on this page (for example, a scan).','このページに選択可能なテキストがありません（スキャンなど）。'),restricted:grimoireT('Dokumen ini membatasi penyalinan teks.','This document restricts text copying.','この文書はテキストのコピーを制限しています。'),error:grimoireT('Teks tidak dapat dipilih pada halaman ini. PDF tetap dapat dibaca.','Text selection is unavailable on this page. You can still read the PDF.','このページではテキストを選択できませんが、閲覧は可能です。')};
    hint.textContent=labels[state]||labels.loading;
}
function grimoireCancelText(){
    if(grimoireTextTask){try{grimoireTextTask.cancel();}catch(_){}grimoireTextTask=null;}
    const layer=document.getElementById('grimoire-text-layer');if(layer){layer.replaceChildren();layer.classList.remove('has-pdf-text');layer.removeAttribute('data-main-rotation');layer.style.removeProperty('width');layer.style.removeProperty('height');}
}
function grimoireClearSelection(){
    const layer=document.getElementById('grimoire-text-layer'),selection=window.getSelection?.();
    if(layer&&selection&&(layer.contains(selection.anchorNode)||layer.contains(selection.focusNode)))selection.removeAllRanges();
}
function grimoireBoundScale(scale){
    const min=Math.min(.5,grimoireFitScale),max=Math.max(3,grimoireFitScale);
    return Math.max(min,Math.min(max,scale));
}
function grimoirePageGeometry(width,height,ratio=1){
    const stage=document.getElementById('grimoire-page-stage'),surface=document.getElementById('grimoire-page-surface');
    stage.style.width=width*ratio+'px';stage.style.height=height*ratio+'px';
    surface.style.width=width+'px';surface.style.height=height+'px';
    surface.style.transform=ratio===1?'':`scale(${ratio})`;
}
function grimoireAnchor(x,y){
    const rect=document.getElementById('grimoire-page-stage').getBoundingClientRect();
    return {x,y,u:Math.max(0,Math.min(1,(x-rect.left)/Math.max(1,rect.width))),v:Math.max(0,Math.min(1,(y-rect.top)/Math.max(1,rect.height)))};
}
function grimoireRestoreAnchor(anchor){
    if(!anchor)return;
    const box=document.getElementById('grimoire-viewport'),rect=document.getElementById('grimoire-page-stage').getBoundingClientRect();
    box.scrollLeft+=rect.left+rect.width*anchor.u-anchor.x;
    box.scrollTop+=rect.top+rect.height*anchor.v-anchor.y;
}
function grimoireEndPreview(){
    const pinch=grimoirePinch;grimoirePinch=null;
    document.getElementById('grimoire-page-stage')?.classList.remove('grimoire-pinching');
    if(pinch)grimoirePageGeometry(pinch.width,pinch.height);
    return pinch;
}
async function grimoireRenderText(page,viewport,version){
    if(!grimoireCopyAllowed){grimoireTextHint('restricted');return;}
    const layer=document.getElementById('grimoire-text-layer');
    try{
        const content=await page.getTextContent();if(version!==grimoireRenderVersion)return;
        if(!content.items.some(item=>typeof item.str==='string'&&item.str.trim())){grimoireTextHint('empty');return;}
        layer.style.setProperty('--scale-factor',String(viewport.scale));
        const task=window.pdfjsLib.renderTextLayer({textContentSource:content,container:layer,viewport});grimoireTextTask=task;
        await task.promise;
        if(version===grimoireRenderVersion){grimoireTextTask=null;layer.classList.add('has-pdf-text');grimoireTextHint('ready');}
    }catch(err){if(version!==grimoireRenderVersion)return;layer.replaceChildren();layer.classList.remove('has-pdf-text');grimoireTextTask=null;grimoireTextHint('error');console.warn('PDF text:',err);}
}
function initGrimoireGestures(){
    const box=document.getElementById('grimoire-viewport'),stage=document.getElementById('grimoire-page-stage');if(!box||!stage)return;
    const points=touches=>{const a=touches[0],b=touches[1];return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};};
    const pair=(touches,p)=>p.ids.map(id=>Array.from(touches).find(t=>t.identifier===id));
    const prevent=e=>{if(e.cancelable)e.preventDefault();};
    box.addEventListener('touchstart',e=>{
        if(grimoirePinch){prevent(e);return;}
        if(e.touches.length!==2||!grimoireReady||grimoireOpenBusy)return;
        const pt=points(e.touches);if(pt.d<5)return;
        prevent(e);grimoireClearSelection();const rect=stage.getBoundingClientRect();
        grimoirePinch={ids:Array.from(e.touches,t=>t.identifier),distance:pt.d,scale:grimoireScale,target:grimoireScale,width:rect.width,height:rect.height,anchor:grimoireAnchor(pt.x,pt.y)};
        stage.classList.add('grimoire-pinching');
    },{passive:false});
    box.addEventListener('touchmove',e=>{
        const p=grimoirePinch;if(!p)return;prevent(e);
        const fingers=pair(e.touches,p);if(fingers.some(t=>!t))return;
        const pt=points(fingers);p.target=grimoireBoundScale(p.scale*pt.d/p.distance);p.anchor.x=pt.x;p.anchor.y=pt.y;
        grimoirePageGeometry(p.width,p.height,p.target/p.scale);grimoireRestoreAnchor(p.anchor);
        document.getElementById('grimoire-zoom-label').textContent=Math.round(p.target*100)+'%';
    },{passive:false});
    const finish=e=>{
        if(!grimoirePinch||(e.type!=='touchcancel'&&pair(e.touches,grimoirePinch).every(Boolean)))return;prevent(e);
        const p=grimoireEndPreview();grimoireScale=p.target;
        if(Math.abs(p.target-p.scale)<.001){grimoireRestoreAnchor(p.anchor);return;}
        void renderGrimoirePage(grimoireCurrentPage,p.anchor);
    };
    box.addEventListener('touchend',finish,{passive:false});box.addEventListener('touchcancel',finish,{passive:false});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&grimoirePinch){const p=grimoireEndPreview();grimoireScale=p.scale;document.getElementById('grimoire-zoom-label').textContent=Math.round(p.scale*100)+'%';}});
    // A short horizontal single-finger swipe at fit width changes pages, never a pinch or selection.
    let swipe=null;
    const selectionActive=()=>{const sel=window.getSelection?.();return !!(sel&&!sel.isCollapsed&&document.getElementById('grimoire-text-layer')?.contains(sel.anchorNode));};
    box.addEventListener('touchstart',e=>{swipe=null;if(e.touches.length!==1||grimoirePinch||!grimoireReady||grimoireOpenBusy||selectionActive())return;const p=e.touches[0];swipe={id:p.identifier,x:p.clientX,y:p.clientY,time:performance.now(),left:box.scrollLeft<=3,right:box.scrollLeft>=box.scrollWidth-box.clientWidth-3,top:box.scrollTop};},{passive:true});
    box.addEventListener('touchmove',e=>{if(!swipe)return;if(e.touches.length!==1||grimoirePinch||Math.abs(e.touches[0].clientY-swipe.y)>35)swipe=null;},{passive:true});
    box.addEventListener('touchcancel',()=>{swipe=null;},{passive:true});
    box.addEventListener('touchend',e=>{const start=swipe;swipe=null;if(!start||e.touches.length||selectionActive()||grimoirePinch||!grimoireReady||grimoireOpenBusy||performance.now()-start.time>450)return;const p=Array.from(e.changedTouches).find(t=>t.identifier===start.id);if(!p)return;const dx=p.clientX-start.x,dy=p.clientY-start.y;if(Math.abs(dx)>=65&&Math.abs(dx)>Math.abs(dy)*2&&Math.abs(box.scrollTop-start.top)<12&&(dx<0?start.right:start.left)){if(e.cancelable)e.preventDefault();void changeGrimoirePage(dx<0?1:-1);}},{passive:false});
    grimoireTextHint();
}


let grimoireEnginePromise=null;
function grimoireEngineMessage(error){
    if(error?.message!=='PDF engine unavailable')return '';
    return grimoireT(
        'Mesin PDF belum dapat dimuat. Sambungkan ke internet lalu coba lagi.',
        'The PDF engine could not load. Connect to the internet and retry.',
        'PDFエンジンを読み込めません。インターネットに接続して再試行してください。'
    );
}
function grimoireDocumentOptions(bytes){
    const resources='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
    return {data:bytes,isEvalSupported:false,disableFontFace:false,useSystemFonts:false,cMapUrl:resources+'cmaps/',cMapPacked:true,standardFontDataUrl:resources+'standard_fonts/'};
}
function ensureGrimoireEngine(){
    const configure=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';return window.pdfjsLib;};
    if(window.pdfjsLib)return Promise.resolve(configure());
    if(grimoireEnginePromise)return grimoireEnginePromise;
    grimoireEnginePromise=new Promise((resolve,reject)=>{
        const script=document.createElement('script');let timer;
        const fail=()=>{clearTimeout(timer);script.remove();grimoireEnginePromise=null;reject(Error('PDF engine unavailable'));};
        script.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';script.async=true;
        script.onload=()=>{clearTimeout(timer);if(window.pdfjsLib)resolve(configure());else fail();};script.onerror=fail;
        timer=setTimeout(fail,12000);document.head.appendChild(script);
    });
    return grimoireEnginePromise;
}

function ensureGrimoireBookmarks() {
    if (!gameState.grimoireBookmarks || typeof gameState.grimoireBookmarks !== 'object') {
        gameState.grimoireBookmarks = {};
    }
    return gameState.grimoireBookmarks;
}

function renderGrimoireBookmarks() {
    const bm = ensureGrimoireBookmarks();
    const entries = Object.entries(bm);
    const countEl = document.getElementById('grimoire-bookmark-count');
    const listEl = document.getElementById('grimoire-bookmark-list');
    if (countEl) countEl.textContent = `${entries.length} File`;
    if (!listEl) return;

    if (entries.length === 0) {
        listEl.innerHTML = `<span style="font-size: 10px; color: #64748b;">Belum ada bookmark tersimpan.</span>`;
        return;
    }

    listEl.innerHTML = entries.map(([fileName, info]) => `
        <div style="background: rgba(15,23,42,0.9); border: 1px solid rgba(245,158,11,0.4); border-radius: 0.55rem; padding: 4px 8px; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; flex-shrink: 0;">
            <span style="font-size: 10px; color: #fcd34d; font-weight: 700;">🔖 ${escapeHtml(fileName.length > 22 ? fileName.slice(0, 20) + '…' : fileName)}</span>
            <span class="font-display" style="font-size: 10px; color: #67e8f9; font-weight: 700;">Hal ${info.page}/${info.totalPages || '?'}</span>
            <button type="button" data-filename="${escapeHtml(fileName)}" onclick="deleteGrimoireBookmark(this.dataset.filename)" style="color: #f87171; font-size: 12px; font-weight: bold; padding: 2px 6px; margin-left: 2px; cursor: pointer;" title="Hapus Bookmark">✕</button>
        </div>
    `).join('');
}

function deleteGrimoireBookmark(fileName) {
    const bm = ensureGrimoireBookmarks();
    SoundFX.playClick();
    delete bm[fileName];
    saveState();
    renderGrimoireBookmarks();
}

// Reading history is local-only and separate from RPG saves and manual bookmarks.
let grimoireRecentKey = null, grimoireOpenBusy = false, grimoireRenderVersion = 0;
let grimoireRecentListVersion = 0, grimoirePendingRemove = null;
const grimoireT = (id,en,ja) => v6Text(id,en,ja);
function grimoireStatus(message) {
    for(const id of ['grimoire-recent-status','grimoire-reader-status']){const el=document.getElementById(id);if(el)el.textContent=message;}
}
function grimoireDB() {
    return new Promise((resolve,reject) => {
        if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
        const req = indexedDB.open('system-rpg-grimoire-v1',1);
        req.onupgradeneeded = () => {
            req.result.createObjectStore('books',{keyPath:'key'});
            req.result.createObjectStore('files');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        req.onblocked = () => reject(new Error('Reading history database blocked'));
    });
}
async function grimoireTransaction(stores,mode,operation) {
    const db = await grimoireDB();
    try {
        return await new Promise((resolve,reject) => {
            const tx = db.transaction(stores,mode);
            let result;
            tx.oncomplete = () => resolve(result);
            tx.onabort = tx.onerror = () => reject(tx.error || new Error('Reading history transaction failed'));
            try { operation(tx, value => { result = value; }); }
            catch (err) { try {tx.abort();} catch (_) {} reject(err); }
        });
    } finally { db.close(); }
}
function grimoireRead(store,key) {
    return grimoireTransaction([store],'readonly',(tx,set) => {
        const req = key === undefined ? tx.objectStore(store).getAll() : tx.objectStore(store).get(key);
        req.onsuccess = () => set(req.result);
    });
}
function grimoireSaveBook(meta,file) {
    return grimoireTransaction(['books','files'],'readwrite',tx => {
        tx.objectStore('books').put(meta); tx.objectStore('files').put(file,meta.key);
    }).then(result=>{window.schedulePdfLibraryBackup?.();return result;});
}
function grimoireSavePosition(key,page,totalPages) {
    if (!key) return Promise.resolve();
    return grimoireTransaction(['books'],'readwrite',tx => {
        const store = tx.objectStore('books'), req = store.get(key);
        req.onsuccess = () => { if (req.result) store.put({...req.result,page,totalPages,updatedAt:Date.now()}); };
    });
}
async function grimoireFileKey(bytes) {
    if (window.crypto && crypto.subtle) {
        try { const digest=await crypto.subtle.digest('SHA-256',bytes); return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join(''); } catch (_) {}
    }
    // Unique fallback: never confuse two different PDFs with the same filename.
    return 'local-'+Date.now()+'-'+Math.random().toString(36).slice(2);
}
// Unified Settings backup: PDF metadata and optional cached PDF bytes. No library reset.
const grimoireBackupLimit=100*1024*1024;
function grimoireBackupMeta(b){
    return {key:b.key,name:b.name,page:b.page||1,totalPages:b.totalPages||1,
        marks:Array.isArray(b.marks)?[...new Set(b.marks)]:[],favorite:!!b.favorite,finished:!!b.finished,
        updatedAt:b.updatedAt||0,size:b.size||0,cover:b.cover||'',legacyBookmarkChecked:!!b.legacyBookmarkChecked};
}
function grimoireBackupValidate(x){
    if(!x||x.version!==1||!Array.isArray(x.books)||!Array.isArray(x.files))throw Error('Invalid PDF backup');
    const keys=new Set(),fileKeys=new Set();let bytes=0;
    for(const b of x.books){
        if(!b||typeof b.key!=='string'||!b.key||b.key.length>256||keys.has(b.key)||typeof b.name!=='string'||!b.name||
           !Number.isInteger(b.totalPages)||b.totalPages<1||!Number.isInteger(b.page)||b.page<1||b.page>b.totalPages||
           !Array.isArray(b.marks)||b.marks.some(n=>!Number.isInteger(n)||n<1||n>b.totalPages)||
           !Number.isFinite(b.updatedAt)||b.updatedAt<0||!Number.isSafeInteger(b.size)||b.size<0||
           typeof b.cover!=='string'||(b.cover&&!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(b.cover)))throw Error('Invalid PDF metadata');
        keys.add(b.key);
    }
    for(const f of x.files){
        if(!f||!keys.has(f.key)||fileKeys.has(f.key)||typeof f.data!=='string'||!f.data.length||f.data.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(f.data))throw Error('Invalid PDF file backup');
        fileKeys.add(f.key);bytes+=f.data.length;if(bytes>grimoireBackupLimit)throw Error('PDF backup exceeds 100 MB');
    }
}
async function grimoireCaptureBackup(includeFiles=false, maxBytes=grimoireBackupLimit){
    const snapshot=await grimoireTransaction(includeFiles?['books','files']:['books'],'readonly',(tx,set)=>{
        const req=tx.objectStore('books').getAll();req.onsuccess=()=>{
            const books=req.result.map(grimoireBackupMeta),blobs=[];set({books,blobs});
            if(includeFiles)for(const b of books){const f=tx.objectStore('files').get(b.key);f.onsuccess=()=>{if(f.result){b.size=f.result.size;blobs.push({key:b.key,blob:f.result});}};}
        };
    });
    const out={version:1,books:snapshot.books,files:[]};
    let estimate=new Blob([JSON.stringify(out)]).size;
    const T=grimoireT;
    if(estimate>maxBytes)throw Error(T('Metadata PDF melebihi batas backup.','PDF metadata exceeds backup limit.','PDF情報がバックアップ上限を超えています。'));
    for(const {key,blob} of snapshot.blobs){
        if(!(blob instanceof Blob))throw Error('Invalid cached PDF');
        estimate+=Math.ceil(blob.size/3)*4+key.length+50;
        if(estimate>maxBytes)throw Error(T('Backup terlalu besar. Nonaktifkan opsi file PDF asli, lalu ekspor ulang.','Backup too large. Uncheck original PDF files and export again.','バックアップが大きすぎます。元のPDFを含める設定を解除して再度書き出してください。'));
        const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
        out.files.push({key,data});
    }
    grimoireBackupValidate(out);return out;
}
async function grimoireRestoreBackup(x){
    grimoireBackupValidate(x);
    const files=new Map(),oldBooks=new Map(),oldFiles=new Map();
    for(const f of x.files){
        const bytes=Uint8Array.from(atob(f.data),c=>c.charCodeAt(0));
        const book=x.books.find(b=>b.key===f.key);
        if(bytes.length!==book.size||!new TextDecoder().decode(bytes.subarray(0,1024)).includes('%PDF-'))throw Error('Invalid PDF bytes');
        if(/^[a-f0-9]{64}$/.test(f.key)&&window.crypto?.subtle&&await grimoireFileKey(bytes)!==f.key)throw Error('PDF checksum mismatch');
        files.set(f.key,new Blob([bytes],{type:'application/pdf'}));
    }
    // Restore missing PDF bytes from the selected backup folder. Embedded JSON files take priority.
    for(const book of x.books){if(files.has(book.key)||await grimoireRead('files',book.key))continue;const blob=await window.readExternalPdfBackup?.(book);if(blob)files.set(book.key,blob);}
    // All reader writes are atomic within IndexedDB; return a compensating operation
    // if the separate game-state write subsequently fails.
    await grimoireTransaction(['books','files'],'readwrite',tx=>{
        const b=tx.objectStore('books'),f=tx.objectStore('files');
        for(const meta of x.books){
            const r=b.get(meta.key);r.onsuccess=()=>{oldBooks.set(meta.key,r.result);b.put({...r.result,...grimoireBackupMeta(meta)});};
            if(files.has(meta.key)){const q=f.get(meta.key);q.onsuccess=()=>{oldFiles.set(meta.key,q.result);f.put(files.get(meta.key),meta.key);};}
        }
    });
    return ()=>grimoireTransaction(['books','files'],'readwrite',tx=>{
        const b=tx.objectStore('books'),f=tx.objectStore('files');
        for(const [k,v] of oldBooks)v===undefined?b.delete(k):b.put(v);
        for(const [k,v] of oldFiles)v===undefined?f.delete(k):f.put(v,k);
    });
}
let grimoireActiveMeta=null,grimoireFilter='all',grimoireSearch='',grimoireCoverBusy=false;
async function grimoireCover(doc){let c;try{const pg=await doc.getPage(1),v=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(180/v.width,240/v.height)});c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return c.toDataURL('image/webp',.78);}catch(_){return '';}finally{if(c)c.width=c.height=1;}}
function grimoireUpdateMeta(key,patch){return grimoireTransaction(['books'],'readwrite',tx=>{const store=tx.objectStore('books'),req=store.get(key);req.onsuccess=()=>{if(req.result)store.put({...req.result,...patch});};});}
async function renderGrimoireRecent(){
 const version=++grimoireRecentListVersion,el=document.getElementById('grimoire-recent-list');if(!el)return;
 const T=grimoireT,heading=document.getElementById('grimoire-recent-heading'),search=document.getElementById('grimoire-search'),filter=document.getElementById('grimoire-filter');
 heading.textContent=T('Perpustakaan PDF','PDF Library','PDFライブラリー');search.placeholder=T('Cari buku…','Search books…','本を検索…');filter.options[0].textContent=T('Semua','All books','すべて');filter.options[1].textContent=T('Favorit','Favorites','お気に入り');filter.options[2].textContent=T('Selesai','Finished','読了');
 try{const books=await grimoireRead('books');if(version!==grimoireRecentListVersion)return;
 el.replaceChildren();const found=books.sort((a,b)=>b.updatedAt-a.updatedAt).filter(b=>(grimoireFilter==='all'||(grimoireFilter==='favorite'?b.favorite:b.finished))&&b.name.toLowerCase().includes(grimoireSearch.toLowerCase()));
 for(const b of found){const row=document.createElement('div');row.className='immersive-book';const open=document.createElement('button');open.type='button';open.className='immersive-book-open';open.onclick=()=>openGrimoireRecent(b.key);const cover=document.createElement(b.cover?'img':'span');cover.className='immersive-cover';if(b.cover){cover.src=b.cover;cover.alt='';cover.loading='lazy';}else{cover.textContent='📖';cover.dataset.coverKey=b.key;}const info=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small'),bar=document.createElement('progress');title.textContent=b.name;sub.textContent=`${T('Hal','Page','ページ')} ${b.page||1} / ${b.totalPages||'?'}${b.size?' · '+(b.size/1048576).toFixed(1)+' MB':''}`;bar.max=Math.max(1,b.totalPages||1);bar.value=Math.min(bar.max,b.page||1);info.append(title,sub,bar);open.append(cover,info);row.append(open);
 const actions=document.createElement('div');actions.className='immersive-book-actions';for(const [label,desc,fn] of [[b.favorite?'★':'☆',T('Favorit','Favorite','お気に入り'),()=>grimoireUpdateMeta(b.key,{favorite:!b.favorite})],[b.finished?'✓✓':'✓',T('Tandai selesai','Mark finished','読了を切替'),()=>grimoireUpdateMeta(b.key,{finished:!b.finished})],[grimoirePendingRemove===b.key?'?':'×',T('Hapus salinan','Remove copy','コピーを削除'),()=>removeGrimoireRecent(b.key)]]){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.title=desc;btn.setAttribute('aria-label',desc);btn.onclick=async()=>{try{await fn();await renderGrimoireRecent();}catch(_){grimoireStatus(T('Gagal menyimpan','Could not save','保存できません'));}};actions.append(btn);}row.append(actions);el.append(row);}
 if(!found.length)el.textContent=T('Tidak ada buku. Impor PDF untuk memulai.','No books found. Import a PDF to begin.','本がありません。PDFを追加してください。');
 grimoireObserveCovers(el);
 }catch(_){el.textContent=T('Riwayat tidak tersedia','History unavailable','履歴を利用できません');}
}
let coverObserver=null,coverQueue=[],coverFailed=new Set();
function grimoireObserveCovers(el){coverObserver?.disconnect();if(!window.IntersectionObserver)return;coverObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const k=e.target.dataset.coverKey;coverObserver.unobserve(e.target);if(k&&!coverFailed.has(k)&&!coverQueue.includes(k))coverQueue.push(k);}void grimoireFillCovers();});for(const e of el.querySelectorAll('[data-cover-key]'))coverObserver.observe(e);}
async function grimoireFillCovers(){if(grimoireCoverBusy||grimoireOpenBusy||grimoirePdfDoc)return;grimoireCoverBusy=true;try{while(coverQueue.length&&!grimoireOpenBusy&&!grimoirePdfDoc){const key=coverQueue.shift();let doc,task;try{const meta=await grimoireRead('books',key);if(!meta||meta.cover)continue;const file=await grimoireRead('files',key);if(!file)continue;const engine=await ensureGrimoireEngine();if(grimoireOpenBusy||grimoirePdfDoc){coverQueue.unshift(key);break;}task=engine.getDocument(grimoireDocumentOptions(await file.arrayBuffer()));doc=await task.promise;const cover=await grimoireCover(doc);if(cover){await grimoireUpdateMeta(key,{cover,size:file.size});for(const e of document.querySelectorAll('[data-cover-key]'))if(e.dataset.coverKey===key){const img=document.createElement('img');img.className='immersive-cover';img.src=cover;img.alt='';e.replaceWith(img);}}else coverFailed.add(key);}catch(_){coverFailed.add(key);}finally{try{if(doc)await doc.destroy();else await task?.destroy();}catch(_){}}}}finally{grimoireCoverBusy=false;}}
function grimoireShowControls(on){document.getElementById('grimoire-reader-workspace').classList.toggle('immersive-controls',on);}
function grimoireReaderSync(page){const btn=document.getElementById('grimoire-quick-mark'),slider=document.getElementById('grimoire-slider'),label=document.getElementById('grimoire-counter'),marks=document.getElementById('grimoire-marks');if(!btn)return;const selected=grimoireActiveMeta?.marks||[];btn.classList.toggle('marked',selected.includes(page));btn.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" stroke="currentColor" stroke-width="1.8" fill="'+(selected.includes(page)?'currentColor':'none')+'"/></svg>';btn.setAttribute('aria-pressed',String(selected.includes(page)));slider.max=grimoireTotalPages;slider.value=page;label.textContent=`${page} / ${grimoireTotalPages}`;marks.replaceChildren(new Option(grimoireT('Bookmark','Bookmarks','しおり'),''));for(const n of [...selected].sort((a,b)=>a-b))marks.add(new Option(String(n),String(n)));}
async function grimoireToggleMark(){if(!grimoireReady||!grimoireActiveMeta||grimoireOpenBusy)return;SoundFX.playClick();const n=grimoireLastRenderedPage,old=grimoireActiveMeta.marks||[],marks=old.includes(n)?old.filter(x=>x!==n):[...old,n];try{if(!grimoireRecentKey)throw Error('Not cached');await grimoireUpdateMeta(grimoireRecentKey,{marks});grimoireActiveMeta.marks=marks;grimoireReaderSync(n);}catch(_){grimoireStatus(grimoireT('Bookmark gagal disimpan','Bookmark could not be saved','しおりを保存できません'));}}
async function removeGrimoireRecent(key) {
    SoundFX.playClick(); if(grimoireOpenBusy)return;
    if(grimoirePendingRemove!==key){grimoirePendingRemove=key;grimoireStatus(grimoireT('Tekan Hapus? untuk menghapus salinan lokal saja. File asli dan bookmark lama tetap aman; bookmark lokal buku ini ikut dihapus.','Press Remove? to delete only the cached copy. The original file and legacy bookmarks remain; local bookmarks for this book are removed.','「削除？」を押すと保存コピーのみ削除します。元のファイルと旧しおりは残りますが、この本のローカルしおりは削除されます。'));await renderGrimoireRecent();return;}
    grimoirePendingRemove=null;
    try { await grimoireTransaction(['books','files'],'readwrite',tx=>{tx.objectStore('books').delete(key);tx.objectStore('files').delete(key);});if(grimoireRecentKey===key)grimoireRecentKey=null;grimoireStatus(''); }
    catch(err){grimoireStatus(grimoireT('Gagal menghapus salinan.','Could not remove copy.','コピーを削除できませんでした。'));}
    await renderGrimoireRecent();
}
async function openGrimoireRecent(key){
    SoundFX.playClick();if(grimoireOpenBusy)return;grimoireOpenBusy=true;grimoirePendingRemove=null;grimoireStatus('');
    try{
        const meta=await grimoireRead('books',key),file=await grimoireRead('files',key);
        if(!meta||!file)throw new Error('Missing cached PDF');
        await loadGrimoireFile(file,meta.name,key,meta);
    }catch(err){console.warn('PDF history:',err);grimoireStatus(grimoireEngineMessage(err)||grimoireT('PDF tidak dapat dibuka. Coba buka kembali file aslinya.','Could not open PDF. Try opening the original file again.','PDFを開けません。元のファイルを開き直してください。'));}
    finally{grimoireOpenBusy=false;await renderGrimoireRecent();}
}
// Multi-file import keeps only one live PDF document in memory. Additional PDFs enter the history.
async function cacheGrimoireFile(file){
    const engine=await ensureGrimoireEngine(),bytes=await file.arrayBuffer(),key=await grimoireFileKey(bytes);
    const previous=await grimoireRead('books',key);
    if(previous&&await grimoireRead('files',key))return;
    const task=engine.getDocument(grimoireDocumentOptions(bytes));let doc;
    try{doc=await task.promise;await grimoireSaveBook({...previous,key,name:file.name,page:Math.min(doc.numPages,Math.max(1,previous?.page||1)),totalPages:doc.numPages,updatedAt:Date.now(),size:file.size,cover:previous?.cover||await grimoireCover(doc)},file);}
    finally{try{if(doc)await doc.destroy();else await task.destroy();}catch(_){} }
}
let grimoireLastRenderedPage=1,grimoireClosing=false,grimoireBodyOverflow=null;
function openGrimoireWorkspace(){
    const node=document.getElementById('grimoire-reader-workspace');
    if(node.parentElement!==document.body)document.body.appendChild(node);
    if(grimoireBodyOverflow===null)grimoireBodyOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';node.classList.remove('hidden');node.classList.add('rpg-reader-full');
}
async function closeGrimoireReader(){
    const node=document.getElementById('grimoire-reader-workspace');
    if(!node||node.classList.contains('hidden')||grimoireClosing||grimoireOpenBusy)return false;
    SoundFX.playClick();grimoireClosing=true;grimoireOpenBusy=true;
    const doc=grimoirePdfDoc,key=grimoireRecentKey,page=grimoireLastRenderedPage,total=grimoireTotalPages;
    ++grimoireRenderVersion;grimoireClearWarm();grimoireReady=false;grimoireEndPreview();grimoireClearSelection();grimoireCancelText();
    grimoireShowControls(false);
    node.classList.add('hidden');node.classList.remove('rpg-reader-full');document.body.style.overflow=grimoireBodyOverflow??'';grimoireBodyOverflow=null;
    grimoirePdfDoc=null;grimoireRecentKey=null;
    try{if(grimoireRenderTask){const task=grimoireRenderTask;grimoireRenderTask=null;try{task.cancel();await task.promise;}catch(_){} }if(key)await grimoireSavePosition(key,page,total);}
    catch(err){grimoireStatus(grimoireT('Halaman terakhir gagal disimpan.','Last page could not be saved.','最終ページを保存できませんでした。'));}
    finally{try{await doc?.destroy();}catch(_){}const canvas=document.getElementById('grimoire-pdf-canvas');canvas.width=1;canvas.height=1;grimoireClosing=false;grimoireOpenBusy=false;document.getElementById('grimoire-empty-hint')?.classList.remove('hidden');await renderGrimoireRecent();}
    return true;
}
window.grimoireBack=()=>{const node=document.getElementById('grimoire-reader-workspace');if(!node||node.classList.contains('hidden'))return false;const sel=getSelection();if(sel&&!sel.isCollapsed&&document.getElementById('grimoire-text-layer')?.contains(sel.anchorNode)){grimoireClearSelection();return true;}if(node.classList.contains('immersive-controls')){grimoireShowControls(false);return true;}void closeGrimoireReader();return true;};
// Android's native Back bridge calls this synchronously, returning true for handled overlays.
installBackNavigation();
async function handleGrimoirePdfUpload(e) {
    const files=Array.from(e.target.files||[]);e.target.value='';if(!files.length||grimoireOpenBusy)return;
    SoundFX.playClick();grimoireOpenBusy=true;grimoirePendingRemove=null;grimoireStatus('');
    const failed=[];let first=null,engineMessage='';
    grimoireStatus(grimoireT('Memuat PDF…','Loading PDFs…','PDFを読み込み中…'));
    try{
        for(const file of files){try{if(!first){await loadGrimoireFile(file,file.name,null,null);first=file;}else await cacheGrimoireFile(file);}catch(err){console.warn('PDF import:',err);engineMessage=grimoireEngineMessage(err)||engineMessage;failed.push(file.name);}}
        if(failed.length)grimoireStatus(engineMessage||grimoireT('Gagal membuka/menyimpan: ','Could not open/save: ','開く・保存できないファイル: ')+failed.join(', '));else if(grimoireRecentKey)grimoireStatus('');
    }finally{grimoireOpenBusy=false;await renderGrimoireRecent();}
}
async function loadGrimoireFile(file,name,key,meta){
    const engine=await ensureGrimoireEngine();
    const bytes=await file.arrayBuffer();
    if(!key){key=await grimoireFileKey(bytes);try{meta=await grimoireRead('books',key);}catch(_) {}}
    const loadingTask=engine.getDocument(grimoireDocumentOptions(bytes));
    let doc;
    try { doc=await loadingTask.promise; } catch(err){try{await loadingTask.destroy();}catch(_){}throw err;}
    // Switch only after parsing succeeds; cancel any obsolete rendering before replacing the document.
    ++grimoireRenderVersion;grimoireClearWarm();
    grimoireReady=false;grimoireEndPreview();grimoireClearSelection();grimoireCancelText();
    if(grimoireRenderTask){try{grimoireRenderTask.cancel();await grimoireRenderTask.promise;}catch(_){} grimoireRenderTask=null;}
    const old=grimoirePdfDoc;grimoirePdfDoc=doc;if(old&&old!==doc){try{await old.destroy();}catch(_) {}}
    grimoireCurrentFileName=name;grimoireTotalPages=doc.numPages;grimoireRecentKey=null;
    grimoireCopyAllowed=true;
    try{const permissions=await doc.getPermissions();if(Array.isArray(permissions))grimoireCopyAllowed=permissions.includes(engine.PermissionFlag?.COPY??16);}catch(_){grimoireCopyAllowed=false;}
    const box=document.getElementById('grimoire-viewport');box.scrollTop=0;box.scrollLeft=0;
    const legacy=Object.hasOwn(ensureGrimoireBookmarks(),name)?ensureGrimoireBookmarks()[name]:null;
    const validLegacy=legacy&&legacy.totalPages===doc.numPages&&Number.isInteger(legacy.page)&&legacy.page>=1&&legacy.page<=doc.numPages;
    const saved=meta||(validLegacy?legacy:null);
    const marks=Array.isArray(meta?.marks)?meta.marks.filter(n=>Number.isInteger(n)&&n>=1&&n<=doc.numPages):[];
    if(!meta?.legacyBookmarkChecked&&!Array.isArray(meta?.marks)&&validLegacy){
        // Old bookmarks have only a title and page count. Do not guess between known duplicate titles.
        try{const books=await grimoireRead('books');if(!books.some(b=>b.key!==key&&b.name===name&&b.totalPages===doc.numPages))marks.push(legacy.page);}catch(_){}
    }
    grimoireActiveMeta={...(meta||{}),key,name,totalPages:doc.numPages,marks:[...new Set(marks)],legacyBookmarkChecked:true};
    grimoireCurrentPage=(saved&&Number.isInteger(saved.page)&&saved.page>=1&&saved.page<=doc.numPages)?saved.page:1;
    document.getElementById('grimoire-empty-hint').classList.add('hidden');
    openGrimoireWorkspace();
    grimoireFitMode="page";grimoireShowControls(false);
    grimoireLastRenderedPage=grimoireCurrentPage;
    document.getElementById('grimoire-file-title').textContent=name;
    await fitGrimoireWidth(true);
    try{
        const cover=meta?.cover||await grimoireCover(doc);
        await grimoireSaveBook({...grimoireActiveMeta,cover,size:file.size,page:grimoireCurrentPage,updatedAt:Date.now()},file);
        grimoireRecentKey=key;
    }catch(err){console.warn('PDF cache:',err);grimoireStatus(grimoireT('PDF terbuka, tetapi salinan tidak tersimpan. Penyimpanan mungkin penuh atau tidak tersedia.','PDF opened, but the copy could not be saved. Storage may be full or unavailable.','PDFは開きましたが保存できません。空き容量や保存機能を確認してください。'));}
}
function grimoireCanvasScale(width,height,dpr){
    if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('Invalid PDF page size');
    return Math.min(Math.max(1,Number(dpr)||1),3,4096/width,4096/height,Math.sqrt(6000000/width/height));
}
async function renderGrimoirePage(pageNum,anchor=null) {
    if (!grimoirePdfDoc) return;
    const doc=grimoirePdfDoc,version=++grimoireRenderVersion;
    const target=Math.max(1,Math.min(grimoireTotalPages,pageNum));
    const previous=grimoireLastRenderedPage;grimoireCurrentPage=target;
    grimoireReady=false;grimoireEndPreview();grimoireClearSelection();grimoireCancelText();grimoireTextHint('loading');
    try{
        const page=await grimoireGetPage(doc,target);if(version!==grimoireRenderVersion)return;
        if(grimoireRenderTask){try{grimoireRenderTask.cancel();await grimoireRenderTask.promise;}catch(_){} }
        if(version!==grimoireRenderVersion)return;
        if(previous!==target&&!anchor&&Math.abs(grimoireScale-grimoireFitScale)<.015){
            const box=document.getElementById('grimoire-viewport'),css=getComputedStyle(box),size=page.getViewport({scale:1});
            grimoireFitScale=grimoireFitFor(box,size);
            grimoireScale=grimoireFitScale;
        }
        const viewport=page.getViewport({scale:grimoireScale});
        const dpr=grimoireCanvasScale(viewport.width,viewport.height,Math.max(2,window.devicePixelRatio||1));
        const canvas=document.getElementById('grimoire-pdf-canvas'),ctx=canvas.getContext('2d');
        canvas.width=Math.max(1,Math.ceil(viewport.width*dpr));canvas.height=Math.max(1,Math.ceil(viewport.height*dpr));
        canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';
        grimoirePageGeometry(viewport.width,viewport.height);
        if(anchor)grimoireRestoreAnchor(anchor);else if(previous!==target){const box=document.getElementById('grimoire-viewport');box.scrollTop=0;box.scrollLeft=0;}
        const task=page.render({canvasContext:ctx,viewport,transform:[canvas.width/viewport.width,0,0,canvas.height/viewport.height,0,0]});grimoireRenderTask=task;
        await task.promise;if(version!==grimoireRenderVersion)return;
        grimoireRenderTask=null;grimoireReady=true;grimoireLastRenderedPage=target;
        void grimoireRenderText(page,viewport,version);
        grimoireSyncPageControl(target);
        document.getElementById('grimoire-zoom-label').textContent=Math.round(grimoireScale*100)+'%';
        grimoireWarmNext(doc,target,version);
        if(grimoireRecentKey){try{await grimoireSavePosition(grimoireRecentKey,target,doc.numPages);}catch(err){grimoireStatus(grimoireT('Halaman terakhir gagal disimpan.','Last page could not be saved.','最終ページを保存できませんでした。'));}}
    }catch(err){if(version!==grimoireRenderVersion||err?.name==='RenderingCancelledException')return;grimoireCurrentPage=grimoireLastRenderedPage;grimoireSyncPageControl();console.warn('PDF render:',err);grimoireStatus(grimoireT('Halaman PDF gagal ditampilkan.','Could not render PDF page.','PDFページを表示できませんでした。'));if(grimoireOpenBusy)throw err;}
}
window.addEventListener('system-language-changed',renderGrimoireRecent);
window.addEventListener('system-language-changed',()=>grimoireTextHint());
document.addEventListener('DOMContentLoaded',()=>{initGrimoireGestures();const box=document.getElementById('grimoire-viewport'),workspace=document.getElementById('grimoire-reader-workspace');let down=null;
 const selected=()=>{const sel=getSelection();return !!(sel&&!sel.isCollapsed);};
 box.addEventListener('pointerdown',e=>{if(!e.isPrimary){down=null;return;}down={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId};});
 box.addEventListener('pointercancel',()=>{down=null;});box.addEventListener('pointerup',e=>{const p=down;down=null;if(!p||p.id!==e.pointerId||performance.now()-p.t>280||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12||selected()||grimoirePinch||!grimoireReady||grimoireOpenBusy)return;const r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(grimoireScale>grimoireFitScale+.015){grimoireShowControls(!workspace.classList.contains('immersive-controls'));return;}if(x<.27)void changeGrimoirePage(-1);else if(x>.73)void changeGrimoirePage(1);else grimoireShowControls(!workspace.classList.contains('immersive-controls'));});
 document.getElementById('grimoire-search').oninput=e=>{grimoireSearch=e.target.value;void renderGrimoireRecent();};document.getElementById('grimoire-filter').onchange=e=>{grimoireFilter=e.target.value;void renderGrimoireRecent();};
 document.addEventListener('keydown',e=>{if(workspace.classList.contains('hidden')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||selected())return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();void changeGrimoirePage(e.key==='ArrowLeft'?-1:1);}});
 let resizeTimer;window.addEventListener('resize',()=>{if(workspace.classList.contains('hidden')||grimoireOpenBusy||!grimoireReady)return;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(grimoireReady&&!grimoireOpenBusy&&Math.abs(grimoireScale-grimoireFitScale)<.015)void fitGrimoireWidth(true);},150);});
},{once:true});
document.addEventListener('DOMContentLoaded',renderGrimoireRecent,{once:true});

function grimoireSyncPageControl(page=grimoireLastRenderedPage){
    const field=document.getElementById('grimoire-page-number'),total=document.getElementById('grimoire-page-total');
    if(field){field.max=String(grimoireTotalPages);field.value=String(page);}
    if(total)total.textContent='/ '+grimoireTotalPages;
    grimoireReaderSync(page);
}
async function jumpGrimoirePage(){
    if(!grimoirePdfDoc||grimoireOpenBusy||grimoireClosing)return false;
    const field=document.getElementById('grimoire-page-number');
    const target=Number(field.value);
    if(!field.value.trim()||!Number.isInteger(target)||target<1||target>grimoireTotalPages){
        grimoireStatus(grimoireT('Masukkan halaman 1–','Enter a page from 1–','ページ番号を1〜')+grimoireTotalPages+grimoireT('.','.','の範囲で入力してください。'));
        return false;
    }
    field.blur();SoundFX.playClick();grimoireStatus('');
    if(target===grimoireCurrentPage&&grimoireReady)return true;
    await renderGrimoirePage(target);return grimoireReady&&grimoireLastRenderedPage===target;
}
async function changeGrimoirePage(delta) {
    if (!grimoirePdfDoc || grimoireOpenBusy || !grimoireReady) return;
    const target = grimoireCurrentPage + delta;
    if (target < 1 || target > grimoireTotalPages) return;
    SoundFX.playClick();
    await renderGrimoirePage(target);
}

async function zoomGrimoire(delta) {
    if (!grimoirePdfDoc || grimoireOpenBusy) return;
    SoundFX.playClick();
    const next=grimoireBoundScale(+(grimoireScale+delta).toFixed(2));if(Math.abs(next-grimoireScale)<.001)return;
    const box=document.getElementById('grimoire-viewport'),rect=box.getBoundingClientRect();
    const anchor=grimoireAnchor(rect.left+rect.width/2,rect.top+rect.height/2);
    grimoireScale=next;await renderGrimoirePage(grimoireCurrentPage,anchor);
}

let grimoireFitMode="page";
function grimoireFitFor(box,size){const css=getComputedStyle(box),w=Math.max(1,box.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)),h=Math.max(1,box.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom));return grimoireFitMode==="width"?w/size.width:Math.min(w/size.width,h/size.height);}
function grimoireFit(mode){grimoireFitMode=mode;return fitGrimoireWidth();}
async function fitGrimoireWidth(silent=false) {
    if (!grimoirePdfDoc || (grimoireOpenBusy && !silent)) return;
    if(!silent) SoundFX.playClick();
    const viewportBox = document.getElementById('grimoire-viewport');
    const doc=grimoirePdfDoc,target=grimoireCurrentPage,version=grimoireRenderVersion;
    const page = await doc.getPage(target);
    if(doc!==grimoirePdfDoc||target!==grimoireCurrentPage||version!==grimoireRenderVersion)return;
    const unscaled = page.getViewport({ scale: 1.0 });
    const css=viewportBox?getComputedStyle(viewportBox):null;
    const availWidth=Math.max(1,(viewportBox?.clientWidth||340)-(css?(parseFloat(css.paddingLeft)||0)+(parseFloat(css.paddingRight)||0):16));
    grimoireFitScale = grimoireFitFor(viewportBox,unscaled);
    grimoireScale = grimoireFitScale;
    await renderGrimoirePage(grimoireCurrentPage);
}

function saveCurrentGrimoireBookmark() {
    if (!grimoirePdfDoc || !grimoireCurrentFileName) return;
    SoundFX.playQuestComplete();
    const bm = ensureGrimoireBookmarks();
    bm[grimoireCurrentFileName] = {
        page: grimoireCurrentPage,
        totalPages: grimoireTotalPages,
        updatedAt: getCurrentGameDateKey()
    };
    saveState();
    renderGrimoireBookmarks();
    spawnFloatingReward(`🔖 Bookmark Tersimpan: Hal ${grimoireCurrentPage} (${grimoireCurrentFileName})`);
}

// Initial Boot moved to bottom after all module declarations


// ==========================================
// MODULE BLOCK 2
// ==========================================

// ==========================================
// 13. PENGATURAN FONT DINAMIS
// ==========================================
const FONT_SCALES = {
    small: '14.25px',
    normal: '15px',
    large: '15.75px'
};

const FONT_FAMILIES = {
    cyber: "'Orbitron', sans-serif",
    clean: "'Inter', system-ui, -apple-system, sans-serif",
    tactical: "'Rajdhani', sans-serif",
    modern: "'Outfit', 'Noto Sans CJK JP', system-ui, sans-serif"
};

const SYSRPG_THEME_KEY = 'sysrpg_theme';
const ALLOWED_THEMES = ['cyber', 'crimson', 'cobalt', 'solar', 'cursed', 'emerald', 'monarch'];

function syncThemeChips(themeName) {
    const activeTheme = ALLOWED_THEMES.includes(themeName) ? themeName : 'cyber';
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-theme-choice') === activeTheme);
    });
}

function v94ApplyTheme(){
    const root=document.documentElement,chosen=ALLOWED_THEMES.includes(gameState.uiTheme)?gameState.uiTheme:'cyber';
    root.dataset.theme=chosen;root.dataset.mode=gameState.uiMode==='light'?'light':'dark';
    if(typeof v941SyncPreview==='function')v941SyncPreview();
}
function v94SetAppearance(theme,mode){
    const oldTheme=gameState.uiTheme,oldMode=gameState.uiMode;
    gameState.uiTheme=ALLOWED_THEMES.includes(theme)?theme:'cyber';gameState.uiMode=mode==='light'?'light':'dark';
    if(saveState()!==true){gameState.uiTheme=oldTheme;gameState.uiMode=oldMode;v94ApplyTheme();return false;}
    try{localStorage.setItem(SYSRPG_THEME_KEY,gameState.uiTheme);}catch(_){}
    v94ApplyTheme();SoundFX.playClick();return true;
}
function setAppTheme(themeName){return v94SetAppearance(themeName,gameState.uiMode);}
function v94SetMode(mode){return v94SetAppearance(document.documentElement.dataset.theme,mode);}
window.setAppTheme = setAppTheme;

function openFontSettingsModal() {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const savedTheme = (typeof gameState !== 'undefined' && gameState.uiTheme) ||
        (() => {
            try { return localStorage.getItem(SYSRPG_THEME_KEY) || 'cyber'; } catch (_) { return 'cyber'; }
        })();
    syncThemeChips(savedTheme);
    v941ResetPreview(false);
    v941Localize();
    const modal = document.getElementById('font-settings-modal');
    if (modal) {
        window.R3Surfaces?.syncSettings?.();
        modal.classList.remove('hidden');
        modal.scrollTop = 0; // Always open Settings at the top on small screens.
    }
}

function closeFontSettingsModal() {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const modal = document.getElementById('font-settings-modal');
    if (modal) modal.classList.add('hidden');
    v941ResetPreview(false);
}

function applySavedFontSettings() {
    const scaleKey = (typeof gameState !== 'undefined' && gameState.fontScale) || localStorage.getItem('sysrpg_zoom_key') || 'normal';
    const famKey = (typeof gameState !== 'undefined' && gameState.fontFamily) || localStorage.getItem('sysrpg_ffam_key') || 'clean';

    document.documentElement.style.setProperty('--app-font-scale', FONT_SCALES[scaleKey] || '15px');
    document.documentElement.dataset.rpgTextScale=scaleKey;
    document.documentElement.dataset.r3Font = ['clean','cyber','tactical'].includes(famKey)?famKey:'clean';
    document.documentElement.style.setProperty('--app-display-font', famKey==='cyber'?'Outfit, Inter, sans-serif':famKey==='tactical'?'Inter, Arial, sans-serif':'Inter, Arial, sans-serif');

    const btnInactive = 'padding: 0.55rem 0.25rem; border-radius: 0.5rem; border: 1px solid var(--v941-line); background: var(--v941-panel); font-size: 11px; font-weight: 700; color: var(--text-main);';
    const btnActive = 'padding: 0.55rem 0.25rem; border-radius: 0.5rem; border: 1px solid var(--v941-a); background: var(--v941-accent-surface); font-size: 11px; font-weight: 700; color: var(--v941-a);';

    document.querySelectorAll('.font-scale-btn').forEach(btn => {
        btn.style.cssText = btnInactive;
    });
    const activeScaleBtn = document.getElementById(`font-scale-${scaleKey}`);
    if (activeScaleBtn) {
        activeScaleBtn.style.cssText = btnActive;
    }

    document.querySelectorAll('.font-fam-btn').forEach(btn => {
        btn.style.cssText = btnInactive;
    });
    const activeFamBtn = document.getElementById(`font-fam-${famKey}`);
    if (activeFamBtn) {
        activeFamBtn.style.cssText = btnActive;
    }
}

function setAppFontScale(scaleKey) {
    localStorage.setItem('sysrpg_zoom_key', scaleKey);
    if (typeof gameState !== 'undefined') {
        gameState.fontScale = scaleKey;
        if (typeof saveState === 'function') saveState();
    }
    applySavedFontSettings();
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
}

function setAppFontFamily(famKey) {
    localStorage.setItem('sysrpg_ffam_key', famKey);
    if (typeof gameState !== 'undefined') {
        gameState.fontFamily = famKey;
        if (typeof saveState === 'function') saveState();
    }
    applySavedFontSettings();
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
}

(function initSystemThemeOnLoad() {
    let saved = 'cyber';
    if (typeof gameState !== 'undefined' && gameState.uiTheme && ALLOWED_THEMES.includes(gameState.uiTheme)) {
        saved = gameState.uiTheme;
    } else {
        try {
            saved = localStorage.getItem(SYSRPG_THEME_KEY) || 'cyber';
        } catch (_) {}
    }
    document.documentElement.setAttribute('data-theme', ALLOWED_THEMES.includes(saved) ? saved : 'cyber');
    if(!ALLOWED_THEMES.includes(gameState.uiTheme))gameState.uiTheme=ALLOWED_THEMES.includes(saved)?saved:'cyber';
    v94ApplyTheme();
})();

// ==========================================
// 14. ANIME LOFI 1-HOUR ENGINE (DUNGEON)
// ==========================================
let lofiCtx = null;
let lofiMasterGain = null;
let lofiIsPlaying = false;
let lofiPlaybackEpoch = 0;
let lofiPendingPlay = false;
let lofiLocalName = "";
let lofiBeatInterval = null;
let lofiNextBeat = 0;
let lofiCountdownInterval = null;
function v91LofiLimit(){try{const n=Number(localStorage.getItem('system_rpg_v91_lofi_limit')??3600);return Number.isInteger(n)&&n>=0&&n<=86400&&(n%60===0)?n:3600;}catch(_){return 3600;}}
function v91LofiReset(){return v91LofiLimit()||Infinity;}
let lofiRemainingSec = v91LofiReset();
let v94LastTick=0;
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
let lofiStep = 0;
let lofiUseLocalFile = false;
let rpgLofiTrack = 'moonlit';
const RPG_LOFI_LIBRARY = Object.freeze({
    moonlit:'moonlit-study.ogg', night:'night-quest.ogg',
    'rainy-window':'rainy-window.ogg', 'sakura-evening':'sakura-evening.ogg',
    'neon-station':'neon-station.ogg', 'quiet-library':'quiet-library.ogg',
    'midnight-rain':'midnight-rain.ogg', 'lantern-street':'lantern-street.ogg',
    'snowfall-dream':'snowfall-dream.ogg', 'dawn-over-campus':'dawn-over-campus.ogg',
    'spring-original':'spring-original.ogg', 'spring-lantern-walk':'spring-lantern-walk.ogg',
    synth:'classic-synth.ogg', 'afterglow-cafe':'afterglow-cafe.ogg', 'silent-horizon':'silent-horizon.ogg', 'starlit-train':'starlit-train.ogg'
});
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
        if (audio) {audio.src = RPG_LOFI_LIBRARY[rpgLofiTrack];audio.load();}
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

let lofiVinylSource = null;
let lofiVinylGain = null;

// 8-Bar Progresi Akor Anime Chillhop + Nada Bass + Skala Melodi
const ANIME_LOFI_PROGRESSION = [
    { bass: 87.31,  chords: [174.61, 220.00, 261.63, 329.63, 392.00], melody: [523.25, 0, 659.25, 587.33, 523.25, 440.00, 0, 392.00] }, // Fmaj9
    { bass: 82.41,  chords: [164.81, 196.00, 246.94, 293.66, 392.00], melody: [493.88, 587.33, 0, 493.88, 440.00, 392.00, 329.63, 0] }, // Em7
    { bass: 110.00, chords: [220.00, 261.63, 329.63, 392.00, 493.88], melody: [659.25, 0, 587.33, 523.25, 493.88, 523.25, 0, 440.00] }, // Am9
    { bass: 73.42,  chords: [146.83, 174.61, 220.00, 261.63, 329.63], melody: [392.00, 440.00, 523.25, 0, 440.00, 392.00, 349.23, 0] }, // Dm9
    { bass: 98.00,  chords: [196.00, 246.94, 293.66, 349.23, 440.00], melody: [587.33, 0, 523.25, 493.88, 440.00, 392.00, 440.00, 0] }, // G13
    { bass: 65.41,  chords: [130.81, 164.81, 196.00, 246.94, 293.66], melody: [523.25, 493.88, 392.00, 0, 329.63, 392.00, 440.00, 0] }, // Cmaj9
    { bass: 123.47, chords: [246.94, 293.66, 349.23, 440.00],         melody: [587.33, 0, 523.25, 493.88, 440.00, 0, 392.00, 440.00] }, // Bm7b5
    { bass: 82.41,  chords: [164.81, 207.65, 246.94, 293.66, 392.00], melody: [493.88, 523.25, 587.33, 659.25, 587.33, 493.88, 0, 0] }  // E7#9
];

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

// ==========================================
// 15. ANDROID HOME SCREEN WIDGET SYNC BRIDGE
// ==========================================
function syncAndroidHomeWidget() {
    // All callers use the same six-argument native contract.
    syncHomeScreenWidget();
}

installForegroundSync();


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
window.rpgFingerprintLifecycle=function(active,native=false){if(native)fpNativeForeground=!!active;else fpForeground=!!active;if(!active){clearFingerprintHoldTimers();stopAutoSplashFantasyBGM(false);if(fpAudioCtx){try{fpAudioCtx.close().catch(()=>{});}catch(_){}fpAudioCtx=null;}if(!isSplashUnlocking)setFingerprintFeedback('[ FINGERPRINT ]','', '#67e8f9',false);}else if(fpCanPlay())initSplashBgmAutoplay();};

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

document.addEventListener('visibilitychange',()=>window.rpgFingerprintLifecycle(!document.hidden));
window.addEventListener('pagehide',()=>window.rpgFingerprintLifecycle(false));
window.addEventListener('pageshow',()=>window.rpgFingerprintLifecycle(true));
window.addEventListener('blur',cancelFingerprintHold);
function initSplashBgmAutoplay(){
 if(!fpCanPlay())return;startAutoSplashFantasyBGM();if(fpRetry)return;let tries=0;
 fpRetry=setInterval(()=>{if(!fpCanPlay()||isSplashBgmPlaying||++tries>=50){clearInterval(fpRetry);fpRetry=null;return;}startAutoSplashFantasyBGM();},300);
}
if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',initSplashBgmAutoplay,{once:true});else initSplashBgmAutoplay();

    // ==========================================
// TUTORIAL & GUIDE BUTTON CLICK SOUND EFFECT
// ==========================================
// Beta 19: tutorial navigation uses the existing single UI click sound.
// The duplicate delegated click handler was intentionally removed.

let firstNotificationPromptPending=false;
let firstExactAlarmPromptPending=false;
function firstAlertPermissionPending(){return firstNotificationPromptPending||firstExactAlarmPromptPending;}
function requestInitialExactAlarm(){
    if(firstExactAlarmPromptPending)return true;
    try{firstExactAlarmPromptPending=window.AndroidBridge?.offerInitialExactAlarm?.(getReminderLang())===true;}catch(_){}
    return firstExactAlarmPromptPending;
}
const offeredAndroidAlertSettings=new Set();
async function offerAndroidAlertSettings(){
    if(window.AndroidBridge?.skipNotesAwakeningAudio?.())return;
    const bridge=window.AndroidBridge;
    if(firstAlertPermissionPending()||!bridge?.notificationAccessIssue||!bridge.openNotificationAccessSettings)return;
    const issue=bridge.notificationAccessIssue();
    if(!issue||offeredAndroidAlertSettings.has(issue)||!window.SystemDialog?.ask)return;
    if(issue==='exact'&&bridge.initialExactAlarmOffered?.()===true)return;
    offeredAndroidAlertSettings.add(issue);
    const message=issue==='exact'
        ? v6Text('Agar Reminder dan Dungeon bisa memberi notifikasi tepat waktu saat layar terkunci, izinkan Alarm & pengingat untuk SYSTEM RPG di pengaturan Android. Buka pengaturan sekarang?','For timely Reminder and Dungeon alerts while locked, allow Alarms & reminders for SYSTEM RPG in Android settings. Open settings now?','ロック中に通知を定刻に受け取るには、Android設定でSYSTEM RPGの「アラームとリマインダー」を許可してください。設定を開きますか？')
        : v6Text('Android memblokir notifikasi SYSTEM RPG. Buka pengaturan notifikasi sekarang?','Android is blocking SYSTEM RPG notifications. Open notification settings now?','AndroidでSYSTEM RPGの通知がブロックされています。通知設定を開きますか？');
    if(await window.SystemDialog.ask(message))bridge.openNotificationAccessSettings(issue);
}
function requestFirstNotificationPermission(){
    if(window.AndroidBridge?.skipNotesAwakeningAudio?.()&&!gameState.hunterRegistrationPending)return false;
    if(firstNotificationPromptPending)return true;
    try { firstNotificationPromptPending=window.AndroidBridge?.requestNotificationPermission?.()===true; }
    catch (error) { console.warn('Notification permission:',error); }
    if(!firstNotificationPromptPending){requestInitialExactAlarm();syncSystemReminders();}
    return firstNotificationPromptPending;
}
window.requestFirstNotificationPermission=requestFirstNotificationPermission;
window.onSystemNotificationPermissionResult=()=>{
    if(!firstNotificationPromptPending)return;
    firstNotificationPromptPending=false;
    syncSystemReminders();
    if(!requestInitialExactAlarm())resumeAfterAlertPermissions();
};
function resumeAfterAlertPermissions(){
    if(firstAlertPermissionPending())return;
    syncSystemReminders();
    showPendingDailyReport();
    window.systemResumeFirstTutorial?.();
    if(!gameState.pendingDailyReport)window.V7Motivation?.offer();
}
window.onSystemExactAlarmPermissionResult=()=>{
    firstExactAlarmPromptPending=false;
    resumeAfterAlertPermissions();
};
function finishFingerprintUnlock() {
    const pad = document.getElementById('btn-fingerprint-auth');
    const icon = document.getElementById('fp-svg-icon');
    const statusText = document.getElementById('fp-status-text');
    const subText = document.getElementById('fp-sub-text');
    const splash = document.getElementById('system-splash-screen');

    if (typeof playBiometricAudio === 'function') playBiometricAudio('success');
    if (typeof triggerFingerprintVibrate === 'function') triggerFingerprintVibrate([60, 45, 120], 'complete');

    if (pad) {
        pad.classList.remove('scanning');
        pad.classList.add('verified');
    }
    if (icon) icon.setAttribute('stroke', '#34d399');
    if (statusText) {
        statusText.textContent = '[ AKSES DITERIMA • SELAMAT DATANG HUNTER ]';
        statusText.style.color = '#34d399';
    }
    if (subText) {
        subText.textContent = 'Memasuki antarmuka SYSTEM RPG...';
    }

    setTimeout(() => {
        if (splash) splash.classList.add('fade-out');
        setTimeout(() => {
            if (splash) splash.style.display = 'none';
            if(!firstAlertPermissionPending())setTimeout(showPendingDailyReport,60);
        }, 680);
    }, 450);
}

// ==========================================
// 16. UNIFIED MULTILINGUAL ENGINE (ID / EN / JA)
// ==========================================
(function () {
    'use strict';

    const LANG_KEY_PRIMARY = 'system_rpg_lang';
    const LANG_KEY_LEGACY = 'sysrpg_lang';

    const DICTIONARY = {
        en: {
            // Splash, Header & Nav
            '[ TAP FINGERPRINT UNTUK AWAKENING ]': '[ TAP FINGERPRINT FOR AWAKENING ]',
            '[ TAP & TAHAN FINGERPRINT UNTUK AWAKENING ]': '[ TOUCH AND HOLD THE FINGERPRINT TO AWAKEN ]',
            '[ MEMINDAI BIOMETRIK... TAHAN ]': '[ SCANNING BIOMETRICS... KEEP HOLDING ]',
            '[ AWAKENING CONFIRMED ]': '[ AWAKENING CONFIRMED ]',
            'Jangan lepaskan sidik jari hingga verifikasi selesai': 'Keep holding your finger until verification is complete',
            'Pemindaian dibatalkan — tahan lagi untuk masuk': 'Scan cancelled — touch and hold again to enter',
            'Memuat antarmuka Hunter...': 'Loading Hunter interface...',
            'Memasuki antarmuka SYSTEM RPG...': 'Entering the SYSTEM RPG interface...',
            'Autentikasi Hunter diperlukan sebelum masuk ke Sistem': 'Hunter authentication required before entering the System',
            'MEMINDAI BIOMETRIK HUNTER...': 'SCANNING HUNTER BIOMETRICS...',
            '✓ AKSES DITERIMA • WELCOME, HUNTER': '✓ ACCESS GRANTED • WELCOME, HUNTER',
            'Sinkronisasi Status & Quest Board...': 'Synchronizing Status & Quest Board...',
            'Hunter Interface': 'Hunter Interface',
            'Status': 'Status',
            'Quests': 'Quests',
            'Dungeon': 'Dungeon',
            'Shop': 'Shop',
            'Treasury': 'Treasury',

            // Oracle & Status
            '+ Kutipan': '+ Quote',
            '✨ Terima Petuah (+5 XP / +5 G)': '✨ Receive Wisdom (+5 XP / +5 G)',
            '✓ Petuah Diterima Hari Ini': '✓ Wisdom Claimed Today',
            'Ganti Title': 'Switch Title',
            'Lihat Semua': 'View All',
            'Filter Tanggal Ini': 'Filter This Date',
            'Status Atribut': 'Attribute Status',
            'Distribusi Atribut Hunter': 'Hunter Attribute Distribution',
            'Distribusi Level Atribut': 'Attribute Level Distribution',
            'Distribusi Level Atribut (All-Time)': 'Attribute Level Distribution (All-Time)',
            'Skala Tier: 100': 'Tier Scale: 100',
            'Habit Tracker & Riwayat': 'Habit Tracker & History',
            'Tanggal Aktif Sistem': 'System Active Date',
            'Hari Ini': 'Today',
            'Klik kotak tanggal untuk cek riwayat': 'Click a date box to check history',
            'Log Aktivitas Tanggal Ini': 'Activity Log for This Date',
            'Kontrol Sistem & Evaluasi Harian': 'System Control & Daily Evaluation',
            '🎯 Target Minimal Streak Harian': '🎯 Minimum Daily Streak Target',
            'Atur persentase minimal Daily Quest selesai': 'Set minimum percentage of completed Daily Quests',
            'Evaluasi & Lanjut Hari': 'Evaluate & Advance Day',
            'Reminder Notifikasi Layar HP': 'Mobile Lockscreen Notification Reminder',
            'NONAKTIF': 'INACTIVE',
            'AKTIF': 'ACTIVE',
            'Munculkan notifikasi pop-up di layar atas HP jika masih ada Daily Quest yang belum dikerjakan atau lupa buka SYSTEM RPG.': 'Show pop-up notifications on your phone screen if Daily Quests are still unfinished or you forgot to open SYSTEM RPG.',
            '🌅 Pagi': '🌅 Morning',
            '☀️ Siang': '☀️ Afternoon',
            '🌇 Sore': '🌇 Evening',
            '🌙 Malam': '🌙 Night',
            '⚡ Fleksibel': '⚡ Flexible',
            '🔔 Aktifkan Notifikasi': '🔔 Enable Notifications',
            '🔕 Matikan Notifikasi': '🔕 Disable Notifications',
            'Tes Pop-up': 'Test Pop-up',

            // Quests & Default Habits
            'Centang misi selesai (klik ulang untuk batalkan/undo)': 'Check completed quests (click again to undo)',
            'Preset Habit': 'Habit Preset',
            'Quest Baru': 'New Quest',
            'Buat Misi Baru': 'Create New Quest',
            'Nama Misi / Tugas': 'Quest / Task Name',
            'Kategori': 'Category',
            'Waktu': 'Time',
            'Atribut': 'Attribute',
            'Jadwal Hari Aktif': 'Active Days Schedule',
            'Semua': 'All',
            'Sen': 'Mon', 'Sel': 'Tue', 'Rab': 'Wed', 'Kam': 'Thu', 'Jum': 'Fri', 'Sab': 'Sat', 'Min': 'Sun',
            'Tipe Progres Misi': 'Quest Progress Type',
            '☑️ Ceklis Biasa (Sekali Selesai)': '☑️ Standard Checkbox (One-time)',
            '🔢 Count / Hitungan (Contoh: 20 Hal, 8 Gelas)': '🔢 Counter (e.g., 20 Pages, 8 Glasses)',
            'Target Angka': 'Target Count',
            'Satuan': 'Unit',
            'Hadiah XP': 'XP Reward',
            'Hadiah Gold': 'Gold Reward',
            'TAMBAHKAN KE QUEST BOARD': 'ADD TO QUEST BOARD',
            '🕒 Semua Waktu': '🕒 All Times',
            'Aktif (Belum)': 'Active (Incomplete)',
            'Selesai': 'Completed',
            '📅 Jadwal Hari Ini': "📅 Today's Schedule",
            '🗓️ Semua Jadwal': '🗓️ All Schedules',
            'Shalat Subuh': 'Fajr Prayer',
            'Dzikir Pagi': 'Morning Dhikr',
            'Baca Alquran dan Artinya': 'Read Quran & Translation',
            'Tulis latihan hiragana katakan': 'Practice Writing Hiragana & Katakana',
            'Baca buku': 'Read a Book',
            'Minum air putih': 'Drink Water',
            'Rapih rapih': 'Tidy Up Room',
            'Plank 1 menit dan Push Up 10x': '1-Min Plank & 10x Push-Ups',
            'Angkat beban': 'Weightlifting',
            'Olahraga, senam, jalan atau aktivitas yang mengeluarkan keringat minimal 10 menit': 'Exercise, workout, or brisk walk (min. 10 mins)',
            'Belajar bahasa jepang 1 bab volingo': 'Study Japanese (1 Chapter Volingo)',
            'Belajar bahasa inggris 1 bab volingo': 'Study English (1 Chapter Volingo)',
            'Sarapan': 'Breakfast',
            'Mandi pagi': 'Morning Shower',
            'Skincare mosturizer dan sunscreen': 'Morning Skincare (Moisturizer & Sunscreen)',
            'Podcast self improvement': 'Self-Improvement Podcast',
            'Shalat Zuhur': 'Dhuhr Prayer',
            'Makan siang': 'Lunch',
            'YouTube podcast english': 'English YouTube Podcast',
            'Brainstorm dengan chatgpt, latihan berbicara bahasa inggris atau jepang': 'Speaking Practice in English/Japanese with ChatGPT',
            'Belajar persiapan karir': 'Career Preparation Study',
            'Shalat Ashar': 'Asr Prayer',
            'Dzikir sore': 'Evening Dhikr',
            'Angkat beban sore': 'Evening Weightlifting',
            'Mandi sore': 'Evening Shower',
            'Shalat Magrib': 'Maghrib Prayer',
            'Makan malam': 'Dinner',
            'Shalat Isya': 'Isha Prayer',
            'No sugar': 'No Sugar',
            'Plank sit-up': 'Plank & Sit-Ups',
            'Gosok gigi facial wash moisturizer': 'Brush Teeth, Facial Wash & Moisturizer',
            'Selesaikan Modul Utama Proyek / Target Mingguan': 'Complete Main Project Module / Weekly Target',
            'Presentasi Penting / Taklukkan Tantangan Terberat Minggu Ini': 'Key Presentation / Conquer Hardest Weekly Challenge',

            // Dungeon & Grimoire
            'MASUKI DUNGEON': 'ENTER DUNGEON',
            'MENYERAH (-10 HP)': 'SURRENDER (-10 HP)',
            'Set Waktu': 'Set Time',
            '🎯 Tautkan Quest Fokus (Opsional — Auto-Selesai saat Clear)': '🎯 Link Focus Quest (Optional — Auto-Complete on Clear)',
            '-- Fokus Umum (+INT saja) --': '-- General Focus (+INT only) --',
            'Ambient Fokus': 'Focus Ambient',
            'Mode: Hening': 'Mode: Silent',
            'Mode: Dark Synth': 'Mode: Dark Synth',
            'Mode: Suara Hujan': 'Mode: Rain Sound',
            '🔇 Hening': '🔇 Silent',
            '🌧️ Suara Hujan': '🌧️ Rain Sound',
            'Baca PDF materi belajar/buku sambil Dungeon Raid berjalan': 'Read study material/book PDFs while Dungeon Raid is active',
            '📂 Buka PDF': '📂 Open PDF',
            'ANIME LOFI RADIO': 'ANIME LOFI RADIO',
            'Siap menemani fokus Dungeon • Offline Synth': 'Ready to accompany Dungeon focus • Offline Synth',
            '▶ Putar Anime Lofi': '▶ Play Anime Lofi',
            '⏸ Jeda Anime Lofi': '⏸ Pause Anime Lofi',
            '🎵 MP3 HP': '🎵 Phone MP3',
            '＋ Impor Musik MP3': '＋ Import MP3 Music',
            'ANCIENT GRIMOIRE // PDF READER': 'ANCIENT GRIMOIRE // PDF READER',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan 🔖 Tandai Hal Ini.': 'Select a .PDF file from your phone to read while the focus timer runs. The last page is saved automatically when you press 🔖 Bookmark Page.',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan 🔖 Tandai Hal Ini.': 'Select a .PDF file from your phone to read while the focus timer runs. The last page is saved automatically when you press 🔖 Bookmark Page.',

            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan': '',
            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan': '',
            
            // Shop, Relics & Titles
            'Tukarkan Gold dengan Potion atau Reward Dunia Nyata': 'Exchange Gold for Potions or Real-World Rewards',
            'Item Baru': 'New Item',
            'Tambah Item / Reward': 'Add Item / Reward',
            'Nama Item / Reward': 'Item / Reward Name',
            'Harga (Gold)': 'Price (Gold)',
            'Efek Item': 'Item Effect',
            'SIMPAN KE SHOP': 'SAVE TO SHOP',
            'ARMORY / TEMPORARY RELICS': 'ARMORY / TEMPORARY RELICS',
            'Slot Kosong': 'Empty Slot',
            '🎁 Potion & Real-World Rewards': '🎁 Potions & Real-World Rewards',
            'Konsumsi & Hadiah Nyata': 'Consumables & Real Rewards',
            'Relic bersifat sementara (aktif 24 jam sejak dibeli) • Maks 3 slot aktif': 'Relics are temporary (active 24h upon purchase) • Max 3 active slots',
            'Belum ada Relic terpasang. Pasang Relic di bawah untuk mengaktifkan efek pasif!': 'No Relic equipped yet. Equip a Relic below to activate passive effects!',
            'Belum ada Relic aktif. Beli Relic (durasi 24 jam) di bawah untuk mengaktifkan efek sementara!': 'No active Relic. Buy a Relic (24h duration) below to activate temporary buffs!',
            'Uji keberuntungan: XP, HP, Streak Shield, atau Jackpot Gold!': 'Test your luck: XP, HP, Streak Shield, or Gold Jackpot!',
            '🎲 BUKA PETI MISTERI (100 GOLD)': '🎲 OPEN MYSTERY CHEST (100 GOLD)',
            'Riwayat Redeem': 'Redeem History',
            'Belum ada reward yang di-redeem.': 'No rewards redeemed yet.',
            'Hapus Semua': 'Clear All',
            'Beli': 'Buy',
            'MAKS': 'MAX',
            'Aktif': 'Active',
            'Pakai': 'Equip',
            'Terkunci': 'Locked',
            'Memulihkan 25% Max HP secara instan.': 'Instantly restores 25% of Max HP.',
            'Memulihkan HP hingga penuh (100% Max HP) dalam kondisi darurat.': 'Restores HP to full (100% Max HP) in emergencies.',
            'Reward dunia nyata untuk menyegarkan pikiran.': 'Real-world reward to refresh your mind.',
            'Otomatis menahan Streak saat terlewat (Maksimal stok 2 di inventori).': 'Automatically protects your Streak if missed (Max 2 in inventory).',
            'Waktu santai bebas penalti setelah bekerja keras.': 'Penalty-free leisure time after hard work.',
            '[24 Jam] +15% EXP & +10% INT Stat XP dari semua aktivitas': '[24h] +15% EXP & +10% INT Stat XP from all activities',
            '[24 Jam] +12% EXP & +15% INT/WIS Stat XP saat belajar & fokus': '[24h] +12% EXP & +15% INT/WIS Stat XP while studying & focusing',
            '[24 Jam] +25% STR Stat XP & +10 Max HP Sementara': '[24h] +25% STR Stat XP & +10 Temporary Max HP',
            '[24 Jam] +20% Gold dari semua Quest & Dungeon +15% CHR Stat XP': '[24h] +20% Gold from all Quests & Dungeons +15% CHR Stat XP',

            // Treasury
            'Catat arus kas & kalkulator jajan (+10 XP & +10 WIS XP, maks 3x/hari)': 'Record cashflow & snack calculator (+10 XP & +10 WIS XP, max 3x/day)',
            '🧮 Kalkulator Jajan & Belanja': '🧮 Snack & Shopping Calculator',
            '✓ PAKAI NOMINAL': '✓ USE AMOUNT',
            '💸 Catat Transaksi Keuangan': '💸 Record Financial Transaction',
            'Jenis Arus Kas': 'Cashflow Type',
            '📤 Pengeluaran (-)': '📤 Expense (-)',
            '📥 Pemasukan (+)': '📥 Income (+)',
            '💼 Gaji / Honor': '💼 Salary / Wages',
            '🎁 Bonus / Hadiah': '🎁 Bonus / Gift',
            '📈 Usaha / Freelance': '📈 Business / Freelance',
            '💰 Pemasukan Lain': '💰 Other Income',
            'Tanggal': 'Date',
            'Nominal (Rp)': 'Amount (Rp)',
            'Catatan / Keterangan': 'Notes / Description',
            'SIMPAN TRANSAKSI (+10 XP & +10 WIS)': 'SAVE TRANSACTION (+10 XP & +10 WIS)',
            '📊 Dashboard Arus Kas': '📊 Cashflow Dashboard',
            'Harian': 'Daily',
            'Bulanan': 'Monthly',
            'Tahunan': 'Yearly',
            'Filter Tanggal:': 'Filter Date:',
            'Filter Bulan:': 'Filter Month:',
            'Filter Tahun:': 'Filter Year:',
            'Pemasukan': 'Income',
            'Pengeluaran': 'Expense',
            'Selisih Bersih': 'Net Difference',
            'Rincian Pengeluaran per Kategori': 'Expense Breakdown by Category',
            'Belum ada pengeluaran pada periode ini.': 'No expenses in this period.',
            'Daftar Transaksi Periode Ini': 'Transactions in This Period',
            'Tidak ada transaksi pada periode ini.': 'No transactions in this period.',

            // Modals & Settings
            'Membuka Peti...': 'Opening Chest...',
            'Membuka Peti Misteri...': 'Opening Mystery Chest...',
            'Sistem sedang mengacak hadiah keberuntunganmu...': 'The System is randomizing your lucky reward...',
            'KLAIM HADIAH': 'CLAIM REWARD',
            'TERIMA KEKUATAN': 'ACCEPT POWER',
            'LAPORAN HARIAN': 'DAILY REPORT',
            'MENGERTI': 'UNDERSTOOD',
            'Pilih 6 Avatar Cyber-Fantasy atau unggah foto dari galeri HP': 'Choose from 6 Cyber-Fantasy Avatars or upload a photo from your gallery',
            '📷 Foto Pribadi / Galeri HP': '📷 Personal Photo / Phone Gallery',
            'Otomatis dikompres (160×160px) agar ringan di localStorage': 'Automatically compressed (160×160px) for lightweight localStorage',
            '📁 Pilih Foto dari Galeri': '📁 Choose Photo from Gallery',
            'SELESAI': 'DONE',
            'PROFIL HUNTER': 'HUNTER PROFILE',
            'Nama Hunter': 'Hunter Name',
            'Batal': 'Cancel',
            'Simpan': 'Save',
            'RESET DATA SISTEM?': 'RESET SYSTEM DATA?',
            'Semua progres akan di-reset bersih ke awal (Level 1, 0 XP, 0 Gold, 0 Streak).': 'All progress will be reset cleanly to the beginning (Level 1, 0 XP, 0 Gold, 0 Streak).',
            'Nama Misi': 'Quest Name',
            'Tipe Progres': 'Progress Type',
            '☑️ Ceklis Biasa': '☑️ Standard Checkbox',
            '🔢 Count / Hitungan': '🔢 Counter',
            'Tipe Item': 'Item Type',
            'Deskripsi Singkat': 'Short Description',
            'TAMBAH KUTIPAN ORACLE': 'ADD ORACLE QUOTE',
            'Isi Kata Motivasi / Prinsip': 'Motivational Quote / Principle',
            'Nama Tokoh / Sumber': 'Author / Source Name',
            'GELAR & ACHIEVEMENT': 'TITLES & ACHIEVEMENTS',
            'Pilih gelar aktif untuk mendapatkan bonus pasif permanen:': 'Select an active title to gain permanent passive bonuses:',
            'TUTUP ROADMAP': 'CLOSE ROADMAP',
            'Lewati & Lanjut': 'Skip & Advance',
            'Simpan (+15 WIS)': 'Save (+15 WIS)',
            'PENGATURAN FONT': 'FONT SETTINGS',
            '✕ Tutup': '✕ Close',
            'Ukuran Teks Aplikasi': 'App Text Size',
            'Kecil': 'Small',
            'Normal': 'Normal',
            'Besar': 'Large',
            'Gaya Huruf Judul (RPG Style)': 'Heading Font Style (RPG Style)',
            'Tegas': 'Bold Tactical',
            '🌐 Bahasa Antarmuka (Language)': '🌐 Interface Language',
            'Daily Habit (Target Streak)': 'Daily Habits (Streak Goal)',
            'Rasio Masuk:': 'Income Ratio:',
            'Keluar:': 'Outflow:',
            'Job / Class Hunter': 'Hunter Job / Class',
            'Contoh: Shadow Monarch': 'Example: Shadow Monarch',
            '1. Hal yang disyukuri / pencapaian hari ini:': '1. What I am grateful for / today\'s achievement:',
            '2. Fokus evaluasi untuk besok:': '2. Focus for tomorrow\'s review:',
            'HUNTER PORTRAIT': 'HUNTER PORTRAIT',
            'HUNTER RANK ROADMAP': 'HUNTER RANK ROADMAP',
            '🇬🇧 English (Bahasa Inggris)': '🇬🇧 English',
            '🇯🇵 Japanese (Bahasa Jepang)': '🇯🇵 Japanese',
            'HUNTER BIOMETRIC GATE': 'HUNTER BIOMETRIC GATE',
            'Target': 'Goal',
            '🎲 BUKA PETI MISTERI (150 GOLD)': '🎲 OPEN MYSTERY CHEST (150 GOLD)'
        },
        ja: {
            '[ TAP FINGERPRINT UNTUK AWAKENING ]': '[ 指紋をタップして覚醒する ]',
            '[ TAP & TAHAN FINGERPRINT UNTUK AWAKENING ]': '[ 指紋を長押しして覚醒する ]',
            '[ MEMINDAI BIOMETRIK... TAHAN ]': '[ 生体認証中...そのまま押し続けてください ]',
            '[ AWAKENING CONFIRMED ]': '[ 覚醒を確認しました ]',
            'Jangan lepaskan sidik jari hingga verifikasi selesai': '認証が完了するまで指を離さないでください',
            'Pemindaian dibatalkan — tahan lagi untuk masuk': 'スキャンがキャンセルされました。もう一度長押ししてください',
            'Memuat antarmuka Hunter...': 'ハンターインターフェースを読み込んでいます...',
            'Memasuki antarmuka SYSTEM RPG...': 'SYSTEM RPGの画面に移動しています...',
            'Autentikasi Hunter diperlukan sebelum masuk ke Sistem': 'システムに入る前にハンター認証が必要です',
            'MEMINDAI BIOMETRIK HUNTER...': 'ハンター生体認証をスキャン中...',
            '✓ AKSES DITERIMA • WELCOME, HUNTER': '✓ アクセス承認 • ようこそ、ハンター',
            'Sinkronisasi Status & Quest Board...': 'ステータスとクエストボードを同期中...',
            'Hunter Interface': 'ハンターインターフェース',
            'Status': 'ステータス',
            'Quests': 'クエスト',
            'Dungeon': 'ダンジョン',
            'Shop': 'ショップ',
            'Treasury': '財務庫',
            '+ Kutipan': '+ 名言追加',
            '✨ Terima Petuah (+5 XP / +5 G)': '✨ 託宣を受け取る (+5 XP / +5 G)',
            '✓ Petuah Diterima Hari Ini': '✓ 本日の託宣は受取済み',
            'Ganti Title': '称号変更',
            'Lihat Semua': 'すべて見る',
            'Filter Tanggal Ini': 'この日付のみ表示',
            'Status Atribut': 'ステータス能力値',
            'Distribusi Atribut Hunter': 'ハンター能力値分布',
            'Distribusi Level Atribut': '能力値レベル分布',
            'Distribusi Level Atribut (All-Time)': '能力値レベル分布 (全期間)',
            'Skala Tier: 100': 'ティア基準: 100',
            'Habit Tracker & Riwayat': '習慣トラッカー＆履歴',
            'Tanggal Aktif Sistem': 'システム現在日付',
            'Hari Ini': '今日',
            'Klik kotak tanggal untuk cek riwayat': '日付マスをタップして履歴を確認',
            'Log Aktivitas Tanggal Ini': '本日のアクティビティログ',
            'Kontrol Sistem & Evaluasi Harian': 'システム制御＆日次評価',
            '🎯 Target Minimal Streak Harian': '🎯 毎日の最小ストリーク目標',
            'Atur persentase minimal Daily Quest selesai': 'デイリークエストの最小達成率を設定',
            'Evaluasi & Lanjut Hari': '評価して次の日へ',
            'Reminder Notifikasi Layar HP': 'スマホロック画面通知リマインダー',
            'NONAKTIF': '無効',
            'AKTIF': '有効',
            'Munculkan notifikasi pop-up di layar atas HP jika masih ada Daily Quest yang belum dikerjakan atau lupa buka SYSTEM RPG.': '未完了のデイリークエストがある場合やアプリを開き忘れた際に、スマホ画面上部にポップアップ通知を表示します。',
            '🌅 Pagi': '🌅 朝',
            '☀️ Siang': '☀️ 昼',
            '🌇 Sore': '🌇 夕方',
            '🌙 Malam': '🌙 夜',
            '⚡ Fleksibel': '⚡ いつでも',
            '🔔 Aktifkan Notifikasi': '🔔 通知を有効化',
            '🔕 Matikan Notifikasi': '🔕 通知をオフにする',
            'Tes Pop-up': 'ポップアップテスト',
            'Centang misi selesai (klik ulang untuk batalkan/undo)': '完了したクエストにチェック（再タップで取り消し）',
            'Preset Habit': '習慣プリセット',
            'Quest Baru': '新規クエスト',
            'Buat Misi Baru': '新規クエスト作成',
            'Nama Misi / Tugas': 'クエスト・タスク名',
            'Kategori': 'カテゴリー',
            'Waktu': '時間帯',
            'Atribut': '能力値',
            'Jadwal Hari Aktif': '実行曜日スケジュール',
            'Semua': 'すべて',
            'Sen': '月', 'Sel': '火', 'Rab': '水', 'Kam': '木', 'Jum': '金', 'Sab': '土', 'Min': '日',
            'Tipe Progres Misi': '進捗タイプ',
            '☑️ Ceklis Biasa (Sekali Selesai)': '☑️ 通常チェック（1回で完了）',
            '🔢 Count / Hitungan (Contoh: 20 Hal, 8 Gelas)': '🔢 カウント形式（例: 20ページ、水8杯）',
            'Target Angka': '目標回数',
            'Satuan': '単位',
            'Hadiah XP': '報酬XP',
            'Hadiah Gold': '報酬ゴールド',
            'TAMBAHKAN KE QUEST BOARD': 'クエストボードに追加',
            '🕒 Semua Waktu': '🕒 全時間帯',
            'Aktif (Belum)': '進行中（未完了）',
            'Selesai': '完了',
            '📅 Jadwal Hari Ini': '📅 今日の予定',
            '🗓️ Semua Jadwal': '🗓️ 全スケジュール',
            'MASUKI DUNGEON': 'ダンジョンに入る',
            'MENYERAH (-10 HP)': '諦める (-10 HP)',
            'Set Waktu': '時間設定',
            '🎯 Tautkan Quest Fokus (Opsional — Auto-Selesai saat Clear)': '🎯 集中クエスト連携（任意 — クリア時に自動完了）',
            '-- Fokus Umum (+INT saja) --': '-- 通常集中 (+INTのみ) --',
            'Ambient Fokus': '集中環境音',
            'Mode: Hening': 'モード: 無音',
            'Mode: Dark Synth': 'モード: ダークシンセ',
            'Mode: Suara Hujan': 'モード: 雨音',
            '🔇 Hening': '🔇 無音',
            '🌧️ Suara Hujan': '🌧️ 雨音',
            'Baca PDF materi belajar/buku sambil Dungeon Raid berjalan': 'ダンジョン攻略中に学習教材や書籍のPDFを閲覧',
            '📂 Buka PDF': '📂 PDFを開く',
            'ANIME LOFI RADIO': 'アニメ Lo-Fi ラジオ',
            'Siap menemani fokus Dungeon • Offline Synth': 'ダンジョン集中をサポート • オフライン音源',
            '▶ Putar Anime Lofi': '▶ アニメLo-Fi再生',
            '⏸ Jeda Anime Lofi': '⏸ アニメLo-Fi一時停止',
            "Shalat Subuh": "ファジュル礼拝",
            "Dzikir Pagi": "朝のズィクル",
            "Baca Alquran dan Artinya": "クルアーンとその意味を読む",
            "Duolingo, Airlearn, Elevate": "Duolingo、Airlearn、Elevateで学習",
            "Volingo": "Volingoで学習",
            "Neuronation": "Neuronationで脳トレ",
            "Tulis latihan hiragana katakan": "ひらがな・カタカナの書き取り練習",
            "Baca buku": "読書",
            "Minum air putih": "水を飲む",
            "Rapih rapih": "部屋を片付ける",
            "Plank 1 menit dan Push Up 10x": "プランク1分・腕立て伏せ10回",
            "Angkat beban": "筋力トレーニング",
            "Olahraga, senam, jalan atau aktivitas yang mengeluarkan keringat minimal 10 menit": "運動・体操・散歩など、汗をかく活動を最低10分行う",
            "Belajar bahasa jepang 1 bab volingo": "Volingoで日本語を1課勉強する",
            "Belajar bahasa inggris 1 bab volingo": "Volingoで英語を1課勉強する",
            "Sarapan": "朝食",
            "Mandi pagi": "朝のシャワー",
            "Skincare mosturizer dan sunscreen": "朝のスキンケア（保湿・日焼け止め）",
            "Podcast self improvement": "自己啓発のポッドキャストを聴く",
            "Shalat Zuhur": "ズフル礼拝",
            "Makan siang": "昼食",
            "YouTube podcast english": "YouTubeで英語のポッドキャストを聴く",
            "Brainstorm dengan chatgpt, latihan berbicara bahasa inggris atau jepang": "ChatGPTとアイデアを出し合い、英語または日本語の会話を練習する",
            "Belajar persiapan karir": "キャリアに向けた学習",
            "Shalat Ashar": "アスル礼拝",
            "Dzikir sore": "夕方のズィクル",
            "Angkat beban sore": "夕方の筋力トレーニング",
            "Mandi sore": "夕方のシャワー",
            "Shalat Magrib": "マグリブ礼拝",
            "Makan malam": "夕食",
            "Shalat Isya": "イシャー礼拝",
            "No sugar": "砂糖を控える",
            "Plank sit-up": "プランク・腹筋運動",
            "Gosok gigi facial wash moisturizer": "歯磨き・洗顔・保湿",
            '🎵 MP3 HP': '🎵 端末MP3',
            '＋ Impor Musik MP3': '＋ MP3音楽を追加',
            'ANCIENT GRIMOIRE // PDF READER': '古代の魔導書 // PDFリーダー',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan 🔖 Tandai Hal Ini.': '端末から .PDF ファイルを選択して集中タイマー中に閲覧できます。🔖 このページを保存 を押すと最後のページが自動保存されます。',
            'Pilih file .PDF dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan 🔖 Tandai Hal Ini.': '端末から .PDF ファイルを選択して集中タイマー中に閲覧できます。🔖 このページを保存 を押すと最後のページが自動保存されます。',

            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat menekan': '',
            'dari HP untuk membaca sambil timer fokus berjalan. Halaman terakhir otomatis tersimpan saat kamu menekan': '',
            'Belum ada file PDF dibuka': 'PDFファイルがまだ開かれていません',
            'Ketuk tombol "Buka PDF" di atas untuk memilih materi bacaan': '上の「PDFを開く」をタップして教材を選択してください',
            '🔖 Bookmark Tersimpan (Per Judul File)': '🔖 保存済みブックマーク（ファイル別）',
            'Belum ada bookmark tersimpan.': '保存されたブックマークはありません。',
            '🔖 Tandai Hal Ini': '🔖 このページを保存',
            'Tukarkan Gold dengan Potion atau Reward Dunia Nyata': 'ゴールドをポーションや現実のご褒美と交換',
            'Item Baru': '新規アイテム',
            'Tambah Item / Reward': 'アイテム・報酬追加',
            'Nama Item / Reward': 'アイテム・報酬名',
            'Harga (Gold)': '価格 (ゴールド)',
            'Efek Item': 'アイテム効果',
            'SIMPAN KE SHOP': 'ショップに保存',
            'ARMORY / TEMPORARY RELICS': 'アーモリー / 一時レリック',
            'Slot Kosong': '空きスロット',
            '🎁 Potion & Real-World Rewards': '🎁 ポーション＆現実の報酬',
            'Konsumsi & Hadiah Nyata': '消費アイテム＆現実のご褒美',
            'Relic bersifat sementara (aktif 24 jam sejak dibeli) • Maks 3 slot aktif': 'レリックは一時効果（購入から24時間有効）• 最大3スロット装備可能',
            'Belum ada Relic terpasang. Pasang Relic di bawah untuk mengaktifkan efek pasif!': 'レリック未装備。下のレリックを装備してパッシブ効果を発動しよう！',
            'Belum ada Relic aktif. Beli Relic (durasi 24 jam) di bawah untuk mengaktifkan efek sementara!': '有効なレリックはありません。下でレリック（24時間有効）を購入してバフを発動！',
            '[24 Jam] +15% EXP & +10% INT Stat XP dari semua aktivitas': '[24時間] 全アクティビティの獲得EXP +15% & INT経験値 +10%',
            '[24 Jam] +12% EXP & +15% INT/WIS Stat XP saat belajar & fokus': '[24時間] 学習・集中時の獲得EXP +12% & INT/WIS経験値 +15%',
            '[24 Jam] +25% STR Stat XP & +10 Max HP Sementara': '[24時間] STR経験値 +25% & 一時的な最大HP +10',
            '[24 Jam] +20% Gold dari semua Quest & Dungeon +15% CHR Stat XP': '[24時間] 全クエスト＆ダンジョンの獲得ゴールド +20% & CHR経験値 +15%',
            'Uji keberuntungan: XP, HP, Streak Shield, atau Jackpot Gold!': '運試し：XP、HP、ストリークシールド、またはゴールド大当たり！',
            '🎲 BUKA PETI MISTERI (100 GOLD)': '🎲 ミステリーチェストを開ける (100 GOLD)',
            'Riwayat Redeem': '交換履歴',
            'Belum ada reward yang di-redeem.': 'まだ交換された報酬はありません。',
            'Hapus Semua': 'すべて削除',
            'Beli': '購入',
            'MAKS': '上限',
            'Aktif': '装備中',
            'Pakai': '装備する',
            'Terkunci': '未開放',
            'Catat arus kas & kalkulator jajan (+10 XP & +10 WIS XP, maks 3x/hari)': '収支記録＆お小遣い電卓（+10 XP & +10 WIS XP、1日3回まで）',
            '🧮 Kalkulator Jajan & Belanja': '🧮 買い物・出費電卓',
            '✓ PAKAI NOMINAL': '✓ 金額を反映',
            '💸 Catat Transaksi Keuangan': '💸 収支取引を記録',
            'Jenis Arus Kas': '収支タイプ',
            '📤 Pengeluaran (-)': '📤 支出 (-)',
            '📥 Pemasukan (+)': '📥 収入 (+)',
            '💼 Gaji / Honor': '💼 給与・報酬',
            '🎁 Bonus / Hadiah': '🎁 ボーナス・賞与',
            '📈 Usaha / Freelance': '📈 事業・フリーランス',
            '💰 Pemasukan Lain': '💰 その他の収入',
            'Tanggal': '日付',
            'Nominal (Rp)': '金額 (Rp)',
            'Catatan / Keterangan': 'メモ・詳細',
            'SIMPAN TRANSAKSI (+10 XP & +10 WIS)': '取引を保存 (+10 XP & +10 WIS)',
            '📊 Dashboard Arus Kas': '📊 キャッシュフローダッシュボード',
            'Harian': '日次',
            'Bulanan': '月次',
            'Tahunan': '年次',
            'Filter Tanggal:': '日付フィルター:',
            'Filter Bulan:': '月フィルター:',
            'Filter Tahun:': '年フィルター:',
            'Pemasukan': '収入',
            'Pengeluaran': '支出',
            'Selisih Bersih': '純収支差額',
            'Rincian Pengeluaran per Kategori': 'カテゴリー別支出内訳',
            'Belum ada pengeluaran pada periode ini.': 'この期間の支出はありません。',
            'Daftar Transaksi Periode Ini': 'この期間の取引一覧',
            'Tidak ada transaksi pada periode ini.': 'この期間の取引はありません。',
            'Membuka Peti...': 'チェスト開封中...',
            'Membuka Peti Misteri...': 'ミステリーチェスト開封中...',
            'Sistem sedang mengacak hadiah keberuntunganmu...': 'システムが幸運の報酬を抽選中...',
            'KLAIM HADIAH': '報酬を受け取る',
            'TERIMA KEKUATAN': '力を受け入れる',
            'LAPORAN HARIAN': '日次レポート',
            'MENGERTI': '了解',
            'Pilih 6 Avatar Cyber-Fantasy atau unggah foto dari galeri HP': '6種類のサイバーファンタジーアバターから選択、または端末から写真をアップロード',
            '📷 Foto Pribadi / Galeri HP': '📷 個人写真 / スマホギャラリー',
            'Otomatis dikompres (160×160px) agar ringan di localStorage': '保存容量を節約するため自動圧縮 (160×160px)',
            '📁 Pilih Foto dari Galeri': '📁 ギャラリーから写真を選択',
            'SELESAI': '完了',
            'PROFIL HUNTER': 'ハンタープロフィール',
            'Nama Hunter': 'ハンター名',
            'Batal': 'キャンセル',
            'Simpan': '保存',
            'RESET DATA SISTEM?': 'システムデータを初期化しますか？',
            'Semua progres akan di-reset bersih ke awal (Level 1, 0 XP, 0 Gold, 0 Streak).': 'すべての進行状況が初期状態（レベル1、0 XP、0 Gold、0 ストリーク）にリセットされます。',
            'Nama Misi': 'クエスト名',
            'Tipe Progres': '進捗タイプ',
            '☑️ Ceklis Biasa': '☑️ 通常チェック',
            '🔢 Count / Hitungan': '🔢 カウント形式',
            'Tipe Item': 'アイテムタイプ',
            'Deskripsi Singkat': '簡単な説明',
            'TAMBAH KUTIPAN ORACLE': '託宣の名言を追加',
            'Isi Kata Motivasi / Prinsip': 'モチベーション・格言の内容',
            'Nama Tokoh / Sumber': '著者・出典名',
            'GELAR & ACHIEVEMENT': '称号＆実績',
            'Pilih gelar aktif untuk mendapatkan bonus pasif permanen:': '有効な称号を選択して永続パッシブボーナスを獲得：',
            'TUTUP ROADMAP': 'ロードマップを閉じる',
            'Lewati & Lanjut': 'スキップして次へ',
            'Simpan (+15 WIS)': '保存 (+15 WIS)',
            'PENGATURAN FONT': 'フォント設定',
            '✕ Tutup': '✕ 閉じる',
            'Ukuran Teks Aplikasi': 'アプリ文字サイズ',
            'Kecil': '小',
            'Normal': '標準',
            'Besar': '大',
            'Gaya Huruf Judul (RPG Style)': '見出しフォントスタイル',
            'Tegas': 'ボールド',
            '🌐 Bahasa Antarmuka (Language)': '🌐 表示言語 (Language)',
            'Daily Habit (Target Streak)': '毎日の習慣（ストリーク目標）',
            'Rasio Masuk:': '収入比率:',
            'Keluar:': '支出:',
            'Job / Class Hunter': 'ハンターの職業／クラス',
            'Contoh: Shadow Monarch': '例：シャドウ・モナーク',
            '1. Hal yang disyukuri / pencapaian hari ini:': '1. 感謝したこと／今日の達成:',
            '2. Fokus evaluasi untuk besok:': '2. 明日の振り返りポイント:',
            'HUNTER PORTRAIT': 'ハンターポートレート',
            'HUNTER RANK ROADMAP': 'ハンターランク進行表',
            '🇬🇧 English (Bahasa Inggris)': '🇬🇧 英語',
            '🇯🇵 Japanese (Bahasa Jepang)': '🇯🇵 日本語',
            'HUNTER BIOMETRIC GATE': 'ハンター生体認証ゲート',
            'Target': '目標',
            '🎲 BUKA PETI MISTERI (150 GOLD)': '🎲 ミステリーチェストを開く (150 GOLD)'
        }
    };

    const HTML_BLOCK_RULES = {
        en: [
            {
                match: 'Riwayat (',
                getHtml: (el) => {
                    const count = el.querySelector('#header-redeem-count')?.textContent || '0';
                    return `History (<span id="header-redeem-count">${count}</span>)`;
                }
            },
            {
                match: '✦ Buff Sementara Aktif:',
                getHtml: (el) => {
                    const rest = el.innerHTML.replace(/^[\s\S]*?<\/span>/i, '');
                    return `<span style="color: #34d399; font-weight: 700;">✦ Active Temporary Buffs:</span>${rest}`;
                }
            },
            {
                match: 'Ganti Title (',
                getHtml: (el) => {
                    const count = el.querySelector('#unlocked-titles-count')?.textContent || '1';
                    const total = el.querySelector('#total-titles-count')?.textContent || String(TITLES_CATALOG.length);
                    return `Switch Title (<span id="unlocked-titles-count">${count}</span>/<span id="total-titles-count">${total}</span>)`;
                }
            },
            {
                match: 'Evaluasi misi pada tanggal terpilih lalu lanjut ke hari berikutnya.',
                getHtml: (el) => {
                    const pct = el.querySelector('#eval-threshold-label')?.textContent || '80% Daily Quest';
                    return `Evaluate quests on the selected date and advance to the next day. Safe target is at least <span id="eval-threshold-label" style="color: #67e8f9; font-weight: 700;">${pct}</span> completed. If below target, HP decreases &amp; Streak resets (unless protected by a Shield)!`;
                }
            },
            {
                match: 'Masuki gerbang fokus. Layar otomatis tetap menyala',
                html: 'Enter the focus gate. Screen automatically stays awake &amp; do not surrender before time runs out to claim <span style="color: #67e8f9;">+INT</span>, <span style="color: #67e8f9;">XP</span>, and <span style="color: #fcd34d;">Gold</span>!'
            },
            {
                match: 'Pilih file',
                subMatch: 'timer fokus berjalan',
                html: 'Select a <span style="color: #d8b4fe; font-weight: 700;">.PDF</span> file from your phone to read while the focus timer runs. The last page is saved automatically when you tap <span style="color: #fcd34d; font-weight: 700;">🔖 Bookmark Page</span>.'
            },
            {
                match: 'Common (50%):',
                subMatch: 'Legendary (5%):',
                html: '<span style="color: #94a3b8; font-weight: 700;">Common (50%):</span> +35 XP / +20% HP • <span style="color: #38bdf8; font-weight: 700;">Rare (30%):</span> +80 XP / +120 G • <span style="color: #c084fc; font-weight: 700;">Epic (15%):</span> +1 Streak Shield • <span style="color: #fbbf24; font-weight: 700;">Legendary (5%):</span> Jackpot 300 G + Full HP!'
            },
            {
                match: 'Isi refleksi singkat sebelum menutup hari',
                html: 'Write a short reflection before closing the day to earn a bonus <span style="color: #c084fc; font-weight: 700;">+15 WIS XP</span> (optional):'
            },
            {
                match: 'Naikkan Level Hunter untuk membuka tingkatan Rank baru',
                html: 'Increase your Hunter Level to unlock new Rank tiers and automatically gain <span style="color: #fcd34d; font-weight: 600;">Passive Multiplier Bonuses</span>:'
            }
        ],
        ja: [
            {
                match: 'Riwayat (',
                getHtml: (el) => {
                    const count = el.querySelector('#header-redeem-count')?.textContent || '0';
                    return `履歴 (<span id="header-redeem-count">${count}</span>)`;
                }
            },
            {
                match: '✦ Buff Sementara Aktif:',
                getHtml: (el) => {
                    const rest = el.innerHTML.replace(/^[\s\S]*?<\/span>/i, '');
                    return `<span style="color: #34d399; font-weight: 700;">✦ 有効な一時バフ:</span>${rest}`;
                }
            },
            {
                match: 'Ganti Title (',
                getHtml: (el) => {
                    const count = el.querySelector('#unlocked-titles-count')?.textContent || '1';
                    const total = el.querySelector('#total-titles-count')?.textContent || String(TITLES_CATALOG.length);
                    return `称号変更 (<span id="unlocked-titles-count">${count}</span>/<span id="total-titles-count">${total}</span>)`;
                }
            },
            {
                match: 'Evaluasi misi pada tanggal terpilih lalu lanjut ke hari berikutnya.',
                getHtml: (el) => {
                    const pct = el.querySelector('#eval-threshold-label')?.textContent || '80% Daily Quest';
                    return `選択した日付のクエストを評価し、次の日へ進みます。安全ラインは <span id="eval-threshold-label" style="color: #67e8f9; font-weight: 700;">${pct}</span> 以上の完了です。目標未満の場合、シールドがない限りHPが減少しストリークがリセットされます！`;
                }
            },
            {
                match: 'Masuki gerbang fokus. Layar otomatis tetap menyala',
                html: '集中のゲートへ入ろう。画面は自動的に点灯し続けます。時間切れ前に諦めずにクリアして <span style="color: #67e8f9;">+INT</span>、<span style="color: #67e8f9;">XP</span>、<span style="color: #fcd34d;">ゴールド</span> を獲得しよう！'
            },
            {
                match: 'Pilih file',
                subMatch: 'timer fokus berjalan',
                html: '端末から <span style="color: #d8b4fe; font-weight: 700;">.PDF</span> ファイルを選択して集中タイマー中に閲覧できます。<span style="color: #fcd34d; font-weight: 700;">🔖 このページを保存</span> を押すと最後のページが自動保存されます。'
            },
            {
                match: 'Common (50%):',
                subMatch: 'Legendary (5%):',
                html: '<span style="color: #94a3b8; font-weight: 700;">コモン (50%):</span> +35 XP / +20% HP • <span style="color: #38bdf8; font-weight: 700;">レア (30%):</span> +80 XP / +120 G • <span style="color: #c084fc; font-weight: 700;">エピック (15%):</span> +1 シールド • <span style="color: #fbbf24; font-weight: 700;">レジェンド (5%):</span> 大当たり 300 G + HP全快！'
            },
            {
                match: 'Isi refleksi singkat sebelum menutup hari',
                html: '1日を締めくくる前に短い振り返りを記入すると、ボーナス <span style="color: #c084fc; font-weight: 700;">+15 WIS XP</span> を獲得できます（任意）：'
            },
            {
                match: 'Naikkan Level Hunter untuk membuka tingkatan Rank baru',
                html: 'ハンターレベルを上げて新しいランクを開放し、<span style="color: #fcd34d; font-weight: 600;">パッシブ倍率ボーナス</span> を自動獲得しよう：'
            }
        ]
    };

 const PATTERN_RULES = {
        en: [
            { regex: /\((\d+)\s*Jam\)/gi, replace: '($1h)' },
            { regex: /(\d+)\s*G\s*\/\s*24j/gi, replace: '$1 G / 24h' },
            { regex: /⏳\s*Sisa\s*(\d+)j\s*(\d+)m/gi, replace: '⏳ $1h $2m left' },
            { regex: /⏳\s*Sisa\s*(\d+)m/gi, replace: '⏳ $1m left' },
            { regex: /Aktif\s*\((\d+)j\s*(\d+)m\)/gi, replace: 'Active ($1h $2m)' },
            { regex: /Aktif\s*\((\d+)m\)/gi, replace: 'Active ($1m)' },
            { regex: /Pasang\s*\((\d+)j\s*(\d+)m\)/gi, replace: 'Equip ($1h $2m)' },
            { regex: /Pasang\s*\((\d+)m\)/gi, replace: 'Equip ($1m)' },
            { regex: /(\d+)\s*\/\s*3\s*Slot/gi, replace: '$1 / 3 Slots' },
            { regex: /Distribusi Level Atribut \(All-Time\)/gi, replace: 'Attribute Level Distribution (All-Time)' },
            { regex: /Distribusi Level Atribut/gi, replace: 'Attribute Level Distribution' },
            { regex: /Distribusi Atribut Hunter/gi, replace: 'Hunter Attribute Distribution' },
            { regex: /Evaluasi\s*(&|dan)\s*Lanjut Hari/gi, replace: 'Evaluate $1 Advance Day' },
            { regex: /Matikan Notifikasi/gi, replace: 'Disable Notifications' },
            { regex: /Aktifkan Notifikasi/gi, replace: 'Enable Notifications' },
            { regex: /Dashboard Arus Kas/gi, replace: 'Cashflow Dashboard' },
            { regex: /Kategori Pengeluaran/gi, replace: 'Expense Category' },
            { regex: /Kategori Pemasukan/gi, replace: 'Income Category' },
            { regex: /Selisih Bersih/gi, replace: 'Net Difference' },
            { regex: /Rasio Masuk:/gi, replace: 'Income Ratio:' },
            { regex: /Keluar:/gi, replace: 'Expense:' },
            { regex: /Bonus RPG:\s*(\d+\/\d+)\s*Hari Ini/gi, replace: 'RPG Bonus: $1 Today' },
            { regex: /(\d+)\s*Level lagi menuju/gi, replace: '$1 Levels left until' },
            { regex: /Daily Habit \(Target Streak\s*([≥>=]+)\s*(\d+%)\)/gi, replace: 'Daily Habit (Streak Target $1 $2)' },
            { regex: /Riwayat\s*\((\d+)\)/gi, replace: 'History ($1)' },
            { regex: /(\d+)x\s*Klaim/gi, replace: '$1x Claimed' },
            { regex: /(\d+)\s*Selesai/gi, replace: '$1 Completed' },
            { regex: /(\d+)\s*Hari\b/gi, replace: '$1 Days' },
            { regex: /(\d+(?:\.\d+)?)\s*Jam\b/gi, replace: '$1 Hours' },
            { regex: /Rate Minggu Ini/gi, replace: 'This Week Rate' },
            { regex: /Pasif:\s*\+(\d+)\s*Max HP\s*\(Fisik & Vitality\)/gi, replace: 'Passive: +$1 Max HP (Physical & Vitality)' },
            { regex: /Pasif:\s*\+(\d+(?:\.\d+)?%)\s*XP\s*\(Belajar & Fokus\)/gi, replace: 'Passive: +$1 XP (Study & Focus)' },
            { regex: /Pasif:\s*-(\d+(?:\.\d+)?%)\s*Damage Penalti\s*\(Mindfulness\)/gi, replace: 'Passive: -$1 Penalty Damage (Mindfulness)' },
            { regex: /Pasif:\s*Diskon Shop\s*(\d+%)\s*\(Relasi & Sosial\)/gi, replace: 'Passive: $1 Shop Discount (Relations & Social)' },
            { regex: /Ganti Title\s*\(/gi, replace: 'Switch Title (' },
            { regex: /📊 Progres:/gi, replace: '📊 Progress:' },
            { regex: /Syarat:/gi, replace: 'Requirement:' },
            { regex: /Efek:/gi, replace: 'Effect:' },
            { regex: /\bSemua\b/g, replace: 'All' },
            { regex: /\bPemasukan\b/g, replace: 'Income' },
            { regex: /\bPengeluaran\b/g, replace: 'Expense' },
            { regex: /\bNominal\b/g, replace: 'Amount' },

            // --- TAMBAHAN BARU: TREASURY & PDF READER ---
            { regex: /Makan & Jajan/g, replace: 'Food & Snacks' },
            { regex: /Transportasi/g, replace: 'Transportation' },
            { regex: /Belanja & Kebutuhan/g, replace: 'Shopping & Essentials' },
            { regex: /Tagihan & Kuota/g, replace: 'Bills & Mobile Data' },
            { regex: /Edukasi & Buku/g, replace: 'Education & Books' },
            { regex: /Hiburan/g, replace: 'Entertainment' },
            { regex: /Kesehatan/g, replace: 'Health' },
            { regex: /Lainnya/g, replace: 'Others' },
            { regex: /Gaji \/ Honor/g, replace: 'Salary / Wages' },
            { regex: /Bonus \/ Hadiah/g, replace: 'Bonus / Gift' },
            { regex: /Usaha \/ Freelance/g, replace: 'Business / Freelance' },
            { regex: /Pemasukan Lain/g, replace: 'Other Income' },
            { regex: /Filter Tanggal:/g, replace: 'Filter Date:' },
            { regex: /Filter Bulan:/g, replace: 'Filter Month:' },
            { regex: /Filter Tahun:/g, replace: 'Filter Year:' },
            { regex: /Belum ada pengeluaran pada periode ini\./g, replace: 'No expenses in this period yet.' },
            { regex: /Tidak ada transaksi pada periode ini\./g, replace: 'No transactions in this period.' },
            { regex: /Belum ada file PDF dibuka/g, replace: 'No PDF file opened yet' },
            { regex: /Ketuk tombol "Buka PDF" di atas untuk memilih materi bacaan/g, replace: 'Tap "Open PDF" above to select reading material' },
            { regex: /\bHal\s+(\d+)\s*\/\s*(\d+)/gi, replace: 'Page $1 / $2' }
        ],
        ja: [
            { regex: /\((\d+)\s*Jam\)/gi, replace: '($1時間)' },
            { regex: /(\d+)\s*G\s*\/\s*24j/gi, replace: '$1 G / 24時間' },
            { regex: /⏳\s*Sisa\s*(\d+)j\s*(\d+)m/gi, replace: '⏳ 残り $1時間$2分' },
            { regex: /⏳\s*Sisa\s*(\d+)m/gi, replace: '⏳ 残り $1分' },
            { regex: /Aktif\s*\((\d+)j\s*(\d+)m\)/gi, replace: '装備中 ($1時間$2分)' },
            { regex: /Aktif\s*\((\d+)m\)/gi, replace: '装備中 ($1分)' },
            { regex: /Pasang\s*\((\d+)j\s*(\d+)m\)/gi, replace: '装備する ($1時間$2分)' },
            { regex: /Pasang\s*\((\d+)m\)/gi, replace: '装備する ($1分)' },
            { regex: /(\d+)\s*\/\s*3\s*Slot/gi, replace: '$1 / 3 スロット' },
            { regex: /Distribusi Level Atribut \(All-Time\)/gi, replace: '能力値レベル分布 (全期間)' },
            { regex: /Distribusi Level Atribut/gi, replace: '能力値レベル分布' },
            { regex: /Distribusi Atribut Hunter/gi, replace: 'ハンター能力値分布' },
            { regex: /Evaluasi\s*(&|dan)\s*Lanjut Hari/gi, replace: '評価して次の日へ' },
            { regex: /Matikan Notifikasi/gi, replace: '通知をオフにする' },
            { regex: /Aktifkan Notifikasi/gi, replace: '通知を有効化' },
            { regex: /Dashboard Arus Kas/gi, replace: 'キャッシュフローダッシュボード' },
            { regex: /Kategori Pengeluaran/gi, replace: '支出カテゴリー' },
            { regex: /Kategori Pemasukan/gi, replace: '収入カテゴリー' },
            { regex: /Selisih Bersih/gi, replace: '純収支差額' },
            { regex: /Rasio Masuk:/gi, replace: '収入比率:' },
            { regex: /Keluar:/gi, replace: '支出:' },
            { regex: /Bonus RPG:\s*(\d+\/\d+)\s*Hari Ini/gi, replace: 'RPGボーナス: 本日 $1' },
            { regex: /(\d+)\s*Level lagi menuju/gi, replace: '次のランクまであと $1 レベル' },
            { regex: /Daily Habit \(Target Streak\s*([≥>=]+)\s*(\d+%)\)/gi, replace: 'デイリー習慣 (ストリーク目標 $1 $2)' },
            { regex: /Riwayat\s*\((\d+)\)/gi, replace: '履歴 ($1)' },
            { regex: /(\d+)x\s*Klaim/gi, replace: '$1回 交換済み' },
            { regex: /(\d+)\s*Selesai/gi, replace: '$1件 完了' },
            { regex: /(\d+)\s*Hari\b/gi, replace: '$1日' },
            { regex: /(\d+(?:\.\d+)?)\s*Jam\b/gi, replace: '$1時間' },
            { regex: /Rate Minggu Ini/gi, replace: '今週の達成率' },
            { regex: /Pasif:\s*\+(\d+)\s*Max HP\s*\(Fisik & Vitality\)/gi, replace: 'パッシブ: 最大HP +$1 (体力・生命力)' },
            { regex: /Pasif:\s*\+(\d+(?:\.\d+)?%)\s*XP\s*\(Belajar & Fokus\)/gi, replace: 'パッシブ: 獲得XP +$1 (学習・集中)' },
            { regex: /Pasif:\s*-(\d+(?:\.\d+)?%)\s*Damage Penalti\s*\(Mindfulness\)/gi, replace: 'パッシブ: ペナルティ軽減 -$1 (精神・規律)' },
            { regex: /Pasif:\s*Diskon Shop\s*(\d+%)\s*\(Relasi & Sosial\)/gi, replace: 'パッシブ: ショップ割引 $1 (社交・魅力)' },
            { regex: /Ganti Title\s*\(/gi, replace: '称号変更 (' },
            { regex: /📊 Progres:/gi, replace: '📊 進捗:' },
            { regex: /Syarat:/gi, replace: '条件:' },
            { regex: /Efek:/gi, replace: '効果:' },
            { regex: /\bSemua\b/g, replace: 'すべて' },
            { regex: /\bPemasukan\b/g, replace: '収入' },
            { regex: /\bPengeluaran\b/g, replace: '支出' },
            { regex: /\bNominal\b/g, replace: '金額' },

            // --- TAMBAHAN BARU: TREASURY & PDF READER ---
            { regex: /Makan & Jajan/g, replace: '食事・おやつ' },
            { regex: /Transportasi/g, replace: '交通費' },
            { regex: /Belanja & Kebutuhan/g, replace: '買い物・日用品' },
            { regex: /Tagihan & Kuota/g, replace: '公共料金・通信費' },
            { regex: /Edukasi & Buku/g, replace: '教育・書籍' },
            { regex: /Hiburan/g, replace: '娯楽・エンタメ' },
            { regex: /Kesehatan/g, replace: '健康・医療' },
            { regex: /Lainnya/g, replace: 'その他' },
            { regex: /Gaji \/ Honor/g, replace: '給与・報酬' },
            { regex: /Bonus \/ Hadiah/g, replace: 'ボーナス・賞与' },
            { regex: /Usaha \/ Freelance/g, replace: '事業・フリーランス' },
            { regex: /Pemasukan Lain/g, replace: 'その他の収入' },
            { regex: /Filter Tanggal:/g, replace: '日付フィルター:' },
            { regex: /Filter Bulan:/g, replace: '月フィルター:' },
            { regex: /Filter Tahun:/g, replace: '年フィルター:' },
            { regex: /Belum ada pengeluaran pada periode ini\./g, replace: 'この期間の支出はまだありません。' },
            { regex: /Tidak ada transaksi pada periode ini\./g, replace: 'この期間の取引はありません。' },
            { regex: /Belum ada file PDF dibuka/g, replace: 'PDFファイルがまだ開かれていません' },
            { regex: /Ketuk tombol "Buka PDF" di atas untuk memilih materi bacaan/g, replace: '上の「PDFを開く」をタップして教材を選択してください' },
            { regex: /\bHal\s+(\d+)\s*\/\s*(\d+)/gi, replace: '$1 / $2 ページ' }
        ]
    };
    const REVERSE_MAP = {};
    Object.entries(DICTIONARY).forEach(([lang, entries]) => {
        Object.entries(entries).forEach(([idText, translatedText]) => {
            REVERSE_MAP[translatedText] = idText;
            REVERSE_MAP[idText] = idText;
        });
    });

    const SORTED_DICT_KEYS = {
        en: Object.keys(DICTIONARY.en).sort((a, b) => b.length - a.length),
        ja: Object.keys(DICTIONARY.ja).sort((a, b) => b.length - a.length)
    };

    const ORIGINAL_TEXT_MAP = new WeakMap();
    const TRANSLATED_CACHE = {
        id: new Map(),
        en: new Map(),
        ja: new Map()
    };
    const NO_LETTER_RE = /^[^A-Za-z\u3040-\u30ff\u4e00-\u9faf]+$/;

    function getCurrentLang() {
        const stored = localStorage.getItem(LANG_KEY_PRIMARY) || localStorage.getItem(LANG_KEY_LEGACY) || (typeof gameState !== 'undefined' && gameState.language) || 'en';
        return ['id', 'en', 'ja'].includes(stored) ? stored : 'id';
    }

    function translateString(rawText, targetLang) {
        if (!rawText || typeof rawText !== 'string') return rawText;
        if (rawText.length > 600) return rawText;
        const trimmed = rawText.trim();
        if (!trimmed || NO_LETTER_RE.test(trimmed)) return rawText;

        const cache = TRANSLATED_CACHE[targetLang];
        if (cache && cache.has(rawText)) {
            return cache.get(rawText);
        }

        const baseIdKey = REVERSE_MAP[trimmed];
        if (baseIdKey) {
            const translated = targetLang === 'id'
                ? baseIdKey
                : (DICTIONARY[targetLang] && DICTIONARY[targetLang][baseIdKey]) || baseIdKey;
            const out = rawText.replace(trimmed, translated);
            if (cache) cache.set(rawText, out);
            return out;
        }

        if (targetLang === 'id') {
            if (cache) cache.set(rawText, rawText);
            return rawText;
        }

        let result = rawText;
        const rules = PATTERN_RULES[targetLang] || [];
        for (let i = 0; i < rules.length; i++) {
            const rule = rules[i];
            if (rule.regex.test(result)) {
                rule.regex.lastIndex = 0;
                result = result.replace(rule.regex, rule.replace);
            }
        }

        if (DICTIONARY[targetLang] && SORTED_DICT_KEYS[targetLang]) {
            const keys = SORTED_DICT_KEYS[targetLang];
            for (let i = 0; i < keys.length; i++) {
                const idPhrase = keys[i];
                if (idPhrase.length >= 4 && result.indexOf(idPhrase) !== -1) {
                    result = result.split(idPhrase).join(DICTIONARY[targetLang][idPhrase]);
                }
            }
        }

        if (cache) cache.set(rawText, result);
        return result;
    }

    function translateMixedHtmlBlocks(rootElement, targetLang) {
        if (!rootElement || !rootElement.querySelectorAll) return;
        const blocks = rootElement.querySelectorAll('p, button');
        blocks.forEach((el) => {
            if (el.closest && el.closest('#tutorial-modal,.v6-chapter-text,#grimoire-reader-workspace,#grimoire-recent,[translate="no"],#v89-academy-panel')) return;
            if (el.children.length === 0) return;
            if (el.querySelector('button, input, select, textarea, section, form, nav')) return;
            const text = el.textContent || '';
            if (text.includes('Riwayat (') || text.includes('✦ Buff Sementara Aktif:')) {
                el.dataset.origInnerHtml = el.innerHTML;
            } else if (!el.dataset.origInnerHtml) {
                const isMatch = (HTML_BLOCK_RULES.en || []).some(
                    (r) => text.includes(r.match) && (!r.subMatch || text.includes(r.subMatch))
                );
                if (isMatch) {
                    el.dataset.origInnerHtml = el.innerHTML;
                }
            }
            if (el.dataset.origInnerHtml) {
                if (targetLang === 'id') {
                    if (el.innerHTML !== el.dataset.origInnerHtml) {
                        el.innerHTML = el.dataset.origInnerHtml;
                    }
                } else {
                    const rules = HTML_BLOCK_RULES[targetLang] || [];
                    const found = rules.find(
                        (r) => el.dataset.origInnerHtml.includes(r.match) && (!r.subMatch || el.dataset.origInnerHtml.includes(r.subMatch))
                    );
                    if (found) {
                        const nextHtml = found.getHtml ? found.getHtml(el) : found.html;
                        if (nextHtml && el.innerHTML !== nextHtml) {
                            el.innerHTML = nextHtml;
                        }
                    }
                }
            }
        });
    }

    function translateNode(node, targetLang) {
        if (!node) return;
        if((node.nodeType===Node.ELEMENT_NODE?node:node.parentElement)?.closest('[data-fixed-quest-label]'))return;
        // PDF text is source content, not UI: never translate or mutate selectable words.
        const owner=node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
        if(owner?.closest('[translate="no"],#v89-academy-panel,#grimoire-empty-hint,#oracle-quote-text,#oracle-quote-author,#oracle-context-tag,#btn-claim-oracle,#grimoire-reader-workspace,#grimoire-recent,#v6-header-back,[data-user-quest-title],.v6-chapter-text'))return;

        if (node.nodeType === Node.TEXT_NODE) {
            if (!ORIGINAL_TEXT_MAP.has(node)) {
                ORIGINAL_TEXT_MAP.set(node, node.nodeValue);
            }
            const sourceText = ORIGINAL_TEXT_MAP.get(node);
            const nextVal = targetLang === 'id' ? sourceText : translateString(sourceText, targetLang);
            if (node.nodeValue !== nextVal) {
                node.nodeValue = nextVal;
            }
            return;
        }

        if (node.nodeType === Node.ELEMENT_NODE) {
            if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'CANVAS'].includes(node.tagName)) return;
            if (node.id === 'tutorial-modal') return;

            if (['TEXTAREA', 'INPUT'].includes(node.tagName)) {
                if (node.hasAttribute('placeholder')) {
                    if (!node.dataset.origPlaceholder) {
                        node.dataset.origPlaceholder = node.getAttribute('placeholder');
                    }
                    const origPh = node.dataset.origPlaceholder;
                    const nextPh = targetLang === 'id' ? origPh : translateString(origPh, targetLang);
                    if (node.getAttribute('placeholder') !== nextPh) {
                        node.setAttribute('placeholder', nextPh);
                    }
                }
                return;
            }

            if (node.hasAttribute('title')) {
                if (!node.dataset.origTitle) {
                    node.dataset.origTitle = node.getAttribute('title');
                }
                const origTi = node.dataset.origTitle;
                const nextTi = targetLang === 'id' ? origTi : translateString(origTi, targetLang);
                if (node.getAttribute('title') !== nextTi) {
                    node.setAttribute('title', nextTi);
                }
            }

            const children = node.childNodes;
            for (let i = 0; i < children.length; i++) {
                translateNode(children[i], targetLang);
            }
        }
    }

    function updateLangButtonsHighlight(lang) {
        const btnInactive = 'padding: 0.55rem 0.25rem; border-radius: 0.5rem; border: 1px solid var(--v941-line); background: var(--v941-panel); font-size: 11px; font-weight: 700; color: var(--text-main);';
        const btnActive = 'padding: 0.55rem 0.25rem; border-radius: 0.5rem; border: 1px solid var(--v941-a); background: var(--v941-accent-surface); font-size: 11px; font-weight: 700; color: var(--v941-a);';
        document.querySelectorAll('.app-lang-btn').forEach(b => b.style.cssText = btnInactive);
        const activeLangBtn = document.getElementById(`lang-btn-${lang}`);
        if (activeLangBtn) activeLangBtn.style.cssText = btnActive;
    }

    let isApplying = false;
    let observerStarted = false;

    const observer = new MutationObserver((mutations) => {
        if (isApplying) return;
        const lang = getCurrentLang();
        if (lang === 'id') return;
        isApplying = true;
        try {
            observer.disconnect();
            for (let i = 0; i < mutations.length; i++) {
                const mutation = mutations[i];
                if(mutation.target.nodeType===Node.ELEMENT_NODE && mutation.target.closest('#grimoire-text-layer,#grimoire-gesture-hint,#grimoire-text-hint'))continue;
                if (mutation.type === 'childList') {
                    for (let j = 0; j < mutation.addedNodes.length; j++) {
                        const added = mutation.addedNodes[j];
                        if (added.nodeType === Node.ELEMENT_NODE && added.id !== 'tutorial-modal') {
                            translateMixedHtmlBlocks(added, lang);
                            translateNode(added, lang);
                        } else if (added.nodeType === Node.TEXT_NODE) {
                            translateNode(added, lang);
                        }
                    }
                }
            }
        } finally {
            isApplying = false;
            if (observerStarted && document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        }
    });

    function applyAppLanguage(forcedLang) {
        if (isApplying) return;
        const lang = ['id', 'en', 'ja'].includes(forcedLang) ? forcedLang : getCurrentLang();
        isApplying = true;
        try {
            if (observerStarted) observer.disconnect();
            try {
                localStorage.setItem(LANG_KEY_PRIMARY, lang);
                localStorage.setItem(LANG_KEY_LEGACY, lang);
            } catch (_e) {}
            document.documentElement.lang = lang;
            window.__v6ActiveLanguage = lang;
            updateLangButtonsHighlight(lang);
            localizeQuestSearch();
            if(questSearchQuery&&!document.getElementById('tab-quests')?.classList.contains('hidden'))renderQuests(true);

            if (document.body) {
                translateMixedHtmlBlocks(document.body, lang);
                translateNode(document.body, lang);
            }
            updateStatusLocaleNodes();
            // Rendered status/history strings use locale-aware templates on the next render.
            if (typeof renderHistory === 'function') renderHistory();
            if (typeof renderStatus === 'function') renderStatus();
            updateStatusLocaleNodes();
            localizeQuickAccessLabels(lang);
            window.AndroidBridge?.setAppLanguage?.(lang);
        } finally {
            isApplying = false;
            if (observerStarted && document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        }
    }

    let lastLangSwitchTs = 0;
    let lastLangSwitchVal = '';

    function setAppLanguage(lang, silent = false) {
        const validLang = ['id', 'en', 'ja'].includes(lang) ? lang : 'id';
        const now = Date.now();
        if (validLang === lastLangSwitchVal && (now - lastLangSwitchTs) < 250) {
            return;
        }
        lastLangSwitchVal = validLang;
        lastLangSwitchTs = now;

        try {
            localStorage.setItem(LANG_KEY_PRIMARY, validLang);
            localStorage.setItem(LANG_KEY_LEGACY, validLang);
        } catch (_e) {}
        // Locale-aware templates must see the new language before rendering.
        document.documentElement.lang = validLang;
        window.__v6ActiveLanguage = validLang;
        if (typeof gameState !== 'undefined') {
            gameState.language = validLang;
            if (typeof saveState === 'function') saveState();
        }
        if (typeof renderAll === 'function') renderAll();
        applyAppLanguage(validLang);

        if (!silent && typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
        if (!silent && typeof spawnFloatingReward === 'function') {
            const names = { id: 'Bahasa Indonesia', en: 'English', ja: '日本語 (Japanese)' };
            spawnFloatingReward(`🌐 ${names[validLang] || validLang}`);
        }
        window.dispatchEvent(new CustomEvent('system-language-changed', { detail: { lang: validLang } }));
        if (typeof V6 !== 'undefined' && V6.refreshLanguage) V6.refreshLanguage();
    }

    window.applyAppLanguage = applyAppLanguage;
    window.setAppLanguage = setAppLanguage;
    window.setSystemLanguage = setAppLanguage;
    window.t = function (key) {
        return translateString(key, getCurrentLang());
    };

    if (typeof window.renderAll === 'function') {
        const _origRenderAll = window.renderAll;
        window.renderAll = function () {
            if (V8Core.batch) return;
            _origRenderAll.apply(this, arguments);
            applyAppLanguage(getCurrentLang());
        };
    }

    function initI18nObserver() {
        applyAppLanguage(getCurrentLang());
        if (document.body && !observerStarted) {
            observerStarted = true;
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initI18nObserver);
    } else {
        initI18nObserver();
    }
})();

try { if (typeof SoundFX !== 'undefined') SoundFX.primeCombatClips(); } catch (_) {}

const TUTORIAL_STORAGE_KEY = 'sysrpg_tutorial_v2';

// =========================================================
// SISTEM TUTORIAL MANDIRI (ANTI-GAGAL & MULTI-BAHASA)
// =========================================================
window.TUTORIAL_STORAGE_KEY = 'sysrpg_tutorial_v2';

(function () {
    let tutStep = 0;
    let highlightedEl = null;
    let tutorialLaunchScheduled = false;
    let tutorialIsOpen = false;
    let tutorialCompletedThisSession = false, automaticTab=null, originTab=null;
    const progress=()=>gameState.rc2TutorialProgress||(gameState.rc2TutorialProgress={});
    const quiet=(fn)=>{const was=window.rpgQuietNavigation;window.rpgQuietNavigation=true;try{return fn();}finally{window.rpgQuietNavigation=was;}};
    const contextTabs=['status','quests','dungeon','shop','treasury'];
    const activeTab=()=>document.querySelector('.tab-content:not(.hidden)')?.id.slice(4)||'status';

    function hasCompletedTutorial() {
        if(tutorialCompletedThisSession)return true;
        try { return localStorage.getItem(window.TUTORIAL_STORAGE_KEY) === 'true'; }
        catch (_e) { return false; }
    }

    window.systemTutorialPending=()=>firstAlertPermissionPending()||tutorialIsOpen||!!document.getElementById('hunter-registration')||!!gameState.hunterRegistrationPending||(gameState.contextTutorialTabs? !gameState.contextTutorialTabs.status : (freshProfileTutorial&&!hasCompletedTutorial()));
    const tutorialFolds = new Map();
    const restoreTutorialPanels=[];
    function playTutorialSound(type) {
        try {
            if (type === 'finish') SoundFX.playLevelUp();
            else if(type!=='open') SoundFX.playClick();
        } catch (_) {}
    }
    function clearTutorialSpotlight(restore=true) {
        highlightedEl?.classList.remove('sft-highlighted');
        highlightedEl = null;
        document.getElementById('sft-spotlight')?.setAttribute('hidden','');
        if(restore){for (const [fold, wasOpen] of tutorialFolds) if (fold.isConnected) fold.open = wasOpen;
        tutorialFolds.clear();for(const fn of restoreTutorialPanels.splice(0).reverse())try{quiet(fn);}catch(_){}}
    }
    let tutorialSpotlightRequest = 0, tutorialScrollGeneration = 0;
    function syncTutorialViewport(){
        const root=document.getElementById('sysrpg-force-tutorial');
        if(!root)return;
        const nav=document.querySelector('.nav-btn')?.closest('nav');
        const navTop=nav?.getBoundingClientRect().top??window.innerHeight;
        const offset=Math.max(8,window.innerHeight-navTop+8);
        root.style.setProperty('--rc3-guide-bottom',offset+'px');
        const header=document.querySelector('header.hunter-hud');
        const headerBottom=Math.max(0,header?.getBoundingClientRect().bottom||0);
        const panelHeight=Math.max(110,Math.min(320,Math.round(window.innerHeight*.44),window.innerHeight-offset-headerBottom-56));
        root.style.setProperty('--rc3-guide-height',panelHeight+'px');
        document.body.style.setProperty('--rc3-guide-spacer',panelHeight+offset+16+'px');
    }
    function tutorialScrollTo(el) {
        const root=document.getElementById('sysrpg-force-tutorial');
        const card=root?.firstElementChild;
        if(!card||!el)return;
        syncTutorialViewport();
        const rect=el.getBoundingClientRect(), header=document.querySelector('header.hunter-hud');
        const inHeader=!!el.closest('header.hunter-hud');
        const top=inHeader?4:Math.max(12,header?.getBoundingClientRect().bottom||0)+8;
        const bottom=card.getBoundingClientRect().top-10;
        const available=bottom-top;
        const marker=document.getElementById('sft-spotlight');
        if(marker)marker.hidden=true;
        if(available<=8)return;
        // Large cards are aligned by their top edge; show their visible part, never cover the guide.
        let delta=0;
        if(!inHeader){
            if(rect.height>available)delta=rect.top-top;
            else if(rect.top<top)delta=rect.top-top;
            else if(rect.bottom>bottom)delta=rect.bottom-bottom;
        }
        let scroller=el.parentElement;
        while(scroller&&scroller!==document.body&&scroller!==document.documentElement){
            if(/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)&&scroller.scrollHeight>scroller.clientHeight+4)break;
            scroller=scroller.parentElement;
        }
        const rootScroll=!scroller||scroller===document.body||scroller===document.documentElement;
        const generation=++tutorialScrollGeneration, request=tutorialSpotlightRequest;
        const showMarker=()=>{
            const r=el.getBoundingClientRect(),y=Math.max(top-4,r.top-4),end=Math.min(bottom,r.bottom+4);
            const x=Math.max(2,r.left-4),right=Math.min(window.innerWidth-2,r.right+4);
            if(marker&&end>y&&right>x&&r.width>0){
                marker.style.cssText=`left:${x}px;top:${y}px;width:${right-x}px;height:${end-y}px`;
                marker.hidden=false;
            }else if(marker)marker.hidden=true;
        };
        if(Math.abs(delta)<=2){showMarker();return;}
        const start=rootScroll?window.scrollY:scroller.scrollTop;
        const writeScroll=value=>{if(rootScroll)window.scrollTo({top:value,behavior:'instant'});else scroller.scrollTop=value;};
        if(Math.abs(delta)<24||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){writeScroll(start+delta);showMarker();return;}
        const started=performance.now();
        function move(now){
            if(generation!==tutorialScrollGeneration||request!==tutorialSpotlightRequest||!tutorialIsOpen||!el.isConnected)return;
            const t=Math.min(1,Math.max(0,(now-started)/180));
            writeScroll(start+delta*(1-Math.pow(1-t,3)));
            showMarker();
            if(t<1)requestAnimationFrame(move);
        }
        requestAnimationFrame(move);
    }
    function revealTutorialTarget(el) {
        const habitGroup=el.closest("[id^=unified-habit-]:not(#unified-habit-tabs)");
        if(habitGroup&&["unified-habit-habit","unified-habit-history","unified-habit-weekly"].includes(habitGroup.id))quiet(()=>window.RPGUnified?.habitView(habitGroup.id.slice("unified-habit-".length)));
        for (let parent=el.parentElement; parent; parent=parent.parentElement) {
            if(parent.tagName==='DETAILS' && !parent.open) {
                if(!tutorialFolds.has(parent))tutorialFolds.set(parent,parent.open);
                parent.open=true;
            }
        }
        return !!el.getClientRects().length && el.getBoundingClientRect().width>0 && el.getBoundingClientRect().height>0;
    }
    function switchAndHighlightFeature(tabName, targetSelectors, dungeonSubmode) {
        const request = ++tutorialSpotlightRequest;
        const targetPanel = targetSelectors.map(selector=>document.querySelector(selector)?.closest('.tab-content')?.id.slice(4)).find(Boolean);
        if (targetPanel) tabName = targetPanel;
        const targetNode = targetSelectors.map(selector => document.querySelector(selector)).find(Boolean);
        const targetPage = targetNode?.closest('[data-dungeon-page]')?.dataset.dungeonPage;
        const shopPage = targetNode?.closest('[data-shop-page]')?.dataset.shopPage;
        const treasuryPage = targetNode?.closest('[data-treasury-page]')?.dataset.treasuryPage;
        if (tabName === 'dungeon' && targetPage) dungeonSubmode = targetPage;
        const changingTab=tabName&&activeTab()!==tabName;const changingMode=tabName==='dungeon'&&dungeonSubmode&&document.querySelector(`[data-dungeon-page="${dungeonSubmode}"]`)?.classList.contains('hidden');
        clearTutorialSpotlight(!!(changingTab||changingMode));
        if (tabName&&activeTab()!==tabName) try { quiet(()=>switchTab(tabName,true)); } catch (_) {}
        if (tabName === 'dungeon' && dungeonSubmode && document.querySelector(`[data-dungeon-page="${dungeonSubmode}"]`)?.classList.contains('hidden')) try { quiet(()=>switchDungeonSubMode(dungeonSubmode,true)); } catch (_) {}
        if (shopPage && targetNode.closest('[data-shop-page]').classList.contains('hidden')) {
            window.R3Navigation?.showShopPage(shopPage);
        }
        if (treasuryPage && targetNode.closest('[data-treasury-page]').classList.contains('hidden')) {
            window.R3Navigation?.showTreasuryPage(treasuryPage, false);
        }
        if (tabName === 'sanctuary' && !targetNode?.querySelector('#v8-room-theme')) window.V8?.openSanctuary();
        // Custom panels are not native <details>; open via their existing controllers.
        if(targetSelectors.includes('#v7-growth-toggle')){
            const button=document.getElementById('v7-growth-toggle');
            if(button?.getAttribute('aria-expanded')==='false'&&window.V7Growth?.toggle){
                quiet(()=>V7Growth.toggle());restoreTutorialPanels.push(()=>{if(button.getAttribute('aria-expanded')==='true')V7Growth.toggle();});
            }
        }else if(targetSelectors.includes('#v7cj-tab-insights')){
            const insights=document.getElementById('v7cj-tab-insights'), chronicle=document.getElementById('v7cj-tab-chronicle');
            if(insights?.getAttribute('aria-expanded')==='false'&&window.V7Chronicle?.toggle){
                const wasChronicle=chronicle?.getAttribute('aria-expanded')==='true';
                quiet(()=>V7Chronicle.toggle('insights'));restoreTutorialPanels.push(()=>{if(wasChronicle)V7Chronicle.toggle('chronicle');else if(insights.getAttribute('aria-expanded')==='true')V7Chronicle.toggle('insights');});
            }
        }
        function findTarget(attempt=0){
            if(request!==tutorialSpotlightRequest || !tutorialIsOpen)return;
            for(const sel of targetSelectors){
                const el=document.querySelector(sel);
                if(!el || !revealTutorialTarget(el))continue;
                highlightedEl=el;
                tutorialScrollTo(el);
                return;
            }
            if(attempt<7)setTimeout(()=>findTarget(attempt+1),100);else document.getElementById('sft-spotlight')?.setAttribute('hidden','');
        }
        setTimeout(findTarget,70);
    }

    const TUT_DATA = {
  "id": [
    {
      "tab": "status",
      "targets": [
        "#player-name-display"
      ],
      "icon": "⚔️",
      "title": "Profil Hunter",
      "desc": "Pantau HP, EXP, Level, Rank, dan atribut STR/INT/WIS/CHR. HP dapat berubah karena hasil evaluasi dan aktivitas tertentu.",
      "tip": "Periksa status sebelum dan sesudah aktivitas."
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar",
        "#player-name-display"
      ],
      "icon": "❤️",
      "title": "HP dan Streak Berbeda",
      "desc": "HP tidak mengikuti target Streak. Habits 100% = tanpa penalti. Jika kurang: 90–99% = −5, 80–89% = −10, 70–79% = −15, 50–69% = −20, 0–49% = −25 HP dasar (dapat dipengaruhi WIS).",
      "tip": "Target Streak yang bisa diatur hanya menentukan apakah Streak bertahan."
    },
    {
      "tab": "status",
      "targets": [
        "#xp-bar",
        "#stats-radar-svg"
      ],
      "icon": "⚡",
      "title": "EXP & atribut",
      "desc": "Quest dan aktivitas yang memenuhi syarat memberi EXP. Lihat bar EXP untuk naik level dan panel atribut untuk perkembangan STR, INT, WIS, CHR.",
      "tip": "Contoh: belajar dapat menggunakan atribut INT saat membuat quest."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🎯",
      "title": "Target Streak Fleksibel",
      "desc": "Atur persentase penyelesaian untuk mempertahankan Streak. Target ini tidak mengubah penalti HP harian.",
      "tip": "Target Streak saat ini: {threshold}%."
    },
    {
      "tab": "status",
      "targets": [
        "#oracle-quote-text",
        "#btn-claim-oracle"
      ],
      "icon": "🔮",
      "title": "Oracle & Petuah Harian",
      "desc": "Oracle menampilkan petuah sesuai bahasa aplikasi. Ganti kutipan untuk inspirasi baru dan klaim bonus harian satu kali.",
      "tip": "Kutipan buatan sendiri tetap tampil sesuai bahasa saat kamu menulisnya."
    },
    {
      "tab": "status",
      "targets": [
        "#v7-growth-toggle"
      ],
      "icon": "📈",
      "title": "Hunter Growth",
      "desc": "Buka Hunter Growth untuk melihat statistik, perkembangan atribut, dan pencapaian.",
      "tip": "Statistik mengikuti aktivitas yang tercatat."
    },
    {
      "tab": "status",
      "targets": [
        "#v96-habit summary",
        "#unified-habit-tabs"
      ],
      "icon": "📊",
      "title": "Analisis habit",
      "desc": "Buka Habit Analytics, pilih semua habit atau satu habit, lalu lihat kalender dan statistik penyelesaian berdasarkan jadwal.",
      "tip": "Gunakan data untuk melihat pola, bukan menghukum diri. Streak Freeze tidak mengubah riwayat habit."
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content",
        "#history-log-list"
      ],
      "icon": "📓",
      "title": "Hunter Journal & History",
      "desc": "Tulis refleksi, suasana hati, dan rencana besok di Journal. History mencatat aktivitas dan laporan evaluasi harian.",
      "tip": "Journal opsional, tetapi berguna untuk melihat perkembangan."
    },
    {
      "tab": "status",
      "targets": [
        "#v7cj-tab-insights"
      ],
      "icon": "📊",
      "title": "Weekly Insights & Hunter Chronicle",
      "desc": "Buka tombol Insight Mingguan untuk statistik Habits, atau Hunter Chronicle untuk kisah mingguan. Keduanya membaca History, tidak mengubah HP, Streak, atau Raid.",
      "tip": "Jika riwayat belum lengkap, aplikasi menandai data tidak tersedia."
    },
    {
      "tab": "status",
      "targets": [
        "#v82-sanctuary-entry"
      ],
      "icon": "🏠",
      "title": "Hunter Sanctuary",
      "desc": "Atur dekorasi permanen dan suasana kamar. Lihat preview sebelum membeli.",
      "tip": "Dekorasi tidak mengubah damage atau atribut."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "💾",
      "title": "Pengaturan: Save & Load Game",
      "desc": "Buka roda gigi untuk mengatur tampilan, bahasa, audio, tutorial, Save Slot dan ekspor JSON. Backup manual juga menyertakan foto jurnal. Di Android, backup otomatis menyalin PDF asli ke folder PDF Library.",
      "tip": "Slot di aplikasi bisa hilang jika data aplikasi dihapus; simpan juga backup eksternal."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🔔",
      "title": "Pengingat & Notifikasi",
      "desc": "Atur jadwal pengingat di STATUS. Notifikasi saat layar terkunci bergantung pada izin alarm/notifikasi dan pembatasan baterai Android.",
      "tip": "Jika notifikasi terlambat, periksa izin dan pengaturan baterai HP."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "Quest Board & Target Streak",
      "desc": "Centang Quest yang selesai. Quest selesai otomatis pindah ke bawah. Target Streak tidak harus 80%: atur sendiri persentasenya di STATUS.",
      "tip": "Target saat ini: {threshold}%."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "Buat Daily Quest",
      "desc": "Tekan tombol tambah, isi nama, pilih Daily Quest, atribut, reward dan hari aktif. Simpan saat siap.",
      "tip": "Contoh: Baca 10 halaman setiap hari, pilih INT."
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "Main Quest",
      "desc": "Pilih Main Quest untuk tujuan besar. Gunakan jadwal atau rencana sesuai jenis misi yang tersedia.",
      "tip": "Contoh: persiapan ujian bahasa."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "📌",
      "title": "Misi satu kali",
      "desc": "Dalam form Main Quest, pilih mode satu kali, tentukan tenggat jika diperlukan, lalu simpan. Quest diarsipkan saat selesai.",
      "tip": "Contoh: kirim lamaran. Undo hanya pada hari penyelesaian."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "Cari & filter",
      "desc": "Ketik nama quest di kolom pencarian. Gunakan filter kategori dan status untuk melihat tugas yang relevan.",
      "tip": "Contoh: cari “baca” untuk menemukan kebiasaan membaca."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "✋",
      "title": "Atur Urutan & Jadwal Quest",
      "desc": "Tekan dan tahan kartu Quest untuk mengubah urutan. Kamu juga bisa membuat, mengedit, dan memilih hari aktif Quest.",
      "tip": "Jangan menghapus data aplikasi untuk memperbaiki tampilan."
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-bulk-toggle"
      ],
      "icon": "🛡️",
      "title": "Clear All & Preset Habit",
      "desc": "Clear All meminta konfirmasi. Jika hari sudah memiliki progres, penghapusan dijadwalkan setelah evaluasi. Preset Habit mengikuti urutan default.",
      "tip": "Penghapusan terjadwal dapat dibatalkan dari Quest Board."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#dungeon-timer-text",
        "[data-dungeon-page=gateway]"
      ],
      "icon": "⏳",
      "title": "Dungeon Focus & Audio",
      "desc": "Gunakan timer fokus untuk belajar atau bekerja. Di Dungeon juga tersedia PDF Reader dan Anime Lo-Fi untuk menemani sesi.",
      "tip": "Mengakhiri sesi lebih awal dapat memicu penalti HP.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "submode": "focus",
      "targets": [
        "#lofi-toggle-btn",
        "#lofi-open-library"
      ],
      "icon": "🎧",
      "title": "Anime Lo-Fi & Focus",
      "desc": "Pilih soundtrack dari Koleksi Musik di Dungeon untuk menemani sesi fokus. Semua musik bawaan dapat dimainkan tanpa internet.",
      "tip": "Pilih lagu yang paling nyaman untuk belajar."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow>summary"
      ],
      "icon": "🛡️",
      "title": "Shadow Conquest",
      "desc": "Buka Shadow Conquest, tekan + jika belum punya target. Pilih satu kebiasaan dan target hari, lalu simpan. Durasi dihitung otomatis.",
      "tip": "Contoh: atasi bergadang selama 30 hari. Setelah target tercapai, conquest tetap berjalan.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        ".v96-relapse-action",
        "#v96-shadow>summary"
      ],
      "icon": "↻",
      "title": "Catat relapse",
      "desc": "Jika relapse, tekan Record Relapse dan isi lima kategori emoji. Tambahkan refleksi opsional. Simpan untuk memulai durasi dari nol.",
      "tip": "Rekor terbaik dan milestone tetap tersimpan. Contoh refleksi: jauhkan HP sebelum tidur.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow details[data-shadow-detail$=\"-progress\"]>summary",
        "#v96-shadow>summary"
      ],
      "icon": "📈",
      "title": "Relapse Insights",
      "desc": "Buka Progress & History lalu pilih Insights untuk melihat pola pemicu, emosi, lokasi dan aktivitas. Kalender dan riwayat tersedia di panel yang sama.",
      "tip": "Analisis hanya menggunakan data yang dicatat untuk conquest tersebut.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v6-library-entry"
      ],
      "icon": "📚",
      "title": "Knowledge Library",
      "desc": "Buka Library untuk membaca materi pengembangan diri dan menyimpan catatan belajar.",
      "tip": "Bahasa materi mengikuti ketersediaan terjemahan.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "label[for=\"grimoire-pdf-input\"]",
        "#grimoire-recent-heading"
      ],
      "icon": "📖",
      "title": "PDF Reader",
      "desc": "Buka satu atau beberapa PDF. Reader layar penuh mendukung swipe, pinch zoom, seleksi teks, dan riwayat bacaan.",
      "tip": "Tutup reader untuk kembali; halaman terakhir disimpan.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-academy-nav"
      ],
      "icon": "🎓",
      "title": "Hunter Academy",
      "desc": "Latih kosakata, Kanji, listening, dan review kesalahan melalui pilihan mode Academy.",
      "tip": "Pilih latihan sesuai kebutuhan belajar.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-study h2",
        "#dungeon-subtab-flashcard"
      ],
      "icon": "🃏",
      "title": "Flashcard & Review",
      "desc": "Belajar dengan Flashcard, pilihan jawaban, dan jadwal pengulangan. Buka mode Flashcard di Dungeon untuk membuat deck dan meninjau kartu jatuh tempo.",
      "tip": "Latihan bebas tersedia untuk mengulang kartu di luar jadwal.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "Weekly Boss & Adaptive Raid",
      "desc": "Daily Quest memberi serangan sekali per tanggal. Jatah maksimum 100 damage per hari aktif. Target Normal dan Challenge ditampilkan di bawah Battle Replay.",
      "tip": "Quest baru dapat memakai sisa jatah damage hari ini."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v7-raid-content .v97-character-choice select",
        ".v7-arena-title"
      ],
      "icon": "🗡️",
      "title": "Karakter Hunter",
      "desc": "Pilih Classic, Illustrated, atau Female Hunter langsung di Weekly Boss. Pilihan tersinkronisasi dengan Shop.",
      "tip": "Pergantian visual tidak menambah damage.",
      "submode": "weekly"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        "#v7-watch-battle",
        "#v7-visual-replay",
        ".v7-arena-title"
      ],
      "icon": "⚔️",
      "title": "Saksikan Pertarungan & Replay",
      "desc": "Saksikan serangan yang menunggu untuk melihat HP Boss berkurang saat tebasan. Battle Replay boleh ditonton berkali-kali tanpa damage atau hadiah tambahan.",
      "tip": "Centang ulang Quest yang sama tidak membuat serangan baru."
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v83-codex .v7-codex-row summary",
        ".v83-codex summary"
      ],
      "icon": "📖",
      "title": "Abyss Codex & Boss Lore",
      "desc": "Temui Boss dan kumpulkan kemenangan untuk membuka fragmen Lore. Baca cerita melalui Abyss Codex.",
      "tip": "Cerita dan Raid Archive tersedia di menu Weekly Boss."
    },
    {
      "tab": "shop",
      "targets": [
        "#r3-shop-gold"
      ],
      "icon": "🪙",
      "title": "Gold",
      "desc": "Gold adalah mata uang game dari aktivitas dan reward. Lihat saldo di bagian atas sebelum membeli item.",
      "tip": "Gold bukan uang sungguhan dan terpisah dari Treasury."
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "System Shop",
      "desc": "Belanjakan Gold untuk Potion, Elixir, Streak Freeze, dan hadiah pribadi. Harga dasar item Survival terkunci.",
      "tip": "Periksa saldo Gold sebelum membeli."
    },
    {
      "tab": "shop",
      "targets": [
        "#armory-active-slots",
        "#rpg98-equip-heading"
      ],
      "icon": "⚔️",
      "title": "Hunter Equipment",
      "desc": "Buka katalog Equipment, lihat efek pasif dan harga, beli lalu pasang di slot aktif. Maksimal tiga slot aktif.",
      "tip": "Kosmetik berbeda dari equipment yang memiliki efek pasif."
    },
    {
      "tab": "shop",
      "targets": [
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "Raid Cosmetics & Hunter Appearance",
      "desc": "Atur Frame, Aura, Pedang, dan Fingerprint. Pilih item di kartu penampilan dan lihat preview sebelum membeli. Equipment memberi bonus pasif; kosmetik tidak.",
      "tip": "Aura dan Frame hanya tampilan, bukan peningkat damage atau atribut."
    },
    {
      "tab": "shop",
      "targets": [
        "#redeem-history-card",
        "#header-redeem-count"
      ],
      "icon": "🎁",
      "title": "Riwayat reward",
      "desc": "Lihat riwayat penukaran reward di bawah Shop. Gunakan item atau perlindungan sesuai keterangan yang tertera sebelum menukar.",
      "tip": "Streak Shield memiliki batas stok dan aturan pemakaian."
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-calc"
      ],
      "icon": "🧮",
      "title": "Kalkulator Treasury",
      "desc": "Hitung 15.000 + 5.000, tekan = lalu Pakai Nominal untuk mengisi form transaksi.",
      "tip": "Riwayat kalkulator bukan transaksi; simpan transaksi terpisah."
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-types",
        "#tx-amount"
      ],
      "icon": "💸",
      "title": "Catat transaksi",
      "desc": "Pilih pemasukan/pengeluaran, tanggal, nominal, mata uang, kategori dan catatan opsional.",
      "tip": "Contoh: pengeluaran IDR 20.000 kategori makanan."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-quick-title",
        "#tx-note"
      ],
      "icon": "📝",
      "title": "Smart Note & favorit",
      "desc": "Isi catatan singkat; gunakan saran atau buka Transaksi Favorit untuk mengisi kembali transaksi berulang.",
      "tip": "Periksa nominal, kategori dan tanggal sebelum menyimpan."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-submit"
      ],
      "icon": "✓",
      "title": "Simpan & Undo",
      "desc": "Tekan Simpan Transaksi. Jika salah, gunakan Undo yang muncul setelah penyimpanan jika tersedia.",
      "tip": "Bonus RPG dibatasi per hari; transaksi tidak sama dengan gold."
    },
    {
      "tab": "treasury",
      "targets": [
        "#ref-period-mode",
        "#tx-currency"
      ],
      "icon": "🗓️",
      "title": "Periode & mata uang",
      "desc": "Pilih harian, bulanan, tahunan, rentang tanggal atau semua. Pilih mata uang yang ingin dilihat pada filter.",
      "tip": "Mata uang berbeda tidak dikonversi otomatis."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-net-balance",
        "#tr-total-expense"
      ],
      "icon": "📊",
      "title": "Dashboard arus kas",
      "desc": "Lihat pemasukan, pengeluaran, saldo bersih dan rasio pada periode dan mata uang terpilih.",
      "tip": "Saldo bersih = pemasukan − pengeluaran pada periode itu."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-transaction-list",
        "#unified-finance-tabs"
      ],
      "icon": "📜",
      "title": "Riwayat transaksi",
      "desc": "Periksa catatan transaksi; gunakan edit atau hapus pada catatan yang tersedia. Kelola transaksi terhapus melalui keranjang.",
      "tip": "Hapus permanen hanya setelah memastikan datanya tidak dibutuhkan."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-auto-insights-title",
        "#tr-category-breakdown"
      ],
      "icon": "📈",
      "title": "Analisis keuangan",
      "desc": "Pilih grafik pengeluaran, pemasukan atau tren. Baca Insights untuk memahami pola kategori dari catatan yang tersedia.",
      "tip": "Gunakan hasilnya untuk mengevaluasi pengeluaran rutin."
    }
  ],
  "en": [
    {
      "tab": "status",
      "targets": [
        "#player-name-display"
      ],
      "icon": "⚔️",
      "title": "Hunter Profile",
      "desc": "Track HP, XP, Level, Rank, and STR/INT/WIS/CHR. HP can change after evaluations and certain activities.",
      "tip": "Check your status before and after activities."
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar",
        "#player-name-display"
      ],
      "icon": "❤️",
      "title": "HP and Streak Are Different",
      "desc": "HP loss does not depend on your Streak target. 100% Habits = no penalty. Below 100%: 90–99% = −5, 80–89% = −10, 70–79% = −15, 50–69% = −20, 0–49% = −25 base HP (WIS may reduce damage).",
      "tip": "Your adjustable Streak threshold only determines whether the Streak continues."
    },
    {
      "tab": "status",
      "targets": [
        "#xp-bar",
        "#stats-radar-svg"
      ],
      "icon": "⚡",
      "title": "EXP & attributes",
      "desc": "Eligible quests and activities grant EXP. Check the EXP bar for level progress and the attributes panel for STR, INT, WIS and CHR.",
      "tip": "Example: assign INT to a study quest."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🎯",
      "title": "Flexible Streak Target",
      "desc": "Choose the completion percentage required to maintain your Streak. This target does not change daily HP penalties.",
      "tip": "Current Streak target: {threshold}%."
    },
    {
      "tab": "status",
      "targets": [
        "#oracle-quote-text",
        "#btn-claim-oracle"
      ],
      "icon": "🔮",
      "title": "Oracle & Daily Wisdom",
      "desc": "Oracle shows wisdom in your app language. Shuffle quotes for inspiration and claim the daily bonus once.",
      "tip": "Custom quotes keep the language in which you wrote them."
    },
    {
      "tab": "status",
      "targets": [
        "#v7-growth-toggle"
      ],
      "icon": "📈",
      "title": "Hunter Growth",
      "desc": "Open Hunter Growth to see activity statistics, attribute development and achievements.",
      "tip": "Statistics follow recorded activity."
    },
    {
      "tab": "status",
      "targets": [
        "#v96-habit summary",
        "#unified-habit-tabs"
      ],
      "icon": "📊",
      "title": "Habit analytics",
      "desc": "Open Habit Analytics, choose all habits or one habit, and review the calendar and scheduled completion statistics.",
      "tip": "Use the data to identify patterns. Streak Freeze does not rewrite habit history."
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content",
        "#history-log-list"
      ],
      "icon": "📓",
      "title": "Hunter Journal & History",
      "desc": "Record reflections, mood, and tomorrow’s plan in Journal. History tracks activity and daily evaluations.",
      "tip": "Journal is optional but useful for tracking growth."
    },
    {
      "tab": "status",
      "targets": [
        "#v7cj-tab-insights"
      ],
      "icon": "📊",
      "title": "Weekly Insights & Hunter Chronicle",
      "desc": "Use Weekly Insights for Habit trends and Hunter Chronicle for weekly stories. Both read History without changing HP, Streak, or Raid.",
      "tip": "Incomplete records are marked as unavailable rather than guessed."
    },
    {
      "tab": "status",
      "targets": [
        "#v82-sanctuary-entry"
      ],
      "icon": "🏠",
      "title": "Hunter Sanctuary",
      "desc": "Arrange permanent decorations and room ambience. Preview before buying.",
      "tip": "Decorations do not affect damage or attributes."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "💾",
      "title": "Settings: Save & Load Game",
      "desc": "Open the gear for appearance, language, audio, tutorial, save slots and JSON export. Manual backups also include journal photos. On Android, automatic backup copies original PDFs into the PDF Library folder.",
      "tip": "In-app slots can be lost if app data is cleared; keep an external backup too."
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🔔",
      "title": "Reminders & Notifications",
      "desc": "Set reminder times in STATUS. Locked-screen delivery depends on Android alarm/notification permissions and battery restrictions.",
      "tip": "If notifications are delayed, check permissions and battery settings."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "Quest Board & Streak Goal",
      "desc": "Check off completed quests; they move to the bottom. The Streak target is adjustable in STATUS, not fixed at 80%.",
      "tip": "Current target: {threshold}%."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "Create a daily quest",
      "desc": "Tap Add, enter a title, choose Daily Quest, an attribute, rewards and active days. Save when ready.",
      "tip": "Example: Read 10 pages daily, assign INT."
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "Main Quest",
      "desc": "Choose Main Quest for a larger goal. Use the available schedule or plan for that mission type.",
      "tip": "Example: prepare for a language exam."
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "📌",
      "title": "One-time quest",
      "desc": "In the Main Quest form, choose one-time mode, optionally set a deadline, then save. The quest is archived when completed.",
      "tip": "Example: submit an application. Undo is available on the completion day only."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "Search & filters",
      "desc": "Enter a quest name in Search. Use category and status filters to find the tasks you need.",
      "tip": "Example: search “read” to find your reading habit."
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "✋",
      "title": "Reorder & Schedule Quests",
      "desc": "Long-press a quest card to reorder it. You can also add, edit, and set active weekdays for quests.",
      "tip": "Never clear app data just to fix the display."
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-bulk-toggle"
      ],
      "icon": "🛡️",
      "title": "Clear All & Habit Preset",
      "desc": "Clear All requires confirmation. If progress is already recorded, removal is scheduled after evaluation. Habit Preset follows the default order.",
      "tip": "Scheduled removal can be canceled on the Quest Board."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#dungeon-timer-text",
        "[data-dungeon-page=gateway]"
      ],
      "icon": "⏳",
      "title": "Dungeon Focus & Audio",
      "desc": "Use the focus timer for study or work. Dungeon also includes a PDF reader and Anime Lo-Fi audio.",
      "tip": "Ending a session early may cause an HP penalty.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "submode": "focus",
      "targets": [
        "#lofi-toggle-btn",
        "#lofi-open-library"
      ],
      "icon": "🎧",
      "title": "Anime Lo-Fi & Focus",
      "desc": "Choose a soundtrack from the Dungeon music library while focusing. Built-in tracks play offline.",
      "tip": "Find a comfortable soundtrack for your sessions."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow>summary"
      ],
      "icon": "🛡️",
      "title": "Shadow Conquest",
      "desc": "Open Shadow Conquest, tap + if you have no active target. Choose one habit and a day goal, then save. Duration is tracked automatically.",
      "tip": "Example: avoid staying up late for 30 days. Conquest continues after the goal.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        ".v96-relapse-action",
        "#v96-shadow>summary"
      ],
      "icon": "↻",
      "title": "Record relapse",
      "desc": "If a relapse occurs, tap Record Relapse and select all five emoji categories. Add optional reflection, then save to restart the duration.",
      "tip": "Personal best and milestones remain. Example reflection: put your phone away before bed.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow details[data-shadow-detail$=\"-progress\"]>summary",
        "#v96-shadow>summary"
      ],
      "icon": "📈",
      "title": "Relapse Insights",
      "desc": "Open Progress & History, then Insights to see trigger, emotion, location and activity patterns. Calendar and History are in the same panel.",
      "tip": "Insights use only recorded data for that conquest.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v6-library-entry"
      ],
      "icon": "📚",
      "title": "Knowledge Library",
      "desc": "Open the Library to read learning material and keep study notes.",
      "tip": "Material language depends on available translations.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "label[for=\"grimoire-pdf-input\"]",
        "#grimoire-recent-heading"
      ],
      "icon": "📖",
      "title": "PDF Reader",
      "desc": "Import one or more PDFs. The full-screen reader supports swipe, pinch zoom, text selection and reading history.",
      "tip": "Close the reader to return; your last page is saved.",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-academy-nav"
      ],
      "icon": "🎓",
      "title": "Hunter Academy",
      "desc": "Practice vocabulary, kanji, listening and mistakes using Academy modes.",
      "tip": "Choose practice that matches your needs.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-study h2",
        "#dungeon-subtab-flashcard"
      ],
      "icon": "🃏",
      "title": "Flashcards & Review",
      "desc": "Study with flashcards, answer choices, and spaced review. Open Flashcards in Dungeon to create decks and review due cards.",
      "tip": "Free practice lets you review outside the schedule.",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "Weekly Boss & Adaptive Raid",
      "desc": "Daily Quests grant one attack per date, up to 100 damage per active day. Normal and Challenge targets are shown below Battle Replay.",
      "tip": "New quests can use remaining daily damage."
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v7-raid-content .v97-character-choice select",
        ".v7-arena-title"
      ],
      "icon": "🗡️",
      "title": "Hunter character",
      "desc": "Choose Classic, Illustrated or Female Hunter directly in Weekly Boss. The choice is shared with Shop.",
      "tip": "Visual changes do not add damage.",
      "submode": "weekly"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        "#v7-watch-battle",
        "#v7-visual-replay",
        ".v7-arena-title"
      ],
      "icon": "⚔️",
      "title": "Watch Battle & Replay",
      "desc": "Watch queued attacks as the visible Boss HP drops at each strike. Battle Replay can be enjoyed unlimited times without awarding extra damage or rewards.",
      "tip": "Rechecking the same Quest never gives a second attack."
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v83-codex .v7-codex-row summary",
        ".v83-codex summary"
      ],
      "icon": "📖",
      "title": "Abyss Codex & Boss Lore",
      "desc": "Encounter bosses and earn victories to unlock lore fragments in the Abyss Codex.",
      "tip": "The story and Raid Archive are available from Weekly Boss."
    },
    {
      "tab": "shop",
      "targets": [
        "#r3-shop-gold"
      ],
      "icon": "🪙",
      "title": "Gold",
      "desc": "Gold is in-game currency earned through activities and rewards. Check your balance before buying items.",
      "tip": "Gold is not real money and is separate from Treasury."
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "System Shop",
      "desc": "Spend Gold on Potions, Elixir, Streak Freeze, and personal rewards. Survival item base prices cannot be edited.",
      "tip": "Check your Gold before buying."
    },
    {
      "tab": "shop",
      "targets": [
        "#armory-active-slots",
        "#rpg98-equip-heading"
      ],
      "icon": "⚔️",
      "title": "Hunter Equipment",
      "desc": "Open the Equipment catalog, check passive effects and price, buy and equip in an active slot. Up to three active slots.",
      "tip": "Cosmetics are separate from equipment with passive effects."
    },
    {
      "tab": "shop",
      "targets": [
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "Raid Cosmetics & Hunter Appearance",
      "desc": "Choose frames, auras, swords and fingerprint styles in Appearance and preview before buying. Equipment grants passive bonuses; cosmetics do not.",
      "tip": "Frames and Auras have no stat or damage bonuses."
    },
    {
      "tab": "shop",
      "targets": [
        "#redeem-history-card",
        "#header-redeem-count"
      ],
      "icon": "🎁",
      "title": "Reward history",
      "desc": "Review redeemed rewards at the bottom of Shop. Read the item or protection description before redeeming.",
      "tip": "Streak Shields have inventory and usage limits."
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-calc"
      ],
      "icon": "🧮",
      "title": "Treasury calculator",
      "desc": "Calculate 15,000 + 5,000, press = then Use Amount to fill the transaction form.",
      "tip": "Calculator history is not a transaction; save the transaction separately."
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-types",
        "#tx-amount"
      ],
      "icon": "💸",
      "title": "Record a transaction",
      "desc": "Choose income/expense, date, amount, currency, category and an optional note.",
      "tip": "Example: IDR 20,000 expense, food category."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-quick-title",
        "#tx-note"
      ],
      "icon": "📝",
      "title": "Smart notes & favorites",
      "desc": "Enter a short note; use suggestions or open Favorites to reuse recurring transaction details.",
      "tip": "Check amount, category and date before saving."
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-submit"
      ],
      "icon": "✓",
      "title": "Save & undo",
      "desc": "Press Save Transaction. If you make a mistake, use Undo shown after saving when available.",
      "tip": "RPG bonuses have a daily limit; transactions are not gold."
    },
    {
      "tab": "treasury",
      "targets": [
        "#ref-period-mode",
        "#tx-currency"
      ],
      "icon": "🗓️",
      "title": "Period & currency",
      "desc": "Choose daily, monthly, yearly, date range or all. Select the currency you want to view.",
      "tip": "Currencies are not automatically converted."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-net-balance",
        "#tr-total-expense"
      ],
      "icon": "📊",
      "title": "Cashflow dashboard",
      "desc": "Review income, expenses, net balance and ratio for the selected period and currency.",
      "tip": "Net balance = income minus expenses for that period."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-transaction-list",
        "#unified-finance-tabs"
      ],
      "icon": "📜",
      "title": "Transaction history",
      "desc": "Review transaction records; use edit or delete on available entries. Manage deleted transactions in the trash.",
      "tip": "Permanently delete only when you no longer need the data."
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-auto-insights-title",
        "#tr-category-breakdown"
      ],
      "icon": "📈",
      "title": "Financial insights",
      "desc": "Choose expense, income or trend charts. Read Insights to understand category patterns from recorded transactions.",
      "tip": "Use the results to review recurring expenses."
    }
  ],
  "ja": [
    {
      "tab": "status",
      "targets": [
        "#player-name-display"
      ],
      "icon": "⚔️",
      "title": "ハンターのプロフィール",
      "desc": "HP、経験値、レベル、ランク、能力値を確認。HPは評価などで変化します。",
      "tip": "活動の前後にステータスを確認しましょう。"
    },
    {
      "tab": "status",
      "targets": [
        "#hp-bar",
        "#player-name-display"
      ],
      "icon": "❤️",
      "title": "HPとストリークの違い",
      "desc": "HPの減少はストリーク目標と別です。習慣100%なら減少なし。90～99%：−5、80～89%：−10、70～79%：−15、50～69%：−20、0～49%：−25基本HP（WISで軽減可能）。",
      "tip": "変更できるストリーク目標は連続記録の維持だけに関係します。"
    },
    {
      "tab": "status",
      "targets": [
        "#xp-bar",
        "#stats-radar-svg"
      ],
      "icon": "⚡",
      "title": "経験値と能力値",
      "desc": "対象のクエストや活動でEXPを獲得。EXPバーでレベル進捗、能力パネルでSTR・INT・WIS・CHRを確認できます。",
      "tip": "例：勉強のクエストにはINTを設定。"
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🎯",
      "title": "ストリーク目標",
      "desc": "ストリークを維持するための達成率を変更できます。この目標はHP減少量には影響しません。",
      "tip": "現在のストリーク目標：{threshold}%。"
    },
    {
      "tab": "status",
      "targets": [
        "#oracle-quote-text",
        "#btn-claim-oracle"
      ],
      "icon": "🔮",
      "title": "オラクルと今日の言葉",
      "desc": "オラクルはアプリの言語で表示されます。言葉を切り替え、毎日の報酬を受け取りましょう。",
      "tip": "自作の言葉は入力した言語のまま表示されます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v7-growth-toggle"
      ],
      "icon": "📈",
      "title": "ハンターの成長",
      "desc": "ハンターの成長で活動統計、能力の成長、実績を確認できます。",
      "tip": "統計は記録された活動に基づきます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v96-habit summary",
        "#unified-habit-tabs"
      ],
      "icon": "📊",
      "title": "習慣分析",
      "desc": "習慣分析を開き、全習慣または個別の習慣を選んで、予定に基づく達成状況を確認。",
      "tip": "傾向を把握しましょう。フリーズは習慣履歴を書き換えません。"
    },
    {
      "tab": "status",
      "targets": [
        "#unified-history-content",
        "#history-log-list"
      ],
      "icon": "📓",
      "title": "日記と履歴",
      "desc": "日記に気分や振り返りを記録。履歴で活動と日次評価を確認できます。",
      "tip": "日記は任意ですが、成長の振り返りに役立ちます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v7cj-tab-insights"
      ],
      "icon": "📊",
      "title": "週間分析とハンター記録",
      "desc": "週間分析で習慣の傾向を、Hunter Chronicleで物語を確認。履歴を読むだけでHPやレイドの結果は変わりません。",
      "tip": "記録が不足する週は未集計として表示されます。"
    },
    {
      "tab": "status",
      "targets": [
        "#v82-sanctuary-entry"
      ],
      "icon": "🏠",
      "title": "ハンターの部屋",
      "desc": "永久装飾と部屋の雰囲気を設定できます。購入前にプレビューしましょう。",
      "tip": "装飾はダメージや能力値に影響しません。"
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "💾",
      "title": "設定：セーブとロード",
      "desc": "歯車から表示、言語、音声、チュートリアル、セーブとJSON書き出しを設定できます。手動バックアップには日記写真も含まれます。",
      "tip": "アプリデータ削除でスロットが消えるため、外部バックアップも保存しましょう。"
    },
    {
      "tab": "status",
      "targets": [
        "#btn-font-settings"
      ],
      "icon": "🔔",
      "title": "リマインダーと通知",
      "desc": "STATUSで通知時刻を設定。画面ロック中の通知はAndroidの権限や省電力設定に左右されます。",
      "tip": "通知が遅れる場合は権限と省電力設定を確認してください。"
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "📋",
      "title": "クエストとストリーク目標",
      "desc": "完了したクエストは下に移動します。ストリークの目標は80%固定ではなく、STATUSで変更できます。",
      "tip": "現在の目標：{threshold}%。"
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "➕",
      "title": "デイリークエスト作成",
      "desc": "追加を押し、名前・デイリークエスト・能力・報酬・実施曜日を選び保存。",
      "tip": "例：毎日10ページ読む、INTを設定。"
    },
    {
      "tab": "quests",
      "targets": [
        "#filter-Main\\ Quest",
        "button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "🎯",
      "title": "メインクエスト",
      "desc": "大きな目標にはメインクエストを選び、種類に合う日程や計画を設定。",
      "tip": "例：語学試験の準備。"
    },
    {
      "tab": "quests",
      "targets": [
        "#tab-quests button[onclick=\"toggleQuestForm()\"]"
      ],
      "icon": "📌",
      "title": "一回限りのクエスト",
      "desc": "メインクエスト作成で一回限りを選択し、必要なら期限を設定して保存。完了後はアーカイブされます。",
      "tip": "例：応募書類提出。取り消しは完了当日のみ。"
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-search-input"
      ],
      "icon": "🔎",
      "title": "検索と絞り込み",
      "desc": "検索欄に名前を入力し、カテゴリや状態で絞り込みます。",
      "tip": "例：「読む」で読書の習慣を探す。"
    },
    {
      "tab": "quests",
      "targets": [
        "#quest-list"
      ],
      "icon": "✋",
      "title": "クエストの並び替えと曜日設定",
      "desc": "クエストを長押しして並び替え。追加・編集・実行曜日の設定もできます。",
      "tip": "表示の問題でアプリデータを消さないでください。"
    },
    {
      "tab": "quests",
      "targets": [
        "#v7-bulk-toggle"
      ],
      "icon": "🛡️",
      "title": "全削除と習慣プリセット",
      "desc": "全削除には確認が必要です。進行状況が記録済みの場合は評価後に削除されます。プリセットは初期順序に従います。",
      "tip": "予約された削除はクエスト画面で取り消せます。"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#dungeon-timer-text",
        "[data-dungeon-page=gateway]"
      ],
      "icon": "⏳",
      "title": "ダンジョン集中モード",
      "desc": "集中タイマーで勉強や作業。PDFリーダーとアニメLo-Fiも利用できます。",
      "tip": "途中終了するとHPが減る場合があります。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "submode": "focus",
      "targets": [
        "#lofi-toggle-btn",
        "#lofi-open-library"
      ],
      "icon": "🎧",
      "title": "アニメLo-Fiと集中モード",
      "desc": "ダンジョンの音楽ライブラリから曲を選び、集中時間を楽しめます。標準楽曲はオフラインで再生できます。",
      "tip": "集中しやすい曲を選びましょう。"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow>summary"
      ],
      "icon": "🛡️",
      "title": "シャドウ・コンクエスト",
      "desc": "シャドウ・コンクエストを開き、目標がなければ＋を押す。習慣を一つ選び、目標日数を設定し保存。自動計測されます。",
      "tip": "例：30日間夜更かしを控える。達成後も継続。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        ".v96-relapse-action",
        "#v96-shadow>summary"
      ],
      "icon": "↻",
      "title": "再発を記録",
      "desc": "再発したら記録ボタンを押し、5つの絵文字カテゴリを入力。任意の振り返りを追加して保存すると日数がリセット。",
      "tip": "自己記録と実績は保持。例：寝る前にスマホを離す。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v96-shadow details[data-shadow-detail$=\"-progress\"]>summary",
        "#v96-shadow>summary"
      ],
      "icon": "📈",
      "title": "再発分析",
      "desc": "進捗と履歴から分析を選ぶと、きっかけ・感情・場所・行動の傾向がわかります。同じパネルにカレンダーと履歴もあります。",
      "tip": "分析はその目標に記録したデータのみを使用。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v6-library-entry"
      ],
      "icon": "📚",
      "title": "ナレッジライブラリ",
      "desc": "ライブラリで学習資料を読み、メモを残しましょう。",
      "tip": "資料の言語は翻訳の有無によります。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "label[for=\"grimoire-pdf-input\"]",
        "#grimoire-recent-heading"
      ],
      "icon": "📖",
      "title": "PDFリーダー",
      "desc": "PDFを複数選択できます。全画面でスワイプ、ピンチズーム、文字選択、閲覧履歴を利用できます。",
      "tip": "閉じると元の画面に戻り、最後のページが保存されます。",
      "submode": "focus"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-academy-nav"
      ],
      "icon": "🎓",
      "title": "ハンターアカデミー",
      "desc": "語彙、漢字、リスニング、間違いの復習をモードから選べます。",
      "tip": "目的に合う練習を選びましょう。",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v89-study h2",
        "#dungeon-subtab-flashcard"
      ],
      "icon": "🃏",
      "title": "フラッシュカードと復習",
      "desc": "選択式フラッシュカードと間隔反復。ダンジョンでデッキを作成し、復習できます。",
      "tip": "自由練習では予定外のカードも復習できます。",
      "submode": "flashcard"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v7-arena-title"
      ],
      "icon": "🐉",
      "title": "ウィークリーボス",
      "desc": "デイリークエストの攻撃は1日1回、活動日ごとに最大100ダメージです。通常・チャレンジ目標はリプレイの下に表示されます。",
      "tip": "新しいクエストは当日の残りダメージ枠を利用できます。"
    },
    {
      "tab": "dungeon",
      "targets": [
        "#v7-raid-content .v97-character-choice select",
        ".v7-arena-title"
      ],
      "icon": "🗡️",
      "title": "ハンターの外見",
      "desc": "週間ボスでクラシック、イラスト、女性ハンターを選択できます。ショップと同期します。",
      "tip": "外見を変えてもダメージは増えません。",
      "submode": "weekly"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        "#v7-watch-battle",
        "#v7-visual-replay",
        ".v7-arena-title"
      ],
      "icon": "⚔️",
      "title": "バトルとリプレイ",
      "desc": "未再生の攻撃を表示すると、命中時にボスHPの表示が減少します。リプレイは何度でも視聴できますが、追加ダメージや報酬はありません。",
      "tip": "同じクエストの再チェックでは攻撃は増えません。"
    },
    {
      "tab": "dungeon",
      "submode": "weekly",
      "targets": [
        ".v83-codex .v7-codex-row summary",
        ".v83-codex summary"
      ],
      "icon": "📖",
      "title": "深淵の図鑑と物語",
      "desc": "ボスとの遭遇や勝利で物語の断片を解放し、深淵の図鑑で読めます。",
      "tip": "週刊ボスの画面から物語とレイド履歴を開けます。"
    },
    {
      "tab": "shop",
      "targets": [
        "#r3-shop-gold"
      ],
      "icon": "🪙",
      "title": "ゴールド",
      "desc": "ゴールドは活動や報酬で得るゲーム内通貨。購入前に残高を確認。",
      "tip": "実際のお金とは別で、家計簿とは連動しません。"
    },
    {
      "tab": "shop",
      "targets": [
        "#shop-list details[data-base-shop=\"survival\"] .v7-shop-list .system-card",
        "#shop-list details[data-base-shop=\"survival\"] summary"
      ],
      "icon": "🛒",
      "title": "システムショップ",
      "desc": "ゴールドでポーション、エリクサー、ストリーク保護やご褒美を購入。回復アイテムの基本価格は固定です。",
      "tip": "購入前にゴールド残高を確認しましょう。"
    },
    {
      "tab": "shop",
      "targets": [
        "#armory-active-slots",
        "#rpg98-equip-heading"
      ],
      "icon": "⚔️",
      "title": "ハンター装備",
      "desc": "装備カタログで効果と価格を確認し購入、アクティブスロットに装着。最大3枠。",
      "tip": "外見アイテムとパッシブ効果のある装備は別です。"
    },
    {
      "tab": "shop",
      "targets": [
        "#v7-hunter-appearance"
      ],
      "icon": "💠",
      "title": "レイド装飾とハンターの外見",
      "desc": "外見でフレーム、オーラ、剣、指紋を選び購入前に確認できます。装備にはパッシブ効果がありますが、装飾にはありません。",
      "tip": "装飾品に能力値やダメージの効果はありません。"
    },
    {
      "tab": "shop",
      "targets": [
        "#redeem-history-card",
        "#header-redeem-count"
      ],
      "icon": "🎁",
      "title": "報酬履歴",
      "desc": "ショップ下部で交換履歴を確認。交換前にアイテムや保護効果の説明を読みましょう。",
      "tip": "ストリークシールドには所持数と使用制限があります。"
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-calc"
      ],
      "icon": "🧮",
      "title": "家計簿電卓",
      "desc": "15,000＋5,000を計算し、＝を押して金額を反映すると取引フォームに入力されます。",
      "tip": "計算履歴は取引ではありません。取引は別途保存。"
    },
    {
      "tab": "treasury",
      "targets": [
        ".ma-tx-types",
        "#tx-amount"
      ],
      "icon": "💸",
      "title": "取引を記録",
      "desc": "収入・支出、日付、金額、通貨、カテゴリ、任意のメモを入力。",
      "tip": "例：食費20,000 IDRの支出。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-quick-title",
        "#tx-note"
      ],
      "icon": "📝",
      "title": "スマートメモとお気に入り",
      "desc": "短いメモを入力し、候補またはお気に入りから繰り返し取引を再利用。",
      "tip": "保存前に金額・カテゴリ・日付を確認。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#v87-submit"
      ],
      "icon": "✓",
      "title": "保存と取り消し",
      "desc": "取引を保存。誤入力した場合は保存後に表示される取り消しを利用できます。",
      "tip": "RPG報酬には日次上限があり、取引額はゴールドと別です。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#ref-period-mode",
        "#tx-currency"
      ],
      "icon": "🗓️",
      "title": "期間と通貨",
      "desc": "日・月・年・期間指定・すべてから選び、対象通貨を設定。",
      "tip": "異なる通貨は自動換算されません。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-net-balance",
        "#tr-total-expense"
      ],
      "icon": "📊",
      "title": "収支ダッシュボード",
      "desc": "選択した期間と通貨の収入、支出、純収支、比率を確認。",
      "tip": "純収支＝対象期間の収入−支出。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-transaction-list",
        "#unified-finance-tabs"
      ],
      "icon": "📜",
      "title": "取引履歴",
      "desc": "取引履歴を確認し、必要な項目を編集・削除。削除済みの取引はゴミ箱で管理。",
      "tip": "不要と確認した場合だけ完全削除。"
    },
    {
      "tab": "treasury",
      "targets": [
        "#tr-auto-insights-title",
        "#tr-category-breakdown"
      ],
      "icon": "📈",
      "title": "家計分析",
      "desc": "支出・収入・推移グラフを選び、分析で記録済み取引のカテゴリ傾向を確認。",
      "tip": "定期的な支出の見直しに活用。"
    }
  ]
};

    function detectActiveLang() {
        if(['id','en','ja'].includes(gameState?.language))return gameState.language;
        if (document.getElementById('lang-btn-ja')?.style.borderColor.includes('6, 182, 212') ||
            document.getElementById('lang-btn-ja')?.style.background.includes('8, 51, 68')) return 'ja';
        if (document.getElementById('lang-btn-en')?.style.borderColor.includes('6, 182, 212') ||
            document.getElementById('lang-btn-en')?.style.background.includes('8, 51, 68')) return 'en';

        const saved = (typeof gameState !== 'undefined' && gameState.language) ||
                      localStorage.getItem('system_rpg_lang') ||
                      localStorage.getItem('sysrpg_language') ||
                      localStorage.getItem('sysrpg_lang') ||
                      localStorage.getItem('appLanguage') ||
                      localStorage.getItem('language') ||
                      (typeof currentLang !== 'undefined' ? currentLang : '') ||
                      document.documentElement.lang || 'id';

        if (saved.startsWith('ja')) return 'ja';
        if (saved.startsWith('en')) return 'en';
        return 'id';
    }

    function getSteps() {
        const steps=TUT_DATA[detectActiveLang()] || TUT_DATA.id;return automaticTab?steps.filter(s=>s.tab===automaticTab):steps;
    }

    function updateTutorialTriggerButtonLabel() {
        const lang = detectActiveLang();
        const labels = {
            id: '📖 BANTUAN & PANDUAN HUNTER (TUTORIAL)',
            en: '📖 HUNTER HELP & GUIDE (TUTORIAL)',
            ja: '📖 ハンターガイド＆チュートリアル'
        };
        document.querySelectorAll('#font-settings-modal button').forEach(btn => {
            if ((btn.getAttribute('onclick') || '').includes('openTutorialModal')) {
                btn.textContent = labels[lang] || labels.id;
            }
        });
    }

    function renderBox() {
        const lang = detectActiveLang();
        const steps = getSteps();
        const item = steps[tutStep] || steps[0];
        const box = document.getElementById('sysrpg-force-tutorial');
        if (!box) return;

        const uiText = {
            id: { skip: 'Lewati', prev: '← Kembali', next: 'Lanjut →', done: 'Selesai ✓' },
            en: { skip: 'Skip', prev: '← Back', next: 'Next →', done: 'Finish ✓' },
            ja: { skip: 'スキップ', prev: '← 戻る', next: '次へ →', done: '完了 ✓' }
        }[lang] || { skip: 'Lewati', prev: '← Kembali', next: 'Lanjut →', done: 'Selesai ✓' };

        box.querySelector('#sft-tour-heading').textContent = automaticTab? (tabTitle(automaticTab)+' · '+v6Text('PANDUAN','GUIDE','ガイド')):v6Text('PANDUAN SYSTEM','SYSTEM GUIDE','システムガイド');
        box.querySelector('#sft-counter').textContent = (tutStep + 1) + ' / ' + steps.length;
        box.querySelector('#sft-icon').textContent = item.icon;
        box.querySelector('#sft-title').textContent = item.title;
        box.querySelector('#sft-desc').textContent = item.desc.replaceAll('{threshold}', String(typeof getStreakThresholdPct === 'function' ? getStreakThresholdPct() : 80));
        box.querySelector('#sft-tip').textContent = item.tip.replaceAll('{threshold}', String(typeof getStreakThresholdPct === 'function' ? getStreakThresholdPct() : 80));

        box.querySelector('#sft-skip').textContent = uiText.skip;
        const prevBtn = box.querySelector('#sft-prev');
        const nextBtn = box.querySelector('#sft-next');
        prevBtn.textContent = uiText.prev;
        prevBtn.style.visibility = tutStep === 0 ? 'hidden' : 'visible';
        nextBtn.textContent = tutStep === steps.length - 1 ? uiText.done : uiText.next;
        nextBtn.classList.toggle('sft-finish', tutStep === steps.length - 1);

        const dots = box.querySelector('#sft-dots');
        dots.innerHTML='';const fill=document.createElement('span');fill.style.width=`${(tutStep+1)/steps.length*100}%`;dots.append(fill);
        dots.setAttribute('aria-valuenow', String(tutStep + 1));dots.setAttribute('aria-valuemax', String(steps.length));


        box.querySelector('.rc3-guide-copy').scrollTop=0;
        syncTutorialViewport();
        if(automaticTab){progress()[automaticTab]={state:'inProgress',step:tutStep};saveState();}
        switchAndHighlightFeature(item.tab, item.targets, item.submode);
    }

    function closeTutorialTour(playDoneSound, silent=false) {
        tutorialSpotlightRequest++;
        if(!silent)playTutorialSound(playDoneSound?'finish':'back');
        clearTutorialSpotlight();document.body.classList.remove('sysrpg-tutorial-active');document.body.style.removeProperty('--rc3-guide-spacer');
        const finishedTab=automaticTab;automaticTab=null;tutorialLaunchScheduled=false;tutorialIsOpen=false;
        if(finishedTab){progress()[finishedTab]={state:playDoneSound?'completed':'paused',step:tutStep};if(gameState.contextTutorialTabs)gameState.contextTutorialTabs[finishedTab]=true;}
        else {tutorialCompletedThisSession=true;freshProfileTutorial=false;if(playDoneSound&&gameState.contextTutorialTabs)contextTabs.forEach(k=>gameState.contextTutorialTabs[k]=true);try{localStorage.setItem(TUTORIAL_STORAGE_KEY,'true');}catch(_){}}
        if(gameState.contextTutorialTabs&&contextTabs.every(k=>gameState.contextTutorialTabs[k])){delete gameState.firstTutorialPendingRC3;freshProfileTutorial=false;}
        saveState();document.getElementById('sysrpg-force-tutorial')?.remove();
        if(!silent&&!finishedTab&&originTab&&activeTab()!==originTab)quiet(()=>switchTab(originTab,true));
        if(playDoneSound)spawnFloatingReward(v6Text('Panduan selesai','Guide complete','ガイド完了'));
        setTimeout(()=>window.V7Motivation?.offer(),500);
    }
    window.rpgCloseTutorial=()=>{if(!tutorialIsOpen)return false;closeTutorialTour(false);return true;};
    window.rpgPauseGuideForTab=(tab)=>{
        const from=activeTab();
        if(tab===from)return tutorialIsOpen?false:undefined;
        if(tutorialIsOpen)closeTutorialTour(false,true);
    };

    window.openTutorialModal = function (startIndex = 0, contextTab = null) {
        // Only automatic onboarding is once; Settings can replay the guided tour.
        if (tutorialIsOpen) return;
        const briefing=document.getElementById('v7-motivation-overlay');
        if(briefing&&!briefing.classList.contains('hidden')&&briefing.style.display!=='none')return;
        if(gameState?.pendingDailyReport)return;
        if (typeof startIndex !== 'number') startIndex = 0;
        originTab=activeTab();automaticTab=contextTab;
        if(contextTab&&gameState.contextTutorialTabs)gameState.contextTutorialTabs[contextTab]=true;
        tutorialIsOpen = true;
        tutorialLaunchScheduled = true;
        document.body.classList.add('sysrpg-tutorial-active');
        document.querySelectorAll('.rc2-guide-entry').forEach(el=>el.remove());
        // No extra click: caller owns feedback.

        const fontModal = document.getElementById('font-settings-modal');
        if (fontModal) fontModal.classList.add('hidden');

        let box = document.getElementById('sysrpg-force-tutorial');
        if (!box) {
            box = document.createElement('div');
            box.id = 'sysrpg-force-tutorial';
            box.setAttribute('role', 'dialog');
            box.setAttribute('aria-labelledby', 'sft-title');
            box.innerHTML = `
                <div class="ma-tour-panel">
                    <div class="ma-tour-head">
                        <span id="sft-icon" aria-hidden="true"></span>
                        <div><p id="sft-tour-heading"></p><h3 id="sft-title"></h3></div>
                        <span id="sft-counter" aria-live="polite"></span>
                    </div>
                    <div class="rc3-guide-copy">
                        <p id="sft-desc"></p>
                        <p id="sft-tip"></p>
                    </div>
                    <div id="sft-dots" role="progressbar" aria-labelledby="sft-counter"></div>
                    <div class="ma-tour-actions">
                        <button type="button" id="sft-skip">Skip</button>
                        <button type="button" id="sft-prev">Previous</button>
                        <button type="button" id="sft-next">Next</button>
                    </div>
                </div>
            `;
            const marker=document.createElement('div');marker.id='sft-spotlight';marker.hidden=true;marker.setAttribute('aria-hidden','true');box.appendChild(marker);
            box.setAttribute('translate','no');
            document.body.appendChild(box);

            box.addEventListener('click', function (e) {
                e.stopPropagation();
            });

            box.querySelector('#sft-skip').onclick = function (e) {
                e.preventDefault();
                e.stopPropagation();
                closeTutorialTour(false);
            };
            box.querySelector('#sft-prev').onclick = function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (tutStep > 0) {
                    playTutorialSound('back');
                    tutStep--;
                    renderBox();
                }
            };
            box.querySelector('#sft-next').onclick = function (e) {
                e.preventDefault();
                e.stopPropagation();
                const total = getSteps().length;
                if (tutStep < total - 1) {
                    playTutorialSound('next');
                    tutStep++;
                    renderBox();
                } else {
                    closeTutorialTour(true);
                }
            };
        }

        tutStep = Math.max(0, Math.min(startIndex, getSteps().length - 1));
        renderBox();
    };

    window.addEventListener('resize',()=>{if(tutorialIsOpen){syncTutorialViewport();if(highlightedEl?.isConnected)tutorialScrollTo(highlightedEl);}});
    const tabTitle=k=>({status:'Status',quests:'Quest',dungeon:'Dungeon',shop:'Shop',treasury:'Treasury'}[k]||k);
    // No permanent guide UI. Existing RC2 offers, skips and completions count as already visited.
    function eligibleFirstVisit(tab){
        if(!contextTabs.includes(tab)||!gameState.contextTutorialTabs||gameState.contextTutorialTabs[tab])return false;
        return !gameState.rc2TutorialProgress?.[tab]?.state;
    }
    function tutorialBlocked(){
        if(window.AndroidBridge?.skipNotesAwakeningAudio?.()||window.RPGUnified?.quickActive?.())return true;
        if(firstAlertPermissionPending()||gameState.hunterRegistrationPending||document.getElementById('hunter-registration')||tutorialIsOpen||!isSplashUnlocking||document.hidden||!fpNativeForeground||gameState.pendingDailyReport||gameState.v88Dungeon)return true;
        return Array.from(document.querySelectorAll('dialog[open],.modal-backdrop:not(.hidden),#v7-motivation-overlay:not(.hidden),#grimoire-reader-workspace:not(.hidden),#v6-overlay:not(.hidden),.v8-overlay:not(.hidden)')).some(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
    }
    function checkFirstTimeTutorial(){
        if(tutorialLaunchScheduled||tutorialBlocked())return;
        const tab=activeTab();
        if(!eligibleFirstVisit(tab))return;
        tutorialLaunchScheduled=true;
        setTimeout(()=>{
            tutorialLaunchScheduled=false;
            if(activeTab()===tab&&!tutorialBlocked()&&eligibleFirstVisit(tab))window.openTutorialModal(0,tab);
        },220);
    }
    window.addEventListener('focus',checkFirstTimeTutorial);
    setInterval(()=>{if(!document.hidden&&isSplashUnlocking&&!tutorialIsOpen&&eligibleFirstVisit(activeTab()))checkFirstTimeTutorial();},1200);
    window.systemResumeFirstTutorial=checkFirstTimeTutorial;
    document.addEventListener('click', function (e) {
        if (e.target.closest('#sysrpg-force-tutorial')) return;

        const btn = e.target.closest('button');
        if (!btn) return;

        if (btn.id === 'lang-btn-id' || btn.id === 'lang-btn-en' || btn.id === 'lang-btn-ja') {
            setTimeout(updateTutorialTriggerButtonLabel, 50);
            return;
        }

        const onclickStr = btn.getAttribute('onclick') || '';
        const label = (btn.textContent || '').toUpperCase();
        // Only the dedicated Settings tutorial button starts the tour.
        // Avoid hijacking unrelated buttons such as 'Baca Panduan' (Survival Guide).
        if (onclickStr.includes('openTutorialModal')) {
            e.preventDefault();
            e.stopPropagation();
            closeFontSettingsModal();
            window.openTutorialModal(0);
        }
    }, true);

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', () => {
            updateTutorialTriggerButtonLabel();
            checkFirstTimeTutorial();
        });
    } else {
        updateTutorialTriggerButtonLabel();
        checkFirstTimeTutorial();
    }
    setTimeout(updateTutorialTriggerButtonLabel, 200);
})();
// ==========================================

// ==========================================
// 18. DUNGEON FLASHCARD STUDY MODULE (EN & JP)
// ==========================================
const FLASHCARD_STORAGE_KEY = 'system_rpg_flashcards_v1';


const FC_I18N_MAP = {
    id: {
        subtab_focus: 'Focus Raid & Grimoire',
        subtab_flashcard: 'Hunter Academy',
        fc_title: 'FLASHCARD ARENA',
        fc_btn_add: 'Kartu Baru',
        fc_filter_all: 'Semua Kartu',
        fc_filter_queue: 'Antrean Sesi',
        fc_filter_mastered: 'Sudah Ingat',
        fc_filter_review: 'Perlu Diulang',
        fc_filter_custom: 'Kartu Custom',
        fc_stat_queue: 'Sisa Antrean',
        fc_stat_mastered: 'Dikuasai',
        fc_stat_repeats: 'Pengulangan',
        fc_btn_edit: 'Edit',
        fc_tap_hint: 'Ketuk kartu untuk melihat arti',
        fc_meaning_lbl: 'ARTI (BAHASA INDONESIA)',
        fc_rate_hint: 'Pilih tingkat ingatan di bawah',
        fc_rate_easy: 'Mudah',
        fc_rate_easy_sub: '7 hari+',
        fc_rate_forgot: 'Lupa',
        fc_rate_forgot_sub: '1 hari',
        fc_rate_dont: 'Tidak Tahu',
        fc_rate_dont_sub: '10 menit',
        fc_rate_remember: 'Ingat',
        fc_rate_remember_sub: '3 hari+',
        fc_btn_restart_session: 'Muat Review Jatuh Tempo',
        fc_free_practice: 'Latihan Bebas (Acak)',
        fc_due_info: 'Kartu yang sudah dijadwalkan muncul lagi saat waktunya tiba.',
        fc_next_due: 'Review berikutnya',
        fc_no_due: 'Belum ada kartu jatuh tempo. Coba lagi nanti atau gunakan Latihan Bebas.',
        fc_form_lang: 'Deck Bahasa',
        fc_form_word: 'Kata / Frasa',
        fc_form_romaji: 'Romaji (Wajib untuk Bahasa Jepang)',
        fc_form_meaning: 'Arti (Bahasa Indonesia)',
        fc_btn_cancel: 'Batal',
        fc_btn_save: 'Simpan Kartu',
        fc_search_ph: 'Cari kata, romaji, atau arti...',
        fc_status_mastered: 'INGAT',
        fc_status_review: 'DIULANG',
        fc_status_new: 'BARU',
        fc_status_custom: 'CUSTOM',
        fc_repeat_prefix: 'Ulang',
        fc_modal_add: '🃏 TAMBAH FLASHCARD',
        fc_modal_edit: '✏️ EDIT FLASHCARD',
        fc_toast_saved: '🃏 Flashcard baru ditambahkan!',
        fc_toast_updated: '✏️ Kartu diperbarui!',
        fc_reset_title: 'SYSTEM WARNING // RESET DECK',
        fc_reset_body: 'Reset seluruh progres hafalan & kembalikan deck',
        fc_reset_suffix: 'ke bawaan awal?',
        fc_reset_cancel: 'BATAL',
        fc_reset_confirm: 'YA, RESET'
    },
    en: {
        subtab_focus: 'Focus Raid & Grimoire',
        subtab_flashcard: 'Hunter Academy',
        fc_title: 'FLASHCARD ARENA',
        fc_btn_add: 'New Card',
        fc_filter_all: 'All Cards',
        fc_filter_queue: 'Session Queue',
        fc_filter_mastered: 'Remembered',
        fc_filter_review: 'Needs Review',
        fc_filter_custom: 'Custom Cards',
        fc_stat_queue: 'Queue Left',
        fc_stat_mastered: 'Mastered',
        fc_stat_repeats: 'Repeats',
        fc_btn_edit: 'Edit',
        fc_tap_hint: 'Tap card to reveal meaning',
        fc_meaning_lbl: 'MEANING (INDONESIAN)',
        fc_rate_hint: 'Select your recall level below',
        fc_rate_easy: 'Easy',
        fc_rate_easy_sub: '7+ days',
        fc_rate_forgot: 'Forgot',
        fc_rate_forgot_sub: '1 day',
        fc_rate_dont: 'No Idea',
        fc_rate_dont_sub: '10 minutes',
        fc_rate_remember: 'Remember',
        fc_rate_remember_sub: '3+ days',
        fc_btn_restart_session: 'Load Due Reviews',
        fc_free_practice: 'Free Practice (Shuffle)',
        fc_due_info: 'Scheduled cards will return when their review time arrives.',
        fc_next_due: 'Next review',
        fc_no_due: 'No cards are due yet. Come back later or use Free Practice.',
        fc_form_lang: 'Language Deck',
        fc_form_word: 'Word / Phrase',
        fc_form_romaji: 'Romaji (Required for Japanese)',
        fc_form_meaning: 'Meaning (Indonesian)',
        fc_btn_cancel: 'Cancel',
        fc_btn_save: 'Save Card',
        fc_search_ph: 'Search word, romaji, or meaning...',
        fc_status_mastered: 'MASTERED',
        fc_status_review: 'REVIEW',
        fc_status_new: 'NEW',
        fc_status_custom: 'CUSTOM',
        fc_repeat_prefix: 'Repeat',
        fc_modal_add: '🃏 ADD FLASHCARD',
        fc_modal_edit: '✏️ EDIT FLASHCARD',
        fc_toast_saved: '🃏 New flashcard added!',
        fc_toast_updated: '✏️ Card updated!',
        fc_reset_title: 'SYSTEM WARNING // RESET DECK',
        fc_reset_body: 'Reset all memorization progress and restore the deck',
        fc_reset_suffix: 'to its default state?',
        fc_reset_cancel: 'CANCEL',
        fc_reset_confirm: 'YES, RESET'
    },
    ja: {
        subtab_focus: '集中レイド & 魔導書',
        subtab_flashcard: 'ハンターアカデミー',
        fc_title: 'フラッシュカードアリーナ',
        fc_btn_add: '新規カード',
        fc_filter_all: 'すべてのカード',
        fc_filter_queue: '学習キュー',
        fc_filter_mastered: '習得済み',
        fc_filter_review: '復習が必要',
        fc_filter_custom: 'カスタムカード',
        fc_stat_queue: '残りキュー',
        fc_stat_mastered: '習得数',
        fc_stat_repeats: '反復回数',
        fc_btn_edit: '編集',
        fc_tap_hint: 'タップして意味を表示',
        fc_meaning_lbl: '意味（インドネシア語）',
        fc_rate_hint: '記憶度を選択してください',
        fc_rate_easy: '簡単',
        fc_rate_easy_sub: '7日以上',
        fc_rate_forgot: '忘れた',
        fc_rate_forgot_sub: '1日後',
        fc_rate_dont: 'わからない',
        fc_rate_dont_sub: '10分後',
        fc_rate_remember: '覚えた',
        fc_rate_remember_sub: '3日以上',
        fc_btn_restart_session: '復習カードを読み込む',
        fc_free_practice: '自由練習（シャッフル）',
        fc_due_info: '復習カードは次の予定時刻になると表示されます。',
        fc_next_due: '次の復習',
        fc_no_due: '復習期限のカードはありません。後で戻るか自由練習を選んでください。',
        fc_form_lang: '言語デッキ',
        fc_form_word: '単語・フレーズ',
        fc_form_romaji: 'ローマ字（日本語は必須）',
        fc_form_meaning: '意味（インドネシア語）',
        fc_btn_cancel: 'キャンセル',
        fc_btn_save: '保存する',
        fc_search_ph: '単語・ローマ字・意味を検索...',
        fc_status_mastered: '習得済み',
        fc_status_review: '復習',
        fc_status_new: '新規',
        fc_status_custom: 'カスタム',
        fc_repeat_prefix: '復習',
        fc_modal_add: '🃏 単語カードを追加',
        fc_modal_edit: '✏️ 単語カードを編集',
        fc_toast_saved: '🃏 新しい単語カードを追加しました！',
        fc_toast_updated: '✏️ カードを更新しました！',
        fc_reset_title: 'システム警告 // デッキをリセット',
        fc_reset_body: '暗記の進捗をすべてリセットし、デッキを',
        fc_reset_suffix: '初期状態に戻しますか？',
        fc_reset_cancel: 'キャンセル',
        fc_reset_confirm: 'リセットする'
    }
};

let flashcardState = {
    activeDeck: 'en',
    decks: { en: [], jp: [] },
    queues: { en: [], jp: [] },
    sessionRepeats: { en: 0, jp: 0 },
    isFlipped: false
};

function buildDefaultFlashcardDeck(lang) {
    if (lang === 'en') {
        return DEFAULT_EN_VOCAB_RAW.map((row, idx) => ({
            id: `en_${idx + 1}`,
            no: idx + 1,
            word: row[0],
            romaji: '',
            meaning: row[1],
            status: 'new',
            repeatCount: 0,
            rewardClaimed: false,
            isCustom: false
        }));
    }
    return DEFAULT_JP_VOCAB_RAW.map((row, idx) => ({
        id: `jp_${idx + 1}`,
        no: idx + 1,
        word: row[0],
        romaji: row[1],
        meaning: row[2],
        status: 'new',
        repeatCount: 0,
        rewardClaimed: false,
        isCustom: false
    }));
}

function loadFlashcardState() {
    try {
        const raw = localStorage.getItem(FLASHCARD_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.decks && Array.isArray(parsed.decks.en) && Array.isArray(parsed.decks.jp) && parsed.decks.en.length > 0 && parsed.decks.jp.length > 0) {
                flashcardState = parsed;
                if (!flashcardState.queues) flashcardState.queues = { en: [], jp: [] };
                if (!flashcardState.sessionRepeats) flashcardState.sessionRepeats = { en: 0, jp: 0 };
                flashcardState.isFlipped = false;
                ensureFlashcardScheduling();
                return;
            }
        }
    } catch (e) {
        console.error('Gagal memuat state flashcard:', e);
    }

    flashcardState.decks.en = buildDefaultFlashcardDeck('en');
    flashcardState.decks.jp = buildDefaultFlashcardDeck('jp');
    ensureFlashcardScheduling();
    saveFlashcardState();
}

function saveFlashcardState() {
    try {
        localStorage.setItem(FLASHCARD_STORAGE_KEY, JSON.stringify(flashcardState));
    } catch (e) {
        console.error('Gagal menyimpan state flashcard:', e);
    }
}

function applyFlashcardLanguage() {
    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const dict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    document.querySelectorAll('[data-fc-i18n]').forEach(el => {
        const key = el.getAttribute('data-fc-i18n');
        if (dict[key]) el.textContent = dict[key];
    });
    const searchInput = document.getElementById('fc-search-input');
    if (searchInput && dict.fc_search_ph) {
        searchInput.placeholder = dict.fc_search_ph;
    }
}

function switchDungeonSubMode(mode, silent = false) {
    const pages = Array.from(document.querySelectorAll('[data-dungeon-page]'));
    const target = pages.find(page => page.dataset.dungeonPage === mode);
    if (!target) return false;

    if (mode !== 'flashcard') window.V89Academy?.stopSpeech();
    window.V7Raid?.cancelBattle();
    if (!silent) SoundFX.playClick();
    pages.forEach(page => page.classList.toggle('hidden', page !== target));
    if (mode === 'weekly') window.V7Raid?.render();
    if (mode === 'flashcard') {
        renderFlashcardUI();
        window.V89Academy?.refresh();
    }
    if (mode === 'pdf') void renderGrimoireRecent();
    if (mode === 'shadow') { document.getElementById('v96-shadow').open=true; window.V96?.refresh(); }
    if (!silent) {
        window.R3Surfaces?.resetPageScroll(target);
        const heading = target.querySelector('h2');
        if (heading) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        }
    }
    return true;
}

function setFlashcardDeck(lang) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    flashcardState.activeDeck = lang === 'jp' ? 'jp' : 'en';
    flashcardState.isFlipped = false;
    saveFlashcardState();
    renderFlashcardUI();
}

// Deterministic due-time rules. Date.now() is only read for scheduling, never for rewards.
const FC_DAY_MS = 86400000;
const FC_TEN_MIN_MS = 600000;
function shuffleFlashcardIds(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}
function ensureFlashcardScheduling() {
    const now = Date.now();
    if (!flashcardState.queues || typeof flashcardState.queues !== 'object') flashcardState.queues = {};
    if (!flashcardState.sessionRepeats) flashcardState.sessionRepeats = { en: 0, jp: 0 };
    if (!flashcardState.answeredInSession) flashcardState.answeredInSession = { en: [], jp: [] };
    if (!flashcardState.freePracticeByDeck || typeof flashcardState.freePracticeByDeck !== 'object') flashcardState.freePracticeByDeck = { en: false, jp: false };
    for (const lang of ['en', 'jp']) {
        const deck = flashcardState.decks[lang] || [];
        for (const card of deck) {
            if (!Number.isFinite(card.dueAt) || card.dueAt < 0) {
                // Previously mastered cards should not instantly reappear after upgrading.
                card.dueAt = card.status === 'mastered' ? now + 3 * FC_DAY_MS : now;
            }
            if (!Number.isFinite(card.intervalDays)) card.intervalDays = card.status === 'mastered' ? 3 : 0;
            if (!Number.isFinite(card.reviewCount)) card.reviewCount = 0;
            if (!Number.isFinite(card.successStreak)) card.successStreak = card.status === 'mastered' ? 1 : 0;
            if (!Number.isFinite(card.easeFactor)) card.easeFactor = 2;
        }
        const currentIds = new Set(deck.map(c => c.id));
        const queued = Array.isArray(flashcardState.queues[lang]) ? flashcardState.queues[lang] : [];
        const seen = new Set();
        flashcardState.queues[lang] = queued.filter(id => currentIds.has(id) && !seen.has(id) && seen.add(id));
        if (!Array.isArray(flashcardState.answeredInSession[lang])) flashcardState.answeredInSession[lang] = [];
    }
    if (!flashcardState.activeDeck || !flashcardState.decks[flashcardState.activeDeck]) flashcardState.activeDeck = 'en';
}
function refreshDueFlashcardQueue(lang = flashcardState.activeDeck) {
    const deck = flashcardState.decks[lang] || [];
    const now = Date.now();
    const byId = new Map(deck.map(c => [c.id, c]));
    const queue = Array.isArray(flashcardState.queues[lang]) ? flashcardState.queues[lang] : [];
    const pending = queue.filter(id => byId.has(id) && (flashcardState.freePracticeByDeck?.[lang] || byId.get(id).dueAt <= now));
    const seen = new Set(pending);
    const due = deck.filter(c => c.dueAt <= now && !seen.has(c.id)).map(c => c.id);
    // New due cards are shuffled to avoid fixed alphabetical order.
    flashcardState.queues[lang] = [...pending, ...shuffleFlashcardIds(due)];
}
function getFilteredActiveQueueIds() {
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    const queue = flashcardState.queues[lang] || [];
    const query = (document.getElementById('fc-search-input')?.value || '').trim().toLowerCase();
    const filter = document.getElementById('fc-status-filter')?.value || 'ALL';
    const byId = new Map(deck.map(c => [c.id, c]));
    const ids = (filter === 'MASTERED' || filter === 'REVIEW' || filter === 'CUSTOM' || query)
        ? deck.map(c => c.id) : queue;
    return ids.filter(id => {
        const card = byId.get(id);
        if (!card) return false;
        if (filter === 'QUEUE' && !queue.includes(id)) return false;
        if (filter === 'MASTERED' && card.status !== 'mastered') return false;
        if (filter === 'REVIEW' && card.status !== 'review') return false;
        if (filter === 'CUSTOM' && !card.isCustom) return false;
        return !query || `${card.word} ${card.romaji || ''} ${card.meaning}`.toLowerCase().includes(query);
    });
}

function getCurrentActiveFlashcard() {
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    const visibleIds = getFilteredActiveQueueIds();
    if (visibleIds.length === 0) return null;
    return deck.find(c => c.id === visibleIds[0]) || null;
}

function flipFlashcard() {
    const card = getCurrentActiveFlashcard();
    if (!card) return;
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    flashcardState.isFlipped = !flashcardState.isFlipped;
    const cardInner = document.getElementById('fc-card-inner');
    if (cardInner) {
        cardInner.classList.toggle('is-flipped', flashcardState.isFlipped);
    }
}

function rateCurrentFlashcard(rating) {
    const lang = flashcardState.activeDeck;
    const card = getCurrentActiveFlashcard();
    if (!card) return;
    const aliases = { dont_remember: 'dont_know', forgot: 'forgot', remember: 'remember', easy: 'easy' };
    rating = aliases[rating];
    if (!rating) return;

    const now = Date.now();
    const previousDays = Math.max(0, Number(card.intervalDays) || 0);
    const streak = Math.max(0, Number(card.successStreak) || 0);
    let intervalMs;
    if (rating === 'dont_know') {
        intervalMs = FC_TEN_MIN_MS;
        card.intervalDays = 0;
        card.successStreak = 0;
        card.easeFactor = Math.max(1.3, (card.easeFactor || 2) - 0.25);
        card.status = 'review';
    } else if (rating === 'forgot') {
        card.intervalDays = 1;
        intervalMs = FC_DAY_MS;
        card.successStreak = 0;
        card.easeFactor = Math.max(1.3, (card.easeFactor || 2) - 0.15);
        card.status = 'review';
    } else {
        const factor = rating === 'easy' ? Math.max(2.4, card.easeFactor || 2) : Math.max(1.8, (card.easeFactor || 2) * 0.9);
        const baseDays = rating === 'easy' ? 7 : 3;
        card.intervalDays = Math.min(365, Math.max(baseDays, Math.round(previousDays * factor)));
        card.successStreak = streak + 1;
        card.easeFactor = Math.min(3, (card.easeFactor || 2) + (rating === 'easy' ? 0.15 : 0.03));
        intervalMs = card.intervalDays * FC_DAY_MS;
        card.status = 'mastered';
        // A flashcard pays only once, even after refresh, due reviews, or free practice.
        if (!card.rewardClaimed) {
            card.rewardClaimed = true;
            if (typeof addRewards === 'function') addRewards(5, 3, 'INT', 5, true);
            if (typeof spawnFloatingReward === 'function') spawnFloatingReward('⚡ +5 XP | +3 Gold | +5 INT XP');
        }
    }
    card.dueAt = now + intervalMs;
    card.lastReviewedAt = now;
    card.reviewCount = (card.reviewCount || 0) + 1;
    if (rating === 'forgot' || rating === 'dont_know') {
        card.repeatCount = (card.repeatCount || 0) + 1;
        flashcardState.sessionRepeats[lang] = (flashcardState.sessionRepeats[lang] || 0) + 1;
    }
    if (typeof SoundFX !== 'undefined') {
        if ((rating === 'remember' || rating === 'easy') && SoundFX.playQuestComplete) SoundFX.playQuestComplete();
        else if (SoundFX.playClick) SoundFX.playClick();
    }
    flashcardState.queues[lang] = (flashcardState.queues[lang] || []).filter(id => id !== card.id);
    flashcardState.isFlipped = false;
    // Leaving search mode prevents repeatedly grading the same first result.
    const search = document.getElementById('fc-search-input');
    if (search && search.value.trim()) search.value = '';
    const filter = document.getElementById('fc-status-filter');
    if (filter && filter.value !== 'ALL' && filter.value !== 'QUEUE') filter.value = 'QUEUE';
    refreshDueFlashcardQueue(lang);
    saveFlashcardState();
    renderFlashcardUI();
}

function restartFlashcardSessionQueue(freePractice = false) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];
    if (!flashcardState.freePracticeByDeck) flashcardState.freePracticeByDeck = { en: false, jp: false };
    flashcardState.freePracticeByDeck[lang] = !!freePractice;
    const now = Date.now();
    const source = freePractice ? deck : deck.filter(card => card.dueAt <= now);
    flashcardState.queues[lang] = shuffleFlashcardIds(source.map(card => card.id));
    flashcardState.sessionRepeats[lang] = 0;
    flashcardState.isFlipped = false;
    const search = document.getElementById('fc-search-input');
    const filter = document.getElementById('fc-status-filter');
    if (search) search.value = '';
    if (filter) filter.value = 'ALL';
    saveFlashcardState();
    renderFlashcardUI();
}

function handleFlashcardFilterChange() {
    flashcardState.isFlipped = false;
    renderFlashcardUI();
}

function renderFlashcardUI() {
    refreshDueFlashcardQueue();
    applyFlashcardLanguage();
    const lang = flashcardState.activeDeck;
    const deck = flashcardState.decks[lang] || [];

    const btnEn = document.getElementById('fc-deck-en');
    const btnJp = document.getElementById('fc-deck-jp');
    const cEn = document.getElementById('fc-count-en');
    const cJp = document.getElementById('fc-count-jp');
    if (cEn) cEn.textContent = (flashcardState.decks.en || []).length;
    if (cJp) cJp.textContent = (flashcardState.decks.jp || []).length;

    if (btnEn && btnJp) {
        btnEn.setAttribute('aria-pressed', String(lang === 'en'));
        btnJp.setAttribute('aria-pressed', String(lang === 'jp'));
    }

    const masteredCount = deck.filter(c => c.status === 'mastered').length;
    const visibleIds = getFilteredActiveQueueIds();
    const remEl = document.getElementById('fc-queue-remaining');
    const masEl = document.getElementById('fc-mastered-total');
    const repEl = document.getElementById('fc-repeat-counter');
    if (remEl) remEl.textContent = visibleIds.length;
    if (masEl) masEl.textContent = `${masteredCount} / ${deck.length}`;
    if (repEl) repEl.textContent = `${flashcardState.sessionRepeats[lang] || 0}x`;

    const stage = document.getElementById('fc-stage-container');
    const empty = document.getElementById('fc-empty-state');
    const card = getCurrentActiveFlashcard();

    if (!card) {
        if (stage) stage.classList.add('hidden');
        if (empty) empty.classList.remove('hidden');
        const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
        const text = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
        const emptyDesc = document.getElementById('fc-empty-desc');
        if (emptyDesc) emptyDesc.textContent = text.fc_no_due;
        return;
    }

    if (stage) stage.classList.remove('hidden');
    if (empty) empty.classList.add('hidden');

    const cardInner = document.getElementById('fc-card-inner');
    if (cardInner) cardInner.classList.toggle('is-flipped', flashcardState.isFlipped);

    document.getElementById('fc-card-number').textContent = `#${card.no}`;
    document.getElementById('fc-front-word').textContent = card.word;
    document.getElementById('fc-back-word-mini').textContent = card.word;
    document.getElementById('fc-back-meaning').textContent = card.meaning;

    const frontRomaji = document.getElementById('fc-front-romaji');
    const backRomaji = document.getElementById('fc-back-romaji');
    if (lang === 'jp' && card.romaji) {
        frontRomaji.textContent = card.romaji;
        frontRomaji.classList.remove('hidden');
        backRomaji.textContent = card.romaji;
        backRomaji.classList.remove('hidden');
    } else {
        frontRomaji.classList.add('hidden');
        backRomaji.classList.add('hidden');
    }

    const statusBadge = document.getElementById('fc-card-status-badge');
    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    if (card.status === 'mastered') {
        statusBadge.textContent = uiDict.fc_status_mastered;
        statusBadge.style.cssText = 'background: rgba(16,185,129,0.2); color: #34d399; border: 1px solid rgba(16,185,129,0.45);';
    } else if (card.status === 'review') {
        statusBadge.textContent = uiDict.fc_status_review;
        statusBadge.style.cssText = 'background: rgba(244,63,94,0.2); color: #fda4af; border: 1px solid rgba(244,63,94,0.45);';
    } else {
        statusBadge.textContent = card.isCustom ? uiDict.fc_status_custom : uiDict.fc_status_new;
        statusBadge.style.cssText = 'background: rgba(6,182,212,0.18); color: #67e8f9; border: 1px solid rgba(34,211,238,0.4);';
    }

    const dueBadge = document.getElementById('fc-next-due');
    if (dueBadge) {
        const due = new Date(card.dueAt);
        dueBadge.textContent = `${uiDict.fc_next_due}: ${card.dueAt > Date.now() ? due.toLocaleString(uiLang === 'ja' ? 'ja-JP' : uiLang === 'en' ? 'en-US' : 'id-ID') : 'NOW'}`;
    }
    const repBadge = document.getElementById('fc-card-repeat-badge');
    if ((card.repeatCount || 0) > 0) {
        repBadge.textContent = `${uiDict.fc_repeat_prefix} ${card.repeatCount}x`;
        repBadge.classList.remove('hidden');
    } else {
        repBadge.classList.add('hidden');
    }
}

function toggleFlashcardRomajiField() {
    const langSel = document.getElementById('fc-form-lang')?.value || 'en';
    const romajiGroup = document.getElementById('fc-form-romaji-group');
    const romajiInput = document.getElementById('fc-form-romaji');
    if (!romajiGroup || !romajiInput) return;

    if (langSel === 'jp') {
        romajiGroup.classList.remove('hidden');
        romajiInput.required = true;
    } else {
        romajiGroup.classList.add('hidden');
        romajiInput.required = false;
    }
}

function openFlashcardModal(mode) {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const lang = flashcardState.activeDeck;
    document.getElementById('fc-edit-mode').value = mode;
    document.getElementById('fc-form-lang').value = lang;

    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    if (mode === 'edit') {
        const card = getCurrentActiveFlashcard();
        if (!card) return;
        document.getElementById('fc-modal-title').textContent = uiDict.fc_modal_edit;
        document.getElementById('fc-edit-id').value = card.id;
        document.getElementById('fc-form-lang').disabled = true;
        document.getElementById('fc-form-word').value = card.word;
        document.getElementById('fc-form-romaji').value = card.romaji || '';
        document.getElementById('fc-form-meaning').value = card.meaning;
    } else {
        document.getElementById('fc-modal-title').textContent = uiDict.fc_modal_add;
        document.getElementById('fc-edit-id').value = '';
        document.getElementById('fc-form-lang').disabled = false;
        document.getElementById('fc-form-word').value = '';
        document.getElementById('fc-form-romaji').value = '';
        document.getElementById('fc-form-meaning').value = '';
    }

    toggleFlashcardRomajiField();
    if (typeof openModal === 'function') openModal('modal-flashcard-editor');
}

function saveFlashcardForm(e) {
    e.preventDefault();
    const mode = document.getElementById('fc-edit-mode').value;
    const lang = document.getElementById('fc-form-lang').value;
    const word = document.getElementById('fc-form-word').value.trim();
    const romaji = document.getElementById('fc-form-romaji').value.trim();
    const meaning = document.getElementById('fc-form-meaning').value.trim();

    if (!word || !meaning) return;
    if (lang === 'jp' && !romaji) return;

    const deck = flashcardState.decks[lang];
    if (mode === 'edit') {
        const id = document.getElementById('fc-edit-id').value;
        const target = deck.find(c => c.id === id);
        if (target) {
            target.word = word;
            target.romaji = lang === 'jp' ? romaji : '';
            target.meaning = meaning;
        }
    } else {
        const newId = `${lang}_custom_${Date.now()}`;
        const newCard = {
            id: newId,
            no: deck.length + 1,
            word,
            romaji: lang === 'jp' ? romaji : '',
            meaning,
            status: 'new',
            repeatCount: 0,
            rewardClaimed: false,
            isCustom: true
        };
        deck.unshift(newCard);
        newCard.dueAt = Date.now();
        newCard.intervalDays = 0;
        newCard.reviewCount = 0;
        newCard.successStreak = 0;
        newCard.easeFactor = 2;
        flashcardState.queues[lang].unshift(newId);
        flashcardState.activeDeck = lang;
    }

    if (typeof SoundFX !== 'undefined' && SoundFX.playQuestComplete) SoundFX.playQuestComplete();
    if (typeof closeModal === 'function') closeModal('modal-flashcard-editor');
    flashcardState.isFlipped = false;
    saveFlashcardState();
    renderFlashcardUI();
    if (typeof spawnFloatingReward === 'function') {
        const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
        const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
        spawnFloatingReward(mode === 'edit' ? uiDict.fc_toast_updated : uiDict.fc_toast_saved);
    }
}

function confirmResetFlashcards() {
    if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
    const lang = flashcardState.activeDeck;
    const uiLang = localStorage.getItem('system_rpg_lang') || localStorage.getItem('sysrpg_lang') || 'id';
    const uiDict = FC_I18N_MAP[uiLang] || FC_I18N_MAP.id;
    const deckLabels = {
        id: { en: 'English', jp: 'Jepang' },
        en: { en: 'English', jp: 'Japanese' },
        ja: { en: '英語', jp: '日本語' }
    };
    const deckLabel = (deckLabels[uiLang] || deckLabels.id)[lang];

    const existingModal = document.getElementById('fc-rpg-reset-modal');
    if (existingModal) existingModal.remove();

    const overlay = document.createElement('div');
    overlay.id = 'fc-rpg-reset-modal';
    overlay.style.cssText = 'position: fixed; inset: 0; z-index: 99999; background: rgba(2, 6, 23, 0.85); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 1.25rem;';

    overlay.innerHTML = `
        <div style="width: 100%; max-width: 360px; background: linear-gradient(160deg, #0f172a 0%, #090d16 100%); border: 1px solid rgba(244, 63, 94, 0.55); box-shadow: 0 0 28px rgba(244, 63, 94, 0.25), inset 0 0 18px rgba(34, 211, 238, 0.08); border-radius: 0.9rem; padding: 1.25rem; color: #e2e8f0;">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.65rem;">
                <span style="color: #fb7185; font-size: 1rem;">⚠️</span>
                <span style="font-size: 11px; font-weight: 800; letter-spacing: 1.5px; color: #fb7185; text-transform: uppercase;">
                    ${uiDict.fc_reset_title}
                </span>
            </div>
            <p style="font-size: 13px; line-height: 1.55; color: #cbd5e1; margin: 0 0 1.15rem 0;">
                ${uiDict.fc_reset_body} <strong style="color: #67e8f9;">${deckLabel}</strong> ${uiDict.fc_reset_suffix}
            </p>
            <div style="display: flex; gap: 0.6rem;">
                <button type="button" id="fc-reset-cancel-btn" style="flex: 1; padding: 0.6rem 0.75rem; border-radius: 0.6rem; background: rgba(30, 41, 59, 0.85); border: 1px solid #334155; color: #94a3b8; font-size: 11px; font-weight: 800; letter-spacing: 0.8px; cursor: pointer;">
                    ${uiDict.fc_reset_cancel}
                </button>
                <button type="button" id="fc-reset-confirm-btn" style="flex: 1; padding: 0.6rem 0.75rem; border-radius: 0.6rem; background: linear-gradient(135deg, #e11d48, #9f1239); border: 1px solid rgba(253, 164, 175, 0.5); color: #fff; font-size: 11px; font-weight: 800; letter-spacing: 0.8px; cursor: pointer; box-shadow: 0 0 14px rgba(225, 29, 72, 0.35);">
                    ${uiDict.fc_reset_confirm}
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    const closeResetModal = () => overlay.remove();

    overlay.querySelector('#fc-reset-cancel-btn').onclick = () => {
        if (typeof SoundFX !== 'undefined' && SoundFX.playClick) SoundFX.playClick();
        closeResetModal();
    };

    overlay.querySelector('#fc-reset-confirm-btn').onclick = () => {
        closeResetModal();
        if (typeof SoundFX !== 'undefined' && SoundFX.playDamage) SoundFX.playDamage();

        flashcardState.decks[lang] = buildDefaultFlashcardDeck(lang);
        flashcardState.queues[lang] = shuffleFlashcardIds(flashcardState.decks[lang].map(c => c.id));
        if (!flashcardState.freePracticeByDeck) flashcardState.freePracticeByDeck = { en: false, jp: false };
        flashcardState.freePracticeByDeck[lang] = false;
        flashcardState.sessionRepeats[lang] = 0;
        flashcardState.isFlipped = false;
        saveFlashcardState();
        renderFlashcardUI();
        if (typeof spawnFloatingReward === 'function') {
            spawnFloatingReward(`↺ Deck ${deckLabel} di-reset ke awal`);
        }
    };

    overlay.onclick = (e) => {
        if (e.target === overlay) closeResetModal();
    };
}

window.addEventListener('system-language-changed', () => {
    applyFlashcardLanguage();
});

loadFlashcardState();
// Return 10-minute and later due reviews while this screen stays open.
setInterval(() => {
    const pane = document.getElementById('dungeon-mode-flashcard');
    if (pane && !pane.classList.contains('hidden')) renderFlashcardUI();
}, 60000);


// 17. INITIAL BOOT SEQUENCE
// ==========================================
bootSystemRPG();
// Beta22: make dynamic Chronicle, Library, Journal and Survival Guide buttons
// audible. Use a scoped delegate only; the global controls already call playClick.
document.addEventListener('click', function(event) {
    const btn=event.target.closest('button');
    if(!btn || btn.disabled) return;
    if(btn.matches('#v6-archive-settings, #v6-archive-audio')) return; // Own audio path.
    if(btn.closest('#v6-overlay, #v6-journal-entry, #v6-library-entry, #hunter-health-guide-modal, #v7cj') ||
       btn.matches('[data-health-i18n="open"]')) {
        if(typeof SoundFX!=='undefined' && typeof SoundFX.playClick==='function') SoundFX.playClick();
    }
}, false);
const V6 = createHunterArchive();

window.addEventListener('system-language-changed',()=>{if(typeof renderShop==='function')renderShop();if(typeof renderOracle==='function')renderOracle();});

window.addEventListener('system-language-changed',()=>{if(typeof V6!=='undefined'&&V6.refreshLanguage)V6.refreshLanguage();});

function v6RefreshEntryLabels(){const l=v6UiLang();const entries=[['v6-journal-entry','HUNTER JOURNAL','Mood · Reflection · Tomorrow’s Goal','Buka Journal →','Open Journal →','日記を開く →'],['v6-library-entry','KNOWLEDGE LIBRARY','The Hunter’s Knowledge Archive · Artikel & Catatan','Buka Library →','Open Library →','ライブラリーを開く →']];for(const [id,title,sub,idBtn,enBtn,jaBtn] of entries){const e=document.getElementById(id);if(!e)continue;const btn=e.querySelector('button');if(btn)btn.textContent=l==='en'?enBtn:l==='ja'?jaBtn:idBtn;if(id==='v6-journal-entry'){const badge=e.querySelector('.v6-entry-badge');if(badge)badge.textContent=l==='en'?'📓 Daily Reflection':l==='ja'?'📓 日々の振り返り':'📓 Refleksi harian';}const sub=e.querySelector('p');if(sub){sub.textContent=id==='v6-library-entry'?(l==='en'?'Hunter Knowledge Archive · Articles & Notes':l==='ja'?'ハンターの知識アーカイブ · 記事とメモ':'Arsip Pengetahuan Hunter · Artikel & Catatan'):(l==='en'?'Mood · Reflection · Memories':l==='ja'?'気分・振り返り・思い出':'Suasana Hati · Refleksi · Kenangan');}}}
window.addEventListener('system-language-changed',v6RefreshEntryLabels);
setTimeout(v6RefreshEntryLabels,0);

// Bundled track is selected by default; no music auto-plays in the Dungeon.
window.addEventListener('DOMContentLoaded', () => {
    if(window.V8) return; // V8 restores the selected playlist and track.
    const picker = document.getElementById('rpg-lofi-track');
    if (picker) {
        let lastTrack = 'moonlit';
        try { lastTrack = localStorage.getItem('system_rpg_lofi_track_v2') || 'moonlit'; } catch (_e) {}
        if (!Object.hasOwn(RPG_LOFI_LIBRARY, lastTrack) && lastTrack !== 'synth') lastTrack = 'moonlit';
        picker.value = lastTrack;
        selectRpgLofiTrack(lastTrack);
    }
    syncCompactLofiUi();
});


// =============================================
// SYSTEM RPG V6 - Hunter Save / Load Center
// =============================================
(function () {
 'use strict';
 const FORMAT='system-rpg-v6-backup', MAIN='system_rpg_productivity_offline_v2';
 const EXTRA=['system_rpg_writing_appearance_v1','system_rpg_notes_v1','system_rpg_flashcards_v1','sysrpg_tutorial_v2','system_rpg_lang','sysrpg_zoom_key','sysrpg_ffam_key','system_rpg_v6_journal','system_rpg_v85_journal_drafts','system_rpg_v6_journal_rewards','system_rpg_v6_library','system_rpg_v6_read_rewards'];
 const SLOT_PREFIX='system_rpg_manual_save_slot_v2_';
 let manualBackupBusy=false;
 const MAX_BACKUP_BYTES=100*1024*1024;
 async function completeBackup(includePdfFiles=false){
   const obj=readBackup();
   if(!window.V85Journal?.backupPhotos)throw Error(v6Text('Modul foto belum siap. Coba lagi.','Photo module not ready. Try again.','写真モジュールの準備ができていません。'));
   obj.journalMedia=await window.V85Journal.backupPhotos(obj.storage);
   obj.grimoireMedia=await grimoireCaptureBackup(includePdfFiles,MAX_BACKUP_BYTES-new Blob([JSON.stringify(obj)]).size);
   const raw=JSON.stringify(obj);
   if(new Blob([raw]).size>MAX_BACKUP_BYTES)throw Error(v6Text('Cadangan melebihi 100 MB. Ekspor foto per bulan dari Kenangan.','Backup exceeds 100 MB. Export photos by month from Memories.','100 MBを超えています。思い出から月ごとに書き出してください。'));
   return {obj,raw};
 }
 const css='background:#071827;color:#e2e8f0;border:1px solid #155e75;border-radius:12px;padding:14px;';
 const btn='border:1px solid #0891b2;border-radius:8px;background:#083344;color:#a5f3fc;padding:10px;font-weight:700;cursor:pointer;';
 function valid(s){return s&&typeof s==='object'&&!Array.isArray(s)&&s.player&&typeof s.player==='object'&&Array.isArray(s.quests)&&s.quests.every(q=>q&&typeof q==='object'&&q.id!=null);}
 function readBackup(){
   // saveState() is the game's existing persistence mechanism; do not recalculate penalties.
   if(typeof saveState==='function'&&saveState()!==true)throw Error('Save failed; export cancelled.');
   const raw=V84History.read(MAIN);
   if(!raw||!valid(JSON.parse(raw))) throw Error('Progres tidak valid; backup tidak dibuat.');
   const backupState=JSON.parse(raw);delete backupState.v88Dungeon;const storage={[MAIN]:JSON.stringify(backupState)};EXTRA.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){if(k==='system_rpg_notes_v1')window.RPGUnified.validateNotes(JSON.parse(v));storage[k]=v;}});
   return {format:FORMAT,version:1,createdAt:new Date().toISOString(),storage};
 }
 function parseBackup(obj){
   if(!obj||obj.format!==FORMAT||obj.version!==1||!obj.storage||typeof obj.storage!=='object'||Array.isArray(obj.storage))throw Error('Format backup tidak dikenali.');
   const raw=obj.storage[MAIN];if(typeof raw!=='string')throw Error('Backup tidak berisi progres.');
   const state=JSON.parse(raw);if(!valid(state)||!V84History.validRaw(raw))throw Error(v6Text('Struktur Quest, Hunter, atau arsip tidak valid.','Invalid Quest, Hunter, or archive data.','クエスト、ハンター、または記録データが無効です。'));
   for(const k of EXTRA)if(Object.hasOwn(obj.storage,k)&&typeof obj.storage[k]!=='string')throw Error('Data tambahan rusak: '+k);
   if(Object.hasOwn(obj.storage,'system_rpg_notes_v1'))window.RPGUnified.validateNotes(JSON.parse(obj.storage.system_rpg_notes_v1));
   if(Object.hasOwn(obj,'journalMedia')&&(!obj.journalMedia||typeof obj.journalMedia!=='object'||Array.isArray(obj.journalMedia)))throw Error('Invalid journal media');
   if(Object.hasOwn(obj,'grimoireMedia'))grimoireBackupValidate(obj.grimoireMedia);
   return {raw,state};
 }
 function modal(title,render){
   document.getElementById('sysrpg-save-overlay')?.remove();
   const overlay=document.createElement('div');overlay.id='sysrpg-save-overlay';overlay.className='modal-backdrop';
   overlay.setAttribute('aria-labelledby','sysrpg-save-title');
   const panel=document.createElement('section');panel.className='r3-surface ma-save-panel';
   const h=document.createElement('h2');h.id='sysrpg-save-title';h.textContent=title;panel.appendChild(h);
   const body=document.createElement('div');body.style.cssText='display:grid;gap:10px;';panel.appendChild(body);
   const close=document.createElement('button');close.dataset.r3Dismiss='';close.textContent=v6Text('TUTUP','CLOSE','閉じる');close.style.cssText=btn+'margin-top:14px;width:100%;';close.onclick=()=>overlay.remove();panel.appendChild(close);
   overlay.appendChild(panel);document.body.appendChild(overlay);render(body,()=>overlay.remove());
 }
 function line(body,text){const el=document.createElement('div');el.textContent=text;el.style.cssText='font-size:12px;line-height:1.5;color:#cbd5e1;';body.appendChild(el);return el;}
 function action(body,text,handler){const b=document.createElement('button');b.textContent=text;b.style.cssText=btn+'width:100%;text-align:left;';b.onclick=handler;body.appendChild(b);return b;}
 function notice(title,text){modal(title,(b)=>line(b,text));}
 function slot(i){try{let s=localStorage.getItem(SLOT_PREFIX+i);if(!s)return null;if(s===V84History.marker){s=window.AndroidBridge?.loadV84Slot?.(i);if(!s)throw Error('Slot unavailable');}const obj=JSON.parse(s);const {state}=parseBackup(obj);return {obj,state};}catch(_){return {invalid:true};}}
 function writeSlot(i,raw){const key=SLOT_PREFIX+i,old=localStorage.getItem(key);if(old!==V84History.marker){try{localStorage.setItem(key,raw);return;}catch(e){if(!window.AndroidBridge?.saveV84Slot)throw e;}}if(window.AndroidBridge?.saveV84Slot?.(i,raw)!==true)throw Error('Slot save failed');if(old!==V84History.marker)localStorage.setItem(key,V84History.marker);}
 function desc(s){if(!s)return 'KOSONG';if(s.invalid)return 'DATA RUSAK — jangan digunakan';return `${new Date(s.obj.createdAt).toLocaleString('id-ID')} · ${String(s.state.player.name||'Hunter').slice(0,30)} · ${s.state.quests.length} Quest`;}
 function confirmScreen(title,info,onYes){modal(title,(b,close)=>{line(b,info);action(b,v6Text('YA, LANJUTKAN','YES, CONTINUE','はい、続ける'),()=>{close();onYes();});action(b,v6Text('BATAL','CANCEL','キャンセル'),close);});}
 function restore(obj){
   if(isDungeonRunning||gameState.v88Dungeon){notice('DUNGEON',v6Text('Selesaikan atau batalkan Dungeon sebelum Load.','Finish or cancel Dungeon before loading.','ロード前にダンジョンを完了または中止してください。'));return;}
   let checked;try{checked=parseBackup(obj);}catch(e){notice('LOAD GAGAL',e.message);return;}
   const name=String(checked.state.player.name||'Hunter').slice(0,50);
   confirmScreen('KONFIRMASI LOAD GAME',`Hunter: ${name} · ${checked.state.quests.length} Quest. Progres aktif akan diganti dengan backup ${new Date(obj.createdAt).toLocaleString('id-ID')}. ${Object.hasOwn(obj,'journalMedia')?'':v6Text('Cadangan lama ini tidak menyertakan file foto.','This older backup does not include photo files.','このバックアップには写真ファイルが含まれていません。')} ${Object.hasOwn(obj,'grimoireMedia')?v6Text('Data PDF yang cocok dipulihkan; buku lain tetap ada. Buka ulang PDF asli jika file belum tersedia.','Matching PDF data will be restored; other books remain. Reopen original PDFs if files are missing.','一致するPDF情報を復元します。他の本は残ります。ファイルがない場合は元のPDFを開き直してください。'):''}`,async()=>{
     if(isDungeonRunning||gameState.v88Dungeon){notice('DUNGEON',v6Text('Selesaikan Dungeon dahulu.','Finish Dungeon first.','先にダンジョンを完了してください。'));return;}
     if(manualBackupBusy)return;manualBackupBusy=true;
     const keys=EXTRA;const old={};let undoReader=null;
     try{
       if(Object.hasOwn(obj,'journalMedia')){
         if(!window.V85Journal?.restorePhotos)throw Error('Photo module not ready');
         await window.V85Journal.restorePhotos(obj.storage,obj.journalMedia);
       }
       if(Object.hasOwn(obj,'grimoireMedia'))undoReader=await grimoireRestoreBackup(obj.grimoireMedia);
       if(isDungeonRunning||gameState.v88Dungeon)throw Error('Dungeon is running');
       keys.forEach(k=>old[k]=localStorage.getItem(k));
       EXTRA.forEach(k=>{if(Object.hasOwn(obj.storage,k))localStorage.setItem(k,obj.storage[k]);});
       const mode=V84History.write(MAIN,checked.raw,true);
       if(mode==='local'){try{window.AndroidBridge?.saveAutoBackup?.(checked.raw);}catch(_){} }
       // Reload immediately: no timer may overwrite the restored state with the old in-memory game.
       window.location.reload();
     }catch(e){keys.forEach(k=>{if(!Object.hasOwn(old,k))return;try{if(old[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,old[k]);}catch(_){}});let rollbackError='';if(undoReader)try{await undoReader();}catch(err){rollbackError=' / PDF rollback: '+err.message;}notice('LOAD GAGAL','Penyimpanan tidak berhasil: '+e.message+rollbackError);}finally{manualBackupBusy=false;}
   });
 }
 function deleteSlotCopy(n){
   if(manualBackupBusy)throw Error(v6Text('Tunggu proses cadangan selesai.','A backup operation is in progress.','バックアップ処理中です。'));
   const key=SLOT_PREFIX+n,old=localStorage.getItem(key);
   if(old===null)throw Error(v6Text('Slot kosong.','Slot is empty.','スロットは空です。'));
   if(old===V84History.marker&&window.AndroidBridge?.deleteV871Slot?.(n)!==true)throw Error(v6Text('Penghapusan slot native gagal. Pastikan APK terbaru terpasang.','Native slot deletion failed. Install the updated APK.','ネイティブスロットの削除に失敗しました。最新版をインストールしてください。'));
   localStorage.removeItem(key);if(localStorage.getItem(key)!==null)throw Error(v6Text('Slot gagal dikosongkan.','Slot could not be cleared.','スロットを空にできませんでした。'));
 }
 window.sysrpgOpenSaveCenter=function(feedback=''){modal('🛡️ HUNTER SAVE GAME',(b)=>{
   line(b,v6Text('Pilih slot untuk menyimpan progres saat ini.','Choose a slot to save your current progress.','現在の進行状況を保存するスロットを選択してください。'));
   if(feedback){const f=line(b,feedback);f.style.color='#86efac';f.setAttribute('role','status');}
   for(let n=1;n<=3;n++){
     const s=slot(n),card=document.createElement('div');card.style.cssText='display:grid;gap:7px;min-width:0;border:1px solid #155e75;border-radius:8px;padding:9px;';b.appendChild(card);
     line(card,`SLOT ${n} · ${s?desc(s):v6Text('KOSONG','EMPTY','空き')}`).style.overflowWrap='anywhere';
     const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:'+ (s?'minmax(0,1fr) auto':'minmax(0,1fr)')+';gap:7px;';card.appendChild(row);
     const save=action(row,s?v6Text('💾 Timpa','💾 Overwrite','💾 上書き'):v6Text('💾 Simpan','💾 Save','💾 保存'),()=>{
       const doSave=async()=>{if(manualBackupBusy)return;manualBackupBusy=true;try{const {raw}=await completeBackup();writeSlot(n,raw);window.sysrpgOpenSaveCenter(v6Text('Progres tersimpan di Slot ','Progress saved in Slot ','保存しました：スロット ')+n);}catch(e){notice(v6Text('SAVE GAGAL','SAVE FAILED','保存失敗'),e.message);}finally{manualBackupBusy=false;}};
       if(s)confirmScreen(v6Text('TIMPA SLOT ','OVERWRITE SLOT ','上書き：スロット ')+n,v6Text('Cadangan lama di slot ini akan diganti. Lanjutkan?','Replace the previous copy in this slot?','このスロットの以前のデータを上書きしますか？'),doSave);else doSave();
     });save.style.textAlign='center';
     if(s){const del=action(row,v6Text('🗑 Hapus','🗑 Delete','🗑 削除'),()=>{
       confirmScreen(v6Text('HAPUS SLOT ','DELETE SLOT ','スロット削除 ')+n,v6Text('Hanya salinan pada slot ini yang dihapus. Progres aktif dan backup lain tetap aman.','Only this slot copy is deleted. Active progress and other backups remain intact.','このスロットのコピーのみ削除します。現在の進行状況と他のバックアップは保持されます。'),()=>{
         try{deleteSlotCopy(n);window.sysrpgOpenSaveCenter(v6Text('Slot berhasil dikosongkan: ','Slot cleared: ','スロットを削除しました：')+n);}catch(e){notice(v6Text('HAPUS GAGAL','DELETE FAILED','削除失敗'),e.message);}
       });});del.classList.add('v871-danger');del.style.textAlign='center';del.setAttribute('aria-label',v6Text('Hapus Slot ','Delete Slot ','スロット削除 ')+n);}
   }
   line(b,v6Text('Save Slot, ekspor JSON, dan backup otomatis menyertakan foto jurnal serta metadata PDF. File PDF asli opsional pada ekspor manual. Slot lokal hilang jika data aplikasi dibersihkan.','Save slots, JSON exports and automatic backups include journal photos and PDF metadata. Original PDFs are optional for manual export. Local slots are lost if app data is cleared.','保存スロット、JSON、自動バックアップには日記の写真とPDF情報が含まれます。元のPDFは手動出力で選択できます。アプリデータを消去するとスロットも消えます。'));
 });};
 window.sysrpgOpenLoadCenter=function(){modal('📂 HUNTER LOAD GAME',(b)=>{
   line(b,'Pilih slot yang ingin dipulihkan. Tidak perlu mencari file di Drive.');
   for(let i=1;i<=3;i++){const s=slot(i);const button=action(b,`SLOT ${i} · ${desc(s)}`,()=>{if(s&&!s.invalid)restore(s.obj);});if(!s||s.invalid){button.disabled=true;button.style.opacity='.45';}}
   line(b,v6Text('Untuk file JSON, gunakan Pulihkan backup di Settings.','For JSON files, use Restore Backup in Settings.','JSONファイルは設定のバックアップ復元から読み込めます。'));
 });};
 let autoTimer=null,autoRunning=false,autoAgain=false,autoForce=false,autoPhotoSignature=null,autoPhotoCache=null;
 window.v91AutoBackup=function(raw,force=false){if(!window.AndroidBridge?.autoBackupEnabled?.())return;autoForce=autoForce||force;if(autoRunning){autoAgain=true;return;}if(autoTimer!==null){if(!force)return;clearTimeout(autoTimer);}autoTimer=setTimeout(runAutoBackup,force?0:1500);};
 async function runAutoBackup(){autoTimer=null;const bridge=window.AndroidBridge;if(!bridge?.autoBackupEnabled?.())return;autoRunning=true;const force=autoForce;autoForce=false;try{const raw=V84History.read(MAIN);if(!raw||!V84History.validRaw(raw))return;const state=JSON.parse(raw);if(!valid(state))return;delete state.v88Dungeon;const storage={[MAIN]:JSON.stringify(state)};EXTRA.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){if(k==='system_rpg_notes_v1')window.RPGUnified.validateNotes(JSON.parse(v));storage[k]=v;}});const grimoireMedia=await grimoireCaptureBackup(false);const stable=JSON.stringify({storage,grimoireMedia});if(!force&&stable===window.v91LastBackup)return;const ids=window.V85Journal.backupPhotoIds(storage),sig=JSON.stringify([...ids].sort());if(sig!==autoPhotoSignature||!autoPhotoCache){autoPhotoCache=await window.V85Journal.backupPhotos(storage);autoPhotoSignature=sig;}const payload=JSON.stringify({format:FORMAT,version:1,createdAt:new Date().toISOString(),storage,journalMedia:autoPhotoCache,grimoireMedia});if(new Blob([payload]).size>MAX_BACKUP_BYTES)throw Error('Backup exceeds 100 MB');if(!bridge.autoBackupEnabled?.())return;if(!bridge.queueExternalBackup(payload,force))throw Error('Backup queue rejected');window.v91LastBackup=stable;window.v91PhotoBackupError='';}catch(e){window.v91PhotoBackupError=v6Text('Backup foto gagal. Periksa ruang dan akses folder.','Photo backup failed. Check storage and folder access.','写真のバックアップに失敗しました。空き容量とフォルダ権限を確認してください。');console.warn('Auto backup:',e);window.v91LastBackup=null;}finally{autoRunning=false;if(autoAgain||autoForce){autoAgain=false;window.v91AutoBackup(null,autoForce);}window.v91RefreshControls();}}
 window.v91ChooseBackup=async function(){SoundFX.playClick();if(!await SystemDialog.ask(v6Text('Folder cadangan menyimpan Journal dan Treasury tanpa enkripsi. Pilih folder privat milikmu. Lanjut?','Backups include unencrypted Journal and Treasury. Choose a private folder. Continue?','バックアップには暗号化されていない日記・家計が含まれます。個人用フォルダを選びますか？')))return;window.AndroidBridge?.chooseExternalBackup?.();};
 window.v91DisableBackup=function(){window.AndroidBridge?.disableExternalBackup?.();const pdf=document.getElementById("pdf-auto-backup-status");if(pdf)pdf.textContent="";window.v91RefreshControls();};
 window.v91BackupNow=function(){SoundFX.playClick();window.v91AutoBackup(V84History.read(MAIN),true);window.schedulePdfLibraryBackup?.();};
 window.v91RefreshControls=function(){const pdfLabel=document.getElementById('sysrpg-backup-pdf-label'),pdfNote=document.getElementById('sysrpg-backup-pdf-note');if(pdfLabel)pdfLabel.textContent=v6Text('Sertakan file PDF asli','Include original PDF files','元のPDFファイルを含める');if(pdfNote)pdfNote.textContent=v6Text('Progres, bookmark dan data buku selalu ikut. Opsi PDF asli untuk ekspor JSON manual. Backup otomatis Android juga menyalin PDF ke folder PDF Library. Maks. JSON 100 MB.','Reading progress, bookmarks and book data are always included. Original PDFs are optional for manual JSON export. Android automatic backup also copies PDFs to the PDF Library folder. JSON max. 100 MB.','読書進捗・しおり・本の情報は常に保存されます。元のPDFは手動JSON出力で選択できます。Android自動バックアップはPDF Libraryフォルダにもコピーします。JSONは最大100 MB。');window.dailyBackupRefresh?.();
 const label=document.getElementById('v91-timer-label');if(label)label.textContent=v6Text('Sleep Timer','Sleep Timer','スリープタイマー');const sel=document.getElementById('v91-timer');if(sel){const n=v91LofiLimit();if(![...sel.options].some(o=>o.value===String(n))){const o=new Option(`${n/60} min`,String(n));o.dataset.custom='1';sel.querySelector('[data-custom]')?.remove();sel.add(o);}if(sel.value!=='custom')sel.value=String(n);}
 const fade=document.getElementById('v94-fade');if(fade)fade.checked=v94FadeEnabled();};
 window.v91BackupSelected=function(){window.schedulePdfLibraryBackup?.();window.v91LastBackup=null;autoPhotoSignature=null;autoPhotoCache=null;try{window.v91AutoBackup(V84History.read(MAIN),true);}catch(_){}window.v91RefreshControls();};
 function v91BackupTick(){try{window.v91RefreshControls();if(window.AndroidBridge?.autoBackupEnabled?.()){const status=window.AndroidBridge.externalBackupStatus?.()||'';if(status.includes('ERROR'))window.v91LastBackup=null;window.v91AutoBackup(V84History.read(MAIN));}}catch(_){}}
 setTimeout(v91BackupTick,1000);setInterval(v91BackupTick,30000);window.addEventListener('system-language-changed',window.v91RefreshControls);document.addEventListener('visibilitychange',()=>{if(!document.hidden)v91BackupTick();});
 window.sysrpgExportBackup=async function(){
   if(manualBackupBusy)return;manualBackupBusy=true;
   try{const {raw:json}=await completeBackup(document.getElementById('sysrpg-backup-pdf-files')?.checked===true),filename='SYSTEM_RPG_Backup_'+new Date().toISOString().slice(0,10)+'.json';
     if(window.AndroidBridge?.exportV84Backup){if(window.AndroidBridge.exportV84Backup(json,filename,v6UiLang())!==true)throw Error(v6Text('Ekspor tidak dapat dimulai.','Export could not start.','エクスポートを開始できません。'));notice(v6Text('EXPORT DIMULAI','EXPORT STARTED','エクスポート開始'),v6Text('Pilih lokasi penyimpanan JSON. Hasil akan dikonfirmasi oleh Android.','Choose where to save the JSON. Android will confirm the result.','JSONの保存先を選択してください。結果はAndroidで通知されます。'));return;}
     const blob=new Blob([json],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
     notice('EXPORT DIMULAI','Permintaan penyimpanan JSON sudah dikirim. Periksa folder Download atau lokasi yang dipilih; ekspor belum dapat dipastikan berhasil dari dalam WebView.');
   }catch(e){notice('EXPORT GAGAL',e.message);}finally{manualBackupBusy=false;}
 };
 window.sysrpgImportBackup=async function(event){const input=event?.target;const file=input?.files?.[0];if(!file)return;
   try{if(file.size>100*1024*1024)throw Error('File terlalu besar (maks. 100 MB).');const obj=JSON.parse(await file.text());if(obj?.format==='SYSTEM-RPG-JOURNAL-MEMORIES'){await window.V85Journal.importMemories(file);return;}parseBackup(obj);restore(obj);}catch(e){notice('IMPORT GAGAL',e.message);}finally{if(input)input.value='';}
 };
})();

// Route one tap through the original SFX and haptic settings for each trusted control event.
(function installClickFeedback() {
    const play = SoundFX.playClick;
    const interactions = new WeakMap();
    let current = null;
    const controls = 'button,summary,[role="button"],a[href],input[type="checkbox"],input[type="radio"]';
    function actionForEvent() {
        const event = window.event;
        return interactions.get(event) || (event && !event.isTrusted ? current : null);
    }
    SoundFX.playClick = function() {
        const action = actionForEvent();
        if (action && !window.rpgQuietNavigation) action.requested = true;
    };
    const haptic = SoundFX.triggerHaptic;
    SoundFX.triggerHaptic = function(type) {
        const action = actionForEvent();
        if (action) {
            if (action.played) return;
            action.played = true;
        }
        haptic.call(this, type);
    };
    function capture(event) {
        if (!event.isTrusted || window.rpgQuietNavigation) return;
        const element = event.target.closest(event.type === 'change' ? 'select' : controls);
        if (!element || element.disabled || element.inert || element.getAttribute('aria-disabled') === 'true') return;
        if (element.closest('#system-splash-screen,.identity-gate-trial')) return;
        const hasOwnFeedback = element.matches('.sft-finish,[data-act="answer"],[data-act="match-meaning"],[data-act^="kanji-"],[data-act="learn-answer"]');
        const action = { played: false };
        current = action;
        interactions.set(event, action);
        setTimeout(() => {
            if (current === action) current = null;
            if (!action.played && (!hasOwnFeedback || action.requested) && !window.rpgQuietNavigation) play.call(SoundFX);
        }, 0);
    }
    document.addEventListener('click', capture, true);
    document.addEventListener('change', capture, true);
})();

function v94Localize(){const words={"v94-theme-title":['Tema Hunter','Hunter Theme','ハンターテーマ'],"v94-mode-label":['Mode tampilan','Appearance mode','表示モード'],"v94-dark":['Gelap','Dark','ダーク'],"v94-light":['Terang','Light','ライト'],"v94-sort-label":['Urutan quest','Quest order','クエスト順'],"v94-sort-manual":['Manual','Manual','手動'],"v94-sort-time":['Waktu','Time','時間順'],"v94-custom-opt":['Durasi custom','Custom duration','時間を指定'],"v94-custom-apply":['Terapkan','Apply','適用'],"v94-fade-text":['Fade-out 15 detik','15-second fade-out','15秒フェードアウト']};for(const [id,a] of Object.entries(words)){const e=document.getElementById(id);if(e)e.textContent=v6Text(...a);}const lab=document.getElementById('v91-timer-label');if(lab)lab.textContent=v6Text('Sleep Timer','Sleep Timer','スリープタイマー');}
window.addEventListener('system-language-changed',v94Localize);document.addEventListener('DOMContentLoaded',v94Localize,{once:true});v94Localize();
const v94TimerDisplay=document.getElementById('lofi-timer-display');if(v94TimerDisplay)v94TimerDisplay.textContent=formatLofiTime(lofiRemainingSec);

/* V9.4.1: transactional, local theme preview; never write game data until Apply. */
var v941Draft;
function v941Saved(){return {theme:ALLOWED_THEMES.includes(gameState.uiTheme)?gameState.uiTheme:'cyber',mode:gameState.uiMode==='light'?'light':'dark'};}
function v941SyncPreview(){
 const actual=v941Saved(), d=v941Draft||actual, preview=document.getElementById('v941-preview');
 if(!preview)return;
 preview.dataset.theme=d.theme;preview.dataset.mode=d.mode;
 document.querySelectorAll('[data-r3-theme-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.r3ThemeMode === d.mode));
 });
 document.querySelectorAll('[data-theme-choice]').forEach(b=>{const yes=b.dataset.themeChoice===d.theme;b.classList.toggle('is-active',yes);b.setAttribute('aria-pressed',String(yes));b.dataset.mode=d.mode;});
 const changed=d.theme!==actual.theme||d.mode!==actual.mode;
 const current=document.getElementById('v941-current');if(current){const labelNode=document.querySelector(`[data-theme-choice="${actual.theme}"] .v941-theme-name`)||document.querySelector(`[data-theme-choice="${actual.theme}"] span:nth-child(2)`);const label=(labelNode?.textContent||actual.theme)+' · '+(actual.mode==='light'?v6Text('Terang','Light','ライト'):v6Text('Gelap','Dark','ダーク'));if(current.textContent!==label)current.textContent=label;}
 const apply=document.getElementById('v941-apply'),cancel=document.getElementById('v941-cancel');if(apply)apply.disabled=!changed;if(cancel)cancel.disabled=!changed;
}
function v941Message(s){const n=document.getElementById('v941-theme-note');if(n&&n.textContent!==s)n.textContent=s;}
function v941ResetPreview(sound){v941Draft=null;v941SyncPreview();v941Message(v6Text('Pilih tema dan mode untuk melihat pratinjau.','Select a theme and mode to preview.','テーマとモードを選んでプレビューします。'));if(sound)SoundFX.playClick();}
function v941Choose(theme){if(!ALLOWED_THEMES.includes(theme))return;v941Draft={...(v941Draft||v941Saved()),theme};v941SyncPreview();v941Message(v6Text('Pratinjau saja — belum disimpan.','Preview only — not saved.','プレビューのみ（未保存）。'));SoundFX.playClick();}
function v941ChooseMode(mode){if(!['dark','light'].includes(mode))return;v941Draft={...(v941Draft||v941Saved()),mode};v941SyncPreview();v941Message(v6Text('Pratinjau saja — belum disimpan.','Preview only — not saved.','プレビューのみ（未保存）。'));SoundFX.playClick();}
function v941Commit(){if(!v941Draft)return;const d={...v941Draft};if(v94SetAppearance(d.theme,d.mode)){v941Draft=null;v941SyncPreview();v941Message(v6Text('Tema berhasil diterapkan.','Theme applied.','テーマを適用しました。'));}else{v941SyncPreview();v941Message(v6Text('Gagal menyimpan. Tema lama dipertahankan.','Save failed. Previous theme retained.','保存できませんでした。以前のテーマを保持します。'));}}
function v941Localize(){const words={"v941-settings-title":['Pengaturan Sistem','System Settings','システム設定'],"v94-theme-title":['Tampilan & Tema','Appearance & Theme','表示とテーマ'],"v941-font-title":['Ukuran teks','Text size','文字サイズ'],"v941-lang-title":['Bahasa','Language','言語'],"v941-help-title":['Panduan aplikasi','Help & guide','ヘルプとガイド'],"v941-data-title":['Backup & data','Backup & data','バックアップとデータ'],"v941-preview-label":['PRATINJAU','PREVIEW','プレビュー'],"v941-close-label":['✕ Tutup','✕ Close','✕ 閉じる'],"v941-cancel":['Batal','Cancel','キャンセル'],"v941-apply":['Terapkan tema','Apply theme','テーマを適用']};for(const [id,a] of Object.entries(words)){const el=document.getElementById(id);const s=v6Text(...a);if(el&&el.textContent!==s)el.textContent=s;}v941SyncPreview();}
window.addEventListener('system-language-changed',()=>{v941Localize();v941Message(v941Draft?v6Text('Pratinjau saja — belum disimpan.','Preview only — not saved.','プレビューのみ（未保存）。'):v6Text('Pilih tema dan mode untuk melihat pratinjau.','Select a theme and mode to preview.','テーマとモードを選んでプレビューします。'));});
document.addEventListener('DOMContentLoaded',()=>{v941Localize();v941ResetPreview(false);},{once:true});v941Localize();

document.getElementById('font-settings-modal')?.addEventListener('click',e=>{if(e.target.closest('.v941-setting-group>summary'))SoundFX.playClick();});

// Hunter Awakening: one-time full-screen identity registration (new profiles only).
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

// Automatic PDF library backup: Android SAF folder, separate from legacy JSON snapshots.
(function(){
 let pending=null,busy=false,again=false;const bridge=()=>window.AndroidBridge;
 const status=(text)=>{const el=document.getElementById('pdf-auto-backup-status');if(el)el.textContent=text;};
 const pause=()=>new Promise(r=>setTimeout(r,0));
 const toBase64=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
 window.schedulePdfLibraryBackup=function(){if(!bridge()?.pdfBackupInventory||!bridge().autoBackupEnabled?.())return;if(busy){again=true;return;}clearTimeout(pending);pending=setTimeout(sync,1200);};
 async function sync(){pending=null;if(busy||!bridge()?.autoBackupEnabled?.())return;const b=bridge();busy=true;try{const books=await grimoireRead('books'),raw=b.pdfBackupInventory();if(!raw)throw Error('folder');const inventory=JSON.parse(raw);let copied=0,missing=0;for(const meta of books){const prefix=b.pdfBackupPrefix(meta.key);if(inventory[prefix]===meta.size&&b.pdfBackupHas?.(meta.key,meta.size)===true)continue;const blob=await grimoireRead('files',meta.key);if(!(blob instanceof Blob)){missing++;continue;}if(inventory[prefix]===blob.size&&b.pdfBackupHas?.(meta.key,blob.size)===true)continue;status(v6Text('Menyalin PDF: ','Copying PDF: ','PDFをコピー中：')+meta.name);if(!b.pdfBackupBegin(meta.key,blob.size))throw Error('begin');try{for(let at=0;at<blob.size;at+=256*1024){if(!b.pdfBackupAppend(await toBase64(blob.slice(at,at+256*1024))))throw Error('append');await pause();}if(!b.pdfBackupFinish(meta.name))throw Error('finish');copied++;}finally{b.pdfBackupAbort();}}status(missing?v6Text('PDF tanpa file asli: ','PDFs missing original files: ','元のPDFなし：')+missing:v6Text('PDF Library tersinkronisasi · ','PDF Library synced · ','PDF Library同期済み · ')+new Date().toLocaleString());}
 catch(e){console.warn('PDF folder backup',e);status(v6Text('Backup PDF gagal. Periksa izin folder/ruang, lalu coba lagi.','PDF backup failed. Check folder permission/storage and retry.','PDFバックアップ失敗。フォルダ権限と空き容量を確認してください。'));}finally{busy=false;if(again){again=false;window.schedulePdfLibraryBackup();}}}
 window.readExternalPdfBackup=async function(meta){const b=bridge();if(!b?.pdfBackupReadBegin||!b.autoBackupEnabled?.()||!meta.size)return null;if(!b.pdfBackupReadBegin(meta.key,meta.size))return null;try{const chunks=[];let size=0;while(true){const data=b.pdfBackupReadChunk();if(data==='!ERROR')throw Error('PDF read failed');if(!data)break;const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));size+=bytes.length;if(size>meta.size)throw Error('PDF size mismatch');chunks.push(bytes);await pause();}if(size!==meta.size)throw Error('PDF size mismatch');const blob=new Blob(chunks,{type:'application/pdf'});if(!(await blob.slice(0,1024).text()).includes('%PDF-'))throw Error('Invalid PDF');return blob;}finally{b.pdfBackupReadClose();}};
 setTimeout(window.schedulePdfLibraryBackup,2500);setInterval(()=>{if(!document.hidden)window.schedulePdfLibraryBackup();},120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.schedulePdfLibraryBackup();});
})();


// Daily usability: single backup action, existing JSON/SAF implementations stay authoritative.
(function(){
 const E=id=>document.getElementById(id),T=(...a)=>v6Text(...a);
 const labels={title:['🛡️ BACKUP & RESTORE','🛡️ BACKUP & RESTORE','🛡️ バックアップと復元'],auto:['Backup otomatis','Automatic Backup','自動バックアップ'],last:['Backup terakhir berhasil','Last successful backup','最終バックアップ成功'],details:['Detail backup','Backup details','バックアップ詳細'],folder:['Folder backup','Backup folder','保存フォルダ'],nativeHint:['JSON + PDF Library','JSON + PDF Library','JSON + PDF Library'],now:['💾 Backup sekarang','💾 Backup Now','💾 今すぐバックアップ'],destination:['Pilih tujuan backup','Choose backup destination','保存先を選択'],toFolder:['Perbarui folder backup otomatis','Update automatic backup folder','自動バックアップを更新'],export:['Ekspor JSON ke lokasi lain','Export JSON to another location','別の場所にJSONを出力'],cancel:['Batal','Cancel','キャンセル'],restore:['📂 Pulihkan backup','📂 Restore Backup','📂 バックアップ復元'],slots:['Slot penyimpanan lokal','Local Save Slots','ローカルセーブスロット'],save:['Simpan Game','Save Game','セーブ'],load:['Muat Game','Load Game','ロード']};
 window.dailyBackupRefresh=function(){const bridge=window.AndroidBridge,box=E('v91-backup-box');if(!box)return;for(const el of document.querySelectorAll('#sysrpg-backup-settings [data-backup-label]')){const words=labels[el.dataset.backupLabel];if(words)el.textContent=T(...words);}
 const native=!!bridge?.chooseExternalBackup;let selected=false,access=false,folder='',last='',raw='';try{selected=!!bridge?.autoBackupEnabled?.();raw=bridge?.externalBackupStatus?.()||'';const d=JSON.parse(bridge?.externalBackupDetails?.()||'{}');access=selected&&(d.access??!raw.includes('ERROR (Folder permission lost)'));folder=d.folder||'';last=d.last||'';}catch(_){}
 box.hidden=!native;const toggle=E('daily-backup-switch');toggle.setAttribute('aria-checked',String(selected));toggle.setAttribute('aria-label',T(...labels.auto));
 const error=selected?(window.v91PhotoBackupError|| (raw.includes('ERROR')?T('Backup gagal. Periksa akses folder dan ruang penyimpanan.','Backup failed. Check folder access and available storage.','バックアップに失敗しました。フォルダ権限と空き容量を確認してください。'):'')):'';const state=E('daily-backup-state');state.dataset.state=error||selected&&!access?'error':selected?'active':'off';state.textContent=error||selected&&!access?T('Periksa backup','Check backup','バックアップを確認'):selected?T('Aktif','Active','有効'):T('Belum aktif','Not enabled','未設定');
 E('daily-backup-summary').hidden=!selected;E('daily-backup-folder').textContent=folder||'—';const stamp=(last||raw).match(/SYSTEM-RPG-(?:Alpha-)?auto-(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})(\d{2})_/);E('daily-backup-last').textContent=stamp?stamp[1]+' · '+stamp[2]+':'+stamp[3]+':'+stamp[4]:'—';E('v91-backup-status').textContent=error;E('v91-backup-status').hidden=!error;E('v91-backup-enable').textContent=selected?T('Ganti folder','Change folder','フォルダ変更'):T('Pilih folder','Choose folder','フォルダ選択');E('v91-backup-now').hidden=!native||!access;E('v91-backup-now').disabled=!access;
 };
 window.dailyBackupToggle=async function(){if(!window.AndroidBridge?.chooseExternalBackup)return;if(window.AndroidBridge.autoBackupEnabled?.()){if(await SystemDialog.ask(T('Nonaktifkan backup otomatis? File cadangan tidak dihapus.','Disable automatic backup? Existing backup files are kept.','自動バックアップを無効にしますか？既存のファイルは保持されます。')))window.v91DisableBackup();}else window.v91ChooseBackup();};
 window.dailyBackupOpen=function(force){const e=E('daily-backup-destinations');if(!e)return;e.hidden=typeof force==='boolean'?!force:!e.hidden;window.dailyBackupRefresh();};
 window.dailyBackupToFolder=function(){window.dailyBackupOpen(false);window.v91BackupNow();};
 window.dailyBackupExport=function(){window.dailyBackupOpen(false);window.sysrpgExportBackup();};
 window.dailyBackupRefresh();window.addEventListener('system-language-changed',window.dailyBackupRefresh);
})();

// Everyday Companion: shortcut requests stay in a modal Notes-only session.
(function(){let request=null,timer=null;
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
})();

// Quick Access RC2: explicitly localized UI, not fuzzy translation of PDF help.
function localizeQuickAccessLabels(lang=v6UiLang()) {
 const hint=document.getElementById('grimoire-empty-hint');
 if(hint)hint.textContent=({id:'Pilih PDF dari perangkat untuk membaca sambil timer fokus berjalan. Posisi terakhir disimpan otomatis.',en:'Choose a PDF from your device to read during the focus timer. Your last reading position is saved automatically.',ja:'端末からPDFを選び、集中タイマー中に読書できます。最後の読書位置は自動保存されます。'})[lang];
 const add=document.querySelector('#quick-oracle-card button[onclick="openAddQuoteModal()"]');
 if(add)add.textContent=({id:'+ Kutipan',en:'+ Quote',ja:'+ 引用'})[lang];
}
localizeQuickAccessLabels();
window.addEventListener('system-language-changed',()=>{localizeQuickAccessLabels();syncHomeScreenWidget();});
if(typeof gameState!=='undefined'&&gameState.hunterRegistrationPending)document.documentElement.classList.remove('native-notes-entry');
