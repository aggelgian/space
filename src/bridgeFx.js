// Real-time Scene 1 (Bridge) Atmospheric Lighting, Shaders, Sparks, CRT Screens & Warp Launch Engine
// Runs on the live Canvas layer at 60fps to make the spaceship bridge feel alive!

export class BridgeShaderLayer {
  constructor() {
    this.sparks = [];
    this.motes = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0004,
      vy: -0.0002 - Math.random() * 0.0004,
      r: 1.2 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
    }));
    this.plasma = [];
    this.warpStars = Array.from({ length: 55 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.04 + Math.random() * 0.45,
      speed: 0.008 + Math.random() * 0.018,
    }));
    this.lastSpark = 0;
    this.powerSurgeAlpha = 0;
    this.launching = false;
    this.launchProgress = 0;
    this.wasPowered = false;
  }

  triggerPowerSurge() {
    this.powerSurgeAlpha = 0.85;
  }

  startLaunchSequence() {
    this.launching = true;
    this.launchProgress = 0;
  }

  stopLaunchSequence() {
    this.launching = false;
    this.launchProgress = 0;
  }

  _spawnSparks(w, h) {
    // Emit crackling electric sparks from the open left fuse box (x: 11%, y: 44%)
    const ox = w * 0.11;
    const oy = h * (0.34 + Math.random() * 0.24);
    const count = 6 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.4 + Math.random() * Math.PI * 0.9;
      const spd = 2.2 + Math.random() * 5.2;
      this.sparks.push({
        x: ox,
        y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.8,
        life: 1,
        color: Math.random() > 0.35 ? '#FEF08A' : '#38BDF8',
      });
    }
  }

  render(ctx, w, h, ts, flags) {
    const wiresOk = Boolean(flags.wiresSolved);
    const battOk = Boolean(flags.batteryInstalled);
    const powered = wiresOk && battOk;
    const mapOk = Boolean(flags.starMapSolved);

    // Trigger dramatic power-up light surge when transitioning from dim -> powered!
    if (powered && !this.wasPowered) {
      this.triggerPowerSurge();
    }
    this.wasPowered = powered;

    ctx.save();

    // ---------------------------------------------------------
    // 1. DIM EMERGENCY LIGHTING & CRACKLING FUSE SPARKS (before wires fixed)
    // ---------------------------------------------------------
    if (!powered) {
      // Subtle pulsing emergency amber/red warning wash
      const alarm = 0.07 + 0.06 * Math.sin(ts * 0.0042);
      const grad = ctx.createRadialGradient(w * 0.12, h * 0.42, 10, w * 0.12, h * 0.42, w * 0.55);
      grad.addColorStop(0, `rgba(255, 77, 109, ${alarm})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    if (!wiresOk) {
      if (ts - this.lastSpark > 1100 + Math.random() * 900) {
        this.lastSpark = ts;
        this._spawnSparks(w, h);
      }
      // Draw brief electric arc inside fuse box
      if (Math.sin(ts * 0.025) > 0.88) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const sx = w * 0.095;
        const sy = h * 0.38;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 10, sy + 14);
        ctx.lineTo(sx - 6, sy + 26);
        ctx.lineTo(sx + 8, sy + 38);
        ctx.stroke();
      }
    }

    // Update & render electric spark particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.24;
      sp.life -= 0.04;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = sp.color;
      ctx.globalAlpha = sp.life;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x - sp.vx * 2.2, sp.y - sp.vy * 2.2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // ---------------------------------------------------------
    // 2. POWERED-UP VOLUMETRIC CABIN GLOW & LIVE CRT SCREENS
    // ---------------------------------------------------------
    if (powered) {
      // Soft warm ceiling light cone shader (additive screen blend)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const lamp = ctx.createRadialGradient(w * 0.5, h * 0.02, 10, w * 0.5, h * 0.35, w * 0.52);
      lamp.addColorStop(0, 'rgba(254, 240, 138, 0.14)');
      lamp.addColorStop(0.55, 'rgba(56, 189, 248, 0.05)');
      lamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);

      // Live CRT scanline & animated green radar sweep on center console screen (x:44-57%, y:56-65%)
      const sx = w * 0.44;
      const sy = h * 0.565;
      const sw = w * 0.13;
      const sh = h * 0.085;
      const scanY = sy + ((ts * 0.03) % sh);
      ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
      ctx.fillRect(sx, scanY, sw, 3);

      // Animated waveform on left blue monitor (x:26-36%, y:59-68%)
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const px = w * 0.265 + (i / 18) * w * 0.09;
        const py = h * 0.635 + Math.sin(ts * 0.008 + i * 0.7) * 5;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Rising cyan energy motes around installed Star Battery
    if (battOk) {
      if (Math.random() < 0.22) {
        this.plasma.push({
          x: w * (0.48 + (Math.random() - 0.5) * 0.05),
          y: h * 0.7,
          vy: -0.6 - Math.random() * 0.8,
          r: 1.8 + Math.random() * 2.2,
          life: 1,
        });
      }
      for (let i = this.plasma.length - 1; i >= 0; i--) {
        const pl = this.plasma[i];
        pl.y += pl.vy;
        pl.life -= 0.02;
        if (pl.life <= 0) { this.plasma.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(103, 232, 249, ${pl.life * 0.85})`;
        ctx.beginPath();
        ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ---------------------------------------------------------
    // 3. HOLOGRAPHIC STAR-MAP SHADER & LAUNCH DOME PULSE (Stage 2 Ready!)
    // ---------------------------------------------------------
    if (powered && mapOk) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Rotating cyan holographic targeting ring around Dino-Moon in viewport (x:70.5%, y:29%)
      const mx = w * 0.703;
      const my = h * 0.295;
      const mr = Math.min(w, h) * 0.115;
      ctx.translate(mx, my);
      ctx.rotate(ts * 0.0008);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, mr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Traveling golden pulse dot along the star-route curve
      const t = (ts * 0.00045) % 1;
      const px = w * (0.37 + t * 0.28);
      const py = h * (0.41 - Math.sin(t * Math.PI * 0.8) * 0.12 - t * 0.1);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const dotGrad = ctx.createRadialGradient(px, py, 1, px, py, 14);
      dotGrad.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
      dotGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = dotGrad;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing launch-ready red dome beacon (x:69.5%, y:73.5%)
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.008);
      const lx = w * 0.695;
      const ly = h * 0.735;
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 46 + pulse * 18);
      lg.addColorStop(0, `rgba(255, 90, 90, ${0.42 + pulse * 0.28})`);
      lg.addColorStop(1, 'rgba(255, 60, 60, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 46 + pulse * 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ---------------------------------------------------------
    // 4. FLOATING CABIN DUST MOTES
    // ---------------------------------------------------------
    for (const m of this.motes) {
      m.x = (m.x + m.vx + 1) % 1;
      m.y = (m.y + m.vy + 1) % 1;
      m.phase += 0.025;
      const a = 0.15 + 0.22 * (0.5 + 0.5 * Math.sin(m.phase));
      ctx.fillStyle = powered ? `rgba(254, 240, 138, ${a})` : `rgba(147, 197, 253, ${a})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // ---------------------------------------------------------
    // 5. POWER-UP SURGE FLASH
    // ---------------------------------------------------------
    if (this.powerSurgeAlpha > 0.01) {
      ctx.fillStyle = `rgba(186, 230, 253, ${this.powerSurgeAlpha})`;
      ctx.fillRect(0, 0, w, h);
      this.powerSurgeAlpha *= 0.88;
    }

    // ---------------------------------------------------------
    // 6. ROCKET LAUNCH WARP-SPEED STAR STREAKS IN VIEWPORT!
    // ---------------------------------------------------------
    if (this.launching) {
      this.launchProgress = Math.min(1, this.launchProgress + 0.02);
      ctx.save();
      // Clip to panoramic viewport ellipse
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.28, w * 0.31, h * 0.22, 0, 0, Math.PI * 2);
      ctx.clip();

      const cx = w * 0.5;
      const cy = h * 0.28;
      for (const ws of this.warpStars) {
        ws.dist += ws.speed * (1 + this.launchProgress * 4);
        if (ws.dist > 0.55) ws.dist = 0.03;
        const x1 = cx + Math.cos(ws.angle) * ws.dist * w * 0.6;
        const y1 = cy + Math.sin(ws.angle) * ws.dist * h * 0.6;
        const x2 = cx + Math.cos(ws.angle) * (ws.dist + 0.06 * this.launchProgress) * w * 0.6;
        const y2 = cy + Math.sin(ws.angle) * (ws.dist + 0.06 * this.launchProgress) * h * 0.6;
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
