// Complete 3-Act, 10-Scene Layered Space Monkey Island Adventure for Nikos!
import { ITEMS, POWERS, STICKERS } from './icons.js';
import {
  renderHeroNikosSprite,
  renderTentaculusSprite,
  renderStarCageSprite,
  renderRobotCrabSprite,
  renderLookoutSprite,
  renderStegoSprite,
  renderChefSprite,
  renderDrawbridgeSprite,
  renderOpenVaultPortal,
  renderFoamAsteroidSprite,
  renderStarBatterySprite,
  renderNightlightMushroomSprite,
  renderFloatingPizzaSprite,
  renderRexySprite,
} from './sprites.js';

export const PLANET_MAP = [
  { id: 'bridge',   shortTitle: 'Γέφυρα Αστροπύραυλου', icon: '🚀' },
  { id: 'hangar',   shortTitle: 'Εργαστήριο Στολής',    icon: '🦸' },
  { id: 'dinomoon', shortTitle: 'Δεινο-Φεγγάρι',        icon: '🦕' },
  { id: 'cave',     shortTitle: 'Κρυστάλλινη Σπηλιά',   icon: '💎' },
  { id: 'station',  shortTitle: 'Σταθμός Υπερηρώων',    icon: '⚡' },
  { id: 'vault',    shortTitle: 'Θησαυροφυλάκιο',       icon: '🛡️' },
  { id: 'bazaar',   shortTitle: 'Διαστημικό Παζάρι',    icon: '🍕' },
  { id: 'pirate',   shortTitle: 'Αποβάθρα Πειρατή',     icon: '🌋' },
  { id: 'galleon',  shortTitle: 'Πειρατικό Γαλεόνι',    icon: '🏴‍☠️' },
];

export const SCENES = {
  title: {
    id: 'title',
    bg: 'assets/bg-title.jpg',
    title: 'Σούπερ Κάπταιν Νίκος',
    icon: '🚀',
    hotspots: [],
  },

  // =========================================================
  // SCENE 1: SPACESHIP BRIDGE (3 Progressive Background Stages + Removable Sprites!)
  // =========================================================
  bridge: {
    id: 'bridge',
    bg: 'assets/bg-bridge-dim.jpg',
    getBg(store) {
      const f = store.state.flags;
      const powered = f.wiresSolved && f.batteryInstalled;
      if (powered && f.starMapSolved) return 'assets/bg-bridge-ready.jpg';
      if (powered) return 'assets/bg-bridge-powered.jpg';
      return 'assets/bg-bridge-dim.jpg';
    },
    title: 'Η Γέφυρα του Αστροπύραυλου',
    icon: '🚀',
    sticker: { id: 'cat', x: 92, y: 12, emoji: '🐱', label: 'Κρυμμένη Διαστημική Γατούλα!' },
    introDialogue: [
      { speaker: 'rexy', text: 'Ωχ, Κάπταιν Νίκο! Ο Καπετάν Τεντάκουλους έκλεψε το Χρυσό Αστέρι των Υπερηρώων!' },
      { speaker: 'nikos', text: 'Μη φοβάσαι Ρέξυ! Θα φτιάξουμε τον Αστροπύραυλο και θα το πάρουμε πίσω!' },
    ],
    entities(store) {
      const f = store.state.flags;
      const list = [
        // Live Animated Crew right on the Bridge Deck!
        { id: 'ent-bridge-nikos', x: 18, y: 55, w: 12, h: 30, cls: 'hero-actor idle-breathe', html: renderHeroNikosSprite(store.state.heroSuit) },
        { id: 'ent-bridge-rexy',  x: 82, y: 54, w: 13, h: 30, cls: 'hero-actor idle-bob',     html: renderRexySprite() },
      ];
      // Removable Floating Pizza tumbling in zero-G!
      if (!f.pizzaTaken) {
        list.push({ id: 'ent-pizza', x: 71, y: 23, w: 11, h: 17, cls: 'zero-g-tumble', html: renderFloatingPizzaSprite() });
      }
      // Removable Star Battery gleaming on the shelf!
      if (!f.batteryFound) {
        list.push({ id: 'ent-shelf-batt', x: 84, y: 19, w: 6, h: 11, cls: 'pulse-soft', html: renderStarBatterySprite() });
      }
      // Installed Star Battery glowing right inside the center console slot!
      if (f.batteryInstalled) {
        list.push({ id: 'ent-batt', x: 46.5, y: 61, w: 7, h: 14, cls: 'pulse-soft', html: renderStarBatterySprite() });
      }
      return list;
    },
    getHint(store) {
      if (!store.hasFlag('batteryFound') && !store.hasFlag('batteryInstalled')) return 'Ψάξε στο ράφι δεξιά για τη λαμπερή Μπαταρία Αστεριών!';
      if (!store.hasFlag('batteryInstalled')) return 'Βάλε τη Μπαταρία Αστεριών στη θήκη στο κέντρο της κονσόλας!';
      if (!store.hasFlag('wiresSolved')) return 'Πάτα το ανοιχτό κουτί με τα καλώδια αριστερά για να ενώσεις τα συγγενικά χρώματα!';
      if (!store.hasFlag('starMapSolved')) return 'Το ρεύμα άναψε! Τώρα πάτα το μεγάλο παράθυρο για να ευθυγραμμίσεις τον Αστρο-Χάρτη!';
      return 'Όλα έτοιμα! Πάτα το ΚΟΚΚΙΝΟ ΚΟΥΜΠΙ για ΕΚΤΟΞΕΥΣΗ!';
    },
    hotspots: [
      {
        id: 'bridge-starmap',
        label: 'Αστρο-Χάρτης Παραθύρου',
        x: 20, y: 8, w: 51, h: 44,
        // Intuitively lights up AFTER wires + battery power up the bridge!
        isPending: (s) => s.hasFlag('wiresSolved') && s.hasFlag('batteryInstalled') && !s.hasFlag('starMapSolved'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('wiresSolved') || !ctx.store.hasFlag('batteryInstalled')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'rexy', text: 'Ο Αστρο-Χάρτης δεν έχει ρεύμα ακόμα! Πρώτα βάλε τη Μπαταρία και φτιάξε τα καλώδια αριστερά!' }]);
            return;
          }
          if (ctx.store.hasFlag('starMapSolved')) {
            ctx.sound.playBoing();
            ctx.fx.spawnShootingStar();
            ctx.say([{ speaker: 'nikos', text: 'Οι συντεταγμένες για το Δεινο-Φεγγάρι είναι έτοιμες! Πάτα το ΚΟΚΚΙΝΟ ΚΟΥΜΠΙ!' }]);
            return;
          }
          ctx.openPuzzle('starmap', 'Ευθυγράμμισε τον Αστρο-Χάρτη!', () => {
            ctx.store.setFlag('starMapSolved', true);
            ctx.fx.spawnConfetti(35);
            ctx.say([{ speaker: 'nikos', text: 'Τέλεια! Ο χάρτης άναψε και δείχνει το Δεινο-Φεγγάρι! Πάτα το ΚΟΚΚΙΝΟ ΚΟΥΜΠΙ!' }]);
          });
        },
      },
      {
        id: 'bridge-wires',
        label: 'Πίνακας Καλωδίων',
        x: 3, y: 20, w: 16, h: 48,
        isPending: (s) => !s.hasFlag('wiresSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('wiresSolved')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'rexy', text: 'Τα καλώδια αστράφτουν! Τέλεια δουλειά, Κάπταιν Νίκο!' }]);
            return;
          }
          ctx.openPuzzle('wires', 'Ένωσε τα Καλώδια του Αστροπύραυλου!', () => {
            ctx.store.setFlag('wiresSolved', true);
            ctx.shakeStage(false);
            ctx.cheerCharacters();
            ctx.fx.spawnConfetti(35);
            ctx.say([
              {
                speaker: 'nikos',
                text: ctx.store.hasFlag('batteryInstalled')
                  ? 'ΝΑΙ! Όλο το διαστημόπλοιο άναψε! Τώρα πάτα το μεγάλο παράθυρο για τον Αστρο-Χάρτη!'
                  : 'ΝΑΙ! Τα καλώδια ενώθηκαν! Τώρα βάλε και τη Μπαταρία Αστεριών!',
              },
            ]);
          });
        },
      },
      {
        id: 'bridge-pizza',
        label: 'Διαστημική Πίτσα',
        x: 71, y: 22, w: 11, h: 18,
        isPending: (s) => !s.hasFlag('pizzaTaken'),
        onTap(ctx) {
          if (ctx.store.hasFlag('pizzaTaken')) return;
          ctx.store.setFlag('pizzaTaken', true);
          ctx.flyToBackpack(76, 30, renderFloatingPizzaSprite());
          ctx.cheerCharacters();
          ctx.giveItem('pizza');
          ctx.say([{ speaker: 'nikos', text: 'Χαχα! Μια πίτσα που αιωρείται στο διάστημα! Τη βάζω στο σακίδιό μου!' }]);
        },
      },
      {
        id: 'bridge-shelf',
        label: 'Μπαταρία στο Ράφι',
        x: 82, y: 18, w: 16, h: 34,
        isPending: (s) => !s.hasFlag('batteryFound'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('batteryFound')) {
            ctx.store.setFlag('batteryFound', true);
            ctx.flyToBackpack(87, 24, renderStarBatterySprite());
            ctx.cheerCharacters();
            ctx.giveItem('battery');
            ctx.say([{ speaker: 'nikos', text: 'Τη βρήκα! Τώρα θα βάλω τη Μπαταρία Αστεριών στη θήκη στο κέντρο!' }]);
          } else {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'rexy', text: 'Μόνο διαστημικά κλειδιά και το αγαπημένο μου βιβλίο για δεινόσαυρους!' }]);
          }
        },
      },
      {
        id: 'bridge-rexy',
        label: 'Ρέξυ ο Συγκυβερνήτης',
        x: 82, y: 54, w: 14, h: 28,
        subtle: true,
        onTap(ctx) {
          ctx.sound.playBoing();
          ctx.cheerCharacters();
          ctx.say([{ speaker: 'rexy', text: SCENES.bridge.getHint(ctx.store) }]);
        },
      },
      {
        id: 'bridge-battery-slot',
        label: 'Θήκη Μπαταρίας',
        x: 44, y: 63, w: 12, h: 14,
        // Intuitively lights up right after Nikos grabs the battery!
        isPending: (s) => s.hasFlag('batteryFound') && !s.hasFlag('batteryInstalled'),
        onTap(ctx, selected) {
          if (ctx.store.hasFlag('batteryInstalled')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'nikos', text: 'Η Μπαταρία Αστεριών λάμπει φουλ ενέργεια!' }]);
            return;
          }
          if (selected?.id === 'battery' || ctx.store.hasItem('battery')) {
            ctx.clearSelection();
            ctx.store.removeItem('battery');
            ctx.store.setFlag('batteryInstalled', true);
            ctx.sound.playSuccess();
            ctx.shakeStage(false);
            ctx.cheerCharacters();
            ctx.fx.spawnConfetti(30);
            ctx.say([
              {
                speaker: 'nikos',
                text: ctx.store.hasFlag('wiresSolved')
                  ? 'ΚΛΙΚ! Το διαστημόπλοιο άναψε! Τώρα πάτα το μεγάλο παράθυρο για τον Αστρο-Χάρτη!'
                  : 'ΚΛΙΚ! Η Μπαταρία μπήκε! Τώρα φτιάξε τα καλώδια αριστερά!',
              },
            ]);
            return;
          }
          ctx.sound.playBoing();
          ctx.say([{ speaker: 'rexy', text: 'Η θήκη είναι άδεια! Ψάξε στο ράφι δεξιά για τη Μπαταρία Αστεριών!' }]);
        },
      },
      {
        id: 'bridge-launch-btn',
        label: 'Κόκκινο Κουμπί Εκτόξευσης!',
        x: 63, y: 65, w: 14, h: 18,
        isPending: (s) => s.hasFlag('wiresSolved') && s.hasFlag('batteryInstalled') && s.hasFlag('starMapSolved') && !s.hasFlag('shipLaunched'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('wiresSolved') || !ctx.store.hasFlag('batteryInstalled') || !ctx.store.hasFlag('starMapSolved')) {
            ctx.sound.playError();
            ctx.say([{ speaker: 'rexy', text: 'Πρώτα φτιάξε τα καλώδια, βάλε τη μπαταρία και ευθυγράμμισε τον Αστρο-Χάρτη στο παράθυρο!' }]);
            return;
          }
          ctx.store.setFlag('shipLaunched', true);
          ctx.store.unlockScene('dinomoon');
          ctx.sound.playRocketLaunch();
          ctx.cheerCharacters();
          ctx.fx.spawnConfetti(50);
          const nextScene = ctx.store.hasFlag('suitCustomized') ? 'dinomoon' : 'hangar';
          ctx.startLaunchWarp(() => {
            ctx.say(
              [{ speaker: 'nikos', text: nextScene === 'hangar' ? 'Ο Αστροπύραυλος είναι έτοιμος! Πάμε πρώτα στο Εργαστήριο να διαλέξω Σούπερ Στολή!' : 'ΤΡΙΑ... ΔΥΟ... ΕΝΑ... ΕΚΤΟΞΕΥΣΗ! Πάμε στο Δεινο-Φεγγάρι!' }],
              () => ctx.goToScene(nextScene)
            );
          });
        },
      },
    ],
  },

  // =========================================================
  // SCENE 2: SHIP HANGAR & HERO WARDROBE (NEW!)
  // =========================================================
  hangar: {
    id: 'hangar',
    bg: 'assets/bg-hangar.jpg',
    title: 'Το Εργαστήριο του Αστροπύραυλου',
    icon: '🦸',
    sticker: { id: 'dinocool', x: 78, y: 60, emoji: '🦖', label: 'Κρυμμένος Ντίνο-Κουλ!' },
    introDialogue: [
      { speaker: 'nikos', text: 'Ουάου! Εδώ είναι η ντουλάπα με τις Σούπερ Στολές μου και ο πάγκος εφευρέσεων του Ρέξυ!' },
      { speaker: 'rexy', text: 'Διάλεξε τη στολή σου αριστερά και φτιάξε στον πάγκο τον Δεινο-Μεταφραστή για να μιλάμε με τους δεινόσαυρους!' },
    ],
    entities(store) {
      return [
        // Live Hero Nikos wearing his chosen WoW-tier armor + Rexy buddy!
        { id: 'ent-nikos', x: 24, y: 40, w: 14, h: 36, cls: 'hero-actor idle-breathe', html: renderHeroNikosSprite(store.state.heroSuit) },
        { id: 'ent-hrexy', x: 64, y: 56, w: 12, h: 28, cls: 'hero-actor idle-bob',     html: renderRexySprite() },
      ];
    },
    getHint(store) {
      if (!store.hasFlag('suitCustomized')) return 'Πάτα τη φωτεινή ντουλάπα αριστερά για να διαλέξεις χρώμα κάπας και σήμα υπερήρωα!';
      if (!store.hasFlag('translatorBuilt')) return 'Πάτα τον πάγκο στο κέντρο για να συναρμολογήσεις τον Δεινο-Μεταφραστή!';
      return 'Τέλεια! Πάτα την πόρτα δεξιά για να πετάξουμε στο Δεινο-Φεγγάρι!';
    },
    hotspots: [
      {
        id: 'hangar-closet',
        label: 'Ντουλάπα Σούπερ Στολών',
        x: 4, y: 18, w: 22, h: 60,
        isPending: (s) => !s.hasFlag('suitCustomized'),
        onTap(ctx) {
          ctx.openWardrobe(() => {
            ctx.store.setFlag('suitCustomized', true);
            ctx.fx.spawnConfetti(45);
            ctx.say([{ speaker: 'nikos', text: 'ΟΥΑΟΥ! Αυτή η Σούπερ Στολή είναι η πιο ωραία σε όλο τον γαλαξία!' }]);
          });
        },
      },
      {
        id: 'hangar-bench',
        label: 'Πάγκος Εφευρέσεων',
        x: 38, y: 40, w: 28, h: 38,
        isPending: (s) => !s.hasFlag('translatorBuilt'),
        onTap(ctx) {
          if (ctx.store.hasFlag('translatorBuilt')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'rexy', text: 'Ο Δεινο-Μεταφραστής είναι ήδη στο σακίδιό σου!' }]);
            return;
          }
          ctx.store.setFlag('translatorBuilt', true);
          ctx.flyToBackpack(52, 54, ITEMS.dinoTranslator.svg);
          ctx.cheerCharacters();
          ctx.giveItem('dinoTranslator');
          ctx.fx.spawnConfetti(35);
          ctx.say([
            { speaker: 'nikos', text: 'ΖΖΖΤ! Έφτιαξα τον Δεινο-Μεταφραστή! Τώρα μπορώ να μιλάω με κάθε δεινόσαυρο!' },
          ]);
        },
      },
      {
        id: 'hangar-hatch',
        label: 'Πόρτα προς το Δεινο-Φεγγάρι',
        x: 72, y: 20, w: 24, h: 58,
        isPending: (s) => s.hasFlag('suitCustomized') && s.hasFlag('translatorBuilt'),
        onTap(ctx) {
          ctx.store.unlockScene('dinomoon');
          ctx.sound.playRocketLaunch();
          ctx.say(
            [{ speaker: 'nikos', text: 'Πάμε στο Δεινο-Φεγγάρι, Ρέξυ! Η περιπέτεια αρχίζει!' }],
            () => ctx.goToScene('dinomoon')
          );
        },
      },
    ],
  },

  // =========================================================
  // SCENE 3: DINO-MOON SURFACE (Upgraded with Stego + Footprints!)
  // =========================================================
  dinomoon: {
    id: 'dinomoon',
    bg: 'assets/bg-dinomoon.jpg',
    getBg(store) {
      return store.hasFlag('dinoCured') ? 'assets/bg-dinomoon-open.jpg' : 'assets/bg-dinomoon.jpg';
    },
    title: 'Δεινο-Φεγγάρι: Ο Κρατήρας',
    icon: '🦕',
    sticker: { id: 'ptero', x: 52, y: 18, emoji: '🦅', label: 'Κρυμμένος Μικρός Πτεροδάκτυλος!' },
    introDialogue: [
      { speaker: 'tricera', text: 'ΧΙΚ! Γεια σου, Κάπταιν Νίκο! ΧΙΚ! Με έπιασε φοβερός λόξυγκας μπροστά στη σπηλιά!' },
      { speaker: 'rexy', text: 'Ένα Μαγικό Σμούθι με Μπανάνα και Λαμπερό Μανιτάρι σταματάει αμέσως τον λόξυγκα!' },
    ],
    entities(store) {
      return [
        // Friendly Stegosaurus visitor on the crater!
        { id: 'ent-stego', x: 35, y: 52, w: 16, h: 24, cls: 'float-slow', html: renderStegoSprite() },
      ];
    },
    getHint(store) {
      if (!store.hasFlag('bananaTaken')) return 'Πάτα τις κίτρινες Διαστημικές Μπανάνες στον φωτεινό φοίνικα αριστερά!';
      if (!store.hasFlag('mushroomTaken')) return 'Τώρα πάτα τα λαμπερά ροζ μανιτάρια κάτω αριστερά!';
      if (!store.hasFlag('dinoCured')) return 'Δώσε τη Μπανάνα και το Μανιτάρι (ή το Μαγικό Σμούθι) στον Τρικεράτωπα!';
      if (!store.hasFlag('footprintsSolved')) return 'Πάτα τα πατήματα στον κρατήρα κάτω στο κέντρο για να βρεις ένα χρυσό Αστρο-Κέρμα!';
      return 'Πάτα τη λαμπερή Κρυστάλλινη Σπηλιά δεξιά για να μπεις μέσα!';
    },
    hotspots: [
      {
        id: 'dino-bananas',
        label: 'Διαστημικές Μπανάνες',
        x: 17, y: 27, w: 13, h: 26,
        isPending: (s) => !s.hasFlag('bananaTaken'),
        onTap(ctx) {
          if (ctx.store.hasFlag('bananaTaken')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'rexy', text: 'Πήραμε ήδη τη πιο νόστιμη διαστημική μπανάνα!' }]);
            return;
          }
          ctx.store.setFlag('bananaTaken', true);
          ctx.flyToBackpack(22, 38, ITEMS.banana.svg);
          ctx.giveItem('banana');
          ctx.say([{ speaker: 'nikos', text: 'Τέλεια! Πήρα μια Διαστημική Μπανάνα!' }]);
        },
      },
      {
        id: 'dino-mushrooms',
        label: 'Λαμπερά Μανιτάρια',
        x: 3, y: 65, w: 20, h: 19,
        isPending: (s) => !s.hasFlag('mushroomTaken'),
        onTap(ctx) {
          if (ctx.store.hasFlag('mushroomTaken')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'nikos', text: 'Αυτά τα μανιτάρια φωτίζουν σαν ντισκομπάλες!' }]);
            return;
          }
          ctx.store.setFlag('mushroomTaken', true);
          ctx.flyToBackpack(12, 72, ITEMS.mushroom.svg);
          ctx.giveItem('mushroom');
          ctx.say([{ speaker: 'nikos', text: 'Μάζεψα ένα Λαμπερό Μανιτάρι! Μπορώ να το ενώσω με τη Μπανάνα στο σακίδιο!' }]);
        },
      },
      {
        id: 'dino-stego',
        label: 'Στεγόσαυρος Σοφός',
        x: 35, y: 52, w: 17, h: 25,
        isPending: (s) => !s.hasFlag('stegoTalked'),
        onTap(ctx) {
          ctx.store.setFlag('stegoTalked', true);
          ctx.askChoice(
            'stego',
            'Γεια σου Κάπταιν Νίκο! Ξέρω ένα μεγάλο μυστικό για τον Καπετάν Τεντάκουλους! Τι θέλεις να ρωτήσεις;',
            [
              {
                label: '🌙 Ποιο είναι το μυστικό του;',
                reply: [
                  { speaker: 'stego', text: 'Ψιτ... ο Τεντάκουλους φοβάται το σκοτάδι! Κι επίσης τρελαίνεται για Χρυσή Πίτσα από το Διαστημικό Παζάρι!' },
                ],
              },
              {
                label: '🧣 Τι ωραίο κασκόλ έχεις!',
                reply: [
                  { speaker: 'stego', text: 'Χαχα, ευχαριστώ Νίκο! Το έπλεξε η γιαγιά μου! Να θυμάσαι: ο πειρατής φοβάται το σκοτάδι!' },
                ],
              },
            ]
          );
        },
      },
      {
        id: 'dino-footprints',
        label: 'Πατήματα Δεινοσαύρου',
        x: 24, y: 66, w: 14, h: 16,
        isPending: (s) => !s.hasFlag('footprintsSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('footprintsSolved')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'nikos', text: 'Εδώ βρήκα το λαμπερό Αστρο-Κέρμα!' }]);
            return;
          }
          ctx.openPuzzle('footprints', 'Ακολούθησε τα Πατήματα Δεινοσαύρου!', () => {
            ctx.store.setFlag('footprintsSolved', true);
            ctx.flyToBackpack(30, 72, ITEMS.starCoin.svg);
            ctx.giveItem('starCoin');
            ctx.fx.spawnConfetti(35);
            ctx.say([{ speaker: 'nikos', text: 'ΟΥΑΟΥ! Βρήκα ένα χρυσό Αστρο-Κέρμα θαμμένο στον κρατήρα!' }]);
          });
        },
      },
      {
        id: 'dino-tricera',
        label: 'Τρικεράτωψ',
        x: 61, y: 49, w: 20, h: 34,
        isPending: (s) => !s.hasFlag('dinoCured'),
        onTap(ctx, selected) {
          if (ctx.store.hasFlag('dinoCured')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'tricera', text: 'Ευχαριστώ, Σούπερ Κάπταιν Νίκο! Μπες μέσα στην Κρυστάλλινη Σπηλιά!' }]);
            return;
          }
          const hasSmoothie = selected?.id === 'smoothie' || ctx.store.hasItem('smoothie');
          const hasBoth = ctx.store.hasItem('banana') && ctx.store.hasItem('mushroom');
          if (hasSmoothie || hasBoth) {
            ctx.clearSelection();
            ctx.store.removeItem('smoothie');
            ctx.store.removeItem('banana');
            ctx.store.removeItem('mushroom');
            ctx.store.setFlag('smoothieMade', true);
            ctx.store.setFlag('dinoCured', true);
            ctx.store.unlockScene('cave');
            ctx.sound.playSuccess();
            ctx.fx.spawnConfetti(45);
            ctx.say([
              { speaker: 'tricera', text: 'ΓΚΛΟΥΠ-ΓΚΛΟΥΠ! Μιαμ! Τι νόστιμο Μαγικό Σμούθι! ... ΜΠΟΥΡΠ! Χαχαχα!' },
              { speaker: 'tricera', text: 'Ο λόξυγκας πέρασε! Έλα Νίκο, άνοιξα τον δρόμο για την Κρυστάλλινη Σπηλιά!' },
            ]);
            return;
          }
          ctx.sound.playHiccup();
          ctx.say([{ speaker: 'tricera', text: 'ΧΙΚ! Συγγνώμη Νίκο... ΧΙΚ! Μήπως έχεις ένα Μαγικό Σμούθι με μπανάνα και λαμπερό μανιτάρι;' }]);
        },
      },
      {
        id: 'dino-cave',
        label: 'Είσοδος Κρυστάλλινης Σπηλιάς',
        x: 81, y: 34, w: 17, h: 42,
        isPending: (s) => s.hasFlag('dinoCured') && !s.hasFlag('strengthEarned'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('dinoCured')) {
            ctx.sound.playHiccup();
            ctx.say([{ speaker: 'tricera', text: 'ΧΙΚ! Περίμενε λίγο Νίκο, κάθομαι μπροστά στη σπηλιά μέχρι να μου περάσει ο λόξυγκας!' }]);
            return;
          }
          ctx.store.unlockScene('cave');
          ctx.goToScene('cave');
        },
      },
    ],
  },

  // =========================================================
  // SCENE 4: INSIDE THE CRYSTAL CAVE (NEW!)
  // =========================================================
  cave: {
    id: 'cave',
    bg: 'assets/bg-cave.jpg',
    getBg(store) {
      return store.hasFlag('fossilSolved') || store.hasFlag('xylophoneSolved')
        ? 'assets/bg-cave-lit.jpg'
        : 'assets/bg-cave.jpg';
    },
    title: 'Η Κρυστάλλινη Σπηλιά',
    icon: '💎',
    sticker: { id: 'snail', x: 10, y: 72, emoji: '🐌', label: 'Κρυμμένο Κρυστάλλινο Σαλιγκάρι!' },
    introDialogue: [
      { speaker: 'nikos', text: 'Ουάου! Τι μαγική σπηλιά γεμάτη κρυστάλλους!' },
      { speaker: 'rexy', text: 'Φτιάξε τον Αστρο-Τυραννόσαυρο στον τοίχο αριστερά και παίξε τους μουσικούς κρυστάλλους δεξιά!' },
    ],
    entities(store) {
      const f = store.state.flags;
      const list = [];
      if (!f.nightlightTaken) {
        list.push({ id: 'ent-nl', x: 63, y: 54, w: 11, h: 18, cls: 'pulse-soft', html: renderNightlightMushroomSprite() });
      }
      return list;
    },
    getHint(store) {
      if (!store.hasFlag('fossilSolved')) return 'Πάτα τον πέτρινο τοίχο αριστερά για να φτιάξεις το παζλ του Αστρο-Τυραννόσαυρου!';
      if (!store.hasFlag('xylophoneSolved')) return 'Πάτα τους λαμπερούς κρυστάλλους δεξιά για να παίξεις τη μουσική μελωδία!';
      if (!store.hasFlag('nightlightTaken')) return 'Πάρε το Μανιτάρι-Φωτάκι Νύχτας πάνω στο βάθρο δεξιά — θα το χρειαστούμε για τον πειρατή!';
      return 'Τέλεια! Τώρα πάμε στον Σταθμό Υπερηρώων από τον Χάρτη!';
    },
    hotspots: [
      {
        id: 'cave-fossil',
        label: 'Απολίθωμα Αστρο-Τυραννόσαυρου',
        x: 18, y: 26, w: 28, h: 42,
        isPending: (s) => !s.hasFlag('fossilSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('fossilSolved')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'nikos', text: 'Ο Αστρο-Τυραννόσαυρος λάμπει καταπληκτικά!' }]);
            return;
          }
          ctx.openPuzzle('fossil', 'Φτιάξε τον Αστρο-Τυραννόσαυρο!', () => {
            ctx.store.setFlag('fossilSolved', true);
            ctx.fx.spawnConfetti(40);
            ctx.say([{ speaker: 'nikos', text: 'ΦΟΒΕΡΟ! Το απολίθωμα άναψε με χρυσό φως!' }]);
          });
        },
      },
      {
        id: 'cave-xylophone',
        label: 'Μουσικοί Κρύσταλλοι',
        x: 52, y: 22, w: 28, h: 34,
        isPending: (s) => !s.hasFlag('xylophoneSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('xylophoneSolved')) {
            ctx.sound.playNote(2);
            ctx.say([{ speaker: 'rexy', text: 'Οι κρύσταλλοι τραγουδάνε ακόμα τη μελωδία σου!' }]);
            return;
          }
          ctx.openPuzzle('xylophone', 'Μουσικοί Κρύσταλλοι της Σπηλιάς!', () => {
            ctx.store.setFlag('xylophoneSolved', true);
            ctx.fx.spawnConfetti(45);
            ctx.say([{ speaker: 'rexy', text: 'Μπράβο! Το βάθρο ξεκλείδωσε τη Σούπερ Δύναμη και το Μανιτάρι-Φωτάκι!' }]);
          });
        },
      },
      {
        id: 'cave-pedestal',
        label: 'Βάθρο Θησαυρού & Φωτάκι Νύχτας',
        x: 56, y: 54, w: 24, h: 28,
        isPending: (s) => s.hasFlag('fossilSolved') && s.hasFlag('xylophoneSolved') && !s.hasFlag('strengthEarned'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('fossilSolved') || !ctx.store.hasFlag('xylophoneSolved')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'rexy', text: 'Πρώτα λύσε το απολίθωμα αριστερά και τους μουσικούς κρυστάλλους!' }]);
            return;
          }
          if (!ctx.store.hasFlag('strengthEarned')) {
            ctx.store.setFlag('strengthEarned', true);
            ctx.store.setFlag('nightlightTaken', true);
            ctx.flyToBackpack(68, 62, renderNightlightMushroomSprite());
            ctx.shakeStage(false);
            ctx.givePower('strength');
            ctx.giveItem('nightlightMushroom');
            ctx.store.unlockScene('station');
            ctx.fx.spawnConfetti(60);
            ctx.say(
              [
                { speaker: 'nikos', text: 'ΟΥΑΟΥ! Πήρα την Ασπίδα της Σούπερ Δύναμης και το Μανιτάρι-Φωτάκι Νύχτας!' },
                { speaker: 'rexy', text: 'Επόμενη στάση: το Κρησφύγετο των Υπερηρώων!' },
              ],
              () => ctx.goToScene('station')
            );
            return;
          }
          ctx.say([{ speaker: 'nikos', text: 'Πάμε στον Σταθμό Υπερηρώων από τον Χάρτη!' }]);
        },
      },
    ],
  },

  // =========================================================
  // SCENE 5: SUPERHERO STATION HALL (Upgraded with Quiz + Open Portal!)
  // =========================================================
  station: {
    id: 'station',
    bg: 'assets/bg-station.jpg',
    getBg(store) {
      const f = store.state.flags;
      return f.vaultOpened || (f.constellationSolved && f.musicLockSolved && f.robotQuizSolved)
        ? 'assets/bg-station-open.jpg'
        : 'assets/bg-station.jpg';
    },
    title: 'Κρησφύγετο Υπερηρώων',
    icon: '⚡',
    sticker: { id: 'web', x: 46, y: 20, emoji: '🕸️', label: 'Κρυμμένος Σούπερ Ιστός!' },
    introDialogue: [
      { speaker: 'robot', text: 'ΜΠΙΠ-ΜΠΟΠ! Καλώς ήρθες, Κάπταιν Νίκο! Λύσε τον αστερισμό, τη μελωδία και απάντησε στο κουίζ μου για να ανοίξει το Θησαυροφυλάκιο!' },
    ],
    entities() {
      return [];
    },
    getHint(store) {
      if (!store.hasFlag('constellationSolved')) return 'Πάτα το στρογγυλό παράθυρο αριστερά για τον Κεραυνό των Υπερηρώων!';
      if (!store.hasFlag('musicLockSolved')) return 'Πάτα τα 4 χρωματιστά μουσικά κουμπιά δίπλα στην πόρτα!';
      if (!store.hasFlag('robotQuizSolved')) return 'Μίλα με το ρομποτάκι Μπίπ-Μπόπ δεξιά για το αστείο κουίζ υπερηρώων!';
      return 'Η Πόρτα των Υπερηρώων άνοιξε! Πάτησέ την για να μπεις στο Θησαυροφυλάκιο!';
    },
    hotspots: [
      {
        id: 'station-window',
        label: 'Παράθυρο Αστερισμών',
        x: 10, y: 18, w: 34, h: 63,
        isPending: (s) => !s.hasFlag('constellationSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('constellationSolved')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'nikos', text: 'Ο αστερισμός του Κεραυνού λάμπει ακόμα στον ουρανό!' }]);
            return;
          }
          ctx.openPuzzle('constellation', 'Αστερισμός του Υπερήρωα!', () => {
            ctx.store.setFlag('constellationSolved', true);
            ctx.fx.spawnConfetti(40);
            ctx.say([{ speaker: 'nikos', text: 'ΦΟΒΕΡΟ! Ζωγράφισα τον Κεραυνό των Υπερηρώων στα αστέρια!' }]);
          });
        },
      },
      {
        id: 'station-keypad',
        label: 'Μουσικό Πληκτρολόγιο',
        x: 51, y: 47, w: 16, h: 18,
        isPending: (s) => !s.hasFlag('musicLockSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('musicLockSolved')) {
            ctx.sound.playNote(2);
            ctx.say([{ speaker: 'robot', text: 'Μπιπ-μποπ! Η μυστική μελωδία παίχτηκε τέλεια!' }]);
            return;
          }
          ctx.openPuzzle('music', 'Μυστική Μελωδία Υπερηρώων!', () => {
            ctx.store.setFlag('musicLockSolved', true);
            ctx.fx.spawnConfetti(40);
            ctx.say([{ speaker: 'robot', text: 'ΜΠΙΠ-ΜΠΟΠ! Τι φανταστική μουσική, Κάπταιν Νίκο!' }]);
          });
        },
      },
      {
        id: 'station-robot',
        label: 'Ρομπότ Μπίπ-Μπόπ',
        x: 84, y: 34, w: 14, h: 28,
        isPending: (s) => !s.hasFlag('robotQuizSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('robotQuizSolved')) {
            ctx.sound.playNote(3);
            ctx.say([{ speaker: 'robot', text: 'Μπιπ-μποπ! Είσαι αληθινός υπερήρωας, Κάπταιν Νίκο!' }]);
            return;
          }
          ctx.askChoice(
            'robot',
            'Μπιπ-μποπ! Μυστική ερώτηση ασφαλείας: Ποια είναι η μεγαλύτερη δύναμη ενός Σούπερ Υπερήρωα;',
            [
              {
                label: '💛 Να βοηθάει τους φίλους του!',
                onPick: () => {
                  ctx.store.setFlag('robotQuizSolved', true);
                  ctx.sound.playSuccess();
                  ctx.fx.spawnConfetti(35);
                },
                reply: [{ speaker: 'robot', text: 'ΜΠΙΠ-ΜΠΟΠ! ΣΩΣΤΟ! Η καλή καρδιά είναι η πιο δυνατή υπερδύναμη!' }],
              },
              {
                label: '🍦 Να τρώει 100 παγωτά!',
                onPick: () => {
                  ctx.store.setFlag('robotQuizSolved', true);
                  ctx.sound.playBoing();
                },
                reply: [{ speaker: 'robot', text: 'Χαχαχα, μπιπ-μποπ! Μ’ αρέσει το χιούμορ σου, Νίκο! Πέρασες το τεστ!' }],
              },
            ]
          );
        },
      },
      {
        id: 'station-vault',
        label: 'Πόρτα Θησαυροφυλακίου',
        x: 67, y: 27, w: 19, h: 55,
        isPending: (s) => s.hasFlag('constellationSolved') && s.hasFlag('musicLockSolved') && s.hasFlag('robotQuizSolved'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('constellationSolved') || !ctx.store.hasFlag('musicLockSolved') || !ctx.store.hasFlag('robotQuizSolved')) {
            ctx.sound.playError();
            ctx.say([{ speaker: 'robot', text: 'Λύσε πρώτα τον αστερισμό, τη μουσική και το αστείο κουίζ μου!' }]);
            return;
          }
          ctx.store.setFlag('vaultOpened', true);
          ctx.store.unlockScene('vault');
          ctx.sound.playSuccess();
          ctx.goToScene('vault');
        },
      },
    ],
  },

  // =========================================================
  // SCENE 6: SUPERHERO VAULT & TRAINING ROOM (NEW!)
  // =========================================================
  vault: {
    id: 'vault',
    bg: 'assets/bg-vault.jpg',
    getBg(store) {
      return store.hasFlag('targetPracticeSolved') ? 'assets/bg-vault-lit.jpg' : 'assets/bg-vault.jpg';
    },
    title: 'Το Θησαυροφυλάκιο των Υπερηρώων',
    icon: '🛡️',
    sticker: { id: 'cape', x: 14, y: 24, emoji: '🦸', label: 'Κρυμμένη Χρυσή Κάπα!' },
    introDialogue: [
      { speaker: 'nikos', text: 'ΟΥΑΟΥ! Κοίτα όλα τα γκάτζετ των υπερηρώων! Πρέπει να σηκώσω τον αστεροειδή δεξιά και να περάσω την εκπαίδευση λέιζερ!' },
    ],
    entities(store) {
      const f = store.state.flags;
      const list = [
        { id: 'ent-vnikos', x: 12, y: 46, w: 13, h: 34, cls: 'float-slow', html: renderHeroNikosSprite(store.state.heroSuit) },
      ];
      if (!f.asteroidLifted) {
        list.push({ id: 'ent-rock', x: 74, y: 50, w: 17, h: 24, cls: 'pulse-soft', html: renderFoamAsteroidSprite() });
      }
      return list;
    },
    getHint(store) {
      if (!store.hasFlag('asteroidLifted')) return 'Χρησιμοποίησε τη Σούπερ Δύναμη στον γκρι αστεροειδή δεξιά για να ελευθερώσεις το σεντούκι!';
      if (!store.hasFlag('targetPracticeSolved')) return 'Πάτα τη φωτεινή αρένα στο κέντρο για την εκπαίδευση με το Σούπερ Λέιζερ!';
      return 'Πήρες όλες τις υπερδυνάμεις! Πάμε στο Διαστημικό Παζάρι από τον Χάρτη!';
    },
    hotspots: [
      {
        id: 'vault-asteroid',
        label: 'Αστεροειδής πάνω στο Σεντούκι',
        x: 72, y: 48, w: 22, h: 30,
        isPending: (s) => !s.hasFlag('asteroidLifted'),
        onTap(ctx) {
          if (ctx.store.hasFlag('asteroidLifted')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'nikos', text: 'Πανέυκολο με τη Σούπερ Δύναμη!' }]);
            return;
          }
          ctx.store.setFlag('asteroidLifted', true);
          ctx.shakeStage(true);
          ctx.cheerCharacters();
          ctx.givePower('grapple');
          ctx.fx.spawnConfetti(45);
          ctx.say([{ speaker: 'nikos', text: 'ΧΟΥΠ! Σήκωσα τον αστεροειδή με τη Σούπερ Δύναμη και πήρα τον Σούπερ Γάντζο-Ιστό!' }]);
        },
      },
      {
        id: 'vault-arena',
        label: 'Αρένα Εκπαίδευσης Λέιζερ',
        x: 34, y: 42, w: 32, h: 36,
        isPending: (s) => !s.hasFlag('targetPracticeSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('targetPracticeSolved')) {
            ctx.sound.playLaser();
            ctx.say([{ speaker: 'rexy', text: 'Είσαι ο καλύτερος σκοπευτής του γαλαξία! Πάμε στο Διαστημικό Παζάρι!' }]);
            return;
          }
          ctx.openPuzzle('targets', 'Εκπαίδευση Σούπερ Λέιζερ!', () => {
            ctx.store.setFlag('targetPracticeSolved', true);
            ctx.store.setFlag('gadgetsClaimed', true);
            ctx.givePower('laser');
            ctx.store.unlockScene('bazaar');
            ctx.fx.spawnConfetti(60);
            ctx.say(
              [
                { speaker: 'nikos', text: 'ΝΑΙ!! Τώρα έχω και το Σούπερ Λέιζερ!' },
                { speaker: 'rexy', text: 'Επόμενη στάση: το Διαστημικό Παζάρι για τη Χρυσή Πίτσα και μια αστεία μεταμφίεση!' },
              ],
              () => ctx.goToScene('bazaar')
            );
          });
        },
      },
    ],
  },

  // =========================================================
  // SCENE 7: COSMIC SPACE BAZAAR (NEW! Pure Monkey Island!)
  // =========================================================
  bazaar: {
    id: 'bazaar',
    bg: 'assets/bg-bazaar.jpg',
    getBg(store) {
      return store.hasFlag('lookoutFooled') ? 'assets/bg-bazaar-open.jpg' : 'assets/bg-bazaar.jpg';
    },
    title: 'Το Διαστημικό Παζάρι',
    icon: '🍕',
    sticker: { id: 'duck', x: 56, y: 74, emoji: '🦆', label: 'Κρυμμένο Διαστημικό Παπάκι!' },
    introDialogue: [
      { speaker: 'chef', text: 'Καλώς τον Σούπερ Κάπταιν Νίκο! Βοήθησέ με στη ζυγαριά να ψήσουμε τη θρυλική Χρυσή Πίτσα-Σπέσιαλ!' },
      { speaker: 'rexy', text: 'Και δες δεξιά: ένας Τυραννόσαυρος-Πειρατής φυλάει την πύλη! Πάρε μια Πειρατική Μεταμφίεση από τον πάγκο στο κέντρο!' },
    ],
    entities(store) {
      const f = store.state.flags;
      return [
        { id: 'ent-chef', x: 16, y: 48, w: 13, h: 28, cls: 'float-slow', html: renderChefSprite() },
        { id: 'ent-lookout', x: f.lookoutFooled ? 66 : 75, y: 44, w: 15, h: 34, cls: 'float-slow', html: renderLookoutSprite(f.lookoutFooled) },
      ];
    },
    getHint(store) {
      if (!store.hasFlag('balanceScaleSolved')) return 'Πάτα τον Σεφ στην Πιτσαρία αριστερά για να ζυγίσεις τα φρούτα και να πάρεις τη Χρυσή Πίτσα!';
      if (!store.hasFlag('disguiseBuilt')) return 'Πάτα τον πάγκο με τα καπέλα στο κέντρο για να φτιάξεις Πειρατική Μεταμφίεση!';
      if (!store.hasFlag('lookoutFooled')) return 'Φόρα την Πειρατική Μεταμφίεση και μίλα στον Τυραννόσαυρο-Πειρατή δεξιά!';
      return 'Η πύλη άνοιξε! Πάτα τη μωβ Πύλη δεξιά για να πας στο Πειρατικό Αστεροειδές!';
    },
    hotspots: [
      {
        id: 'bazaar-pizzeria',
        label: 'Διαστημική Πιτσαρία του Σεφ',
        x: 6, y: 36, w: 28, h: 44,
        isPending: (s) => !s.hasFlag('balanceScaleSolved'),
        onTap(ctx) {
          if (ctx.store.hasFlag('balanceScaleSolved')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'chef', text: 'Καλή όρεξη! Η Χρυσή Πίτσα-Σπέσιαλ θα ξετρελάνει κάθε πειρατή!' }]);
            return;
          }
          ctx.openPuzzle('scale', 'Ζυγαριά της Χρυσής Πίτσας!', () => {
            ctx.store.setFlag('balanceScaleSolved', true);
            ctx.store.removeItem('starCoin');
            ctx.giveItem('goldenPizza');
            ctx.fx.spawnConfetti(45);
            ctx.say([{ speaker: 'chef', text: 'ΜΠΡΑΒΟ! Ορίστε η θρυλική Χρυσή Πίτσα-Σπέσιαλ, Κάπταιν Νίκο!' }]);
          });
        },
      },
      {
        id: 'bazaar-costume',
        label: 'Πάγκος Πειρατικών Καπέλων',
        x: 38, y: 38, w: 24, h: 38,
        isPending: (s) => !s.hasFlag('disguiseBuilt'),
        onTap(ctx) {
          if (ctx.store.hasFlag('disguiseBuilt')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'nikos', text: 'Χαχα, έχω ήδη το πιο αστείο πειρατικό καπέλο και μουστάκι!' }]);
            return;
          }
          ctx.store.setFlag('disguiseBuilt', true);
          ctx.giveItem('pirateDisguise');
          ctx.fx.spawnConfetti(35);
          ctx.say([{ speaker: 'nikos', text: 'Χιχι! Έφτιαξα Πειρατική Μεταμφίεση με καπέλο και τεράστιο μουστάκι!' }]);
        },
      },
      {
        id: 'bazaar-lookout',
        label: 'Τυραννόσαυρος-Πειρατής',
        x: 68, y: 36, w: 18, h: 42,
        isPending: (s) => !s.hasFlag('lookoutFooled'),
        onTap(ctx) {
          if (ctx.store.hasFlag('lookoutFooled')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'lookout', text: 'Χαχαχα, πέρασε ελεύθερα, Καπετάν Μουστάκια!' }]);
            return;
          }
          if (!ctx.store.hasItem('pirateDisguise')) {
            ctx.sound.playError();
            ctx.say([{ speaker: 'lookout', text: 'Αργκ! Μόνο πειρατές με καπέλο και μουστάκι περνάνε από αυτή την πύλη!' }]);
            return;
          }
          ctx.askChoice(
            'lookout',
            'Σταμάτα εκεί! Ποιος είσαι εσύ με αυτό το φοβερό μουστάκι;',
            [
              {
                label: '🏴‍☠️ «Αργκ! Είμαι ο Καπετάν Μουστάκιας!»',
                onPick: () => {
                  ctx.store.setFlag('lookoutFooled', true);
                  ctx.store.unlockScene('pirate');
                  ctx.sound.playSuccess();
                  ctx.fx.spawnConfetti(40);
                },
                reply: [{ speaker: 'lookout', text: 'ΧΑΧΑΧΑ! Τι αστείο όνομα! Πέρασε μέσα στην πύλη, Καπετάν Μουστάκια!' }],
              },
              {
                label: '🍕 «Έφερα πίτσα για τον Τεντάκουλους!»',
                onPick: () => {
                  ctx.store.setFlag('lookoutFooled', true);
                  ctx.store.unlockScene('pirate');
                  ctx.sound.playSuccess();
                  ctx.fx.spawnConfetti(40);
                },
                reply: [{ speaker: 'lookout', text: 'ΩΩΩ! Πίτσα! Γρήγορα, πέρασε μέσα από την πύλη πριν κρυώσει!' }],
              },
            ]
          );
        },
      },
      {
        id: 'bazaar-portal',
        label: 'Πύλη προς Πειρατικό Αστεροειδές',
        x: 84, y: 24, w: 15, h: 52,
        isPending: (s) => s.hasFlag('lookoutFooled'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('lookoutFooled')) {
            ctx.sound.playError();
            ctx.say([{ speaker: 'lookout', text: 'Πρώτα μίλα μαζί μου με πειρατική μεταμφίεση!' }]);
            return;
          }
          ctx.store.unlockScene('pirate');
          ctx.goToScene('pirate');
        },
      },
    ],
  },

  // =========================================================
  // SCENE 8: PIRATE LAVA DOCK (Upgraded with Drawbridge + Rover + Crab Sprite!)
  // =========================================================
  pirate: {
    id: 'pirate',
    bg: 'assets/bg-pirate.jpg',
    getBg(store) {
      return store.hasFlag('roverSolved') || store.hasFlag('laserPuzzleSolved')
        ? 'assets/bg-pirate-ready.jpg'
        : 'assets/bg-pirate.jpg';
    },
    title: 'Πειρατικό Αστεροειδές: Αποβάθρα',
    icon: '🌋',
    sticker: { id: 'skull', x: 49, y: 20, emoji: '☠️', label: 'Κρυμμένο Γελαστό Κρανίο!' },
    introDialogue: [
      { speaker: 'nikos', text: 'Φτάσαμε στην αποβάθρα του πειρατή! Πρέπει να περάσω τη λάβα, να κατεβάσω τη γέφυρα για τον Ρέξυ και να πάρω το κλειδί από τον Ρομπο-Κάβουρα!' },
    ],
    entities(store) {
      const f = store.state.flags;
      const list = [
        // Live Captain Nikos: starts on left rocky ledge, swings heroically onto the wooden dock!
        {
          id: 'ent-pirate-nikos',
          x: f.chasmCrossed ? 48 : 11,
          y: f.chasmCrossed ? 48 : 52,
          w: 13,
          h: 32,
          cls: 'hero-actor pirate-nikos idle-breathe',
          html: renderHeroNikosSprite(store.state.heroSuit),
        },
        { id: 'ent-crab', x: 64, y: 54, w: 15, h: 22, cls: f.laserPuzzleSolved ? 'wiggle-fast' : 'float-slow', html: renderRobotCrabSprite(f.laserPuzzleSolved) },
      ];
      if (f.roverSolved) {
        list.push({ id: 'ent-pirate-rexy', x: 37, y: 54, w: 11, h: 26, cls: 'hero-actor idle-bob', html: renderRexySprite() });
      }
      return list;
    },
    getHint(store) {
      if (!store.hasFlag('chasmCrossed')) return 'Πάτα τον γάντζο ψηλά πάνω από τη λάβα για να περάσεις με τον Σούπερ Γάντζο-Ιστό!';
      if (!store.hasFlag('roverSolved')) return 'Πάτα τη γέφυρα / το μπαούλο στο κέντρο για να οδηγήσεις το ρομποτάκι στον διακόπτη της γέφυρας!';
      if (!store.hasFlag('laserPuzzleSolved')) return 'Πάτα τον μωβ κρύσταλλο λέιζερ δίπλα στον Ρομπο-Κάβουρα για να τον γαργαλήσεις!';
      return 'Πήρες το Κλειδί του Γαλεονιού! Πάτα την πόρτα/κατάστρωμα δεξιά για να ανέβεις στο Πειρατικό Γαλεόνι!';
    },
    hotspots: [
      {
        id: 'pirate-hook',
        label: 'Γάντζος πάνω από τη Λάβα',
        x: 33, y: 17, w: 12, h: 25,
        isPending: (s) => !s.hasFlag('chasmCrossed'),
        onTap(ctx) {
          if (ctx.store.hasFlag('chasmCrossed')) {
            ctx.sound.playBoing();
            ctx.cheerCharacters();
            ctx.say([{ speaker: 'nikos', text: 'Περάσαμε ήδη απέναντι με τέλειο άλμα υπερήρωα!' }]);
            return;
          }
          // Play live heroic Grapple-Web Swing animation across the lava chasm!
          ctx.sound.playLaser();
          window.__nikosSwinging = true;
          const nikosEl = document.querySelector('#scene-overlays .pirate-nikos');
          if (nikosEl) {
            nikosEl.classList.remove('idle-breathe');
            nikosEl.classList.add('grapple-swing');
          }
          setTimeout(() => {
            window.__nikosSwinging = false;
            ctx.store.setFlag('chasmCrossed', true);
            ctx.sound.playSuccess();
            ctx.shakeStage(false);
            ctx.cheerCharacters();
            ctx.fx.spawnConfetti(40);
            ctx.say([{ speaker: 'nikos', text: 'ΓΙΟΥΠΙΙΙ! Σούπερ Γάντζος-Ιστός! Πέρασα πάνω από τη λάβα σαν πραγματικός υπερήρωας!' }]);
          }, 820);
        },
      },
      {
        id: 'pirate-rover-switch',
        label: 'Διακόπτης Γέφυρας (Ρομποτάκι)',
        x: 82, y: 52, w: 16, h: 24,
        isPending: (s) => s.hasFlag('chasmCrossed') && !s.hasFlag('roverSolved'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('chasmCrossed')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'nikos', text: 'Πρώτα πρέπει να περάσω τη λάβα με τον Σούπερ Γάντζο!' }]);
            return;
          }
          if (ctx.store.hasFlag('roverSolved')) {
            ctx.sound.playTap();
            ctx.say([{ speaker: 'rexy', text: 'Η ξύλινη γέφυρα κατέβηκε! Πέρασα κι εγώ, Κάπταιν Νίκο!' }]);
            return;
          }
          ctx.openPuzzle('rover', 'Οδήγησε το Ρομποτάκι στη Γέφυρα!', () => {
            ctx.store.setFlag('roverSolved', true);
            ctx.shakeStage(true);
            ctx.fx.spawnConfetti(40);
            ctx.say([{ speaker: 'rexy', text: 'ΜΠΡΑΒΟ! Η γέφυρα κατέβηκε! Τώρα ας γαργαλήσουμε τον Ρομπο-Κάβουρα!' }]);
          });
        },
      },
      {
        id: 'pirate-laser-crystal',
        label: 'Κρύσταλλος Λέιζερ & Ρομπο-Κάβουρας',
        x: 57, y: 36, w: 23, h: 40,
        isPending: (s) => s.hasFlag('chasmCrossed') && !s.hasFlag('laserPuzzleSolved'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('chasmCrossed')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'nikos', text: 'Πρώτα πέρασε πάνω από τη λάβα!' }]);
            return;
          }
          if (ctx.store.hasFlag('laserPuzzleSolved')) {
            ctx.sound.playBoing();
            ctx.say([{ speaker: 'rexy', text: 'Χιχι, ο Ρομπο-Κάβουρας ακόμα γελάει ανάποδα!' }]);
            return;
          }
          ctx.openPuzzle('laser', 'Γαργάλησε τον Ρομπο-Κάβουρα με Λέιζερ!', () => {
            ctx.store.setFlag('laserPuzzleSolved', true);
            ctx.store.setFlag('galleonKeyTaken', true);
            ctx.giveItem('galleonKey');
            ctx.store.unlockScene('galleon');
            ctx.fx.spawnConfetti(45);
            ctx.say([{ speaker: 'nikos', text: 'ΧΑΧΑΧΑ! Του έπεσε το Κλειδί του Γαλεονιού! Πάμε πάνω στο Πειρατικό Γαλεόνι!' }]);
          });
        },
      },
      {
        id: 'pirate-board-galleon',
        label: 'Ανέβα στο Πειρατικό Γαλεόνι!',
        x: 70, y: 10, w: 26, h: 38,
        isPending: (s) => s.hasFlag('laserPuzzleSolved'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('laserPuzzleSolved')) {
            ctx.sound.playError();
            ctx.say([{ speaker: 'nikos', text: 'Πρέπει πρώτα να πάρω το Κλειδί του Γαλεονιού από τον Ρομπο-Κάβουρα!' }]);
            return;
          }
          ctx.store.unlockScene('galleon');
          ctx.goToScene('galleon');
        },
      },
    ],
  },

  // =========================================================
  // SCENE 9: PIRATE GALLEON BOSS SHOWDOWN + HEARTWARMING TWIST! (NEW!)
  // =========================================================
  galleon: {
    id: 'galleon',
    bg: 'assets/bg-galleon.jpg',
    title: 'Το Πειρατικό Γαλεόνι',
    icon: '🏴‍☠️',
    sticker: { id: 'parrot', x: 26, y: 42, emoji: '🦜', label: 'Κρυμμένος Πειρατικός Παπαγάλος!' },
    introDialogue: [
      { speaker: 'pirate', text: 'ΜΠΟΥΑΧΑΧΑ! Καλώς τον Κάπταιν Νίκο στο Γαλεόνι μου! Προκάλεσέ με σε Μονομαχία Αστείων αν τολμάς!' },
    ],
    entities(store) {
      const f = store.state.flags;
      const pirateMode = f.nightlightGifted
        ? 'nightlight_friend'
        : f.pirateEatingPizza
        ? 'eating_pizza'
        : 'boasting';

      return [
        // Customized Hero Nikos on the left deck!
        { id: 'ent-gnikos', x: 10, y: 48, w: 14, h: 34, cls: 'float-slow', html: renderHeroNikosSprite(store.state.heroSuit) },
        // Captain Tentaculus DYNAMICALLY transforming across 3 visual sprite states!
        { id: 'ent-tentaculus', x: 56, y: 34, w: 20, h: 42, cls: f.pirateEatingPizza ? 'wiggle-slow' : 'float-slow', html: renderTentaculusSprite(pirateMode) },
        // Golden Star Energy Cage DYNAMICALLY unlocking!
        { id: 'ent-cage', x: 78, y: 32, w: 18, h: 42, cls: f.cageUnlocked ? 'pulse-soft' : '', html: renderStarCageSprite(f.cageUnlocked) },
      ];
    },
    getHint(store) {
      if (!store.hasFlag('jokeDuelWon')) return 'Πάτα τον Καπετάν Τεντάκουλους για τη Μονομαχία Αστείων!';
      if (!store.hasFlag('pirateEatingPizza')) return 'Δώσε τη Χρυσή Πίτσα-Σπέσιαλ (ή την Πίτσα) στον Καπετάν Τεντάκουλους!';
      if (!store.hasFlag('cageUnlocked')) return 'Τώρα που τρώει πίτσα, πάτα το ενεργειακό κλουβί δεξιά για να ελευθερώσεις το Χρυσό Αστέρι!';
      return 'Ο Τεντάκουλους φοβάται το σκοτάδι! Πάτησέ τον για να του χαρίσεις το Μανιτάρι-Φωτάκι Νύχτας!';
    },
    hotspots: [
      {
        id: 'galleon-pirate',
        label: 'Καπετάν Τεντάκουλους',
        x: 56, y: 34, w: 21, h: 44,
        isPending: (s) => !s.hasFlag('jokeDuelWon') || !s.hasFlag('pirateEatingPizza') || (s.hasFlag('cageUnlocked') && !s.hasFlag('nightlightGifted')),
        onTap(ctx) {
          // Stage 1: Monkey Island Joke Duel
          if (!ctx.store.hasFlag('jokeDuelWon')) {
            ctx.openPuzzle('jokeduel', 'Μονομαχία Αστείων με τον Πειρατή!', () => {
              ctx.store.setFlag('jokeDuelWon', true);
              ctx.fx.spawnConfetti(40);
              ctx.say([
                { speaker: 'pirate', text: 'ΧΑΧΑΧΑΧΑ! Σταμάτα, πόνεσε η κοιλιά μου από τα γέλια! ...Ωχ, και τώρα πείνασα φοβερά για πίτσα!' },
              ]);
            });
            return;
          }

          // Stage 2: Feed him Pizza (SPRITE TRANSFORMS TO EATING PIZZA!)
          if (!ctx.store.hasFlag('pirateEatingPizza')) {
            if (ctx.store.hasItem('goldenPizza') || ctx.store.hasItem('pizza')) {
              ctx.clearSelection();
              ctx.store.removeItem('goldenPizza');
              ctx.store.removeItem('pizza');
              ctx.store.setFlag('pirateEatingPizza', true);
              ctx.sound.playSuccess();
              ctx.fx.spawnConfetti(40);
              ctx.say([
                { speaker: 'pirate', text: 'ΩΩΩ!! ΧΡΥΣΗ ΔΙΑΣΤΗΜΙΚΗ ΠΙΤΣΑ!! ΜΙΑΜ-ΜΙΑΜ-ΜΙΑΜ! Δεν με νοιάζει τίποτα άλλο!' },
                { speaker: 'nikos', text: 'Χαχα, κοίτα τον πώς τρώει! Τώρα μπορώ να ξεκλειδώσω το Χρυσό Αστέρι!' },
              ]);
              return;
            }
            ctx.say([{ speaker: 'pirate', text: 'Πεινάω για Χρυσή Πίτσα από το Διαστημικό Παζάρι!' }]);
            return;
          }

          // Stage 4: Heartwarming Twist — Gift him the Glowing Moon-Mushroom Night-Light!
          if (ctx.store.hasFlag('cageUnlocked') && !ctx.store.hasFlag('nightlightGifted')) {
            ctx.clearSelection();
            ctx.store.removeItem('nightlightMushroom');
            ctx.store.setFlag('nightlightGifted', true);
            ctx.store.setFlag('starRescued', true);
            ctx.sound.playFanfare();
            ctx.fx.spawnConfetti(100);
            ctx.say(
              [
                { speaker: 'nikos', text: 'Μη στεναχωριέσαι, Καπετάν Τεντάκουλους! Σου χαρίζω αυτό το Μανιτάρι-Φωτάκι Νύχτας για να μη φοβάσαι ποτέ το σκοτάδι!' },
                { speaker: 'pirate', text: 'Αχ, Νίκο! Είναι το πιο όμορφο δώρο του κόσμου! Ευχαριστώ! Μπορώ να έρθω κι εγώ στο Μεγάλο Πάρτι;' },
                { speaker: 'nikos', text: 'ΦΥΣΙΚΑ! Όλοι είμαστε φίλοι στον γαλαξία! ΠΑΜΕ ΓΙΑ ΠΑΡΤΙ!!' },
              ],
              () => ctx.goToScene('victory')
            );
            return;
          }

          ctx.sound.playBoing();
          ctx.say([{ speaker: 'pirate', text: 'Μιαμ-μιαμ! Τι νόστιμη πίτσα!' }]);
        },
      },
      {
        id: 'galleon-cage',
        label: 'Ενεργειακό Κλουβί Χρυσού Αστεριού',
        x: 78, y: 32, w: 19, h: 44,
        isPending: (s) => s.hasFlag('pirateEatingPizza') && !s.hasFlag('cageUnlocked'),
        onTap(ctx) {
          if (!ctx.store.hasFlag('pirateEatingPizza')) {
            ctx.sound.playError();
            ctx.say([{ speaker: 'pirate', text: 'Όχι τόσο γρήγορα! Πρώτα κέρδισέ με στα αστεία και δώσε μου πίτσα!' }]);
            return;
          }
          if (!ctx.store.hasFlag('cageUnlocked')) {
            ctx.store.setFlag('cageUnlocked', true);
            ctx.sound.playSuccess();
            ctx.fx.spawnConfetti(60);
            ctx.say([
              { speaker: 'nikos', text: 'ΣΟΥΠΕΡ ΔΥΝΑΜΗ + ΓΑΝΤΖΟΣ + ΛΕΙΖΕΡ! Το κλουβί άνοιξε και το Χρυσό Αστέρι είναι ελεύθερο!' },
              { speaker: 'pirate', text: 'Σνιφ... συγγνώμη Νίκο! Το πήρα μόνο επειδή φοβάμαι το σκοτάδι τη νύχτα στο διάστημα...' },
              { speaker: 'rexy', text: 'Κάπταιν Νίκο! Πάτα τον Τεντάκουλους για να του χαρίσεις το Μανιτάρι-Φωτάκι Νύχτας!' },
            ]);
          }
        },
      },
    ],
  },

  // =========================================================
  // SCENE 10: VICTORY PARTY + STICKER ALBUM
  // =========================================================
  victory: {
    id: 'victory',
    bg: 'assets/bg-victory.jpg',
    title: 'Μεγάλο Γαλαξιακό Πάρτι!',
    icon: '🏆',
    sticker: { id: 'star', x: 50, y: 58, emoji: '🌟', label: 'Χρυσό Αστέρι του Νίκου!' },
    entities(store) {
      return [
        { id: 'ent-v-nikos',  x: 12, y: 50, w: 14, h: 34, cls: 'hero-actor idle-breathe', html: renderHeroNikosSprite(store.state.heroSuit) },
        { id: 'ent-v-rexy',   x: 26, y: 56, w: 12, h: 28, cls: 'hero-actor idle-bob',     html: renderRexySprite() },
        { id: 'ent-v-pirate', x: 74, y: 44, w: 16, h: 36, cls: 'float-slow',              html: renderTentaculusSprite('nightlight_friend') },
      ];
    },
    hotspots: [],
  },
};

export const COMBINATIONS = [
  {
    a: 'banana',
    b: 'mushroom',
    result: 'smoothie',
    dialogue: [
      { speaker: 'nikos', text: 'ΣΛΟΥΡΠ! Ένωσα τη Διαστημική Μπανάνα με το Λαμπερό Μανιτάρι και έφτιαξα Μαγικό Σμούθι!' },
    ],
  },
];

export function findCombination(itemA, itemB) {
  return COMBINATIONS.find((c) => (c.a === itemA && c.b === itemB) || (c.a === itemB && c.b === itemA));
}

export { ITEMS, POWERS, STICKERS };
