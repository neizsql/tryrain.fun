/* Logo Rain en pixels : le même dessin que dans l'app (ui/pixel-logo.js), adapté au site.
   Les cinq barres inclinées du logo sur une grille LED : balayage à l'apparition, barres qui suivent
   la musique (ici simulée), lueur diagonale, scintillement et pixels de pluie à 13°. */
window.RainPixel = (() => {
  const T = 0.224;
  const BARS = [
    { cx: 7.8, cy: 13.9, l: 1.6 }, { cx: 11.9, cy: 14.8, l: 4.3 }, { cx: 16, cy: 16, l: 7.6, hi: true },
    { cx: 20, cy: 16.9, l: 3.5 }, { cx: 24, cy: 17.9, l: 1.1 },
  ];
  const R = 1.12, CELL = 0.58, GROW = [2.3, 1.4, 1.12, 1.5, 2.7], BAND_OF_BAR = [3, 1, 0, 2, 4], BOOT_MS = 900;
  const RAMP = [[178, 204, 255], [47, 107, 255]], RAMP_HI = [[226, 236, 255], [143, 179, 255]];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px - ax - k * dx, py - ay - k * dy);
  }

  // bandes simulées (grave → aigu), pour donner l'impression d'un vrai morceau
  function fakeBands(t) {
    const kick = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.05)), 6);
    return [0, 1, 2, 3, 4].map((i) => {
      const v = 0.35 + 0.25 * Math.sin(t * (1.7 + i * 0.9) + i * 2.1) + 0.2 * Math.sin(t * (3.1 + i * 1.3) + i);
      return Math.max(0, Math.min(1, v + (i < 2 ? kick * 0.5 : kick * 0.15)));
    });
  }

  function mount(canvas, { playing = () => true, still = false } = {}) {
    const g = canvas.getContext('2d');
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    BARS.forEach((b, i) => {
      const L = b.l * GROW[i];
      x0 = Math.min(x0, b.cx - T * L - R); x1 = Math.max(x1, b.cx + T * L + R);
      y0 = Math.min(y0, b.cy - L - R); y1 = Math.max(y1, b.cy + L + R);
    });
    x0 -= CELL; y0 -= CELL * 3; x1 += CELL; y1 += CELL;
    const cols = Math.ceil((x1 - x0) / CELL), rows = Math.ceil((y1 - y0) / CELL);
    const twinkle = Float32Array.from({ length: cols * rows }, () => Math.random() * Math.PI * 2);
    const lvl = BARS.map(() => 0.25), drops = [];
    let t0 = performance.now(), cell = 0, gap = 0, ox = 0, oy = 0, raf = 0, last = 0, prev = 0, visible = true, dead = false;

    function draw(now, frozen = false) {
      if (!cell) return;
      const t = (now - t0) / 1000, dt = Math.min(0.1, (now - (prev || now)) / 1000);
      prev = now;
      const boot = frozen ? Infinity : now - t0;
      const live = frozen || !playing() ? null : fakeBands(t);
      BARS.forEach((_, i) => {
        const target = live ? live[BAND_OF_BAR[i]] : 0.25 + 0.12 * Math.sin(t * 0.9 + i * 1.3);
        lvl[i] += (target - lvl[i]) * (target > lvl[i] ? 0.5 : 0.14);
      });
      const segs = BARS.map((b, i) => {
        const L = b.l * (0.9 + (GROW[i] - 0.9) * Math.max(0, lvl[i]));
        return [b.cx + T * L, b.cy - L, b.cx - T * L, b.cy + L, b.hi];
      });
      if (!frozen) {
        const rate = 0.9 + (live ? live[0] * 4 : 0);
        if (Math.random() < rate * dt && drops.length < 14) drops.push({ x: x0 + Math.random() * (x1 - x0 + (y1 - y0) * T), y: y0, v: 9 + Math.random() * 7 });
        for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.y += d.v * dt; d.x -= T * d.v * dt; if (d.y > y1) drops.splice(k, 1); }
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rad = Math.max(x1 - x0, y1 - y0) / 2;
      const lit = new Float32Array(cols * rows);
      for (const d of drops) {
        for (let s = 0; s < 3; s++) {
          const c = Math.floor((d.x + T * s * CELL - x0) / CELL), r = Math.floor((d.y - s * CELL - y0) / CELL);
          if (c >= 0 && c < cols && r >= 0 && r < rows) lit[r * cols + c] = Math.max(lit[r * cols + c], [0.5, 0.26, 0.12][s]);
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = x0 + (c + 0.5) * CELL, py = y0 + (r + 0.5) * CELL, idx = r * cols + c;
          let cov = 0, hi = false;
          for (const [ax, ay, bx, by, h] of segs) {
            const k = (R + CELL * 0.5 - segDist(px, py, ax, ay, bx, by)) / CELL;
            if (k > cov) { cov = k; hi = h; }
          }
          cov = cov > 0.62 ? 1 : cov > 0.22 ? 0.42 : 0;
          const delay = ((px - x0) / (x1 - x0)) * (BOOT_MS - 260) + ((py - y0) / (y1 - y0)) * 120;
          const on = Math.max(0, Math.min(1, (boot - delay) / 220));
          const X = ox + c * cell, Y = oy + r * cell, S = cell - gap;
          if (cov > 0) {
            const shimmer = 0.8 + 0.2 * Math.sin(t * 2.4 - (px * 0.55 - py * 0.35));
            const tw = 0.93 + 0.07 * Math.sin(t * 4.2 + twinkle[idx]);
            const [top, bottom] = hi ? RAMP_HI : RAMP;
            const [cr, cg, cb] = mix(top, bottom, Math.max(0, Math.min(1, (py - y0) / (y1 - y0))));
            const a = cov * shimmer * tw * on, flash = on < 1 ? 1 + (1 - on) * 0.6 : 1;
            g.fillStyle = `rgba(${Math.min(255, cr * flash)},${Math.min(255, cg * flash)},${Math.min(255, cb * flash)},${a.toFixed(3)})`;
            g.fillRect(X, Y, S, S);
          } else if (lit[idx] > 0) {
            g.fillStyle = `rgba(143,179,255,${(lit[idx] * on).toFixed(3)})`; g.fillRect(X, Y, S, S);
          } else {
            const f = 1 - Math.min(1, Math.hypot(px - cx, py - cy) / rad);
            if (f > 0.05) { g.fillStyle = `rgba(143,179,255,${(0.07 * f * on).toFixed(3)})`; g.fillRect(X, Y, S, S); }
          }
        }
      }
    }
    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      cell = Math.max(2, Math.floor(Math.min(canvas.width / cols, canvas.height / rows)));
      gap = Math.max(1, Math.round(cell * 0.2));
      ox = Math.floor((canvas.width - cell * cols) / 2); oy = Math.floor((canvas.height - cell * rows) / 2);
      draw(performance.now(), still);
    }
    const loop = (now) => {
      raf = 0;
      if (dead || !visible || document.hidden || still) return;
      if (now - last >= 32) { last = now; draw(now); }
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && !still && !dead) raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => { const was = visible; visible = en.isIntersecting; if (visible && !was) t0 = performance.now(); if (visible) start(); });
    io.observe(canvas);
    document.addEventListener('visibilitychange', start);
    start();
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', start); };
  }
  return { mount };
})();
