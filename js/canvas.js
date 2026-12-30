/**
 * CityCanvasRenderer
 * Renders a layered lofi-anime Lagos night-train cityscape: celestial orb, clouds,
 * cable-stayed bridge, detailed skylines with vertical neon signage, lagoon reflections,
 * curved catenary wires, motion-blurred streetlight halos, rain beads, and wipeable fog.
 */
export class CityCanvasRenderer {
  constructor({ canvas, orbEl, windowPhotoEl, strapLeftEl, strapRightEl, audioEngine, tracks, state }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.orbEl = orbEl;
    this.windowPhotoEl = windowPhotoEl;
    this.strapLeftEl = strapLeftEl;
    this.strapRightEl = strapRightEl;
    this.audioEngine = audioEngine;
    this.tracks = tracks;
    this.state = state;

    this.width = 0;
    this.height = 0;
    this.rafId = null;
    this.lastFrameTime = performance.now();
    this.smoothPointerX = 0;
    this.smoothPointerY = 0;
    this.fogFrameCounter = 0;

    this.fogCanvas = document.createElement("canvas");
    this.fogCtx = this.fogCanvas.getContext("2d");
    this.fogScale = 0.5;
    this.isFogActive = false;
    this.fogOpacity = 0;

    this.stars = [];
    this.clouds = [];
    this.farSkyline = [];
    this.midSkyline = [];
    this.bridgeX = 0;
    this.waterReflections = [];
    this.trafficCars = [];
    this.streetPoles = [];
    this.rainDrops = [];
    this.glassDrops = [];
    this.mistClouds = [];
    this.expressTrain = null;
    this.nextExpressAt = performance.now() + 22000;
    this.shootingStars = [];

    this.lampGlowSprite = this.#createGlowSprite(110, [
      [0, "rgba(255, 235, 180, 0.78)"],
      [0.3, "rgba(251, 191, 36, 0.2)"],
      [1, "rgba(251, 191, 36, 0)"]
    ]);
    this.mistGlowSprite = this.#createGlowSprite(128, [
      [0, "rgba(255, 255, 255, 0.08)"],
      [1, "rgba(255, 255, 255, 0)"]
    ]);
    this.celestialGlowSprite = this.#createGlowSprite(180, [
      [0, "rgba(255, 240, 210, 0.34)"],
      [0.45, "rgba(251, 191, 160, 0.1)"],
      [1, "rgba(251, 191, 160, 0)"]
    ]);
    this.cloudSprite = this.#createCloudSprite(240, 90);
  }

  #createGlowSprite(size, stops) {
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const sctx = sprite.getContext("2d");
    const r = size / 2;
    const grad = sctx.createRadialGradient(r, r, 2, r, r, r);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, size, size);
    return sprite;
  }

  #createCloudSprite(w, h) {
    const sprite = document.createElement("canvas");
    sprite.width = w;
    sprite.height = h;
    const cctx = sprite.getContext("2d");

    const puffs = [
      [0.24, 0.64, 24],
      [0.4, 0.48, 32],
      [0.57, 0.44, 34],
      [0.74, 0.58, 25],
      [0.86, 0.68, 16]
    ];

    const grad = cctx.createLinearGradient(0, 10, 0, h * 0.84);
    grad.addColorStop(0, "rgba(255, 232, 224, 0.45)");
    grad.addColorStop(0.55, "rgba(205, 195, 225, 0.22)");
    grad.addColorStop(1, "rgba(120, 125, 160, 0.04)");

    cctx.fillStyle = grad;
    cctx.beginPath();
    for (const [px, py, pr] of puffs) {
      cctx.moveTo(px * w + pr, py * h);
      cctx.arc(px * w, py * h, pr, 0, Math.PI * 2);
    }
    cctx.fill();

    // Flatten cloud underside for crisp anime horizon aesthetic
    cctx.globalCompositeOperation = "destination-out";
    cctx.fillRect(0, h * 0.72, w, h * 0.28);
    return sprite;
  }

  init() {
    this.resize();
    window.addEventListener("resize", () => this.resize());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.start();
      }
    });
    this.start();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.fogCanvas.width = Math.max(1, Math.round(this.width * this.fogScale));
    this.fogCanvas.height = Math.max(1, Math.round(this.height * this.fogScale));
    if (this.isFogActive) this.#seedFog();

    this.#generateGeometry();
  }

  #seedFog() {
    this.fogCtx.clearRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
    this.fogCtx.fillStyle = "rgba(185, 205, 230, 0.24)";
    this.fogCtx.fillRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
  }

  wipeFog(clientX, clientY) {
    if (!this.state.blastOffFxActive || !this.isFogActive) return;
    const x = clientX * this.fogScale;
    const y = clientY * this.fogScale;
    const r = 34;

    this.fogCtx.save();
    this.fogCtx.globalCompositeOperation = "destination-out";
    const grad = this.fogCtx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.92)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    this.fogCtx.fillStyle = grad;
    this.fogCtx.beginPath();
    this.fogCtx.arc(x, y, r, 0, Math.PI * 2);
    this.fogCtx.fill();
    this.fogCtx.restore();
  }

  start() {
    if (this.rafId !== null) return;
    this.lastFrameTime = performance.now();
    const loop = (now) => {
      this.#renderFrame(now);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  pause() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  triggerShootingStar() {
    const startX = this.width * (0.45 + Math.random() * 0.42);
    const startY = this.height * (0.08 + Math.random() * 0.16);
    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: -(12 + Math.random() * 5),
      vy: 4.5 + Math.random() * 2.5,
      life: 1.0
    });
  }

  #generateGeometry() {
    const { width, height } = this;

    this.stars = Array.from({ length: 85 }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.52),
      size: Math.random() * 1.8 + 0.5,
      twinkleOffset: Math.random() * Math.PI * 2
    }));

    this.clouds = Array.from({ length: 5 }, (_, i) => ({
      x: (width / 4) * i + Math.random() * 120,
      y: height * (0.1 + Math.random() * 0.24),
      scale: 0.75 + Math.random() * 0.7,
      speed: 0.06 + Math.random() * 0.08,
      alpha: 0.28 + Math.random() * 0.25
    }));

    this.farSkyline = [];
    let fx = 0;
    while (fx < width + 360) {
      const w = 54 + Math.random() * 76;
      const h = height * (0.2 + Math.random() * 0.27);
      this.farSkyline.push({
        x: fx,
        w,
        h,
        hasSpire: Math.random() > 0.7,
        hasSetback: Math.random() > 0.55,
        beaconOffset: Math.random() * Math.PI * 2
      });
      fx += w - 4;
    }

    this.bridgeX = width * 0.62;

    this.midSkyline = [];
    let mx = 0;
    const neonTexts = ["LAGOS", "24H", "OPEN", "METRO", "VITALS", "SOUL", "LINE05"];
    while (mx < width + 420) {
      const w = 85 + Math.random() * 110;
      const h = height * (0.16 + Math.random() * 0.3);
      const cols = Math.floor((w - 18) / 14);
      const rows = Math.floor((h - 26) / 18);
      const windows = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const roll = Math.random();
          if (roll > 0.54) {
            windows.push({
              rx: 10 + c * 14,
              ry: 14 + r * 18,
              rw: roll > 0.85 ? 10 : 6.5,
              alpha: 0.42 + Math.random() * 0.45,
              alt: Math.random() > 0.75
            });
          }
        }
      }

      const roofRoll = Math.random();
      this.midSkyline.push({
        x: mx,
        w,
        h,
        windows,
        roofFeature: roofRoll > 0.7 ? "tank" : roofRoll > 0.42 ? "ac" : null,
        neonSign: Math.random() > 0.6 ? neonTexts[Math.floor(Math.random() * neonTexts.length)] : null,
        neonY: 22 + Math.random() * 34
      });
      mx += w + (6 + Math.random() * 18);
    }

    const waterY = height * 0.87;
    this.waterReflections = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: waterY + 6 + Math.random() * (height * 0.11),
      len: 10 + Math.random() * 28,
      phase: Math.random() * Math.PI * 2,
      alt: Math.random() > 0.65
    }));

    this.trafficCars = Array.from({ length: 8 }, (_, i) => ({
      x: (width / 8) * i + Math.random() * 90,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.9 + Math.random() * 1.1
    }));

    this.streetPoles = [];
    const poleSpacing = 380;
    for (let px = 0; px < width + poleSpacing * 2; px += poleSpacing) {
      this.streetPoles.push({ x: px });
    }

    this.rainDrops = Array.from({ length: 150 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 14 + Math.random() * 22,
      speed: 11 + Math.random() * 9
    }));

    this.glassDrops = Array.from({ length: 22 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.8 + Math.random() * 2.8,
      slideSpeed: 0.08 + Math.random() * 0.28
    }));

    this.mistClouds = Array.from({ length: 8 }, () => ({
      x: Math.random() * width,
      y: height * (0.68 + Math.random() * 0.2),
      radius: 70 + Math.random() * 90,
      speed: 0.4 + Math.random() * 0.6
    }));
  }

  #lerp(a, b, t) {
    return a + (b - a) * t;
  }

  #lerpRgb(c1, c2, t) {
    return [
      Math.round(this.#lerp(c1[0], c2[0], t)),
      Math.round(this.#lerp(c1[1], c2[1], t)),
      Math.round(this.#lerp(c1[2], c2[2], t))
    ];
  }

  #drawBridge(bridgeX, waterY, color) {
    const ctx = this.ctx;
    const span = 290;
    const deckY = waterY - 22;
    const pylonH = 108;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    // Bridge deck
    ctx.fillRect(bridgeX - 30, deckY, span + 60, 4);

    // Cable-stayed pylons & stay cables
    [bridgeX + 55, bridgeX + span - 55].forEach((px) => {
      const topY = deckY - pylonH;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px - 10, deckY);
      ctx.lineTo(px, topY);
      ctx.lineTo(px + 10, deckY);
      ctx.stroke();

      // Stay cables fanning to deck
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      for (let c = -3; c <= 3; c++) {
        if (c === 0) continue;
        ctx.moveTo(px, topY + 14);
        ctx.lineTo(px + c * 22, deckY);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  }

  #renderFrame(now) {
    const dt = Math.min((now - this.lastFrameTime) / 16.67, 3);
    this.lastFrameTime = now;

    const { ctx, width, height, state } = this;
    const activeTrack = this.tracks[state.currentTrackIndex];
    const targetTheme = activeTrack.theme;
    const cur = state.currentTheme;

    const ease = 0.035 * dt;
    cur.skyTop = this.#lerpRgb(cur.skyTop, targetTheme.skyTop, ease);
    cur.skyMid = this.#lerpRgb(cur.skyMid, targetTheme.skyMid, ease);
    cur.skyBottom = this.#lerpRgb(cur.skyBottom, targetTheme.skyBottom, ease);
    cur.starsAlpha = this.#lerp(cur.starsAlpha, targetTheme.starsAlpha, ease);
    cur.rainIntensity = this.#lerp(cur.rainIntensity, targetTheme.rainIntensity, ease);

    const targetVelocity = state.isPlaying ? 2.4 * targetTheme.speedMultiplier : 0.12;
    state.trainVelocity = this.#lerp(state.trainVelocity, targetVelocity, 0.04 * dt);

    const liveAudioLevel = this.audioEngine?.getAudioLevel() || 0;
    if (liveAudioLevel > 0.04) {
      state.beatPulse = Math.max(state.beatPulse * 0.85, liveAudioLevel);
    } else {
      state.beatPulse = Math.max(0, state.beatPulse - 0.06 * dt);
    }

    if (this.orbEl) {
      this.orbEl.style.transform = `scale(${1 + state.beatPulse * 0.14})`;
    }

    // Subtle pointer / gyro parallax (gated on 50% of Blast Off, smoothly resets to 0)
    const targetPx = state.blastOffFxActive ? (state.pointerX || 0) : 0;
    const targetPy = state.blastOffFxActive ? (state.pointerY || 0) : 0;
    this.smoothPointerX = this.#lerp(this.smoothPointerX, targetPx, 0.08 * dt);
    this.smoothPointerY = this.#lerp(this.smoothPointerY, targetPy, 0.08 * dt);
    const px = this.smoothPointerX;
    const py = this.smoothPointerY;

    if (this.windowPhotoEl) {
      this.windowPhotoEl.style.transform = `translate3d(${(-px * 10).toFixed(1)}px, ${(-py * 7).toFixed(1)}px, 0) scale(1.04)`;
    }
    if (this.strapLeftEl) {
      this.strapLeftEl.style.translate = `${(px * 7).toFixed(1)}px 0`;
    }
    if (this.strapRightEl) {
      this.strapRightEl.style.translate = `${(-px * 7).toFixed(1)}px 0`;
    }

    const waterY = height * 0.87;

    // 1. Sky Wash (semi-transparent if a backdrop photo is active)
    ctx.clearRect(0, 0, width, height);
    const skyAlpha = activeTrack.bgImageUrl ? 0.72 : 1.0;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0, `rgba(${cur.skyTop.join(",")}, ${skyAlpha})`);
    skyGrad.addColorStop(0.55, `rgba(${cur.skyMid.join(",")}, ${skyAlpha})`);
    skyGrad.addColorStop(1, `rgba(${cur.skyBottom.join(",")}, ${skyAlpha})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, waterY);

    // 2. Celestial Disc (Sunset/Sunrise Orb on Artery & Ok Ok, Crescent Moon at night)
    const isTwilightSun = activeTrack.slug === "artery" || activeTrack.slug === "ok-ok";
    const celX = width * 0.74 - px * 6;
    const celY = (isTwilightSun ? height * 0.31 : height * 0.21) - py * 4;
    ctx.drawImage(this.celestialGlowSprite, celX - 90, celY - 90, 180, 180);

    if (isTwilightSun) {
      ctx.fillStyle = "rgba(255, 240, 205, 0.82)";
      ctx.beginPath();
      ctx.arc(celX, celY, 28, 0, Math.PI * 2);
      ctx.fill();
    } else if (cur.starsAlpha > 0.05) {
      ctx.save();
      ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
      ctx.beginPath();
      ctx.arc(celX, celY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgb(${cur.skyTop.join(",")})`;
      ctx.beginPath();
      ctx.arc(celX + 6, celY - 4, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Stars + Shooting Stars
    if (cur.starsAlpha > 0.02) {
      for (const s of this.stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.002 + s.twinkleOffset);
        ctx.fillStyle = `rgba(255, 255, 255, ${cur.starsAlpha * twinkle})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.life -= 0.022 * dt;

      if (st.life <= 0) {
        this.shootingStars.splice(i, 1);
        continue;
      }

      ctx.save();
      const tailX = st.x - st.vx * 6;
      const tailY = st.y - st.vy * 6;
      const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
      grad.addColorStop(0, `rgba(254, 243, 199, ${st.life})`);
      grad.addColorStop(1, "rgba(254, 243, 199, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Drifting Anime Clouds
    for (const c of this.clouds) {
      c.x -= (state.trainVelocity * 0.05 + c.speed) * dt;
      const cw = 240 * c.scale;
      const ch = 90 * c.scale;
      if (c.x + cw < 0) c.x = width + 40;
      ctx.globalAlpha = c.alpha;
      ctx.drawImage(this.cloudSprite, c.x, c.y, cw, ch);
    }
    ctx.globalAlpha = 1;

    // 5. Distant Lagos Bridge & Far Skyline (Slow Parallax)
    this.bridgeX -= state.trainVelocity * 0.2 * dt;
    if (this.bridgeX + 350 < 0) this.bridgeX = width + 180;
    this.#drawBridge(this.bridgeX, waterY, targetTheme.farBuilding);

    let farMaxRight = -Infinity;
    for (const b of this.farSkyline) {
      if (b.x + b.w > farMaxRight) farMaxRight = b.x + b.w;
    }
    for (const b of this.farSkyline) {
      b.x -= state.trainVelocity * 0.25 * dt;
      if (b.x + b.w < 0) {
        b.x = farMaxRight - 4;
        farMaxRight = b.x + b.w;
      }
      const topY = waterY - b.h;
      ctx.fillStyle = targetTheme.farBuilding;
      ctx.fillRect(b.x, topY, b.w, b.h);
      if (b.hasSetback) {
        ctx.fillRect(b.x + b.w * 0.18, topY - 14, b.w * 0.64, 14);
      }
      if (b.hasSpire) {
        const spireX = b.x + b.w * 0.48;
        const spireTop = topY - (b.hasSetback ? 36 : 24);
        ctx.fillRect(spireX, spireTop, 3, topY - spireTop);
        if (Math.sin(now * 0.004 + b.beaconOffset) > 0.3) {
          ctx.fillStyle = "rgba(244, 63, 94, 0.85)";
          ctx.fillRect(spireX - 0.5, spireTop - 2, 4, 4);
        }
      }
    }

    // 6. Midground Buildings, Rooftop Silhouettes & Vertical Neon Signs
    let midMaxRight = -Infinity;
    for (const b of this.midSkyline) {
      if (b.x + b.w > midMaxRight) midMaxRight = b.x + b.w;
    }
    ctx.font = "700 8px 'Space Mono', monospace";
    ctx.textAlign = "center";

    for (const b of this.midSkyline) {
      b.x -= state.trainVelocity * 0.75 * dt;
      if (b.x + b.w < 0) {
        b.x = midMaxRight + 10;
        midMaxRight = b.x + b.w;
      }
      const topY = waterY - b.h;
      ctx.fillStyle = targetTheme.midBuilding;
      ctx.fillRect(b.x, topY, b.w, b.h);

      if (b.roofFeature === "tank") {
        ctx.fillRect(b.x + 14, topY - 12, 16, 8);
        ctx.fillRect(b.x + 17, topY - 4, 2, 4);
        ctx.fillRect(b.x + 25, topY - 4, 2, 4);
      } else if (b.roofFeature === "ac") {
        ctx.fillRect(b.x + b.w - 26, topY - 8, 14, 8);
      }

      for (const win of b.windows) {
        ctx.fillStyle = win.alt ? targetTheme.windowLitAlt : targetTheme.windowLit;
        ctx.globalAlpha = win.alpha;
        ctx.fillRect(b.x + win.rx, topY + win.ry, win.rw, 9);
      }
      ctx.globalAlpha = 1.0;

      if (targetTheme.neonSigns && b.neonSign) {
        const signX = b.x + b.w - 20;
        const signY = topY + b.neonY;
        const chars = b.neonSign.slice(0, 5);
        const signH = Math.max(36, chars.length * 10 + 8);
        ctx.save();
        ctx.shadowColor = targetTheme.accentHex;
        ctx.shadowBlur = 10 + state.beatPulse * 8;
        ctx.fillStyle = "rgba(10, 12, 20, 0.88)";
        ctx.fillRect(signX, signY, 15, signH);
        ctx.strokeStyle = targetTheme.accentHex;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(signX, signY, 15, signH);

        ctx.fillStyle = targetTheme.accentHex;
        for (let i = 0; i < chars.length; i++) {
          ctx.fillText(chars[i], signX + 7.5, signY + 11 + i * 9.5);
        }
        ctx.restore();
      }
    }

    // 7. Lagos Lagoon Waterline, Shimmering Reflections & Distant Highway Traffic
    ctx.fillStyle = "rgba(8, 10, 18, 0.82)";
    ctx.fillRect(0, waterY, width, height - waterY);
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(0, waterY, width, 1.5);

    for (const r of this.waterReflections) {
      r.x -= state.trainVelocity * 0.45 * dt;
      if (r.x + r.len < 0) r.x = width + 20;
      const shimmer = 0.22 + 0.22 * Math.sin(now * 0.003 + r.phase);
      ctx.globalAlpha = shimmer;
      ctx.fillStyle = r.alt ? targetTheme.windowLitAlt : targetTheme.windowLit;
      ctx.fillRect(r.x, r.y, r.len, 2);
    }
    ctx.globalAlpha = 1;

    for (const car of this.trafficCars) {
      car.x += (car.dir * car.speed - state.trainVelocity * 0.75) * dt;
      if (car.x < -30) car.x = width + 30;
      if (car.x > width + 30) car.x = -30;
      ctx.fillStyle = car.dir > 0 ? "rgba(253, 224, 170, 0.75)" : "rgba(251, 113, 133, 0.8)";
      ctx.fillRect(car.x, waterY - 3, 6, 2);
    }

    // 8. Mist / Steam (cached radial glow sprite)
    if (targetTheme.steamMist) {
      for (const m of this.mistClouds) {
        m.x -= (state.trainVelocity * 0.5 + m.speed) * dt;
        if (m.x + m.radius < 0) m.x = width + m.radius;
        ctx.drawImage(
          this.mistGlowSprite,
          m.x - m.radius,
          m.y - m.radius,
          m.radius * 2,
          m.radius * 2
        );
      }
    }

    // 8.5 Passing Opposing Express Train Streak (every ~38–55s while playing)
    if (!this.expressTrain && state.isPlaying && now >= this.nextExpressAt) {
      this.expressTrain = {
        x: width + 90,
        cars: 7,
        carW: 84,
        gap: 6,
        whooshed: false
      };
      this.nextExpressAt = now + 38000 + Math.random() * 18000;
    }

    if (this.expressTrain) {
      const tr = this.expressTrain;
      const speed = 28 + state.trainVelocity * 4.5;
      tr.x -= speed * dt;

      if (!tr.whooshed && tr.x < width) {
        tr.whooshed = true;
        this.audioEngine?.playTrainWhoosh();
      }

      const totalW = tr.cars * (tr.carW + tr.gap);
      const trainY = waterY - 48;
      const carH = 22;

      ctx.save();
      // Subtle elevated viaduct rail under the opposing train
      ctx.fillStyle = "rgba(8, 10, 16, 0.72)";
      ctx.fillRect(0, trainY + carH, width, 5);

      // Headlight beam sweeping left
      ctx.fillStyle = "rgba(255, 245, 200, 0.2)";
      ctx.beginPath();
      ctx.moveTo(tr.x, trainY + 11);
      ctx.lineTo(tr.x - 130, trainY + 2);
      ctx.lineTo(tr.x - 130, trainY + 20);
      ctx.closePath();
      ctx.fill();

      for (let c = 0; c < tr.cars; c++) {
        const cx = tr.x + c * (tr.carW + tr.gap);
        ctx.fillStyle = "rgba(12, 15, 24, 0.92)";
        ctx.fillRect(cx, trainY, tr.carW, carH);

        // Motion-blurred warm carriage windows
        ctx.fillStyle = "rgba(253, 224, 150, 0.8)";
        for (let w = 0; w < 4; w++) {
          ctx.fillRect(cx + 8 + w * 18, trainY + 6, 13, 8);
        }
      }

      // Leading headlight + trailing tail light
      ctx.fillStyle = "rgba(255, 250, 220, 0.95)";
      ctx.fillRect(tr.x - 2, trainY + 9, 4, 5);
      ctx.fillStyle = "rgba(244, 63, 94, 0.9)";
      ctx.fillRect(tr.x + totalW - tr.gap - 2, trainY + 9, 4, 5);
      ctx.restore();

      if (tr.x + totalW < -140) {
        this.expressTrain = null;
      }
    }

    // 9. Curved Overhead Catenary Wires, Passing Poles, Bokeh & Trackside Guardrail
    this.streetPoles.sort((a, b) => a.x - b.x);
    let poleMaxRight = this.streetPoles[this.streetPoles.length - 1]?.x ?? width;

    for (const p of this.streetPoles) {
      p.x -= state.trainVelocity * 3.4 * dt;
      if (p.x < -60) {
        p.x = poleMaxRight + 380;
        poleMaxRight = p.x;
      }
    }
    this.streetPoles.sort((a, b) => a.x - b.x);

    const wireY = height * 0.21;
    ctx.strokeStyle = "rgba(15, 18, 25, 0.75)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < this.streetPoles.length - 1; i++) {
      const p1 = this.streetPoles[i];
      const p2 = this.streetPoles[i + 1];
      const midX = (p1.x + p2.x) / 2;
      ctx.moveTo(p1.x + 3, wireY);
      ctx.quadraticCurveTo(midX, wireY + 14, p2.x + 3, wireY);
      ctx.moveTo(p1.x + 3, wireY + 16);
      ctx.quadraticCurveTo(midX, wireY + 26, p2.x + 3, wireY + 16);
    }
    ctx.stroke();

    for (const p of this.streetPoles) {
      ctx.fillStyle = "#090b10";
      ctx.fillRect(p.x, height * 0.14, 7, height * 0.86);

      const lampY = height * 0.36;
      const bokehW = 110 * (1 + state.trainVelocity * 0.12);
      ctx.drawImage(this.lampGlowSprite, p.x + 3 - bokehW / 2, lampY - 55, bokehW, 110);
    }

    // Trackside guardrail rushing past along the bottom edge
    ctx.fillStyle = "rgba(7, 9, 14, 0.88)";
    ctx.fillRect(0, height * 0.945, width, 4);

    // 10. Wipeable Condensation Fog (gated on >= 50% of Blast Off) + Rain & Glass Beads
    if (state.blastOffFxActive) {
      if (!this.isFogActive) {
        this.isFogActive = true;
        this.#seedFog();
      }
      this.fogOpacity = this.#lerp(this.fogOpacity, 1, 0.03 * dt);
      this.fogFrameCounter++;
      if (this.fogFrameCounter % 4 === 0) {
        this.fogCtx.fillStyle = "rgba(185, 205, 230, 0.008)";
        this.fogCtx.fillRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
      }
    } else if (this.isFogActive) {
      this.fogOpacity = this.#lerp(this.fogOpacity, 0, 0.06 * dt);
      if (this.fogOpacity < 0.01) {
        this.fogOpacity = 0;
        this.isFogActive = false;
        this.fogCtx.clearRect(0, 0, this.fogCanvas.width, this.fogCanvas.height);
      }
    }

    if (this.fogOpacity > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.fogOpacity;
      ctx.drawImage(this.fogCanvas, 0, 0, width, height);
      ctx.restore();
    }

    const effectiveRain = state.rainEnabled ? Math.max(cur.rainIntensity, 85) : cur.rainIntensity;
    if (effectiveRain > 2) {
      const dropCount = Math.min(this.rainDrops.length, Math.floor(effectiveRain * 1.6));
      const windSlant = -2.2 - state.trainVelocity * 1.3;
      ctx.strokeStyle = "rgba(195, 220, 255, 0.32)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < dropCount; i++) {
        const d = this.rainDrops[i];
        d.x += windSlant * dt;
        d.y += d.speed * dt;
        if (d.y > height) {
          d.y = -20;
          d.x = Math.random() * (width + 120);
        }
        if (d.x < -30) d.x = width + 20;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + windSlant * 0.8, d.y + d.len);
      }
      ctx.stroke();

      // Inner-glass raindrop beads when rain is substantial
      if (effectiveRain > 20) {
        for (const g of this.glassDrops) {
          g.y += g.slideSpeed * dt;
          if (g.y > height + 8) {
            g.y = -8;
            g.x = Math.random() * width;
          }
          ctx.fillStyle = "rgba(180, 210, 245, 0.22)";
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
          ctx.beginPath();
          ctx.arc(g.x - g.r * 0.32, g.y - g.r * 0.32, g.r * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}
