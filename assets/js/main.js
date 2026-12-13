/* Rain · tryrain.fun */
(() => {
  window.rainReady = true;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* one animation loop; each part only runs while it is on screen */
  const parts = [];
  let raf = 0;
  function frame(now) {
    raf = 0;
    let busy = false;
    for (const p of parts) if (p.vis) { p.fn(now); busy = true; }
    if (busy && !document.hidden && !reduce) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function animate(el, fn) {
    const p = { fn, vis: el === null };
    parts.push(p);
    if (el) new IntersectionObserver(([e]) => { p.vis = e.isIntersecting; if (p.vis) kick(); }, { rootMargin: '120px' }).observe(el);
    kick();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  /* latest version from GitHub */
  fetch('https://api.github.com/repos/Rain-Music-App/rain/releases/latest')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const tag = j && (j.tag_name || j.name);
      if (tag) $$('[data-version]').forEach((e) => (e.textContent = /^v/i.test(tag) ? tag : 'v' + tag));
    })
    .catch(() => {});

  /* nav: soft backdrop once the page scrolls */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* nav: highlight the section in view */
  const links = $$('.nav .island a');
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['features', 'tour', 'install', 'faq'].forEach((id) => spy.observe(document.getElementById(id)));
  new IntersectionObserver(([e]) => { if (e.isIntersecting) links.forEach((a) => a.classList.remove('on')); }, { rootMargin: '0px 0px -55% 0px' }).observe($('.hero'));

  /* reveal on scroll */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));

  /* background rain: slow, thin and quiet */
  (() => {
    const cv = $('#rain'), cx = cv.getContext('2d');
    const ang = (12.6 * Math.PI) / 180, dx = -Math.sin(ang), dy = Math.cos(ang);
    const alpha = [0.05, 0.085, 0.14];
    let W = 0, H = 0, drops = [], last = 0;
    const make = (fresh) => {
      const z = Math.random();
      return {
        x: Math.random() * (W + H * 0.25),
        y: fresh ? Math.random() * H : -50 - Math.random() * 120,
        len: 14 + z * z * 30,
        sp: 46 + z * 96,
        layer: z < 0.55 ? 0 : z < 0.88 ? 1 : 2,
      };
    };
    function draw(dt) {
      cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round';
      cx.lineWidth = 1;
      for (let l = 0; l < 3; l++) {
        cx.beginPath();
        for (const d of drops) {
          if (d.layer !== l) continue;
          if (dt) {
            d.x += dx * d.sp * dt; d.y += dy * d.sp * dt;
            if (d.y - d.len > H || d.x < -60) Object.assign(d, make(false));
          }
          cx.moveTo(d.x, d.y);
          cx.lineTo(d.x - dx * d.len, d.y - dy * d.len);
        }
        cx.strokeStyle = `rgba(205, 220, 255, ${alpha[l]})`;
        cx.stroke();
      }
    }
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = Array.from({ length: Math.round((W * H) / 9000) }, () => make(true));
      draw(0);
    }
    size();
    let t;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(size, 150); });
    document.addEventListener('visibilitychange', () => { last = 0; });
    if (!reduce) animate(null, (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      draw(dt);
    });
  })();

  /* lyrics demo, lines written for this page */
  (() => {
    const box = $('#lyr'); if (!box) return;
    const track = $('.lyr-track', box);
    const LINES = [
      'Streetlights on the water',
      'Rain against the glass',
      'Turn it up a little louder',
      'Let the night go past',
      'Every word on time',
      'Every note in place',
      'Close your eyes and listen',
      'Rain will keep the pace',
    ];
    const LEN = 3;
    const lines = LINES.map((s) => {
      const el = document.createElement('div');
      el.className = 'lyr-line';
      const words = s.split(' ');
      el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
      track.appendChild(el);
      const total = words.reduce((a, w) => a + w.length + 1, 0);
      let acc = 0;
      const seg = words.map((w) => { const a = acc / total; acc += w.length + 1; return [a, acc / total]; });
      return { el, spans: $$('.w', el), seg };
    });
    let cur = -1, offset = 0;
    const t0 = performance.now();
    function center(i, jump) {
      const el = lines[i].el;
      track.classList.toggle('jump', !!jump);
      track.style.transform = `translateY(${-(el.offsetTop + el.offsetHeight / 2)}px)`;
      if (jump) { void track.offsetHeight; track.classList.remove('jump'); }
    }
    function tick(now) {
      const total = LEN * lines.length;
      const t = ((((now - t0) / 1000 + offset) % total) + total) % total;
      const i = Math.floor(t / LEN);
      const f = (t - i * LEN) / (LEN * 0.8);
      if (i !== cur) {
        const wrap = cur === lines.length - 1 && i === 0;
        cur = i;
        lines.forEach((L, k) => { L.el.classList.toggle('on', k === i); L.el.classList.toggle('past', k < i); });
        center(i, wrap);
      }
      const L = lines[cur];
      L.spans.forEach((s, k) => {
        const [a, b] = L.seg[k];
        s.style.setProperty('--p', clamp((f - a) / (b - a), 0, 1).toFixed(3));
      });
    }
    if (reduce) { offset = LEN * 2 + 1.4; tick(t0); } else animate(box, tick);
    addEventListener('resize', () => cur >= 0 && center(cur, true));

    const val = $('#syncVal');
    $$('[data-sync]').forEach((b) => b.addEventListener('click', () => {
      offset = clamp(Math.round((offset + Number(b.dataset.sync) * 0.1) * 10) / 10, -2, 2);
      val.textContent = (offset > 0 ? '+' : '') + offset.toFixed(1) + 's';
      if (reduce) tick(t0);
    }));
  })();

  /* fullscreen stage preview */
  (() => {
    const stage = $('#stage'); if (!stage) return;
    const cv = $('#stageCanvas'), cx = cv.getContext('2d'), cover = $('#stageCover');
    const rnd = Math.random;
    let W = 0, H = 0, mode = 'rain', fps = 60, lastDraw = 0, lastT = 0, drops = [], dots = [];
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = Array.from({ length: 60 }, () => ({ x: rnd() * (W + 60), y: rnd() * H, l: 10 + rnd() * 22, s: 90 + rnd() * 140, a: 0.12 + rnd() * 0.28 }));
      dots = Array.from({ length: 56 }, () => ({ x: rnd() * W, y: rnd() * H, r: 0.6 + rnd() * 1.7, s: 6 + rnd() * 16, ph: rnd() * 6.28 }));
    }
    size();
    new ResizeObserver(size).observe(stage);

    const beatAt = (t) => Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.8)), 10);

    function render(t, dt) {
      cx.clearRect(0, 0, W, H);
      const beat = beatAt(t);
      const X = W / 2, Y = H / 2 - 40;
      if (mode === 'rain') {
        const ddx = -Math.sin(0.22), ddy = Math.cos(0.22);
        cx.lineCap = 'round'; cx.lineWidth = 1;
        for (const d of drops) {
          d.x += ddx * d.s * dt; d.y += ddy * d.s * dt;
          if (d.y - d.l > H) { d.y = -20; d.x = rnd() * (W + 60); }
          cx.strokeStyle = `rgba(220,230,255,${d.a})`;
          cx.beginPath(); cx.moveTo(d.x, d.y); cx.lineTo(d.x - ddx * d.l, d.y - ddy * d.l); cx.stroke();
        }
      } else if (mode === 'aura') {
        for (let i = 0; i < 4; i++) {
          const ph = (t * 0.22 + i / 4) % 1;
          cx.strokeStyle = `rgba(190,175,255,${(1 - ph) * 0.2})`;
          cx.lineWidth = 1.4;
          cx.beginPath(); cx.arc(X, Y, 64 + ph * 180, 0, Math.PI * 2); cx.stroke();
        }
        const g = cx.createRadialGradient(X, Y, 36, X, Y, 140 + beat * 24);
        g.addColorStop(0, `rgba(150,125,255,${0.3 + beat * 0.16})`);
        g.addColorStop(0.5, `rgba(90,110,255,${0.1 + beat * 0.06})`);
        g.addColorStop(1, 'rgba(90,110,255,0)');
        cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      } else if (mode === 'particles') {
        for (const p of dots) {
          p.y -= p.s * dt * (1 + beat);
          p.x += Math.sin(t * 0.7 + p.ph) * 5 * dt;
          if (p.y < -6) { p.y = H + 6; p.x = rnd() * W; }
          cx.fillStyle = `rgba(232,228,255,${0.22 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.6 + p.ph))})`;
          cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, Math.PI * 2); cx.fill();
        }
      } else if (mode === 'bars') {
        const n = Math.max(24, Math.floor(W / 13)), gap = 3, bw = (W - 24 - gap * (n - 1)) / n, base = H - 58;
        for (let i = 0; i < n; i++) {
          const k = i / n;
          const v = clamp(0.3 + 0.26 * Math.sin(t * 2.4 + i * 0.55) * Math.cos(t * 1.3 + i * 0.21) + 0.32 * beat * (1 - k) + 0.1 * Math.sin(t * 5 + i * 1.3), 0.04, 1);
          const h = v * 64, x = 12 + i * (bw + gap);
          const g = cx.createLinearGradient(0, base - h, 0, base);
          g.addColorStop(0, 'rgba(235,240,255,.7)'); g.addColorStop(1, 'rgba(150,170,255,.06)');
          cx.fillStyle = g;
          cx.beginPath();
          if (cx.roundRect) cx.roundRect(x, base - h, bw, h, Math.min(2, bw / 2)); else cx.rect(x, base - h, bw, h);
          cx.fill();
        }
      }
      cover.style.setProperty('--s', mode === 'none' ? 1 : (1 + beat * 0.02).toFixed(4));
    }

    animate(stage, (now) => {
      if (now - lastDraw < 1000 / fps - 2) return;
      const t = now / 1000;
      const dt = lastT ? Math.min(0.1, t - lastT) : 0;
      lastT = t; lastDraw = now;
      render(t, dt);
    });
    if (reduce) render(1.2, 0);

    const pick = (attr, cb) => $$(`[data-${attr}]`, stage).forEach((b) => b.addEventListener('click', () => {
      $$(`[data-${attr}]`, stage).forEach((o) => o.setAttribute('aria-checked', String(o === b)));
      cb(b.dataset[attr]);
      if (reduce) render(1.2, 0);
    }));
    pick('viz', (v) => (mode = v));
    pick('fps', (v) => (fps = Number(v)));

    stage.addEventListener('pointermove', (e) => {
      if (e.target.closest('.stage-ui')) return;
      const r = stage.getBoundingClientRect();
      cover.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 24 + 'deg');
      cover.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 18 + 'deg');
    });
    stage.addEventListener('pointerleave', () => { cover.style.setProperty('--ry', '0deg'); cover.style.setProperty('--rx', '0deg'); });
  })();

  /* discord progress */
  (() => {
    const now = $('#dcNow'), bar = $('#dcBar'); if (!now) return;
    const START = 58, END = 182;
    let s = START;
    const show = () => {
      now.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      bar.style.width = (s / END) * 100 + '%';
    };
    show();
    if (!reduce) setInterval(() => { if (!document.hidden) { s = s >= END ? START : s + 1; show(); } }, 1000);
  })();

  /* tour */
  (() => {
    const tabs = $$('.tabs [role="tab"]'), imgs = $$('#p-tour img'), panel = $('#p-tour'), cap = $('#tourCap');
    if (!tabs.length) return;
    const CAPS = [
      'Daily Mix covers drawn from your artists, liked songs and recent plays, with a weekly recap in the greeting.',
      'Every word lights up as it is sung, next to the cover and the artist logo. Size and timing are adjustable.',
      'The artist logo over a full-bleed photo, their top songs and latest release.',
      'Visualizer, frame rate, lyric size and depth, all in one panel.',
    ];
    function show(i) {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      panel.setAttribute('aria-labelledby', tabs[i].id);
      cap.textContent = CAPS[i];
    }
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => show(k));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const n = (k + d + tabs.length) % tabs.length;
        show(n); tabs[n].focus();
      });
    });
    show(0);
  })();
})();
