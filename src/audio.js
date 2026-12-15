// Studio-grade Web Audio engine:
// - Pre-generated neural Greek MP3 voiceovers (assets/voice/manifest.json)
// - Per-character Web Audio mastering FX so every character sounds distinct
// - Gentle whimsical space-adventure background music with automatic speech ducking
// - Rich multi-layered cartoon SFX

class SoundManager {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.voiceEnabled = true;
    this.musicEnabled = true;
    this.volume = 0.85;
    this.manifest = {};
    this.manifestReady = this._loadManifest();
    this.bufferCache = new Map();
    this.activeVoiceSource = null;
    this.activeVoiceToken = 0;

    // Master & sub-mix buses
    this.masterGain = null;
    this.limiter = null;
    this.sfxBus = null;
    this.voiceBus = null;

    // Background music state
    this.musicGain = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicStarted = false;
    this.musicDucked = false;
    this.activeVoiceGain = null;

    // iOS Safari audio-session & gesture unlock state
    this._iosUnlocked = false;
    this._unlockAudioEl = null;
    this._installGestureUnlock();
  }

  _configureAudioSession() {
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession) {
        navigator.audioSession.type = 'playback';
      }
    } catch {
      // Unsupported browser
    }
  }

  _installGestureUnlock() {
    if (typeof window === 'undefined') return;
    const onGesture = () => this.unlock();
    window.addEventListener('touchstart', onGesture, { capture: true, passive: true });
    window.addEventListener('touchend', onGesture, { capture: true, passive: true });
    window.addEventListener('pointerdown', onGesture, { capture: true, passive: true });
    window.addEventListener('click', onGesture, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.ctx && this.ctx.state !== 'running' && this.soundEnabled) {
        this._configureAudioSession();
        this.ctx.resume().catch(() => {});
      }
    });
  }

  unlock() {
    if (!this.soundEnabled) return;
    this._configureAudioSession();
    const ctx = this._ensureCtx();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }

    if (!this._iosUnlocked) {
      this._iosUnlocked = true;
      // 1) Play a 1-sample silent Web Audio buffer synchronously inside the user gesture
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore
      }
      // 2) Play a tiny silent HTML5 <audio> WAV to switch iOS out of muted Silent-Switch mode
      try {
        if (!this._unlockAudioEl) {
          // 44-byte header + 2 silent PCM samples (valid minimal WAV)
          const silentWav =
            'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
          const el = new Audio(silentWav);
          el.setAttribute('playsinline', '');
          el.preload = 'auto';
          this._unlockAudioEl = el;
        }
        const p = this._unlockAudioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch {
        // Ignore
      }
    }
  }

  async _loadManifest() {
    try {
      const res = await fetch('assets/voice/manifest.json', { cache: 'no-cache' });
      if (res.ok) {
        this.manifest = await res.json();
      }
    } catch {
      this.manifest = {};
    }
  }

  _ensureCtx() {
    if (!this.soundEnabled) return null;
    this._configureAudioSession();
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this._initMusicBus();
      }
    }
    // Note: iOS Safari uses 'interrupted' as well as 'suspended'
    if (this.ctx && this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.musicStarted && this.musicEnabled) {
      this.startMusic();
    }
    return this.ctx;
  }

  _initMusicBus() {
    if (!this.ctx) return;

    // Clean final brickwall safety limiter (-0.5 dB) AFTER masterGain so volume slider
    // actually scales loudness cleanly without pumping or breakup
    this.limiter = this.ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -0.5;
    this.limiter.knee.value = 3;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.06;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this._computeMasterGain();
    this.masterGain.connect(this.limiter);
    this.limiter.connect(this.ctx.destination);

    // Balanced, clean sub-mix buses
    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 1.9;
    this.sfxBus.connect(this.masterGain);

    this.voiceBus = this.ctx.createGain();
    this.voiceBus.gain.value = 1.5;
    this.voiceBus.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = (this.soundEnabled && this.musicEnabled) ? 0.72 : 0;
    this.musicGain.connect(this.masterGain);
  }

  _computeMasterGain() {
    if (!this.soundEnabled || this.volume <= 0) return 0;
    // Full, clear loudness up to 1.6x at 100%
    return this.volume * 1.6;
  }

  setVolume(volume) {
    const clamped = Math.max(0, Math.min(1, Number(volume)));
    if (Number.isNaN(clamped)) return;
    this.volume = clamped;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this._computeMasterGain(), now, 0.02);
    }
  }

  startMusic() {
    if (this.musicStarted || !this.ctx || !this.soundEnabled || !this.musicEnabled) return;
    this.musicStarted = true;

    // 8-bar warm cosmic adventure soundtrack (gentle pads + spacious space-bell melody)
    const progression = [
      { bass: 87.31,  pad: [174.61, 220.0, 261.63, 329.63], melody: [523.25, 0, 659.25, 0, 587.33, 523.25, 0, 0] }, // Fmaj7
      { bass: 98.0,   pad: [196.0, 246.94, 293.66, 329.63], melody: [587.33, 0, 659.25, 783.99, 0, 659.25, 0, 0] }, // G6
      { bass: 82.41,  pad: [164.81, 196.0, 246.94, 293.66], melody: [493.88, 0, 587.33, 0, 659.25, 0, 587.33, 0] }, // Em7
      { bass: 110.0,  pad: [220.0, 261.63, 329.63, 392.0],  melody: [523.25, 0, 0, 493.88, 440.0, 0, 0, 0] },       // Am7
      { bass: 73.42,  pad: [146.83, 220.0, 261.63, 329.63], melody: [440.0, 0, 523.25, 587.33, 0, 659.25, 0, 0] },  // Dm9
      { bass: 98.0,   pad: [196.0, 246.94, 329.63, 349.23], melody: [783.99, 0, 659.25, 0, 587.33, 493.88, 0, 0] }, // G13
      { bass: 65.41,  pad: [130.81, 196.0, 246.94, 329.63], melody: [523.25, 0, 659.25, 783.99, 0, 1046.5, 0, 0] }, // Cmaj7
      { bass: 65.41,  pad: [130.81, 196.0, 293.66, 329.63], melody: [783.99, 0, 659.25, 0, 523.25, 0, 0, 0] },      // Cmaj9
    ];

    const playPadChord = (notes, now) => {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760, now);
      filter.Q.value = 0.7;

      const chordGain = this.ctx.createGain();
      chordGain.gain.setValueAtTime(0.001, now);
      chordGain.gain.linearRampToValueAtTime(0.11, now + 0.65);
      chordGain.gain.exponentialRampToValueAtTime(0.001, now + 3.7);

      filter.connect(chordGain).connect(this.musicGain);

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + 3.8);
      });
    };

    const playSpaceBell = (freq, now) => {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const og = this.ctx.createGain();

      osc.type = 'sine';
      overtone.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.frequency.setValueAtTime(freq * 2, now);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

      og.gain.setValueAtTime(0.001, now);
      og.gain.linearRampToValueAtTime(0.045, now + 0.02);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(g).connect(this.musicGain);
      overtone.connect(og).connect(this.musicGain);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.2);
      overtone.stop(now + 0.6);
    };

    const tick = () => {
      if (!this.soundEnabled || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const barIdx = Math.floor(this.musicStep / 8) % progression.length;
      const beat = this.musicStep % 8;
      const bar = progression[barIdx];
      const now = this.ctx.currentTime;

      // Warm cosmic pad + deep sub-bass at the start of each bar
      if (beat === 0) {
        playPadChord(bar.pad, now);

        const bass = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(bar.bass, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.24, now + 0.35);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
        bass.connect(bGain).connect(this.musicGain);
        bass.start(now);
        bass.stop(now + 3.6);
      }

      // Spacious, melodic space-bell phrase (with natural rests)
      const melFreq = bar.melody[beat];
      if (melFreq > 0) {
        playSpaceBell(melFreq, now);
      }

      // Occasional gentle high star-twinkle on beat 6
      if (beat === 6 && barIdx % 2 === 1) {
        const star = this.ctx.createOscillator();
        const sGain = this.ctx.createGain();
        star.type = 'sine';
        star.frequency.setValueAtTime(bar.pad[3] * 4, now);
        sGain.gain.setValueAtTime(0.001, now);
        sGain.gain.linearRampToValueAtTime(0.055, now + 0.02);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
        star.connect(sGain).connect(this.musicGain);
        star.start(now);
        star.stop(now + 0.8);
      }

      this.musicStep++;
    };

    tick();
    this.musicTimer = setInterval(tick, 460);
  }

  _duckMusic(ducked) {
    this.musicDucked = ducked;
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const target = (!this.soundEnabled || !this.musicEnabled) ? 0 : ducked ? 0.16 : 0.72;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(target, now, 0.12);
  }

  setEnabled({ soundEnabled, voiceEnabled, musicEnabled, volume }) {
    this.soundEnabled = soundEnabled;
    this.voiceEnabled = voiceEnabled;
    if (typeof musicEnabled === 'boolean') {
      this.musicEnabled = musicEnabled;
    }
    if (typeof volume === 'number') {
      this.volume = Math.max(0, Math.min(1, volume));
    }
    if (!voiceEnabled || !soundEnabled) this.stopSpeech();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this._computeMasterGain(), now, 0.02);
    }
    if (this.soundEnabled && this.musicEnabled && this.ctx && !this.musicStarted) {
      this.startMusic();
    }
    this._duckMusic(this.musicDucked && soundEnabled && this.musicEnabled);
  }

  stopSpeech() {
    this.activeVoiceToken++;
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.onended = null;
        this.activeVoiceSource.stop();
      } catch {
        // already stopped
      }
      this.activeVoiceSource = null;
    }
    if (this.activeVoiceGain) {
      try {
        this.activeVoiceGain.disconnect();
      } catch {
        // already disconnected
      }
      this.activeVoiceGain = null;
    }
    this._duckMusic(false);
  }

  async _getAudioBuffer(url) {
    if (this.bufferCache.has(url)) {
      return this.bufferCache.get(url);
    }
    const ctx = this._ensureCtx();
    if (!ctx) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    const buf = await ctx.decodeAudioData(arr);
    this.bufferCache.set(url, buf);
    return buf;
  }

  _connectCharacterChain(ctx, source, speaker) {
    const master = ctx.createGain();
    master.gain.value = 1.05;

    if (speaker === 'robot') {
      // Adorable hovering robot: crisp bandpass + metallic feedback comb shimmer
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 340;

      const delay = ctx.createDelay(0.1);
      delay.delayTime.value = 0.011;
      const fb = ctx.createGain();
      fb.gain.value = 0.45;
      const wet = ctx.createGain();
      wet.gain.value = 0.48;

      source.connect(hp);
      hp.connect(master);
      hp.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(master);
    } else if (speaker === 'pirate') {
      // Booming theatrical space pirate: warm bass + slight cavern echo
      const bass = ctx.createBiquadFilter();
      bass.type = 'lowshelf';
      bass.frequency.value = 180;
      bass.gain.value = 5.5;

      const delay = ctx.createDelay(0.2);
      delay.delayTime.value = 0.065;
      const wet = ctx.createGain();
      wet.gain.value = 0.18;

      source.connect(bass);
      bass.connect(master);
      bass.connect(delay);
      delay.connect(wet);
      wet.connect(master);
    } else if (speaker === 'tricera' || speaker === 'stego') {
      // Gentle friendly dinosaurs: warm low-mid fullness
      const warm = ctx.createBiquadFilter();
      warm.type = 'lowshelf';
      warm.frequency.value = 220;
      warm.gain.value = speaker === 'tricera' ? 4.5 : 3.0;
      source.connect(warm).connect(master);
    } else if (speaker === 'lookout') {
      // Gruff goofy T-Rex pirate lookout: punchy low-mid + tiny deck echo
      const bass = ctx.createBiquadFilter();
      bass.type = 'lowshelf';
      bass.frequency.value = 200;
      bass.gain.value = 4.0;
      source.connect(bass).connect(master);
    } else if (speaker === 'chef') {
      // Jolly alien pizza chef: bright energetic presence
      const bright = ctx.createBiquadFilter();
      bright.type = 'peaking';
      bright.frequency.value = 2800;
      bright.gain.value = 3.5;
      bright.Q.value = 1.0;
      source.connect(bright).connect(master);
    } else if (speaker === 'rexy') {
      // Goofy energetic dino-robot buddy: lively presence + tiny playful slapback
      const pres = ctx.createBiquadFilter();
      pres.type = 'peaking';
      pres.frequency.value = 2400;
      pres.gain.value = 3.0;
      pres.Q.value = 1.2;

      const delay = ctx.createDelay(0.1);
      delay.delayTime.value = 0.018;
      const wet = ctx.createGain();
      wet.gain.value = 0.16;

      source.connect(pres);
      pres.connect(master);
      pres.connect(delay);
      delay.connect(wet);
      wet.connect(master);
    } else {
      // Captain Nikos: crisp, bright, clear hero voice
      const bright = ctx.createBiquadFilter();
      bright.type = 'highshelf';
      bright.frequency.value = 3200;
      bright.gain.value = 2.5;
      source.connect(bright).connect(master);
    }

    master.connect(this.voiceBus || ctx.destination);
    return master;
  }

  async speak(text, speaker = 'nikos') {
    if (!this.voiceEnabled || !this.soundEnabled || !text) return;
    this.stopSpeech();
    const token = this.activeVoiceToken;

    await this.manifestReady;
    if (token !== this.activeVoiceToken) return;

    const key = `${speaker}|${text}`;
    const url = this.manifest[key];
    if (!url) return;

    try {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      if (ctx.state !== 'running') {
        await ctx.resume().catch(() => {});
      }
      const buffer = await this._getAudioBuffer(url);
      if (!buffer || token !== this.activeVoiceToken) return;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const voiceGain = this._connectCharacterChain(ctx, source, speaker);

      this.activeVoiceSource = source;
      this.activeVoiceGain = voiceGain;
      this._duckMusic(true);

      source.onended = () => {
        if (this.activeVoiceSource === source) {
          this.activeVoiceSource = null;
          this.activeVoiceGain = null;
          this._duckMusic(false);
        }
        setTimeout(() => {
          try { voiceGain.disconnect(); } catch {}
        }, 250);
      };

      source.start(0);
    } catch {
      this._duckMusic(false);
    }
  }

  // ---- Rich Multi-Layered Cartoon SFX ----

  playTap() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playBoing() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(270, now + 0.26);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.29);
  }

  playPickup() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 0.22);
    });
  }

  playSuccess() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.085;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.34);
      osc2.stop(now + 0.34);
    });
  }

  playError() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.22);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playHiccup() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playLaser() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1250, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.26);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playRocketLaunch() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 1.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 1.0);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    noise.connect(filter).connect(gain).connect(this.sfxBus);
    noise.start(now);
  }

  playNote(index) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    // True ascending C-major scale: Do, Re, Mi, Fa, Sol, La, Ti, Do!
    const freqs = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
    const freq = freqs[index % freqs.length];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  playFanfare() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const melody = [
      [523.25, 0.0, 0.14],
      [659.25, 0.14, 0.14],
      [783.99, 0.28, 0.14],
      [1046.5, 0.44, 0.44],
      [783.99, 0.9, 0.14],
      [1046.5, 1.06, 0.58],
    ];
    for (const [freq, start, dur] of melody) {
      const now = ctx.currentTime + start;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
  }
}

export const sound = new SoundManager();
