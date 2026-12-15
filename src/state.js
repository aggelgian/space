// Local state management for the 10-Scene Layered Space Monkey Island Engine

const STORAGE_KEY = 'nikos_space_adventure_v2';

export function createInitialState() {
  return {
    currentScene: 'title',
    lastPlayedScene: 'bridge',
    started: false,
    unlockedScenes: ['bridge', 'hangar'],
    inventory: [],
    powers: [], // 'strength', 'grapple', 'laser'
    stickers: [], // up to 10 hidden Space Sticker IDs
    heroSuit: {
      outfit: 'classic',    // 'classic' | 'dino' | 'star' | 'rocket'
      capeColor: '#EF4444', // Aura glow color
      emblem: 'bolt',       // 'bolt' | 'star' | 'dino' | 'rocket'
    },
    flags: {
      // Scene 1: Bridge
      pizzaTaken: false,
      batteryFound: false,
      wiresSolved: false,
      batteryInstalled: false,
      starMapSolved: false,
      shipLaunched: false,

      // Scene 2: Ship Hangar & Hero Closet
      suitCustomized: false,
      partAntennaTaken: false,
      partDuckTaken: false,
      partSpeakerTaken: false,
      translatorBuilt: false,

      // Scene 3: Dino-Moon Surface
      bananaTaken: false,
      mushroomTaken: false,
      smoothieMade: false,
      dinoCured: false,
      footprintsSolved: false,
      stegoTalked: false,

      // Scene 4: Crystal Cave
      fossilSolved: false,
      xylophoneSolved: false,
      strengthEarned: false,
      nightlightTaken: false,

      // Scene 5: Superhero Station Hall
      constellationSolved: false,
      musicLockSolved: false,
      robotQuizSolved: false,
      vaultOpened: false,

      // Scene 6: Superhero Vault
      asteroidLifted: false,
      targetPracticeSolved: false,
      gadgetsClaimed: false,

      // Scene 7: Cosmic Space Bazaar
      balanceScaleSolved: false,
      hatTaken: false,
      mustacheTaken: false,
      parrotTaken: false,
      disguiseBuilt: false,
      lookoutFooled: false,

      // Scene 8: Pirate Dock
      chasmCrossed: false,
      roverSolved: false,
      laserPuzzleSolved: false,
      galleonKeyTaken: false,

      // Scene 9: Pirate Galleon Finale
      jokeDuelWon: false,
      pirateEatingPizza: false,
      cageUnlocked: false,
      nightlightGifted: false,
      starRescued: false,
    },
    settings: {
      soundEnabled: true,
      voiceEnabled: true,
      musicEnabled: true,
      volume: 0.85,
      sparkleHints: true,
      compactHud: false,
    },
  };
}

export class GameStore {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      const base = createInitialState();
      return {
        ...base,
        ...parsed,
        heroSuit: { ...base.heroSuit, ...(parsed.heroSuit || {}) },
        flags: { ...base.flags, ...(parsed.flags || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
        powers: Array.isArray(parsed.powers) ? parsed.powers : [],
        stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
        unlockedScenes:
          Array.isArray(parsed.unlockedScenes) && parsed.unlockedScenes.length
            ? parsed.unlockedScenes
            : ['bridge', 'hangar'],
      };
    } catch {
      return createInitialState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore private browsing storage limits
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.save();
    for (const fn of this.listeners) fn(this.state);
  }

  reset() {
    const prevSettings = { ...this.state.settings };
    this.state = createInitialState();
    this.state.settings = prevSettings;
    this.notify();
  }

  setScene(sceneId) {
    this.state.currentScene = sceneId;
    if (sceneId !== 'title') this.state.started = true;
    if (sceneId !== 'title' && sceneId !== 'victory') {
      this.state.lastPlayedScene = sceneId;
    }
    this.notify();
  }

  unlockScene(sceneId) {
    if (!this.state.unlockedScenes.includes(sceneId)) {
      this.state.unlockedScenes.push(sceneId);
      this.notify();
    }
  }

  setFlag(key, value = true) {
    this.state.flags[key] = value;
    this.notify();
  }

  hasFlag(key) {
    return Boolean(this.state.flags[key]);
  }

  setHeroSuit(partial) {
    this.state.heroSuit = { ...this.state.heroSuit, ...partial };
    this.notify();
  }

  addItem(itemId) {
    if (!this.state.inventory.includes(itemId)) {
      this.state.inventory.push(itemId);
      this.notify();
      return true;
    }
    return false;
  }

  removeItem(itemId) {
    const idx = this.state.inventory.indexOf(itemId);
    if (idx !== -1) {
      this.state.inventory.splice(idx, 1);
      this.notify();
      return true;
    }
    return false;
  }

  hasItem(itemId) {
    return this.state.inventory.includes(itemId);
  }

  addPower(powerId) {
    if (!this.state.powers.includes(powerId)) {
      this.state.powers.push(powerId);
      this.notify();
      return true;
    }
    return false;
  }

  hasPower(powerId) {
    return this.state.powers.includes(powerId);
  }

  addSticker(stickerId) {
    if (!this.state.stickers.includes(stickerId)) {
      this.state.stickers.push(stickerId);
      this.notify();
      return true;
    }
    return false;
  }

  hasSticker(stickerId) {
    return this.state.stickers.includes(stickerId);
  }

  toggleSetting(key) {
    this.state.settings[key] = !this.state.settings[key];
    this.notify();
    return this.state.settings[key];
  }

  setSetting(key, value) {
    this.state.settings[key] = value;
    this.save();
  }
}
