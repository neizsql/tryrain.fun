// The panel is a capture of Rain's equalizer, one per preset. The curve is drawn from the same gains (dB, 32 Hz to 16 kHz).
const PRESETS = {
  flat: ['Flat', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  bass: ['Bass+', [6, 5, 3.5, 1.5, 0, 0, 0, 0, 0, 0]],
  vocals: ['Vocals', [-2, -1.5, -0.5, 1, 3, 4, 3.5, 2.5, 1, 0]],
  party: ['Party', [6, 4, 0.5, -1, -2, -1, 0, 2, 4, 5.5]],
  headphones: ['Headphones, clarity', [1, 1, 0, -0.5, 0, 1, 2, 3, 3, 2]],
  'less-bass': ['Less bass', [-6, -5, -3, -1, 0, 0, 0, 0, 0, 0]],
  rap: ['Rap / Hip-hop', [5, 4.5, 2.5, 0.5, -1, -0.5, 0.5, 1.5, 2, 2.5]],
  drill: ['Drill / Trap', [6.5, 5.5, 2, -0.5, -1.5, -0.5, 1, 2, 2.5, 3]],
  rnb: ['R&B', [3, 4.5, 3.5, 1, -1, -0.5, 1, 1.5, 2, 2]],
  pop: ['Pop', [-0.5, 0.5, 1.5, 2.5, 3, 2, 0.5, 0, 0.5, 1]],
  rock: ['Rock', [4, 3, 1.5, 0, -1, -0.5, 1.5, 3, 3.5, 4]],
  electro: ['Electro', [5, 4, 1, 0, -1.5, 0.5, 1, 2, 4, 4.5]],
  acoustic: ['Acoustic', [2.5, 2.5, 1.5, 1, 1.5, 1.5, 2, 2.5, 2, 1.5]],
};
const TABS = { genres: ['rap', 'drill', 'rnb', 'pop', 'rock', 'electro', 'acoustic'], plus: ['flat', 'bass', 'vocals', 'party', 'headphones', 'less-bass'] };
// Where the panel's own buttons are, measured in the app (pixels, panel 304 wide)
const COL = [14, 108, 202], KEY = { w: 88, h: 30 }, TAB_Y = 143, ROW_Y = 182, ROW = 36, HEIGHT = { genres: 482, plus: 446 };
const X = (i) => 50 + i * 100, Y = (db) => 168 - db * 21; // curve, in a 1000 x 400 drawing

export function equalizer() {
  const img = document.getElementById('eqImg');
  const keys = document.getElementById('eqKeys');
  const line = document.getElementById('plotLine'), fill = document.getElementById('plotFill');
  const readout = document.getElementById('plotDb');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tab = 'genres', current = 'rock', shown = [...PRESETS.rock[1]], frame = 0;
  const src = (name, size) => `assets/shots/eq-${name}-${size}.webp`;

  const draw = (gains) => {
    const points = [[-60, Y(gains[0])], ...gains.map((gain, i) => [X(i), Y(gain)]), [1060, Y(gains[9])]];
    let path = `M${points[0]}`;
    for (let i = 1; i < points.length; i++) { // smooth, and never past the values themselves
      const [x0, y0] = points[i - 1], [x1, y1] = points[i], half = (x1 - x0) / 2;
      path += `C${x0 + half},${y0} ${x1 - half},${y1} ${x1},${y1}`;
    }
    line.setAttribute('d', path);
    fill.setAttribute('d', `${path}V400H-60Z`);
    [...readout.children].forEach((item, i) => { item.style.top = `${Y(gains[i]) / 4}%`; });
  };
  const label = (gains) => [...readout.children].forEach((item, i) => { item.textContent = (gains[i] > 0 ? '+' : gains[i] < 0 ? '−' : '') + Math.abs(gains[i]); });

  const morph = (to) => {
    cancelAnimationFrame(frame);
    if (calm) { shown = [...to]; draw(shown); return; }
    const from = [...shown], start = performance.now(); // starts from what is on screen, so it can be interrupted
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 380)), ease = 1 - (1 - t) ** 3;
      shown = from.map((value, i) => value + (to[i] - value) * ease);
      draw(shown);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  const preload = (name) => { const next = new Image(); next.sizes = img.sizes; next.srcset = `${src(name, 456)} 456w, ${src(name, 912)} 912w`; return next.decode().catch(() => {}); };
  const button = (text, x, y, w, h, run, on) => {
    const key = document.createElement('button');
    key.type = 'button'; key.setAttribute('aria-label', text); key.setAttribute('aria-pressed', String(on));
    key.style.cssText = `left:${x / 3.04}%;top:${y / 4.82}%;width:${w / 3.04}%;height:${h / 4.82}%`;
    key.onclick = run; keys.append(key);
  };
  const layout = () => {
    const focused = keys.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null;
    keys.textContent = '';
    button('Genres', 17, TAB_Y, 88, 28, () => choose('rock', 'genres'), tab === 'genres');
    button('Enhancements', 107, TAB_Y, 90, 28, () => choose('flat', 'plus'), tab === 'plus');
    TABS[tab].forEach((name, i) => button(PRESETS[name][0], COL[i % 3], ROW_Y + Math.floor(i / 3) * ROW, KEY.w, KEY.h, () => choose(name), name === current));
    if (focused) keys.querySelector(`[aria-label="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  };
  async function choose(name, nextTab = tab) {
    if (name === current && nextTab === tab) return;
    current = name; tab = nextTab;
    morph(PRESETS[name][1]); label(PRESETS[name][1]);
    await preload(name);
    if (current !== name) return; // another preset was pressed meanwhile
    img.srcset = `${src(name, 456)} 456w, ${src(name, 912)} 912w`; img.src = src(name, 456);
    img.height = HEIGHT[tab] * 3; img.alt = `Rain’s equalizer panel, on the ${PRESETS[name][0]} preset`;
    layout();
  }

  layout();
  // the other captures arrive once the section is close, so a press answers at once
  new IntersectionObserver(([entry], self) => {
    if (!entry.isIntersecting) return;
    self.disconnect();
    if (navigator.connection?.saveData) return;
    (async () => { for (const name of [...TABS.genres, ...TABS.plus]) await preload(name); })(); // one at a time, the page stays smooth
  }, { rootMargin: '300px' }).observe(keys.parentElement);
}
