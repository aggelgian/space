// Hand-crafted 2D cartoon SVG icons for all inventory items, superpower badges,
// 10 hidden Space Stickers, and 8 character portraits.

export const ITEMS = {
  pizza: {
    id: 'pizza',
    name: 'Διαστημική Πίτσα',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 18 C24 9, 46 10, 56 20 L30 56 Z" fill="#FFB830" stroke="#1b1438" stroke-width="4" stroke-linejoin="round"/>
      <path d="M9 18 C23 8, 47 9, 57 20 C54 25, 51 25, 48 23 C38 16, 24 16, 14 23 Z" fill="#D97724" stroke="#1b1438" stroke-width="3.5"/>
      <circle cx="28" cy="27" r="4.5" fill="#E63946" stroke="#1b1438" stroke-width="2.5"/>
      <circle cx="40" cy="30" r="4" fill="#E63946" stroke="#1b1438" stroke-width="2.5"/>
      <circle cx="31" cy="41" r="4" fill="#E63946" stroke="#1b1438" stroke-width="2.5"/>
    </svg>`,
  },
  goldenPizza: {
    id: 'goldenPizza',
    name: 'Χρυσή Πίτσα-Σπέσιαλ',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="26" fill="#FDE047" stroke="#1b1438" stroke-width="4"/>
      <circle cx="32" cy="32" r="20" fill="#F59E0B" stroke="#1b1438" stroke-width="3"/>
      <circle cx="24" cy="24" r="4.5" fill="#EF4444" stroke="#1b1438" stroke-width="2.5"/>
      <circle cx="40" cy="26" r="4.5" fill="#EF4444" stroke="#1b1438" stroke-width="2.5"/>
      <circle cx="32" cy="40" r="4.5" fill="#EF4444" stroke="#1b1438" stroke-width="2.5"/>
      <path d="M51 8 L53 13 L58 15 L53 17 L51 22 L49 17 L44 15 L49 13 Z" fill="#FFFFFF" stroke="#1b1438" stroke-width="2"/>
    </svg>`,
  },
  battery: {
    id: 'battery',
    name: 'Μπαταρία Αστεριών',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="23" y="7" width="18" height="8" rx="3" fill="#CBD5E1" stroke="#1b1438" stroke-width="3.5"/>
      <rect x="15" y="14" width="34" height="43" rx="8" fill="#1E293B" stroke="#1b1438" stroke-width="4"/>
      <rect x="20" y="21" width="24" height="29" rx="4" fill="#22D3EE" stroke="#1b1438" stroke-width="2.5"/>
      <path d="M35 22 L25 36 H32 L29 48 L40 33 H33 Z" fill="#FFE66D" stroke="#1b1438" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`,
  },
  dinoTranslator: {
    id: 'dinoTranslator',
    name: 'Δεινο-Μεταφραστής',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="32" y1="8" x2="32" y2="20" stroke="#1b1438" stroke-width="4" stroke-linecap="round"/>
      <circle cx="32" cy="8" r="5" fill="#FACC15" stroke="#1b1438" stroke-width="3"/>
      <rect x="14" y="20" width="36" height="34" rx="10" fill="#22C55E" stroke="#1b1438" stroke-width="4"/>
      <rect x="20" y="26" width="24" height="12" rx="4" fill="#A5F3FC" stroke="#1b1438" stroke-width="2.5"/>
      <circle cx="24" cy="45" r="3.5" fill="#FACC15" stroke="#1b1438" stroke-width="2"/>
      <circle cx="39" cy="45" r="3.5" fill="#FF4D6D" stroke="#1b1438" stroke-width="2"/>
    </svg>`,
  },
  banana: {
    id: 'banana',
    name: 'Διαστημική Μπανάνα',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 44 C18 54, 42 54, 52 34 C56 26, 54 16, 48 12 C46 18, 44 26, 36 34 C29 41, 21 41, 16 44 Z" fill="#FFE135" stroke="#1b1438" stroke-width="4" stroke-linejoin="round"/>
      <path d="M48 12 L52 8" stroke="#6B4423" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
  },
  mushroom: {
    id: 'mushroom',
    name: 'Λαμπερό Μανιτάρι',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 34 H40 L43 53 C43 56, 21 56, 21 53 Z" fill="#FDE68A" stroke="#1b1438" stroke-width="4" stroke-linejoin="round"/>
      <path d="M10 35 C10 16, 54 16, 54 35 C54 39, 10 39, 10 35 Z" fill="#EC4899" stroke="#1b1438" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="24" cy="26" r="4.5" fill="#67E8F9" stroke="#1b1438" stroke-width="2"/>
      <circle cx="39" cy="23" r="3.5" fill="#67E8F9" stroke="#1b1438" stroke-width="2"/>
    </svg>`,
  },
  nightlightMushroom: {
    id: 'nightlightMushroom',
    name: 'Μανιτάρι-Φωτάκι Νύχτας',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="30" r="25" fill="#FEF08A" opacity="0.45"/>
      <path d="M24 36 H40 L42 54 C42 57, 22 57, 22 54 Z" fill="#FFFBEB" stroke="#1b1438" stroke-width="3.5"/>
      <path d="M11 36 C11 16, 53 16, 53 36 C53 40, 11 40, 11 36 Z" fill="#38BDF8" stroke="#1b1438" stroke-width="4"/>
      <circle cx="25" cy="26" r="4.5" fill="#FEF08A" stroke="#1b1438" stroke-width="2"/>
      <circle cx="39" cy="25" r="4" fill="#FEF08A" stroke="#1b1438" stroke-width="2"/>
      <path d="M32 6 L34 11 L39 12 L34 14 L32 18 L30 14 L25 12 L30 11 Z" fill="#FACC15" stroke="#1b1438" stroke-width="1.8"/>
    </svg>`,
  },
  smoothie: {
    id: 'smoothie',
    name: 'Μαγικό Σμούθι',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M36 8 L45 11 L37 25" stroke="#FF4D6D" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M18 22 H46 L42 54 C42 56, 22 56, 22 54 Z" fill="#A855F7" stroke="#1b1438" stroke-width="4"/>
      <path d="M19 29 H45 L43 44 H21 Z" fill="#38BDF8"/>
      <path d="M15 22 C15 16, 49 16, 49 22 Z" fill="#F8FAFC" stroke="#1b1438" stroke-width="3.5"/>
    </svg>`,
  },
  starCoin: {
    id: 'starCoin',
    name: 'Αστρο-Κέρμα',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="24" fill="#FACC15" stroke="#1b1438" stroke-width="4"/>
      <circle cx="32" cy="32" r="18" fill="#F59E0B" stroke="#1b1438" stroke-width="2.5"/>
      <path d="M32 18 L35.5 27.5 L45 28 L37.5 34 L40 43.5 L32 38 L24 43.5 L26.5 34 L19 28 L28.5 27.5 Z" fill="#FEF08A" stroke="#1b1438" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,
  },
  pirateDisguise: {
    id: 'pirateDisguise',
    name: 'Πειρατική Μεταμφίεση',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 34 C14 14, 50 14, 54 34 Z" fill="#1E1B4B" stroke="#1b1438" stroke-width="4" stroke-linejoin="round"/>
      <path d="M6 34 C18 39, 46 39, 58 34 C54 30, 10 30, 6 34 Z" fill="#FACC15" stroke="#1b1438" stroke-width="3"/>
      <circle cx="32" cy="23" r="5" fill="#F8FAFC" stroke="#1b1438" stroke-width="2"/>
      <path d="M16 48 C22 42, 29 44, 32 48 C35 44, 42 42, 48 48 C42 54, 35 53, 32 50 C29 53, 22 54, 16 48 Z" fill="#7C2D12" stroke="#1b1438" stroke-width="3" stroke-linejoin="round"/>
    </svg>`,
  },
  galleonKey: {
    id: 'galleonKey',
    name: 'Κλειδί του Γαλεονιού',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="22" cy="26" r="13" fill="#FACC15" stroke="#1b1438" stroke-width="4"/>
      <circle cx="22" cy="26" r="5" fill="#1b1438"/>
      <path d="M32 34 L54 52 L48 56 L42 50 L38 54 L33 49 L37 45 L28 37 Z" fill="#FACC15" stroke="#1b1438" stroke-width="4" stroke-linejoin="round"/>
    </svg>`,
  },
};

export const POWERS = {
  strength: {
    id: 'strength',
    name: 'Σούπερ Δύναμη',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M32 6 L54 15 V33 C54 47, 43 55, 32 59 C21 55, 10 47, 10 33 V15 Z" fill="#EF4444" stroke="#1b1438" stroke-width="4" stroke-linejoin="round"/>
      <path d="M32 13 L47 19 V32 C47 42, 39 48, 32 51 C25 48, 17 42, 17 32 V19 Z" fill="#3B82F6" stroke="#1b1438" stroke-width="2.5"/>
      <path d="M32 20 L35.5 28.5 L44.5 29 L37.5 34.8 L39.8 43.5 L32 38.5 L24.2 43.5 L26.5 34.8 L19.5 29 L28.5 28.5 Z" fill="#FACC15" stroke="#1b1438" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,
  },
  grapple: {
    id: 'grapple',
    name: 'Σούπερ Γάντζος-Ιστός',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="26" fill="#0EA5E9" stroke="#1b1438" stroke-width="4"/>
      <path d="M16 48 L44 20" stroke="#F8FAFC" stroke-width="5" stroke-linecap="round"/>
      <path d="M32 14 L50 14 L50 32" stroke="#FACC15" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="16" cy="48" r="6" fill="#F43F5E" stroke="#1b1438" stroke-width="3"/>
    </svg>`,
  },
  laser: {
    id: 'laser',
    name: 'Σούπερ Λέιζερ',
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="26" fill="#7C3AED" stroke="#1b1438" stroke-width="4"/>
      <path d="M10 38 L34 24 L29 33 L54 20 L31 41 L35 33 Z" fill="#22D3EE" stroke="#1b1438" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="48" cy="22" r="4" fill="#FEF08A"/>
    </svg>`,
  },
};

export const STICKERS = [
  { id: 'cat',      name: 'Διαστημική Γατούλα',  emoji: '🐱', scene: 'bridge' },
  { id: 'dinocool', name: 'Ντίνο-Κουλ',           emoji: '🦖', scene: 'hangar' },
  { id: 'ptero',    name: 'Μικρός Πτεροδάκτυλος', emoji: '🦅', scene: 'dinomoon' },
  { id: 'snail',    name: 'Κρυστάλλινο Σαλιγκάρι',emoji: '🐌', scene: 'cave' },
  { id: 'web',      name: 'Σούπερ Ιστός',         emoji: '🕸️', scene: 'station' },
  { id: 'cape',     name: 'Χρυσή Κάπα',           emoji: '🦸', scene: 'vault' },
  { id: 'duck',     name: 'Διαστημικό Παπάκι',    emoji: '🦆', scene: 'bazaar' },
  { id: 'skull',    name: 'Γελαστό Κρανίο',       emoji: '☠️', scene: 'pirate' },
  { id: 'parrot',   name: 'Πειρατικός Παπαγάλος', emoji: '🦜', scene: 'galleon' },
  { id: 'star',     name: 'Χρυσό Αστέρι Νίκου',   emoji: '🌟', scene: 'victory' },
];

export const CHARACTERS = {
  nikos:   { name: 'Σούπερ Κάπταιν Νίκος',      portrait: 'assets/char-nikos.jpg' },
  rexy:    { name: 'Ρέξυ ο Ρομπο-Τυραννόσαυρος', portrait: 'assets/char-rexy.jpg' },
  tricera: { name: 'Τρικεράτωψ',                 portrait: 'assets/char-tricera.jpg' },
  stego:   { name: 'Στεγόσαυρος Σοφός',          portrait: 'assets/char-stego.jpg' },
  robot:   { name: 'Μπίπ-Μπόπ (Φρουρός)',        portrait: 'assets/char-robot.jpg' },
  chef:    { name: 'Σεφ Ζουζούνης (Πιτσαρία)',    portrait: 'assets/char-chef.jpg' },
  lookout: { name: 'Τυραννόσαυρος-Πειρατής',     portrait: 'assets/char-lookout.jpg' },
  pirate:  { name: 'Καπετάν Τεντάκουλους',       portrait: 'assets/char-pirate.jpg' },
};
