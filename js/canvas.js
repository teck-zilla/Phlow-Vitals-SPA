/**
 * CityCanvasRenderer
 * Draws the parallax skyline, stars, neon signs, mist, catenary poles, and rain
 * over an optional background artwork photo layer, and pauses when the tab is hidden.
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
    this.farSkyline = [];
    this.midSkyline = [];
    this.streetPoles = [];
    this.rainDrops = [];
    this.mistClouds = [];

    this.lampGlowSprite = this.#createGlowSprite(110, [
      [0, "rgba(255, 235, 180, 0.75)"],
      [0.3, "rgba(251, 191, 36, 0.18)"],
      [1, "rgba(251, 191, 36, 0)"]
    ]);
    this.mistGlowSprite = this.#createGlowSprite(128, [
      [0, "rgba(255, 255, 255, 0.08)"],
      [1, "rgba(255, 255, 255, 0)"]
    ]);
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

  #generateGeometry() {
    const { width, height } = this;

    this.stars = Array.from({ length: 85 }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.55),
      size: Math.random() * 1.8 + 0.5,
      twinkleOffset: Math.random() * Math.PI * 2
    }));

    this.farSkyline = [];
    let fx = 0;
    while (fx < width + 300) {
      const w = 55 + Math.random() * 75;
      const h = height * (0.22 + Math.random() * 0.28);
      this.farSkyline.push({ x: fx, w, h, hasSpire: Math.random() > 0.72 });
      fx += w - 4;
    }

    this.midSkyline = [];
    let mx = 0;
    const neonTexts = ["LAGOS", "24H", "OPEN", "METRO", "VITALS", "SOUL", "LINE 05"];
    while (mx < width + 400) {
      const w = 85 + Math.random() * 110;
      const h = height * (0.18 + Math.random() * 0.34);
      const cols = Math.floor((w - 18) / 14);
      const rows = Math.floor((h - 24) / 18);
      const windows = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() > 0.58) {
            windows.push({
              rx: 10 + c * 14,
              ry: 14 + r * 18,
              alt: Math.random() > 0.75
            });
          }
        }
      }

      this.midSkyline.push({
        x: mx,
        w,
        h,
        windows,
        neonSign: Math.random() > 0.65 ? neonTexts[Math.floor(Math.random() * neonTexts.length)] : null,
        neonY: 24 + Math.random() * 40
      });
      mx += w + (6 + Math.random() * 18);
    }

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

    // 1. Sky Wash (semi-transparent if a backdrop photo is active)
    ctx.clearRect(0, 0, width, height);
    const skyAlpha = activeTrack.bgImageUrl ? 0.72 : 1.0;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, `rgba(${cur.skyTop.join(",")}, ${skyAlpha})`);
    skyGrad.addColorStop(0.55, `rgba(${cur.skyMid.join(",")}, ${skyAlpha})`);
    skyGrad.addColorStop(1, `rgba(${cur.skyBottom.join(",")}, ${skyAlpha})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Stars
    if (cur.starsAlpha > 0.02) {
      for (const s of this.stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.002 + s.twinkleOffset);
        ctx.fillStyle = `rgba(255, 255, 255, ${cur.starsAlpha * twinkle})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
    }

    // 3. Far Skyline
    let farMaxRight = -Infinity;
    for (const b of this.farSkyline) {
      if (b.x + b.w > farMaxRight) farMaxRight = b.x + b.w;
    }
    ctx.fillStyle = targetTheme.farBuilding;
    for (const b of this.farSkyline) {
      b.x -= state.trainVelocity * 0.25 * dt;
      if (b.x + b.w < 0) {
        b.x = farMaxRight - 4;
        farMaxRight = b.x + b.w;
      }
      const topY = height - b.h;
      ctx.fillRect(b.x, topY, b.w, b.h);
      if (b.hasSpire) {
        ctx.fillRect(b.x + b.w * 0.48, topY - 24, 3, 24);
      }
    }

    // 4. Mid Skyline & Windows
    let midMaxRight = -Infinity;
    for (const b of this.midSkyline) {
      if (b.x + b.w > midMaxRight) midMaxRight = b.x + b.w;
    }
    for (const b of this.midSkyline) {
      b.x -= state.trainVelocity * 0.75 * dt;
      if (b.x + b.w < 0) {
        b.x = midMaxRight + 10;
        midMaxRight = b.x + b.w;
      }
      const topY = height - b.h;
      ctx.fillStyle = targetTheme.midBuilding;
      ctx.fillRect(b.x, topY, b.w, b.h);

      ctx.globalAlpha = 0.72;
      for (const win of b.windows) {
        ctx.fillStyle = win.alt ? targetTheme.windowLitAlt : targetTheme.windowLit;
        ctx.fillRect(b.x + win.rx, topY + win.ry, 7, 10);
      }
      ctx.globalAlpha = 1.0;

      if (targetTheme.neonSigns && b.neonSign) {
        const signX = b.x + b.w - 18;
        const signY = topY + b.neonY;
        ctx.save();
        ctx.shadowColor = targetTheme.accentHex;
        ctx.shadowBlur = 12 + state.beatPulse * 8;
        ctx.fillStyle = "rgba(10, 12, 20, 0.85)";
        ctx.fillRect(signX, signY, 14, 46);
        ctx.strokeStyle = targetTheme.accentHex;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(signX, signY, 14, 46);
        ctx.restore();
      }
    }

    // 5. Mist / Steam (using cached radial glow sprite)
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

    // 6. Catenary Wire & Passing Streetlights
    ctx.strokeStyle = "rgba(15, 18, 25, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.22);
    ctx.lineTo(width, height * 0.22);
    ctx.stroke();

    let poleMaxRight = -Infinity;
    for (const p of this.streetPoles) {
      if (p.x > poleMaxRight) poleMaxRight = p.x;
    }
    for (const p of this.streetPoles) {
      p.x -= state.trainVelocity * 3.4 * dt;
      if (p.x < -60) {
        p.x = poleMaxRight + 380;
        poleMaxRight = p.x;
      }
      ctx.fillStyle = "#090b10";
      ctx.fillRect(p.x, height * 0.14, 7, height * 0.86);

      const lampY = height * 0.36;
      ctx.drawImage(this.lampGlowSprite, p.x + 3 - 55, lampY - 55, 110, 110);
    }

    // 7. Wipeable Condensation Fog (gated on >= 50% of Blast Off) + Rain Streaks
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
    }
  }
}
