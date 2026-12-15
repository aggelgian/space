// Main Layered 2D Adventure Engine for «Σούπερ Κάπταιν Νίκος»
import { GameStore } from './state.js';
import { sound } from './audio.js';
import { CHARACTERS, ITEMS, POWERS, STICKERS } from './icons.js';
import { SCENES, PLANET_MAP, findCombination } from './scenes.js';
import { renderHeroNikosSprite } from './sprites.js';
import { BridgeShaderLayer } from './bridgeFx.js';
import { SceneShaderEngine } from './sceneFx.js';
import {
  renderWirePuzzle,
  renderStarMapPuzzle,
  renderSuitCustomizer,
  renderFootprintsPuzzle,
  renderFossilPuzzle,
  renderXylophonePuzzle,
  renderConstellationPuzzle,
  renderMusicLockPuzzle,
  renderTargetPracticePuzzle,
  renderBalanceScalePuzzle,
  renderRoverPuzzle,
  renderLaserPuzzle,
  renderJokeDuelPuzzle,
} from './puzzles.js';

class FxEngine {
  constructor(canvas, getState) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.bridgeFx = new BridgeShaderLayer();
    this.sceneFx = new SceneShaderEngine();
    this.confetti = [];
    this.stars = [];
    this.shootingStars = [];
    this.ripples = [];
    this.victoryMode = false;
    this._lastFirework = 0;
    this._resize();
    window.addEventListener('resize', () => this._resize());
    this._seedStars();
    this._loop(0);
  }

  spawnTapRipple(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.ripples.push({
      x: clientX - rect.left,
      y: clientY - rect.top,
      r: 8,
      life: 1,
    });
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.floor(rect.width));
    this.canvas.height = Math.max(1, Math.floor(rect.height));
  }

  _seedStars() {
    this.stars = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 1.2 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
    }));
  }

  spawnShootingStar() {
    this.shootingStars.push({
      x: Math.random() * this.canvas.width * 0.6 + this.canvas.width * 0.1,
      y: Math.random() * this.canvas.height * 0.25 + 20,
      vx: 9 + Math.random() * 6,
      vy: 3 + Math.random() * 3,
      life: 1,
    });
  }

  spawnConfetti(count = 40, originX = null, originY = null) {
    const palette = ['#FACC15', '#38BDF8', '#FF4D6D', '#4ADE80', '#C084FC', '#FFFFFF'];
    const cx = originX ?? this.canvas.width * 0.5;
    const cy = originY ?? this.canvas.height * 0.42;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 8;
      this.confetti.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 7,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1,
      });
    }
  }

  setVictoryMode(enabled) {
    this.victoryMode = enabled;
    if (enabled) this.spawnConfetti(80);
  }

  _loop(ts) {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Real-time Per-Scene 60fps Shaders, Volumetric Lighting & Particles!
    const st = this.getState ? this.getState() : null;
    if (st && st.currentScene === 'bridge') {
      this.bridgeFx.render(ctx, canvas.width, canvas.height, ts, st.flags || {});
    } else if (st && st.currentScene) {
      this.sceneFx.render(st.currentScene, ctx, canvas.width, canvas.height, ts, st.flags || {});
    }

    for (const s of this.stars) {
      s.phase += s.speed;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.fillStyle = `rgba(255, 250, 210, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.x += st.vx; st.y += st.vy; st.life -= 0.025;
      if (st.life <= 0) { this.shootingStars.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(254, 240, 138, ${st.life})`;
      ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 5, st.y - st.vy * 5);
      ctx.stroke();
    }

    if (this.victoryMode && ts - this._lastFirework > 1100) {
      this._lastFirework = ts;
      this.spawnConfetti(34, canvas.width * (0.18 + Math.random() * 0.64), canvas.height * (0.14 + Math.random() * 0.32));
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.rot += p.vrot; p.life -= 0.012;
      if (p.life <= 0 || p.y > canvas.height + 30) { this.confetti.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.4);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      ctx.restore();
    }

    // Touch tap ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 2.8;
      rp.life -= 0.055;
      if (rp.life <= 0) { this.ripples.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${rp.life * 0.85})`;
      ctx.lineWidth = 3 * rp.life;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    requestAnimationFrame((t) => this._loop(t));
  }
}

class SpaceGameApp {
  constructor() {
    this.store = new GameStore();
    this.fx = new FxEngine(document.getElementById('fx-canvas'), () => this.store.state);
    this.stageFrame = document.getElementById('stage-frame');

    this.stageFrame.addEventListener('pointerdown', (e) => {
      this.fx.spawnTapRipple(e.clientX, e.clientY);
    });

    this.selected = null;
    this.dialogueQueue = [];
    this.dialogueOnDone = null;
    this.activeModalCleanup = null;
    this.toastTimer = null;
    this.shownIntroFor = new Set();

    this.el = {
      sceneBg: document.getElementById('scene-bg'),
      sceneOverlays: document.getElementById('scene-overlays'),
      hotspotLayer: document.getElementById('hotspot-layer'),
      topBar: document.getElementById('top-bar'),
      locationIcon: document.getElementById('location-icon'),
      locationTitle: document.getElementById('location-title'),
      btnStickers: document.getElementById('btn-stickers'),
      stickerCount: document.getElementById('sticker-count'),
      btnSparkle: document.getElementById('btn-sparkle'),
      btnMap: document.getElementById('btn-map'),
      btnMusic: document.getElementById('btn-music'),
      btnAudio: document.getElementById('btn-audio'),
      volumeSlider: document.getElementById('volume-slider'),
      btnFullscreen: document.getElementById('btn-fullscreen'),
      btnTitleFullscreen: document.getElementById('btn-title-fullscreen'),
      btnHome: document.getElementById('btn-home'),
      titleOverlay: document.getElementById('title-overlay'),
      btnContinue: document.getElementById('btn-continue'),
      btnPlay: document.getElementById('btn-play'),
      btnNewGame: document.getElementById('btn-new-game'),
      victoryOverlay: document.getElementById('victory-overlay'),
      btnVictoryStickers: document.getElementById('btn-victory-stickers'),
      btnVictoryExplore: document.getElementById('btn-victory-explore'),
      btnVictoryReplay: document.getElementById('btn-victory-replay'),
      choiceTray: document.getElementById('choice-tray'),
      dialogueBox: document.getElementById('dialogue-box'),
      dialoguePortrait: document.getElementById('dialogue-portrait'),
      dialogueSpeaker: document.getElementById('dialogue-speaker'),
      dialogueText: document.getElementById('dialogue-text'),
      rewardToast: document.getElementById('reward-toast'),
      rewardToastIcon: document.getElementById('reward-toast-icon'),
      rewardToastKicker: document.getElementById('reward-toast-kicker'),
      rewardToastTitle: document.getElementById('reward-toast-title'),
      bottomHud: document.getElementById('bottom-hud'),
      btnRexy: document.getElementById('btn-rexy'),
      inventorySlots: document.getElementById('inventory-slots'),
      powerSlots: document.getElementById('power-slots'),
      selectedPill: document.getElementById('selected-pill'),
      selectedPillIcon: document.getElementById('selected-pill-icon'),
      selectedPillText: document.getElementById('selected-pill-text'),
      selectedPillCancel: document.getElementById('selected-pill-cancel'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalBody: document.getElementById('modal-body'),
      modalClose: document.getElementById('modal-close'),
      wardrobeScreen: document.getElementById('wardrobe-screen'),
      curtain: document.getElementById('scene-curtain'),
    };

    this._bindEvents();
    this._syncAudioSettings();
    this._syncFullscreenButtons();
    this.store.subscribe(() => this.render());
    this.render();
  }

  _bindEvents() {
    this.el.btnPlay.addEventListener('click', () => { sound.playPickup(); this.goToScene('bridge'); });
    this.el.btnContinue.addEventListener('click', () => { sound.playPickup(); this.goToScene(this.store.state.lastPlayedScene || 'bridge'); });
    this.el.btnNewGame.addEventListener('click', () => {
      sound.playTap(); this.shownIntroFor.clear(); this.clearSelection(); this.store.reset(); this.goToScene('bridge');
    });
    this.el.btnVictoryReplay.addEventListener('click', () => {
      sound.playPickup(); this.shownIntroFor.clear(); this.clearSelection(); this.store.reset(); this.goToScene('bridge');
    });
    this.el.btnVictoryExplore.addEventListener('click', () => { sound.playTap(); this.openGalaxyMap(); });
    this.el.btnVictoryStickers.addEventListener('click', () => { sound.playTap(); this.openStickerAlbum(); });
    this.el.btnStickers.addEventListener('click', () => { sound.playTap(); this.openStickerAlbum(); });
    this.el.btnHome.addEventListener('click', () => { sound.playTap(); this.closeDialogue(); this.goToScene('title'); });

    this.el.btnMusic.addEventListener('click', () => {
      const next = this.store.toggleSetting('musicEnabled');
      this._syncAudioSettings();
      if (this.store.state.settings.soundEnabled) sound.playTap();
    });

    this.el.btnAudio.addEventListener('click', () => {
      const currentVol = typeof this.store.state.settings.volume === 'number'
        ? this.store.state.settings.volume
        : 0.85;
      const isMuted = !this.store.state.settings.soundEnabled || currentVol <= 0;
      const next = isMuted;
      this.store.state.settings.soundEnabled = next;
      this.store.state.settings.voiceEnabled = next;
      if (next && currentVol <= 0) {
        this.store.state.settings.volume = 0.85;
      }
      this.store.save();
      this._syncAudioSettings();
      if (next) sound.playTap();
    });

    this.el.volumeSlider.addEventListener('input', (e) => {
      const vol = Number(e.target.value) / 100;
      const wasEnabled = this.store.state.settings.soundEnabled;
      const enabled = vol > 0;
      this.store.state.settings.volume = vol;
      this.store.state.settings.soundEnabled = enabled;
      this.store.state.settings.voiceEnabled = enabled;
      this.store.save();
      if (enabled !== wasEnabled) {
        this._syncAudioSettings();
      } else {
        sound.setVolume(vol);
        const pct = Math.round(vol * 100);
        this.el.volumeSlider.style.setProperty('--vol-pct', `${pct}%`);
        const emoji = vol <= 0 ? '🔇' : vol < 0.45 ? '🔉' : '🔊';
        this.el.btnAudio.querySelector('.btn-emoji').textContent = emoji;
      }
    });

    this.el.volumeSlider.addEventListener('change', () => {
      if (this.store.state.settings.soundEnabled && this.store.state.settings.volume > 0) {
        sound.playTap();
      }
    });

    this.el.btnSparkle.addEventListener('click', () => { sound.playTap(); this.store.toggleSetting('sparkleHints'); });
    this.el.btnMap.addEventListener('click', () => { sound.playTap(); this.openGalaxyMap(); });
    this.el.btnFullscreen.addEventListener('click', () => { sound.playTap(); this.toggleFullscreen(); });
    this.el.btnTitleFullscreen.addEventListener('click', () => { sound.playTap(); this.toggleFullscreen(); });

    const onFsChange = () => this._syncFullscreenButtons();
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this._isFullscreen()) {
          this._exitFullscreen();
        } else if (!this.el.modalBackdrop.classList.contains('hidden')) {
          this.closeModal();
        }
      }
    });
    this.el.btnRexy.addEventListener('click', () => {
      sound.playBoing();
      const scene = SCENES[this.store.state.currentScene];
      if (scene && typeof scene.getHint === 'function') {
        this.say([{ speaker: 'rexy', text: scene.getHint(this.store) }]);
      }
    });

    this.el.dialogueBox.addEventListener('click', () => {
      if (!this.el.choiceTray.classList.contains('hidden')) return;
      sound.playTap();
      this._advanceDialogue();
    });

    this.el.selectedPillCancel.addEventListener('click', () => { sound.playTap(); this.clearSelection(); });
    this.el.modalClose.addEventListener('click', () => { sound.playTap(); this.closeModal(); });
  }

  _supportsNativeFullscreen() {
    return Boolean(
      document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      document.documentElement.requestFullscreen ||
      document.documentElement.webkitRequestFullscreen
    );
  }

  _isIOS() {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }

  _isStandalone() {
    return Boolean(
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  _isFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  _exitFullscreen() {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) {
      Promise.resolve(exit.call(document)).catch(() => {});
    }
  }

  toggleFullscreen() {
    if (this._supportsNativeFullscreen()) {
      if (this._isFullscreen()) {
        this._exitFullscreen();
      } else {
        const el = document.documentElement;
        const req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (req) {
          Promise.resolve(req.call(el)).catch(() => {
            if (this._isIOS()) this.openIosFullscreenModal();
          });
        }
      }
      return;
    }

    // iPhone Safari / Chrome on iOS don't support Fullscreen API: open helpful guide + Compact HUD toggle
    this.openIosFullscreenModal();
  }

  openIosFullscreenModal() {
    this.closeDialogue();
    this.closeModal();
    const standalone = this._isStandalone();
    const compact = Boolean(this.store.state.settings.compactHud);

    this.el.modalTitle.textContent = '📱 Πλήρης Οθόνη στο iPhone';
    this.el.modalBody.innerHTML = `
      <div class="ios-fs-guide">
        ${
          standalone
            ? `<p>Είσαι ήδη σε λειτουργία πλήρους οθόνης! 🎉</p>`
            : `<p>Το iOS δεν επιτρέπει πλήρη οθόνη μέσα από τον browser, αλλά μπορείς να το ανοίξεις <strong>100% πλήρη οθόνη</strong> χωρίς μπάρες:</p>
               <div class="ios-fs-steps">
                 <div>1️⃣ Πάτα το κουμπί <strong>Κοινοποίηση (⬆️)</strong> στη μπάρα του browser.</div>
                 <div>2️⃣ Επίλεξε <strong>«Προσθήκη στην Οθόνη Αφετηρίας»</strong> (Add to Home Screen).</div>
                 <div>3️⃣ Άνοιξε το εικονίδιο <strong>Κάπταιν Νίκος</strong> από την αρχική σου οθόνη!</div>
               </div>`
        }
        <div class="ios-fs-actions">
          <button id="btn-toggle-compact-hud" class="comic-cta ${compact ? 'primary' : 'secondary'}">
            ${compact ? '✅ Μικρό HUD: Ενεργό' : '🔍 Ενεργοποίηση Μικρού HUD'}
          </button>
        </div>
      </div>
    `;

    const compactBtn = this.el.modalBody.querySelector('#btn-toggle-compact-hud');
    compactBtn?.addEventListener('click', () => {
      sound.playTap();
      this.store.toggleSetting('compactHud');
      this._syncFullscreenButtons();
      this.openIosFullscreenModal();
    });

    this.el.modalBackdrop.classList.remove('hidden');
  }

  _syncFullscreenButtons() {
    const compact = Boolean(this.store.state.settings.compactHud);
    document.body.classList.toggle('compact-hud', compact);

    const nativeSupported = this._supportsNativeFullscreen();
    const showButton = nativeSupported || this._isIOS();
    const active = nativeSupported ? this._isFullscreen() : compact;

    const enterIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
    const exitIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/></svg>`;

    for (const btn of [this.el.btnFullscreen, this.el.btnTitleFullscreen]) {
      if (!btn) continue;
      btn.classList.toggle('hidden', !showButton);
      btn.classList.toggle('active', active);
      btn.style.color = active ? 'var(--ink)' : '#ffffff';
      btn.title = nativeSupported
        ? (active ? 'Έξοδος από Πλήρη Οθόνη (Esc)' : 'Πλήρης Οθόνη')
        : 'Πλήρης Οθόνη / Μικρό HUD (iPhone)';
      btn.setAttribute('aria-label', btn.title);
      btn.innerHTML = (nativeSupported && active) ? exitIcon : enterIcon;
    }
  }

  _syncAudioSettings() {
    const { soundEnabled, voiceEnabled } = this.store.state.settings;
    const musicEnabled = this.store.state.settings.musicEnabled !== false;
    const volume = typeof this.store.state.settings.volume === 'number'
      ? this.store.state.settings.volume
      : 0.85;
    sound.setEnabled({ soundEnabled, voiceEnabled, musicEnabled, volume });
    const effective = soundEnabled ? volume : 0;
    const pct = Math.round(effective * 100);
    this.el.volumeSlider.value = String(pct);
    this.el.volumeSlider.style.setProperty('--vol-pct', `${pct}%`);
    const emoji = effective <= 0 ? '🔇' : effective < 0.45 ? '🔉' : '🔊';
    this.el.btnAudio.querySelector('.btn-emoji').textContent = emoji;

    if (this.el.btnMusic) {
      this.el.btnMusic.classList.toggle('music-off', !musicEnabled);
      this.el.btnMusic.title = musicEnabled
        ? 'Μουσική: Ενεργή (πάτα για απενεργοποίηση)'
        : 'Μουσική: Κλειστή (πάτα για ενεργοποίηση)';
      this.el.btnMusic.setAttribute('aria-pressed', String(musicEnabled));
    }
  }

  goToScene(sceneId) {
    this.closeModal();
    this.closeDialogue();
    this.clearSelection();
    this.el.curtain.classList.add('active');

    setTimeout(() => {
      this.store.setScene(sceneId);
      this.fx.setVictoryMode(sceneId === 'victory');
      if (sceneId === 'victory') sound.playFanfare();
      setTimeout(() => {
        this.el.curtain.classList.remove('active');
        const scene = SCENES[sceneId];
        if (scene?.introDialogue && !this.shownIntroFor.has(sceneId)) {
          this.shownIntroFor.add(sceneId);
          this.say(scene.introDialogue);
        }
      }, 240);
    }, 260);
  }

  // ---- Dialogue + Monkey Island Multiple-Choice Trees ----
  say(lines, onDone = null) {
    this.el.choiceTray.classList.add('hidden');
    this.el.choiceTray.innerHTML = '';
    if (!lines || !lines.length) {
      if (onDone) onDone();
      return;
    }
    this.dialogueQueue = [...lines];
    this.dialogueOnDone = onDone;
    this._showCurrentDialogue();
  }

  askChoice(speaker, promptText, choices) {
    this.dialogueQueue = [{ speaker, text: promptText }];
    this.dialogueOnDone = null;
    this._showCurrentDialogue();

    const tray = this.el.choiceTray;
    tray.innerHTML = '';
    choices.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        sound.playPickup();
        tray.classList.add('hidden');
        tray.innerHTML = '';
        if (typeof c.onPick === 'function') c.onPick();
        this.say(c.reply || []);
      });
      tray.appendChild(btn);
    });
    tray.classList.remove('hidden');
  }

  _showCurrentDialogue() {
    const line = this.dialogueQueue[0];
    if (!line) { this.closeDialogue(); return; }
    const char = CHARACTERS[line.speaker] || CHARACTERS.nikos;
    this.el.dialoguePortrait.src = char.portrait;
    this.el.dialoguePortrait.alt = char.name;
    this.el.dialogueSpeaker.textContent = char.name;
    this.el.dialogueText.textContent = line.text;
    this.el.dialogueBox.classList.remove('hidden');
    sound.speak(line.text, line.speaker);
  }

  _advanceDialogue() {
    this.dialogueQueue.shift();
    if (this.dialogueQueue.length > 0) {
      this._showCurrentDialogue();
    } else {
      const cb = this.dialogueOnDone;
      this.closeDialogue();
      if (cb) cb();
    }
  }

  closeDialogue() {
    sound.stopSpeech();
    this.dialogueQueue = [];
    this.dialogueOnDone = null;
    this.el.dialogueBox.classList.add('hidden');
    this.el.choiceTray.classList.add('hidden');
    this.el.choiceTray.innerHTML = '';
  }

  // ---- Game Juice Helpers (Shake, Cheer, Fly-to-Backpack, Warp Launch) ----
  shakeStage(heavy = false) {
    this.stageFrame.classList.remove('stage-shake', 'stage-shake-heavy');
    void this.stageFrame.offsetWidth;
    this.stageFrame.classList.add(heavy ? 'stage-shake-heavy' : 'stage-shake');
    setTimeout(() => this.stageFrame.classList.remove('stage-shake', 'stage-shake-heavy'), 700);
  }

  cheerCharacters() {
    this.el.sceneOverlays.querySelectorAll('.hero-actor').forEach((el) => {
      el.classList.remove('cheer-jump');
      void el.offsetWidth;
      el.classList.add('cheer-jump');
    });
  }

  flyToBackpack(fromXPercent, fromYPercent, html) {
    const flyer = document.createElement('div');
    flyer.className = 'flying-pickup';
    flyer.style.left = `${fromXPercent}%`;
    flyer.style.top = `${fromYPercent}%`;
    flyer.innerHTML = html;
    this.stageFrame.appendChild(flyer);
    requestAnimationFrame(() => {
      flyer.style.left = '24%';
      flyer.style.top = '91%';
      flyer.style.transform = 'translate(-50%, -50%) scale(0.38) rotate(360deg)';
      flyer.style.opacity = '0.2';
    });
    setTimeout(() => {
      flyer.remove();
      const dock = document.querySelector('.inventory-dock');
      if (dock) {
        dock.classList.remove('dock-bounce');
        void dock.offsetWidth;
        dock.classList.add('dock-bounce');
      }
    }, 640);
  }

  startLaunchWarp(onDone) {
    this.fx.bridgeFx.startLaunchSequence();
    this.shakeStage(true);
    setTimeout(() => {
      this.fx.bridgeFx.stopLaunchSequence();
      if (onDone) onDone();
    }, 1150);
  }

  // ---- Rewards, Stickers & Selection ----
  giveItem(itemId) {
    if (this.store.addItem(itemId) && ITEMS[itemId]) {
      sound.playPickup();
      this._showToast('ΝΕΟ ΑΝΤΙΚΕΙΜΕΝΟ!', ITEMS[itemId].name, ITEMS[itemId].svg);
    }
  }

  givePower(powerId) {
    if (this.store.addPower(powerId) && POWERS[powerId]) {
      sound.playSuccess();
      this._showToast('ΝΕΑ ΥΠΕΡΔΥΝΑΜΗ!', POWERS[powerId].name, POWERS[powerId].svg);
    }
  }

  collectSticker(stickerId) {
    const st = STICKERS.find((s) => s.id === stickerId);
    if (!st) return;
    if (this.store.addSticker(stickerId)) {
      sound.playSuccess();
      this.fx.spawnConfetti(35);
      this._showToast('ΚΡΥΜΜΕΝΟ ΑΥΤΟΚΟΛΛΗΤΟ! ⭐', st.name, `<div style="font-size:38px;line-height:48px;text-align:center">${st.emoji}</div>`);
    }
  }

  _showToast(kicker, title, iconHtml) {
    clearTimeout(this.toastTimer);
    this.el.rewardToastKicker.textContent = kicker;
    this.el.rewardToastTitle.textContent = title;
    this.el.rewardToastIcon.innerHTML = iconHtml;
    this.el.rewardToast.classList.remove('hidden');
    this.toastTimer = setTimeout(() => this.el.rewardToast.classList.add('hidden'), 3200);
  }

  selectThing(kind, id) {
    if (kind === 'item' && this.selected?.kind === 'item' && this.selected.id !== id) {
      const combo = findCombination(this.selected.id, id);
      if (combo) {
        this.store.removeItem(combo.a);
        this.store.removeItem(combo.b);
        this.store.setFlag('smoothieMade', true);
        this.clearSelection();
        this.giveItem(combo.result);
        this.fx.spawnConfetti(35);
        this.say(combo.dialogue);
        return;
      }
    }
    if (this.selected && this.selected.kind === kind && this.selected.id === id) {
      this.clearSelection();
      return;
    }
    sound.playTap();
    this.selected = { kind, id };
    const meta = kind === 'item' ? ITEMS[id] : POWERS[id];
    this.el.selectedPillIcon.innerHTML = meta.svg;
    this.el.selectedPillText.textContent = `${meta.name} — Πάτα πού να το χρησιμοποιήσεις!`;
    this.el.selectedPill.classList.remove('hidden');
    this._renderHud();
  }

  clearSelection() {
    this.selected = null;
    this.el.selectedPill.classList.add('hidden');
    this._renderHud();
  }

  // ---- Modals ----
  openPuzzle(type, title, onSolved) {
    this.closeDialogue();
    this.clearSelection();
    this.el.modalTitle.textContent = title;
    this.el.modalBody.innerHTML = '';
    this.el.modalBackdrop.classList.remove('hidden');

    const done = () => { this.closeModal(); onSolved(); };
    const body = this.el.modalBody;

    const map = {
      wires: () => renderWirePuzzle(body, done),
      starmap: () => renderStarMapPuzzle(body, done),
      suit: () => renderSuitCustomizer(body, this.store, done),
      footprints: () => renderFootprintsPuzzle(body, done),
      fossil: () => renderFossilPuzzle(body, done),
      xylophone: () => renderXylophonePuzzle(body, done),
      constellation: () => renderConstellationPuzzle(body, done),
      music: () => { this.activeModalCleanup = renderMusicLockPuzzle(body, done); },
      targets: () => renderTargetPracticePuzzle(body, done),
      scale: () => renderBalanceScalePuzzle(body, done),
      rover: () => renderRoverPuzzle(body, done),
      laser: () => renderLaserPuzzle(body, done),
      jokeduel: () => renderJokeDuelPuzzle(body, done),
    };
    if (map[type]) map[type]();
  }

  openGalaxyMap() {
    this.closeDialogue();
    this.el.modalTitle.textContent = '🗺️ Χάρτης του Γαλαξία';
    const grid = document.createElement('div');
    grid.className = 'map-grid';

    PLANET_MAP.forEach((p) => {
      const unlocked = this.store.state.unlockedScenes.includes(p.id);
      const isCurrent = this.store.state.currentScene === p.id;
      const btn = document.createElement('button');
      btn.className = `map-planet-btn${isCurrent ? ' current' : ''}${unlocked ? '' : ' locked'}`;
      btn.innerHTML = `
        <span class="map-planet-icon">${unlocked ? p.icon : '🔒'}</span>
        <div>
          <div class="map-planet-name">${p.shortTitle}</div>
          <div class="map-planet-sub">${isCurrent ? 'Είσαι εδώ!' : unlocked ? 'Πάτα για ταξίδι!' : 'Κλειδωμένο'}</div>
        </div>
      `;
      if (unlocked && !isCurrent) {
        btn.addEventListener('click', () => { sound.playRocketLaunch(); this.goToScene(p.id); });
      }
      grid.appendChild(btn);
    });

    this.el.modalBody.innerHTML = '';
    this.el.modalBody.appendChild(grid);
    this.el.modalBackdrop.classList.remove('hidden');
  }

  openStickerAlbum() {
    this.closeDialogue();
    this.el.modalTitle.textContent = `⭐ Άλμπουμ Αυτοκόλλητων (${this.store.state.stickers.length}/10)`;
    const grid = document.createElement('div');
    grid.className = 'sticker-grid';

    STICKERS.forEach((s) => {
      const found = this.store.hasSticker(s.id);
      const card = document.createElement('div');
      card.className = `sticker-card${found ? ' found' : ''}`;
      card.innerHTML = `
        <div class="sticker-big">${found ? s.emoji : '❓'}</div>
        <div class="sticker-name">${found ? s.name : 'Κρυμμένο!'}</div>
      `;
      grid.appendChild(card);
    });

    this.el.modalBody.innerHTML = '';
    this.el.modalBody.appendChild(grid);
    this.el.modalBackdrop.classList.remove('hidden');
  }

  openWardrobe(onDone) {
    this.closeDialogue();
    this.closeModal();
    this.clearSelection();

    const outfits = [
      { id: 'classic', name: 'Παλαδίνος Αστραπής', sub: 'Χρυσά Φτερά & Κόκκινη Κάπα' },
      { id: 'dino',    name: 'Δεινο-Κυνηγός',      sub: 'Πανοπλία Τρικεράτωπα & Χρυσή Κάπα' },
      { id: 'star',    name: 'Μάγος του Γαλαξία',  sub: 'Φεγγάρια Κρυστάλλου & Γαλάζια Κάπα' },
      { id: 'rocket',  name: 'Πυραυλο-Ιππότης',    sub: 'Φτερά Πυραύλων & Μπλε Κάπα' },
    ];
    const auras = [
      { hex: '#EF4444', name: 'Κόκκινη' },
      { hex: '#FACC15', name: 'Χρυσή' },
      { hex: '#22D3EE', name: 'Γαλάζια' },
      { hex: '#4ADE80', name: 'Πράσινη' },
      { hex: '#C084FC', name: 'Μωβ' },
    ];
    const emblems = [
      { id: 'bolt',   label: '⚡ Κεραυνός' },
      { id: 'dino',   label: '🦖 Δεινόσαυρος' },
      { id: 'star',   label: '⭐ Αστέρι' },
      { id: 'rocket', label: '🚀 Πύραυλος' },
    ];

    const screen = this.el.wardrobeScreen;
    const renderWardrobe = () => {
      const suit = this.store.state.heroSuit;
      screen.innerHTML = `
        <div class="wardrobe-top">
          <div class="wardrobe-title">🦸 Στούντιο Σούπερ Στολής του Νίκου</div>
          <button id="wardrobe-back" class="comic-icon-btn" title="Πίσω">✕</button>
        </div>
        <div class="wardrobe-main">
          <div class="wardrobe-stage">
            <div class="wardrobe-spotlight" style="--aura:${suit.capeColor}"></div>
            <div class="wardrobe-hero-preview float-slow">${renderHeroNikosSprite(suit)}</div>
            <div class="wardrobe-pedestal"></div>
          </div>
          <div class="wardrobe-panel">
            <div class="wardrobe-section-label">1. Διάλεξε Σούπερ Στολή:</div>
            <div class="outfit-grid">
              ${outfits
                .map(
                  (o) => `
                <button class="outfit-card${suit.outfit === o.id ? ' active' : ''}" data-outfit="${o.id}">
                  <img src="assets/nikos-${o.id}-${suit.emblem || 'bolt'}.png" alt="${o.name}" class="outfit-thumb" />
                  <div class="outfit-meta">
                    <div class="outfit-name">${o.name}</div>
                    <div class="outfit-sub">${o.sub}</div>
                  </div>
                </button>`
                )
                .join('')}
            </div>

            <div class="wardrobe-row">
              <div class="wardrobe-section-label">2. Χρώμα Σούπερ Λάμψης:</div>
              <div class="suit-swatches">
                ${auras
                  .map(
                    (a) => `<button class="swatch-btn${suit.capeColor === a.hex ? ' active' : ''}" data-aura="${a.hex}" style="background:${a.hex}" title="${a.name}"></button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="wardrobe-row">
              <div class="wardrobe-section-label">3. Σήμα στο Στήθος:</div>
              <div class="suit-swatches">
                ${emblems
                  .map(
                    (e) => `<button class="emblem-btn${suit.emblem === e.id ? ' active' : ''}" data-emblem="${e.id}"><img src="assets/emblem-${e.id}.png" class="emblem-mini" alt="" /> ${e.label.replace(/^[^ ]+ /, '')}</button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="wardrobe-footer">
              <button id="wardrobe-confirm" class="comic-cta primary">🦸 ΦΟΡΕΣΕ ΤΗ ΣΤΟΛΗ!</button>
            </div>
          </div>
        </div>
      `;

      screen.querySelector('#wardrobe-back').addEventListener('click', () => {
        sound.playTap();
        screen.classList.add('hidden');
      });
      screen.querySelectorAll('[data-outfit]').forEach((b) =>
        b.addEventListener('click', () => {
          sound.playPickup();
          this.store.setHeroSuit({ outfit: b.dataset.outfit });
          renderWardrobe();
        })
      );
      screen.querySelectorAll('[data-aura]').forEach((b) =>
        b.addEventListener('click', () => {
          sound.playTap();
          this.store.setHeroSuit({ capeColor: b.dataset.aura });
          renderWardrobe();
        })
      );
      screen.querySelectorAll('[data-emblem]').forEach((b) =>
        b.addEventListener('click', () => {
          sound.playTap();
          this.store.setHeroSuit({ emblem: b.dataset.emblem });
          renderWardrobe();
        })
      );
      screen.querySelector('#wardrobe-confirm').addEventListener('click', () => {
        sound.playSuccess();
        screen.classList.add('hidden');
        if (onDone) onDone();
      });
    };

    renderWardrobe();
    screen.classList.remove('hidden');
  }

  closeModal() {
    if (typeof this.activeModalCleanup === 'function') {
      this.activeModalCleanup();
      this.activeModalCleanup = null;
    }
    this.el.modalBackdrop.classList.add('hidden');
    this.el.modalBody.innerHTML = '';
  }

  // ---- Render Layered Stage ----
  render() {
    const state = this.store.state;
    const scene = SCENES[state.currentScene] || SCENES.title;
    const bgUrl = typeof scene.getBg === 'function' ? scene.getBg(this.store) : scene.bg;
    this.el.sceneBg.style.backgroundImage = `url('${bgUrl}')`;

    const isTitle = scene.id === 'title';
    const isVictory = scene.id === 'victory';
    const isPlaying = !isTitle && !isVictory;

    this.el.titleOverlay.classList.toggle('hidden', !isTitle);
    this.el.victoryOverlay.classList.toggle('hidden', !isVictory);
    this.el.topBar.classList.toggle('hidden', !isPlaying);
    this.el.bottomHud.classList.toggle('hidden', !isPlaying);

    if (isTitle) {
      const hasProgress = state.started && state.lastPlayedScene;
      this.el.btnContinue.classList.toggle('hidden', !hasProgress);
      this.el.btnPlay.classList.toggle('hidden', hasProgress);
      this.el.btnNewGame.classList.toggle('hidden', !hasProgress);
    }

    if (isPlaying) {
      this.el.locationIcon.textContent = scene.icon;
      this.el.locationTitle.textContent = scene.title;
      this.el.stickerCount.textContent = `${state.stickers.length}/10`;
      this.el.btnSparkle.classList.toggle('active', state.settings.sparkleHints);
    }

    this._renderEntities(scene);
    this._renderHotspots(scene);
    this._renderHud();
  }

  _renderEntities(scene) {
    const o = this.el.sceneOverlays;
    o.innerHTML = '';
    if (typeof scene.entities !== 'function') return;

    const list = scene.entities(this.store) || [];
    for (const ent of list) {
      if (ent.stamp) {
        const div = document.createElement('div');
        div.className = 'scene-check-stamp';
        div.style.left = `${ent.x}%`;
        div.style.top = `${ent.y}%`;
        div.textContent = ent.stamp;
        o.appendChild(div);
      } else {
        const div = document.createElement('div');
        div.className = `scene-entity ${ent.cls || ''}`;
        div.style.left = `${ent.x}%`;
        div.style.top = `${ent.y}%`;
        div.style.width = `${ent.w}%`;
        div.style.height = `${ent.h}%`;
        div.innerHTML = ent.html || '';
        o.appendChild(div);
      }
    }
  }

  _renderHotspots(scene) {
    const layer = this.el.hotspotLayer;
    layer.innerHTML = '';

    // Hidden Space Sticker hotspot (if not collected yet!)
    if (scene.sticker && !this.store.hasSticker(scene.sticker.id)) {
      const stBtn = document.createElement('button');
      stBtn.className = 'hidden-sticker-btn';
      stBtn.style.left = `${scene.sticker.x}%`;
      stBtn.style.top = `${scene.sticker.y}%`;
      stBtn.setAttribute('aria-label', scene.sticker.label);
      stBtn.title = scene.sticker.label;
      stBtn.textContent = scene.sticker.emoji;
      stBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.collectSticker(scene.sticker.id);
      });
      layer.appendChild(stBtn);
    }

    if (!scene.hotspots || !scene.hotspots.length) return;

    const showHints = this.store.state.settings.sparkleHints;
    const actionCtx = {
      store: this.store,
      sound,
      fx: this.fx,
      say: (lines, cb) => this.say(lines, cb),
      askChoice: (sp, prompt, choices) => this.askChoice(sp, prompt, choices),
      giveItem: (id) => this.giveItem(id),
      givePower: (id) => this.givePower(id),
      clearSelection: () => this.clearSelection(),
      openPuzzle: (type, title, cb) => this.openPuzzle(type, title, cb),
      openWardrobe: (cb) => this.openWardrobe(cb),
      goToScene: (id) => this.goToScene(id),
      shakeStage: (heavy) => this.shakeStage(heavy),
      cheerCharacters: () => this.cheerCharacters(),
      flyToBackpack: (x, y, html) => this.flyToBackpack(x, y, html),
      startLaunchWarp: (cb) => this.startLaunchWarp(cb),
    };

    for (const hs of scene.hotspots) {
      const btn = document.createElement('button');
      const pending = typeof hs.isPending === 'function' ? hs.isPending(this.store) : false;
      btn.className = 'hotspot' + (showHints && pending ? ' hint-sparkle' : '');
      btn.style.left = `${hs.x}%`;
      btn.style.top = `${hs.y}%`;
      btn.style.width = `${hs.w}%`;
      btn.style.height = `${hs.h}%`;
      btn.setAttribute('aria-label', hs.label);
      btn.innerHTML = `<span class="hotspot-tag">${hs.label}</span>`;
      btn.addEventListener('click', () => hs.onTap(actionCtx, this.selected));
      layer.appendChild(btn);
    }
  }

  _renderHud() {
    const { inventory, powers } = this.store.state;

    this.el.inventorySlots.innerHTML = '';
    const invCount = Math.max(4, inventory.length);
    for (let i = 0; i < invCount; i++) {
      const id = inventory[i];
      const slot = document.createElement('button');
      if (id && ITEMS[id]) {
        const isSel = this.selected?.kind === 'item' && this.selected.id === id;
        slot.className = `hud-slot${isSel ? ' selected' : ''}`;
        slot.title = ITEMS[id].name;
        slot.setAttribute('aria-label', ITEMS[id].name);
        slot.innerHTML = ITEMS[id].svg;
        slot.addEventListener('click', () => this.selectThing('item', id));
      } else {
        slot.className = 'hud-slot empty';
        slot.disabled = true;
      }
      this.el.inventorySlots.appendChild(slot);
    }

    this.el.powerSlots.innerHTML = '';
    for (const pid of ['strength', 'grapple', 'laser']) {
      const has = powers.includes(pid);
      const slot = document.createElement('button');
      if (has && POWERS[pid]) {
        const isSel = this.selected?.kind === 'power' && this.selected.id === pid;
        slot.className = `hud-slot${isSel ? ' selected' : ''}`;
        slot.title = POWERS[pid].name;
        slot.setAttribute('aria-label', POWERS[pid].name);
        slot.innerHTML = POWERS[pid].svg;
        slot.addEventListener('click', () => this.selectThing('power', pid));
      } else {
        slot.className = 'hud-slot empty';
        slot.disabled = true;
      }
      this.el.powerSlots.appendChild(slot);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__nikosGame = new SpaceGameApp();
});
