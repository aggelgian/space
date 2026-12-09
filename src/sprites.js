// Studio-Grade Transparent 2D Cartoon PNG Sprites (same painterly style as the backgrounds!)
// Sprites dynamically switch image & animation state as puzzles progress.

function spriteImg(src, alt, extraStyle = '') {
  return `<img class="sprite-img" src="${src}" alt="${alt}" style="${extraStyle}" draggable="false" />`;
}

export function renderHeroNikosSprite({ outfit = 'classic', capeColor = '#EF4444', emblem = 'bolt' } = {}) {
  const validOutfit = ['classic', 'dino', 'star', 'rocket'].includes(outfit) ? outfit : 'classic';
  const validEmblem = ['bolt', 'dino', 'star', 'rocket'].includes(emblem) ? emblem : 'bolt';
  const src = `assets/nikos-${validOutfit}-${validEmblem}.png`;
  return spriteImg(
    src,
    'Σούπερ Κάπταιν Νίκος',
    `filter: drop-shadow(0 0 14px ${capeColor}) drop-shadow(0 6px 8px rgba(10,6,30,0.65));`
  );
}

/**
 * CAPTAIN TENTACULUS — 3 STUDIO-GRADE DYNAMIC SPRITE STATES!
 * 'boasting' | 'eating_pizza' | 'nightlight_friend'
 */
export function renderTentaculusSprite(mode = 'boasting') {
  if (mode === 'eating_pizza') {
    return spriteImg('assets/sprite-tentaculus-pizza.png', 'Καπετάν Τεντάκουλους τρώει πίτσα');
  }
  if (mode === 'nightlight_friend') {
    return spriteImg(
      'assets/sprite-tentaculus-nightlight.png',
      'Καπετάν Τεντάκουλους με φωτάκι νύχτας',
      'filter: drop-shadow(0 0 18px rgba(254, 240, 138, 0.7)) drop-shadow(0 6px 8px rgba(10,6,30,0.6));'
    );
  }
  return spriteImg('assets/sprite-tentaculus-boast.png', 'Καπετάν Τεντάκουλους');
}

/** GOLDEN STAR ENERGY CAGE ('locked' | 'unlocked') */
export function renderStarCageSprite(unlocked = false) {
  return unlocked
    ? spriteImg(
        'assets/sprite-cage-open.png',
        'Ελεύθερο Χρυσό Αστέρι',
        'filter: drop-shadow(0 0 22px rgba(250, 204, 21, 0.85)) drop-shadow(0 6px 8px rgba(10,6,30,0.55));'
      )
    : spriteImg('assets/sprite-cage-locked.png', 'Κλειδωμένο Χρυσό Αστέρι');
}

/** ROBOT CRAB ('guarding' | 'tickled') */
export function renderRobotCrabSprite(tickled = false) {
  return spriteImg(
    'assets/sprite-crab.png',
    'Ρομπο-Κάβουρας',
    tickled ? 'transform: rotate(180deg);' : ''
  );
}

/** T-REX PIRATE LOOKOUT ('blocking' | 'laughing') */
export function renderLookoutSprite(laughing = false) {
  return spriteImg(
    'assets/sprite-lookout.png',
    'Τυραννόσαυρος-Πειρατής',
    laughing ? 'transform: scaleX(-1) rotate(-6deg);' : ''
  );
}

/** FRIENDLY STEGOSAURUS WITH SPACE SCARF */
export function renderStegoSprite() {
  return spriteImg('assets/sprite-stego.png', 'Στεγόσαυρος Σοφός');
}

/** ALIEN PIZZA CHEF (Bazaar) */
export function renderChefSprite() {
  return spriteImg('assets/sprite-chef.png', 'Σεφ Ζουζούνης');
}

/** WOODEN DRAWBRIDGE OVER LAVA */
export function renderDrawbridgeSprite(lowered = false) {
  if (!lowered) return '';
  return `<svg viewBox="0 0 220 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 22 L212 14 L216 44 L4 52 Z" fill="#78350F" stroke="#171033" stroke-width="5" stroke-linejoin="round"/>
    <path d="M12 24 L208 17 L210 27 L10 34 Z" fill="#B45309" opacity="0.7"/>
    <line x1="45" y1="20" x2="43" y2="50" stroke="#171033" stroke-width="3.5"/>
    <line x1="90" y1="18" x2="88" y2="48" stroke="#171033" stroke-width="3.5"/>
    <line x1="135" y1="16" x2="133" y2="46" stroke="#171033" stroke-width="3.5"/>
    <line x1="180" y1="15" x2="178" y2="45" stroke="#171033" stroke-width="3.5"/>
  </svg>`;
}

/** OPEN SUPERHERO VAULT PORTAL GLOW */
export function renderOpenVaultPortal() {
  return `<svg viewBox="0 0 120 180" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="vpGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.9"/>
        <stop offset="55%" stop-color="#38BDF8" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect x="6" y="6" width="108" height="168" rx="18" fill="url(#vpGlow)" stroke="#FACC15" stroke-width="4" stroke-dasharray="10 6"/>
  </svg>`;
}

/** TRAINING FOAM-ASTEROID */
export function renderFoamAsteroidSprite() {
  return spriteImg('assets/sprite-asteroid.png', 'Αστεροειδής Εκπαίδευσης');
}

/** STUDIO STAR BATTERY SPRITE (Bridge Console) */
export function renderStarBatterySprite() {
  return spriteImg(
    'assets/sprite-battery.png',
    'Μπαταρία Αστεριών',
    'filter: drop-shadow(0 0 12px rgba(34, 211, 238, 0.85)) drop-shadow(0 4px 6px rgba(10,6,30,0.6));'
  );
}

/** STUDIO GLOWING MOON-MUSHROOM NIGHT-LIGHT SPRITE (Crystal Cave) */
export function renderNightlightMushroomSprite() {
  return spriteImg(
    'assets/sprite-mushroom-nightlight.png',
    'Μανιτάρι-Φωτάκι Νύχτας',
    'filter: drop-shadow(0 0 16px rgba(56, 189, 248, 0.9)) drop-shadow(0 4px 6px rgba(10,6,30,0.6));'
  );
}

/** STUDIO FLOATING SPACE PIZZA SPRITE (Bridge — vanishes when collected!) */
export function renderFloatingPizzaSprite() {
  return spriteImg(
    'assets/sprite-pizza.png',
    'Διαστημική Πίτσα',
    'filter: drop-shadow(0 0 12px rgba(250, 204, 21, 0.65)) drop-shadow(0 6px 8px rgba(10,6,30,0.6));'
  );
}

/** STUDIO FULL-BODY REXY CO-PILOT SPRITE */
export function renderRexySprite() {
  return spriteImg(
    'assets/sprite-rexy.png',
    'Ρέξυ ο Ρομπο-Τυραννόσαυρος',
    'filter: drop-shadow(0 0 10px rgba(74, 222, 128, 0.45)) drop-shadow(0 6px 8px rgba(10,6,30,0.65));'
  );
}
