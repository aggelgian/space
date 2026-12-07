// Creative, thoughtfully challenging touch-first cartoon mini-puzzles
import { sound } from './audio.js';
import { renderHeroNikosSprite } from './sprites.js';

/**
 * 1. BRIDGE WIRE-CONNECT — Color-Family / Shade Matching (4 pairs!)
 * Dark Blue ↔ Sky Blue (Ciel), Crimson ↔ Coral Pink, Forest Green ↔ Mint, Orange ↔ Sunny Gold
 */
export function renderWirePuzzle(container, onSolved) {
  const pairs = [
    { id: 'blue',   leftLabel: 'Μπλε',     leftHex: '#1D4ED8', rightLabel: 'Γαλάζιο',  rightHex: '#7DD3FC' },
    { id: 'red',    leftLabel: 'Κόκκινο',  leftHex: '#DC2626', rightLabel: 'Ροζ',      rightHex: '#FB7185' },
    { id: 'green',  leftLabel: 'Πράσινο',  leftHex: '#15803D', rightLabel: 'Λαχανί',   rightHex: '#86EFAC' },
    { id: 'orange', leftLabel: 'Πορτοκαλί',leftHex: '#EA580C', rightLabel: 'Κίτρινο',  rightHex: '#FDE047' },
  ];
  const rightOrder = [pairs[2], pairs[0], pairs[3], pairs[1]];
  let selectedLeft = null;
  const connected = new Set();

  container.innerHTML = `
    <p class="puzzle-instructions">Ένωσε κάθε χρώμα αριστερά με το <strong>συγγενικό του ανοιχτό χρώμα</strong> δεξιά! (π.χ. Μπλε → Γαλάζιο)</p>
    <div class="wire-board tall">
      <svg class="wire-svg" viewBox="0 0 600 320" preserveAspectRatio="none"></svg>
      <div class="wire-col wire-left"></div>
      <div class="wire-col wire-right"></div>
    </div>
  `;

  const svg = container.querySelector('.wire-svg');
  const leftCol = container.querySelector('.wire-left');
  const rightCol = container.querySelector('.wire-right');
  const leftBtns = new Map();

  function drawLines() {
    svg.innerHTML = '';
    const leftY = { blue: 40, red: 120, green: 200, orange: 280 };
    const rightY = { green: 40, blue: 120, orange: 200, red: 280 };
    for (const id of connected) {
      const p = pairs.find((x) => x.id === id);
      const d = `M 95 ${leftY[id]} C 260 ${leftY[id]}, 340 ${rightY[id]}, 505 ${rightY[id]}`;
      const gradId = `wg-${id}`;
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      defs.innerHTML = `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${p.leftHex}"/><stop offset="100%" stop-color="${p.rightHex}"/></linearGradient>`;
      svg.appendChild(defs);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.setAttribute('stroke', `url(#${gradId})`);
      path.setAttribute('stroke-width', '14');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('fill', 'none');
      svg.appendChild(path);
    }
  }

  pairs.forEach((p) => {
    const btn = document.createElement('button');
    btn.className = 'wire-plug compact';
    btn.style.setProperty('--plug-color', p.leftHex);
    btn.innerHTML = `<span class="plug-dot"></span><span>${p.leftLabel}</span>`;
    btn.addEventListener('click', () => {
      if (connected.has(p.id)) return;
      sound.playTap();
      leftBtns.forEach((b) => b.classList.remove('active'));
      selectedLeft = p.id;
      btn.classList.add('active');
    });
    leftCol.appendChild(btn);
    leftBtns.set(p.id, btn);
  });

  rightOrder.forEach((p) => {
    const btn = document.createElement('button');
    btn.className = 'wire-plug compact';
    btn.style.setProperty('--plug-color', p.rightHex);
    btn.innerHTML = `<span>${p.rightLabel}</span><span class="plug-dot"></span>`;
    btn.addEventListener('click', () => {
      if (connected.has(p.id)) return;
      if (!selectedLeft) { sound.playBoing(); return; }
      if (selectedLeft === p.id) {
        sound.playPickup();
        connected.add(p.id);
        leftBtns.get(p.id).classList.remove('active');
        leftBtns.get(p.id).classList.add('done');
        btn.classList.add('done');
        selectedLeft = null;
        drawLines();
        if (connected.size === pairs.length) {
          sound.playSuccess();
          setTimeout(() => onSolved(), 600);
        }
      } else {
        sound.playError();
        btn.classList.add('shake');
        setTimeout(() => btn.classList.remove('shake'), 380);
      }
    });
    rightCol.appendChild(btn);
  });
}

/** 2. BRIDGE STAR-MAP RING ALIGNER (Coupled Gear Twist: middle ring also nudges inner ring!) */
export function renderStarMapPuzzle(container, onSolved) {
  const angles = [180, 90, 270];
  let solved = false;

  container.innerHTML = `
    <p class="puzzle-instructions">Γύρισε τους <strong>3 δακτυλίους</strong> μέχρι όλα τα βελάκια να δείχνουν το <strong>⭐ Αστέρι</strong>! <em>(Προσοχή: ο μεσαίος γυρίζει και τον μέσα!)</em></p>
    <div class="starmap-wrap">
      <div class="starmap-target">⭐</div>
      <div class="starmap-rings">
        <div class="starmap-ring r0" style="transform: rotate(180deg)"><span>▲</span></div>
        <div class="starmap-ring r1" style="transform: rotate(90deg)"><span>▲</span></div>
        <div class="starmap-ring r2" style="transform: rotate(270deg)"><span>▲</span></div>
      </div>
      <div class="starmap-btns">
        <button class="comic-cta secondary small" data-idx="0">🔄 Έξω</button>
        <button class="comic-cta secondary small" data-idx="1">🔄 Μεσαίος + Μέσα</button>
        <button class="comic-cta secondary small" data-idx="2">🔄 Μόνο Μέσα</button>
      </div>
    </div>
  `;

  const rings = [0, 1, 2].map((i) => container.querySelector(`.r${i}`));
  function sync() {
    angles.forEach((a, i) => {
      rings[i].style.transform = `rotate(${a}deg)`;
      rings[i].classList.toggle('aligned', a === 0);
    });
  }

  container.querySelectorAll('[data-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (solved) return;
      const idx = Number(btn.dataset.idx);
      angles[idx] = (angles[idx] + 90) % 360;
      if (idx === 1) angles[2] = (angles[2] + 90) % 360;
      sync();
      sound.playNote(idx);
      if (angles.every((a) => a === 0)) {
        solved = true;
        sound.playSuccess();
        setTimeout(() => onSolved(), 650);
      }
    });
  });
}

/** 3. Legacy suit customizer export (now handled by fullscreen Wardrobe Studio) */
export function renderSuitCustomizer(container, store, onDone) {
  container.innerHTML = `<div class="suit-preview">${renderHeroNikosSprite(store.state.heroSuit)}</div>`;
  onDone();
}

/**
 * 4. DINO-MOON FOOTPRINT TRAIL — Size-Sorting Detective!
 * Scrambled visual sizes: tap from SMALLEST to BIGGEST (no numbers or blinking cheats!)
 */
export function renderFootprintsPuzzle(container, onSolved) {
  const footprints = [
    { order: 2, size: 46, label: 'Μεγάλο' },
    { order: 0, size: 22, label: 'Μικρούλι' },
    { order: 3, size: 60, label: 'Τεράστιο' },
    { order: 1, size: 34, label: 'Μεσαίο' },
  ];
  let expected = 0;

  container.innerHTML = `
    <p class="puzzle-instructions">Πάτα τα πατήματα δεινοσαύρου από το <strong>ΠΙΟ ΜΙΚΡΟ</strong> στο <strong>ΠΙΟ ΜΕΓΑΛΟ</strong>!</p>
    <div class="footprint-row">
      ${footprints
        .map(
          (f, i) => `
        <button class="footprint-btn" data-order="${f.order}" data-idx="${i}">
          <span class="fp-emoji" style="font-size:${f.size}px;line-height:1;">🐾</span>
        </button>`
        )
        .join('')}
    </div>
  `;

  container.querySelectorAll('.footprint-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ord = Number(btn.dataset.order);
      if (btn.classList.contains('lit')) return;
      if (ord === expected) {
        sound.playNote(ord);
        btn.classList.add('lit');
        expected++;
        if (expected === footprints.length) {
          sound.playSuccess();
          setTimeout(() => onSolved(), 600);
        }
      } else {
        sound.playError();
        btn.classList.add('shake');
        setTimeout(() => btn.classList.remove('shake'), 360);
      }
    });
  });
}

/**
 * 5. CRYSTAL CAVE T-REX FOSSIL JIGSAW — Real 2-Step Placement!
 * Pick a bone from the shuffled tray, then tap the matching anatomy slot on the T-Rex!
 */
export function renderFossilPuzzle(container, onSolved) {
  const slots = [
    { id: 'head', label: 'Κεφάλι', emoji: '🦖' },
    { id: 'body', label: 'Κορμός', emoji: '🦴' },
    { id: 'legs', label: 'Πόδια',  emoji: '🐾' },
    { id: 'tail', label: 'Ουρά',   emoji: '⚡' },
  ];
  const trayOrder = [slots[2], slots[0], slots[3], slots[1]];
  let picked = null;
  const placed = new Set();

  container.innerHTML = `
    <p class="puzzle-instructions">Πάτα ένα <strong>κομμάτι κάτω</strong> και μετά βάλε το στη <strong>σωστή θέση</strong> του Τυραννόσαυρου πάνω!</p>
    <div class="fossil-board">
      <div class="fossil-preview">
        ${slots.map((s) => `<button class="fossil-slot" data-slot="${s.id}"><small>${s.label}</small><span>?</span></button>`).join('')}
      </div>
      <div class="fossil-tray">
        ${trayOrder.map((p) => `<button class="fossil-piece-btn" data-piece="${p.id}"><span>${p.emoji}</span></button>`).join('')}
      </div>
    </div>
  `;

  const pieceBtns = container.querySelectorAll('.fossil-piece-btn');
  pieceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.piece;
      if (placed.has(id)) return;
      sound.playTap();
      pieceBtns.forEach((b) => b.classList.remove('active'));
      picked = id;
      btn.classList.add('active');
    });
  });

  container.querySelectorAll('.fossil-slot').forEach((slotBtn) => {
    slotBtn.addEventListener('click', () => {
      const sid = slotBtn.dataset.slot;
      if (placed.has(sid)) return;
      if (!picked) { sound.playBoing(); return; }
      if (picked === sid) {
        placed.add(sid);
        const s = slots.find((x) => x.id === sid);
        slotBtn.querySelector('span').textContent = s.emoji;
        slotBtn.classList.add('filled');
        const usedBtn = container.querySelector(`[data-piece="${sid}"]`);
        usedBtn.classList.remove('active');
        usedBtn.classList.add('used');
        picked = null;
        sound.playPickup();
        if (placed.size === slots.length) {
          sound.playSuccess();
          setTimeout(() => onSolved(), 650);
        }
      } else {
        sound.playError();
        slotBtn.classList.add('shake');
        setTimeout(() => slotBtn.classList.remove('shake'), 360);
      }
    });
  });
}

/**
 * 6. CRYSTAL CAVE MUSICAL XYLOPHONE — True Ascending Scale: ΝΤΟ → ΡΕ → ΜΙ → ΦΑ → ΣΟΛ!
 * Crystals are SCRAMBLED visually (no auto-hint!) so Nikos orders the real Greek musical scale!
 */
export function renderXylophonePuzzle(container, onSolved) {
  const scale = [
    { noteIdx: 0, label: 'ΝΤΟ', color: '#FF4D6D', h: 158 },
    { noteIdx: 1, label: 'ΡΕ',  color: '#FB923C', h: 142 },
    { noteIdx: 2, label: 'ΜΙ',  color: '#FACC15', h: 126 },
    { noteIdx: 3, label: 'ΦΑ',  color: '#4ADE80', h: 112 },
    { noteIdx: 4, label: 'ΣΟΛ', color: '#38BDF8', h: 98  },
  ];
  // Scrambled order on screen!
  const visualOrder = [scale[2], scale[0], scale[4], scale[1], scale[3]];
  let expected = 0;

  container.innerHTML = `
    <p class="puzzle-instructions">Παίξε τους <strong>5 μαγικούς κρυστάλλους</strong> στη σωστή μουσική σειρά: <strong>ΝΤΟ → ΡΕ → ΜΙ → ΦΑ → ΣΟΛ</strong>!</p>
    <div class="xylo-row">
      ${visualOrder
        .map(
          (c) => `
        <button class="xylo-bar" data-note="${c.noteIdx}" style="height:${c.h}px; --x-col:${c.color}">
          <span>💎</span>
          <small>${c.label}</small>
        </button>`
        )
        .join('')}
    </div>
    <div class="music-controls" style="margin-top:12px;">
      <button id="xylo-preview" class="comic-cta secondary small">🔊 Άκουσε τη Σκάλα</button>
    </div>
  `;

  container.querySelector('#xylo-preview').addEventListener('click', () => {
    scale.forEach((c, i) => setTimeout(() => sound.playNote(c.noteIdx), i * 320));
  });

  container.querySelectorAll('.xylo-bar').forEach((bar) => {
    bar.addEventListener('click', () => {
      const n = Number(bar.dataset.note);
      sound.playNote(n);
      if (bar.classList.contains('lit')) return;
      if (n === expected) {
        bar.classList.add('lit');
        expected++;
        if (expected === scale.length) {
          sound.playSuccess();
          setTimeout(() => onSolved(), 650);
        }
      } else {
        sound.playError();
        bar.classList.add('shake');
        setTimeout(() => bar.classList.remove('shake'), 360);
      }
    });
  });
}

/**
 * 7. SUPERHERO CONSTELLATION CONNECT — With Decoy Stars & No Blinking Cheat!
 */
export function renderConstellationPuzzle(container, onSolved) {
  const stars = [
    { num: 1, x: 58, y: 14 },
    { num: 2, x: 30, y: 46 },
    { num: 3, x: 52, y: 48 },
    { num: 4, x: 34, y: 84 },
    { num: 5, x: 72, y: 42 },
  ];
  const decoys = [
    { x: 18, y: 24, sym: '✦' },
    { x: 84, y: 20, sym: '✦' },
    { x: 76, y: 78, sym: '✦' },
  ];
  let nextIdx = 0;

  container.innerHTML = `
    <p class="puzzle-instructions">Βρες τα αριθμημένα αστέρια (<strong>1 → 2 → 3 → 4 → 5</strong>) ανάμεσα στα ψεύτικα για τον Κεραυνό!</p>
    <div class="constellation-sky">
      <svg class="constellation-svg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
    </div>
  `;

  const sky = container.querySelector('.constellation-sky');
  const svg = container.querySelector('.constellation-svg');

  function redrawLines() {
    svg.innerHTML = '';
    for (let i = 0; i < nextIdx - 1; i++) {
      const a = stars[i], b = stars[i + 1];
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
      line.setAttribute('stroke', '#FFE66D'); line.setAttribute('stroke-width', '2.6');
      svg.appendChild(line);
    }
    if (nextIdx === stars.length) {
      const a = stars[4], b = stars[0];
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
      line.setAttribute('stroke', '#FFE66D'); line.setAttribute('stroke-width', '2.6');
      svg.appendChild(line);
    }
  }

  decoys.forEach((d) => {
    const btn = document.createElement('button');
    btn.className = 'star-node decoy';
    btn.style.left = `${d.x}%`; btn.style.top = `${d.y}%`;
    btn.innerHTML = `<span>${d.sym}</span>`;
    btn.addEventListener('click', () => {
      sound.playBoing();
      btn.classList.add('shake');
      setTimeout(() => btn.classList.remove('shake'), 360);
    });
    sky.appendChild(btn);
  });

  stars.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.className = 'star-node';
    btn.style.left = `${s.x}%`; btn.style.top = `${s.y}%`;
    btn.innerHTML = `<span>${s.num}</span>`;
    btn.addEventListener('click', () => {
      if (idx < nextIdx) return;
      if (idx === nextIdx) {
        sound.playNote(idx);
        btn.classList.add('lit');
        nextIdx++;
        redrawLines();
        if (nextIdx === stars.length) {
          sound.playSuccess();
          setTimeout(() => onSolved(), 700);
        }
      } else {
        sound.playError();
        btn.classList.add('shake');
        setTimeout(() => btn.classList.remove('shake'), 360);
      }
    });
    sky.appendChild(btn);
  });
}

/** 8. ALIEN MUSIC LOCK (3-note, then 5-note melody!) */
export function renderMusicLockPuzzle(container, onSolved) {
  const pads = [
    { id: 0, color: '#FF4D6D', emoji: '🔴', label: 'ΝΤΟ' },
    { id: 1, color: '#38BDF8', emoji: '🔵', label: 'ΡΕ' },
    { id: 2, color: '#FACC15', emoji: '🟡', label: 'ΜΙ' },
    { id: 3, color: '#4ADE80', emoji: '🟢', label: 'ΣΟΛ' },
  ];
  const noteMap = [0, 1, 2, 4];
  const rounds = [[0, 2, 1], [1, 3, 2, 0, 3]];
  let roundIdx = 0, playerStep = 0, isPlayingSeq = false, destroyed = false;

  container.innerHTML = `
    <p class="puzzle-instructions">Άκουσε προσεκτικά τη μυστική μελωδία και επανάλαβέ την!</p>
    <div class="music-status">Γύρος <span id="music-round">1</span> από 2</div>
    <div class="music-grid"></div>
    <div class="music-controls"><button id="btn-replay-seq" class="comic-cta secondary small">🔊 Άκουσε Ξανά</button></div>
  `;

  const grid = container.querySelector('.music-grid');
  const roundEl = container.querySelector('#music-round');
  const padBtns = pads.map((p) => {
    const btn = document.createElement('button');
    btn.className = 'music-pad';
    btn.style.setProperty('--pad-color', p.color);
    btn.innerHTML = `<span class="pad-emoji">${p.emoji}</span><span class="pad-name">${p.label}</span>`;
    btn.addEventListener('click', () => handleTap(p.id));
    grid.appendChild(btn);
    return btn;
  });

  function flash(id, dur = 400) {
    padBtns[id]?.classList.add('lit');
    sound.playNote(noteMap[id]);
    setTimeout(() => padBtns[id]?.classList.remove('lit'), dur);
  }

  function playSeq() {
    if (isPlayingSeq || destroyed) return;
    isPlayingSeq = true;
    playerStep = 0;
    const seq = rounds[roundIdx];
    seq.forEach((id, i) => {
      setTimeout(() => {
        if (destroyed) return;
        flash(id, 380);
        if (i === seq.length - 1) setTimeout(() => { isPlayingSeq = false; }, 480);
      }, 380 + i * 560);
    });
  }

  function handleTap(id) {
    if (isPlayingSeq) return;
    flash(id, 280);
    const seq = rounds[roundIdx];
    if (id === seq[playerStep]) {
      playerStep++;
      if (playerStep === seq.length) {
        if (roundIdx + 1 < rounds.length) {
          roundIdx++;
          roundEl.textContent = String(roundIdx + 1);
          sound.playPickup();
          setTimeout(() => playSeq(), 800);
        } else {
          sound.playSuccess();
          setTimeout(() => onSolved(), 650);
        }
      }
    } else {
      sound.playError();
      grid.classList.add('shake');
      setTimeout(() => { grid.classList.remove('shake'); playSeq(); }, 550);
    }
  }

  container.querySelector('#btn-replay-seq').addEventListener('click', playSeq);
  setTimeout(playSeq, 300);
  return () => { destroyed = true; };
}

/** 9. SUPERHERO VAULT LASER TARGET PRACTICE (Avoid friendly space-ducks, zap 5 meteors!) */
export function renderTargetPracticePuzzle(container, onSolved) {
  let remaining = 5;
  container.innerHTML = `
    <p class="puzzle-instructions">Πάτα <strong>5 κομήτες ☄️</strong> με το λέιζερ — <strong>ΜΗΝ πατήσεις το φιλικό Παπάκι 🦆</strong>! (Απομένουν: <strong id="t-left">5</strong>)</p>
    <div class="target-arena" id="target-arena"></div>
  `;

  const arena = container.querySelector('#target-arena');
  const leftEl = container.querySelector('#t-left');

  function spawnWave() {
    arena.innerHTML = '';
    const meteor = document.createElement('button');
    meteor.className = 'holo-target';
    meteor.textContent = '☄️';
    const mx = 14 + Math.random() * 72;
    const my = 20 + Math.random() * 60;
    meteor.style.left = `${mx}%`;
    meteor.style.top = `${my}%`;
    meteor.addEventListener('click', () => {
      sound.playLaser();
      remaining--;
      leftEl.textContent = String(remaining);
      if (remaining <= 0) {
        arena.innerHTML = '<div class="target-win">⚡ ΣΟΥΠΕΡ ΣΚΟΠΕΥΤΗΣ! ⚡</div>';
        sound.playSuccess();
        setTimeout(() => onSolved(), 650);
      } else {
        spawnWave();
      }
    });
    arena.appendChild(meteor);

    // Friendly decoy duck!
    const duck = document.createElement('button');
    duck.className = 'holo-target decoy-duck';
    duck.textContent = '🦆';
    duck.style.left = `${mx > 50 ? 18 + Math.random() * 25 : 58 + Math.random() * 26}%`;
    duck.style.top = `${20 + Math.random() * 60}%`;
    duck.addEventListener('click', () => {
      sound.playBoing();
      duck.classList.add('shake');
      setTimeout(() => duck.classList.remove('shake'), 360);
    });
    arena.appendChild(duck);
  }
  spawnWave();
}

/** 10. BAZAAR PLANET BALANCE SCALE — Exact Sum = 8 in max 3 fruits! */
export function renderBalanceScalePuzzle(container, onSolved) {
  const target = 8;
  const maxPicks = 3;
  let total = 0;
  let picks = 0;
  const fruits = [
    { emoji: '🍓', w: 1 },
    { emoji: '🍌', w: 2 },
    { emoji: '🍉', w: 3 },
    { emoji: '🍍', w: 5 },
  ];

  function redraw() {
    const tilt = Math.max(-18, Math.min(18, (target - total) * 3));
    container.innerHTML = `
      <p class="puzzle-instructions">Φτάσε ακριβώς στο <strong>${target}</strong> με το πολύ <strong>${maxPicks} φρούτα</strong>! (Έβαλες: ${picks}/${maxPicks})</p>
      <div class="scale-beam" style="transform: rotate(${tilt}deg)">
        <div class="scale-pan">⚖️ ${total}</div>
        <div class="scale-pan goal">⭐ ${target}</div>
      </div>
      <div class="scale-fruits">
        ${fruits.map((f, i) => `<button class="comic-cta secondary small" data-fi="${i}">${f.emoji} +${f.w}</button>`).join('')}
        <button class="comic-cta small" id="scale-reset" style="background:#FF4D6D;color:#fff">🔄 Άδειασε</button>
      </div>
    `;

    container.querySelectorAll('[data-fi]').forEach((b) => {
      b.addEventListener('click', () => {
        const w = fruits[Number(b.dataset.fi)].w;
        total += w;
        picks++;
        if (total === target) {
          sound.playSuccess();
          redraw();
          setTimeout(() => onSolved(), 700);
        } else if (total > target || picks >= maxPicks) {
          sound.playError();
          total = 0;
          picks = 0;
          redraw();
        } else {
          sound.playPickup();
          redraw();
        }
      });
    });
    container.querySelector('#scale-reset').addEventListener('click', () => {
      sound.playBoing();
      total = 0;
      picks = 0;
      redraw();
    });
  }
  redraw();
}

/** 11. PIRATE DOCK MINI-ROVER CODING — 4x3 Maze with 2 Asteroid Obstacles! */
export function renderRoverPuzzle(container, onSolved) {
  // Start (0,2), Obstacles at (1,2) and (2,1), Goal Switch at (3,0)
  const obstacles = new Set(['1,2', '2,1']);
  const queue = [];
  let rx = 0, ry = 2, running = false;

  function drawGrid() {
    const g = container.querySelector('.rover-grid');
    g.innerHTML = '';
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 4; x++) {
        const cell = document.createElement('div');
        cell.className = 'rover-cell';
        if (x === rx && y === ry) cell.textContent = '🤖';
        else if (x === 3 && y === 0) cell.textContent = '🔴';
        else if (obstacles.has(`${x},${y}`)) cell.textContent = '🪨';
        g.appendChild(cell);
      }
    }
    container.querySelector('#rover-q').textContent = queue.length ? queue.join(' ') : '(Πάτα βελάκια!)';
  }

  container.innerHTML = `
    <p class="puzzle-instructions">Οδήγησε το ρομποτάκι 🤖 στον κόκκινο διακόπτη 🔴 αποφεύγοντας τους <strong>2 βράχους 🪨</strong>!</p>
    <div class="rover-grid rows-3"></div>
    <div class="rover-queue">Κινήσεις: <strong id="rover-q"></strong></div>
    <div class="rover-controls">
      <button class="comic-cta secondary small" data-dir="↑">⬆️ Πάνω</button>
      <button class="comic-cta secondary small" data-dir="→">➡️ Δεξιά</button>
      <button class="comic-cta secondary small" data-dir="↓">⬇️ Κάτω</button>
      <button class="comic-cta secondary small" data-dir="←">⬅️ Αριστερά</button>
      <button class="comic-cta primary small" id="rover-go">▶ ΠΑΜΕ!</button>
      <button class="comic-cta small" id="rover-clr" style="background:#FF4D6D;color:#fff">✕</button>
    </div>
  `;

  drawGrid();

  container.querySelectorAll('[data-dir]').forEach((b) => {
    b.addEventListener('click', () => {
      if (running || queue.length >= 8) return;
      sound.playTap();
      queue.push(b.dataset.dir);
      drawGrid();
    });
  });

  container.querySelector('#rover-clr').addEventListener('click', () => {
    if (running) return;
    sound.playBoing();
    queue.length = 0;
    rx = 0; ry = 2;
    drawGrid();
  });

  container.querySelector('#rover-go').addEventListener('click', () => {
    if (running || !queue.length) return;
    running = true;
    rx = 0; ry = 2;
    drawGrid();
    let hitRock = false;
    queue.forEach((dir, i) => {
      setTimeout(() => {
        if (hitRock) return;
        if (dir === '↑') ry = Math.max(0, ry - 1);
        if (dir === '↓') ry = Math.min(2, ry + 1);
        if (dir === '→') rx = Math.min(3, rx + 1);
        if (dir === '←') rx = Math.max(0, rx - 1);
        sound.playNote(i % 5);
        if (obstacles.has(`${rx},${ry}`)) {
          hitRock = true;
          sound.playError();
          rx = 0; ry = 2;
          queue.length = 0;
          running = false;
          drawGrid();
          return;
        }
        drawGrid();
        if (i === queue.length - 1) {
          running = false;
          if (rx === 3 && ry === 0) {
            sound.playSuccess();
            setTimeout(() => onSolved(), 650);
          } else {
            sound.playError();
            queue.length = 0;
            rx = 0; ry = 2;
            setTimeout(drawGrid, 450);
          }
        }
      }, 320 * (i + 1));
    });
  });
}

/** 12. PIRATE LASER & MIRROR BOUNCE (3 Mirrors!) */
export function renderLaserPuzzle(container, onSolved) {
  const mirrors = { '1,0': '/', '1,2': '/', '2,2': '/' };
  // Emitter (0,0) → (1,0) needs '\' to go DOWN → (1,2) needs '\' to go RIGHT → (2,2) wait: straight to (3,2)!
  // Let's make a true 3-mirror zig-zag:
  // (0,0) RIGHT → (2,0) '\' DOWN → (2,1) '/' LEFT → (1,1) '\' DOWN → (1,2) '\' RIGHT → (3,2) Crab!
  // Let's use 3 clean mirrors: (1,0) '\' DOWN → (1,2) '\' RIGHT → (2,2) wait (3,2) is target!
  // Even cooler 3-mirror path:
  // (0,0) RIGHT → (2,0) '\' DOWN → (2,2) '/' LEFT? No: (0,0) → (1,0) '\' → (1,1) '\' → (3,1) '\' → (3,2) Crab!
  const mState = { '1,0': '/', '1,1': '/', '3,1': '/' };

  container.innerHTML = `
    <p class="puzzle-instructions">Γύρισε τους <strong>3 καθρέφτες</strong> για να φτάσει το λέιζερ στον Ρομπο-Κάβουρα 🦀!</p>
    <div class="laser-stage">
      <svg class="laser-beam-svg" viewBox="0 0 400 300"></svg>
      <div class="laser-grid"></div>
    </div>
  `;
  const grid = container.querySelector('.laser-grid');
  const svg = container.querySelector('.laser-beam-svg');
  const cellCenter = (c, r) => [c * 100 + 50, r * 100 + 50];

  function traceLaser() {
    let c = 0, r = 0, dc = 1, dr = 0;
    const pts = [cellCenter(c, r)];
    let hit = false;
    for (let step = 0; step < 12; step++) {
      c += dc; r += dr;
      if (c < 0 || c > 3 || r < 0 || r > 2) {
        pts.push([Math.max(0, Math.min(400, c * 100 + 50)), Math.max(0, Math.min(300, r * 100 + 50))]);
        break;
      }
      pts.push(cellCenter(c, r));
      if (c === 3 && r === 2) { hit = true; break; }
      if (c === 2 && r === 0) break; // asteroid blocks straight path!
      const m = mState[`${c},${r}`];
      if (m === '\\') [dc, dr] = [dr, dc];
      else if (m === '/') [dc, dr] = [-dr, -dc];
    }
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
    svg.innerHTML = `<path d="${d}" stroke="#22D3EE" stroke-width="12" stroke-linecap="round" fill="none" opacity="0.45"/><path d="${d}" stroke="#A5F3FC" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    return hit;
  }

  let solved = false;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const cell = document.createElement('div');
      cell.className = 'laser-cell';
      const key = `${c},${r}`;
      if (c === 0 && r === 0) cell.innerHTML = `<div class="laser-emitter">⚡</div>`;
      else if (c === 3 && r === 2) cell.innerHTML = `<div class="laser-target" id="laser-crab">🦀</div>`;
      else if (c === 2 && r === 0) cell.innerHTML = `<div class="laser-rock">🪨</div>`;
      else if (mState[key]) {
        const btn = document.createElement('button');
        btn.className = 'mirror-btn';
        btn.dataset.orient = mState[key];
        btn.innerHTML = `<div class="mirror-bar"></div><span class="mirror-hint">↻</span>`;
        btn.addEventListener('click', () => {
          if (solved) return;
          sound.playLaser();
          mState[key] = mState[key] === '/' ? '\\' : '/';
          btn.dataset.orient = mState[key];
          if (traceLaser()) {
            solved = true;
            container.querySelector('#laser-crab')?.classList.add('tickled');
            sound.playSuccess();
            setTimeout(() => onSolved(), 750);
          }
        });
        cell.appendChild(btn);
      }
      grid.appendChild(cell);
    }
  }
  traceLaser();
}

/** 13. MONKEY ISLAND JOKE/RHYME DUEL — Pick the cleverest rhyme/comeback (with 1 funny decoy)! */
export function renderJokeDuelPuzzle(container, onSolved) {
  const rounds = [
    {
      pirate: '«Μπουαχαχά! Έχω οχτώ πλοκάμια, είμαι ο πιο τρομερός!»',
      options: [
        { text: '«Κι εγώ έχω σούπερ γαργαλητό και για τα οχτώ!»', win: true },
        { text: '«Ωχ, φοβήθηκα πάρα πολύ!»', win: false, taunt: 'Χαχα, τόσο εύκολα; Δοκίμασε ένα πιο αστείο!' },
      ],
    },
    {
      pirate: '«Κανείς δεν μπορεί να νικήσει το πειρατικό μου γαλεόνι!»',
      options: [
        { text: '«Ναι, είναι πολύ μεγάλο!»', win: false, taunt: 'Χεχε, ευχαριστώ! Πες κάτι πιο έξυπνο!' },
        { text: '«Το γαλεόνι σου μοιάζει με ιπτάμενη μπανιέρα!»', win: true },
      ],
    },
    {
      pirate: '«Αργκ! Εγώ είμαι ο βασιλιάς του γαλαξία... και δεν πεινάω καθόλου!»',
      options: [
        { text: '«Τότε γιατί γουργουρίζει η κοιλιά σου για Χρυσή Πίτσα;»', win: true },
        { text: '«Καλά, τότε θα φάω εγώ την πίτσα!»', win: false, taunt: 'ΟΧΙ! Πείνασα! Διάλεξε την άλλη ατάκα!' },
      ],
    },
  ];
  let idx = 0;
  let feedback = '';

  function draw() {
    const r = rounds[idx];
    container.innerHTML = `
      <div class="duel-round">Μονομαχία Αστείων — Γύρος ${idx + 1} / ${rounds.length}</div>
      <div class="duel-pirate-quote">🐙 ${r.pirate}</div>
      ${feedback ? `<p class="puzzle-instructions" style="color:#FDE047;">${feedback}</p>` : '<p class="puzzle-instructions">Διάλεξε τη <strong>σωστή αστεία απάντηση</strong> για να νικήσεις τον πειρατή!</p>'}
      <div class="duel-choices">
        ${r.options.map((o, i) => `<button class="comic-cta secondary small duel-btn" data-di="${i}">${o.text}</button>`).join('')}
      </div>
    `;
    container.querySelectorAll('.duel-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const opt = r.options[Number(btn.dataset.di)];
        if (opt.win) {
          sound.playPickup();
          feedback = '';
          idx++;
          if (idx >= rounds.length) {
            sound.playSuccess();
            setTimeout(() => onSolved(), 550);
          } else {
            draw();
          }
        } else {
          sound.playBoing();
          feedback = `🐙 ${opt.taunt}`;
          draw();
        }
      });
    });
  }
  draw();
}
