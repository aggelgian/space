// Real-time 60fps Canvas Shaders, Volumetric Lighting & Particles for Scenes 2–10
// Gives every world its own living atmosphere that reacts dynamically to puzzle progress!

export class SceneShaderEngine {
  constructor() {
    this.spores = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 2.5,
      vy: 0.0005 + Math.random() * 0.0008,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.5 ? 'cyan' : 'pink',
    }));
    this.bubbles = [];
    this.embers = Array.from({ length: 30 }, () => ({
      x: 0.30 + Math.random() * 0.22,
      y: Math.random(),
      vy: 0.0012 + Math.random() * 0.0022,
      vx: (Math.random() - 0.5) * 0.0008,
      r: 1.4 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
    }));
    this.portalParticles = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      dist: 0.02 + Math.random() * 0.09,
      speed: 0.025 + Math.random() * 0.03,
    }));
    this.lastBubble = 0;
  }

  render(sceneId, ctx, w, h, ts, flags = {}) {
    switch (sceneId) {
      case 'hangar':   this._hangar(ctx, w, h, ts, flags); break;
      case 'dinomoon': this._dinomoon(ctx, w, h, ts, flags); break;
      case 'cave':     this._cave(ctx, w, h, ts, flags); break;
      case 'station':  this._station(ctx, w, h, ts, flags); break;
      case 'vault':    this._vault(ctx, w, h, ts, flags); break;
      case 'bazaar':   this._bazaar(ctx, w, h, ts, flags); break;
      case 'pirate':   this._pirate(ctx, w, h, ts, flags); break;
      case 'galleon':  this._galleon(ctx, w, h, ts, flags); break;
      default: break;
    }
  }

  // ---- SCENE 2: SHIP HANGAR (Spotlight + Blueprint Hologram Scan) ----
  _hangar(ctx, w, h, ts) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    // Volumetric hero closet spotlight
    const g = ctx.createRadialGradient(w * 0.26, h * 0.14, 10, w * 0.26, h * 0.52, w * 0.3);
    g.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
    g.addColorStop(0.6, 'rgba(250, 204, 21, 0.07)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Animated blueprint scanline on workbench monitor (x:52-66%, y:41-52%)
    const scanY = h * 0.41 + ((ts * 0.028) % (h * 0.11));
    ctx.fillStyle = 'rgba(103, 232, 249, 0.35)';
    ctx.fillRect(w * 0.52, scanY, w * 0.14, 2.5);
    ctx.restore();
  }

  // ---- SCENE 3: DINO-MOON (Hiccup Bubbles + Bioluminescent Spores + Cave Rays) ----
  _dinomoon(ctx, w, h, ts, flags) {
    ctx.save();
    // Bioluminescent glowing spores rising from mushrooms (left foreground)
    for (const s of this.spores) {
      s.y -= s.vy;
      if (s.y < 0.2) { s.y = 0.92; s.x = Math.random() * 0.42; }
      s.phase += 0.04;
      const a = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.fillStyle = s.hue === 'cyan' ? `rgba(103, 232, 249, ${a})` : `rgba(244, 114, 182, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Comical rising hiccup bubbles from Triceratops before cured!
    if (!flags.dinoCured) {
      if (ts - this.lastBubble > 950) {
        this.lastBubble = ts;
        this.bubbles.push({
          x: w * (0.68 + (Math.random() - 0.5) * 0.05),
          y: h * 0.56,
          r: 6 + Math.random() * 7,
          vy: -0.9 - Math.random() * 0.7,
          life: 1,
        });
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.y += b.vy;
        b.x += Math.sin(ts * 0.006 + i) * 0.45;
        b.life -= 0.011;
        if (b.life <= 0) { this.bubbles.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(186, 230, 253, ${b.life * 0.85})`;
        ctx.fillStyle = `rgba(125, 211, 252, ${b.life * 0.22})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Wide-open Crystal Cave inviting golden-cyan light pulse!
      ctx.globalCompositeOperation = 'screen';
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.004);
      const cg = ctx.createRadialGradient(w * 0.88, h * 0.58, 10, w * 0.88, h * 0.58, w * 0.22);
      cg.addColorStop(0, `rgba(103, 232, 249, ${0.22 + pulse * 0.14})`);
      cg.addColorStop(0.6, `rgba(250, 204, 21, ${0.08 + pulse * 0.06})`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  // ---- SCENE 4: CRYSTAL CAVE (Prismatic Rainbow Shafts + Floating Crystal Dust) ----
  _cave(ctx, w, h, ts, flags) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lit = flags.fossilSolved || flags.xylophoneSolved;
    const beamAlpha = lit ? 0.16 : 0.07;

    // 3 gentle shifting prismatic shafts
    const beams = [
      { x: 0.28, col: `rgba(250, 204, 21, ${beamAlpha})` },
      { x: 0.52, col: `rgba(56, 189, 248, ${beamAlpha})` },
      { x: 0.74, col: `rgba(236, 72, 153, ${beamAlpha})` },
    ];
    beams.forEach((b, idx) => {
      const sway = Math.sin(ts * 0.001 + idx * 1.5) * w * 0.03;
      const grad = ctx.createLinearGradient(w * b.x + sway, 0, w * b.x + sway * 1.6, h * 0.85);
      grad.addColorStop(0, b.col);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * (b.x - 0.05) + sway, 0);
      ctx.lineTo(w * (b.x + 0.05) + sway, 0);
      ctx.lineTo(w * (b.x + 0.13) + sway, h * 0.85);
      ctx.lineTo(w * (b.x - 0.13) + sway, h * 0.85);
      ctx.closePath();
      ctx.fill();
    });

    // Shimmering crystal dust motes
    for (const s of this.spores) {
      s.y -= s.vy * 0.7;
      if (s.y < 0.05) { s.y = 0.95; s.x = Math.random(); }
      s.phase += 0.05;
      const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.fillStyle = s.hue === 'cyan' ? `rgba(165, 243, 252, ${a})` : `rgba(254, 240, 138, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- SCENE 5: SUPERHERO STATION (Live Constellation + Keypad Glow + Robot Thruster + Open Vault) ----
  _station(ctx, w, h, ts, flags) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.5 + 0.5 * Math.sin(ts * 0.006);

    // LIVE Glowing Golden Lightning-Bolt Constellation in the circular window the INSTANT constellationSolved is true!
    if (flags.constellationSolved) {
      const pts = [
        [w * 0.295, h * 0.27],
        [w * 0.205, h * 0.49],
        [w * 0.272, h * 0.50],
        [w * 0.215, h * 0.72],
        [w * 0.340, h * 0.46],
      ];
      // Soft golden nebula glow inside window
      const wg = ctx.createRadialGradient(w * 0.27, h * 0.49, 10, w * 0.27, h * 0.49, w * 0.14);
      wg.addColorStop(0, `rgba(254, 240, 138, ${0.26 + pulse * 0.14})`);
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(w * 0.27, h * 0.49, w * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Glowing lightning-bolt constellation lines
      ctx.strokeStyle = `rgba(254, 240, 138, ${0.82 + pulse * 0.18})`;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = '#FACC15';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();

      // Twinkling star nodes
      pts.forEach(([x, y], i) => {
        const r = 4.5 + 2.2 * Math.sin(ts * 0.008 + i);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    }

    // Bright green success glow over 4-color keypad once Music Lock is solved!
    if (flags.musicLockSolved) {
      const kg = ctx.createRadialGradient(w * 0.59, h * 0.56, 4, w * 0.59, h * 0.56, 56);
      kg.addColorStop(0, `rgba(74, 222, 128, ${0.38 + pulse * 0.2})`);
      kg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.arc(w * 0.59, h * 0.56, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute cyan hover-thruster glow under Μπίπ-Μπόπ (x:90%, y:56%)
    const rg = ctx.createRadialGradient(w * 0.9, h * 0.56, 2, w * 0.9, h * 0.58, 36);
    rg.addColorStop(0, `rgba(56, 189, 248, ${0.4 + pulse * 0.25})`);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(w * 0.9, h * 0.58, 36, 0, Math.PI * 2);
    ctx.fill();

    // Open vault energy glow
    if (flags.vaultOpened || (flags.constellationSolved && flags.musicLockSolved && flags.robotQuizSolved)) {
      const vg = ctx.createRadialGradient(w * 0.76, h * 0.54, 10, w * 0.76, h * 0.54, w * 0.2);
      vg.addColorStop(0, `rgba(254, 240, 138, ${0.24 + pulse * 0.14})`);
      vg.addColorStop(0.6, 'rgba(56, 189, 248, 0.12)');
      vg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  // ---- SCENE 6: SUPERHERO VAULT (Rotating Hologram Arena Rings!) ----
  _vault(ctx, w, h, ts, flags) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const cx = w * 0.5;
    const cy = h * 0.64;
    const rx = w * 0.17;
    const ry = h * 0.075;
    const won = Boolean(flags.targetPracticeSolved);

    ctx.translate(cx, cy);
    ctx.strokeStyle = won ? 'rgba(250, 204, 21, 0.72)' : 'rgba(56, 189, 248, 0.62)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 12]);
    ctx.lineDashOffset = -ts * 0.04;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = won ? 'rgba(103, 232, 249, 0.65)' : 'rgba(165, 243, 252, 0.35)';
    ctx.lineDashOffset = ts * 0.03;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ---- SCENE 7: COSMIC SPACE BAZAAR (Warm Lanterns + Spinning Warp Portal Vortex!) ----
  _bazaar(ctx, w, h, ts, flags) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.5 + 0.5 * Math.sin(ts * 0.005);

    // Warm pizzeria lantern glow (left)
    const lg = ctx.createRadialGradient(w * 0.2, h * 0.42, 8, w * 0.2, h * 0.42, w * 0.2);
    lg.addColorStop(0, `rgba(253, 186, 116, ${0.18 + pulse * 0.08})`);
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);

    // Swirling Warp Portal Vortex on the right (x:91%, y:49%)
    const px = w * 0.91;
    const py = h * 0.49;
    const open = Boolean(flags.lookoutFooled);
    for (const pt of this.portalParticles) {
      pt.angle += pt.speed * (open ? 1.8 : 0.65);
      const r = pt.dist * Math.min(w, h) * (open ? 1.4 : 0.85);
      const x = px + Math.cos(pt.angle) * r * 0.72;
      const y = py + Math.sin(pt.angle) * r * 1.3;
      ctx.fillStyle = open ? 'rgba(254, 240, 138, 0.85)' : 'rgba(192, 132, 252, 0.55)';
      ctx.beginPath();
      ctx.arc(x, y, open ? 3.2 : 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- SCENE 8: PIRATE LAVA DOCK (Rising Glowing Lava Embers + Purple Laser Pulse!) ----
  _pirate(ctx, w, h, ts, flags) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Lava heat glow rising from chasm
    const heat = 0.14 + 0.06 * Math.sin(ts * 0.004);
    const hg = ctx.createLinearGradient(w * 0.4, h, w * 0.4, h * 0.35);
    hg.addColorStop(0, `rgba(251, 146, 60, ${heat})`);
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(w * 0.24, h * 0.3, w * 0.32, h * 0.7);

    // Rising glowing lava embers
    for (const e of this.embers) {
      e.y -= e.vy;
      e.x += e.vx + Math.sin(ts * 0.003 + e.phase) * 0.0004;
      if (e.y < 0.15) { e.y = 0.98; e.x = 0.31 + Math.random() * 0.18; }
      const alpha = Math.min(1, e.y) * 0.85;
      ctx.fillStyle = `rgba(253, 186, 116, ${alpha})`;
      ctx.beginPath();
      ctx.arc(e.x * w, e.y * h, e.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Purple laser crystal pulse (x:63%, y:41%)
    const lp = 0.5 + 0.5 * Math.sin(ts * 0.009);
    const cg = ctx.createRadialGradient(w * 0.63, h * 0.41, 2, w * 0.63, h * 0.41, 32 + lp * 12);
    cg.addColorStop(0, `rgba(232, 121, 249, ${0.55 + lp * 0.3})`);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(w * 0.63, h * 0.41, 32 + lp * 12, 0, Math.PI * 2);
    ctx.fill();

    // Live glowing Grapple-Web rope when Nikos is swinging across the lava chasm!
    if (window.__nikosSwinging) {
      const nikosEl = document.querySelector('#scene-overlays .pirate-nikos');
      const stageRect = ctx.canvas.getBoundingClientRect();
      if (nikosEl && stageRect.width) {
        const nr = nikosEl.getBoundingClientRect();
        const nx = (nr.left + nr.width * 0.55) - stageRect.left;
        const ny = (nr.top + nr.height * 0.35) - stageRect.top;
        const hx = w * 0.39;
        const hy = h * 0.31;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#7DD3FC';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    // Giggling stars above tickled crab!
    if (flags.laserPuzzleSolved) {
      for (let i = 0; i < 3; i++) {
        const ang = ts * 0.004 + (i * Math.PI * 2) / 3;
        const sx = w * 0.715 + Math.cos(ang) * 28;
        const sy = h * 0.53 + Math.sin(ang) * 10;
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---- SCENE 9: PIRATE GALLEON (Lantern Glow + Cage Forcefield / Night-Light Aura!) ----
  _galleon(ctx, w, h, ts, flags) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.5 + 0.5 * Math.sin(ts * 0.006);

    // Golden Star Cage energy aura (x:87%, y:52%)
    const cx = w * 0.87;
    const cy = h * 0.52;
    const r = Math.min(w, h) * (flags.cageUnlocked ? 0.22 : 0.16);
    const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
    if (flags.cageUnlocked) {
      cg.addColorStop(0, `rgba(254, 240, 138, ${0.42 + pulse * 0.22})`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      cg.addColorStop(0, `rgba(56, 189, 248, ${0.32 + pulse * 0.18})`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Warm golden night-light halo around Tentaculus once gifted!
    if (flags.nightlightGifted) {
      const ng = ctx.createRadialGradient(w * 0.66, h * 0.56, 8, w * 0.66, h * 0.56, w * 0.18);
      ng.addColorStop(0, `rgba(103, 232, 249, ${0.3 + pulse * 0.15})`);
      ng.addColorStop(0.5, `rgba(254, 240, 138, ${0.16 + pulse * 0.08})`);
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ng;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }
}
