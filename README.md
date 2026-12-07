# Σούπερ Κάπταιν Νίκος — Διαστημική Περιπέτεια 🚀🦕⚡

An interactive, 2D-cartoon "Space Monkey Island" point-and-click puzzle adventure in Greek, created for 6-year-old **Nikos** and designed for landscape tablets.

## Features
- **5 Illustrated 2D Cartoon Scenes:** Spaceship Bridge («Αστροπύραυλος»), Dino-Moon (with a hiccuping space Triceratops), Superhero Space Station, Captain Tentaculus's Pirate Asteroid, and the Galactic Victory Party.
- **4 Touch-Friendly Mini-Puzzles:** Color Wire-Connect, Superhero Lightning Constellation, Alien Music Lock, and Laser & Mirror Bounce — plus Monkey-Island backpack item crafting (Space Banana + Glowing Mushroom = Magic Smoothie!).
- **100% Greek UI & Voiceover:** Built-in Greek Web Speech API (`el-GR`) dialogue narration + synthesized Web Audio cartoon sound effects, plus **Rexy** the robotic T-Rex hint buddy.
- **Zero Backend Required:** Progress auto-saves to `localStorage` (`nikos_space_adventure_v1`) and includes a tablet PWA `manifest.webmanifest`.

## Run Locally
Because the game uses ES Modules, serve the folder with any static HTTP server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser (or via your local network IP on a tablet).

## Deploy to GitHub Pages
1. Commit and push to `main`.
2. In your GitHub repo settings, go to **Pages** → **Deploy from a branch** → select `main` / `/ (root)`.
3. Open the GitHub Pages URL on the tablet and tap **Add to Home Screen** to launch it fullscreen like a native app.
