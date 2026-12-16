// Trois choses : les quatre écrans du lecteur, une pluie fine en fond, et la dernière version lue sur GitHub.
(() => {
'use strict';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- les quatre écrans ----------
const LENGTH = 6; // durée d'un écran, en secondes
const win = $('.screens'), shots = $$('.screens img'), tabs = $$('#tabs button');
let now = 0, played = 0, auto = !calm;
function show(n) {
  if (n === now) return;
  const from = shots[now], to = shots[n];
  shots.forEach((el) => { el.className = el === to ? 'on' : el === from ? 'old' : ''; });
  tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  now = n;
  to.animate({ opacity: [0, 1] }, { duration: calm ? 0 : 350, easing: 'ease' });
}
tabs.forEach((b, i) => b.addEventListener('click', () => { auto = false; show(i); })); // un clic arrête le défilement

// ---------- les lignes du bas apparaissent quand on y arrive ----------
const below = calm ? [] : $$('.more dl > div, .get > div:first-child, .get .btn, footer').filter((el) => el.getBoundingClientRect().top > innerHeight);
const watch = new IntersectionObserver((list) => {
  list.filter((e) => e.isIntersecting || e.boundingClientRect.top < 0).forEach((e, i) => {
    watch.unobserve(e.target); e.target.style.setProperty('--d', `${i * 0.07}s`); e.target.classList.replace('wait', 'rise');
  });
}, { rootMargin: '0px 0px -6% 0px' });
below.forEach((el) => { el.classList.add('wait'); watch.observe(el); });

// ---------- la pluie ----------
const TAN = 0.224; // la pente des barres du logo
const rain = $('#rain'), c = rain.getContext('2d');
let W = 0, H = 0, dpr = 1, drops = [];
function size() {
  if (rain.clientWidth === W && rain.clientHeight === H) return;
  W = rain.clientWidth; H = rain.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
  rain.width = W * dpr; rain.height = H * dpr;
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd(); // tirage fixe : la même pluie à chaque visite
  const count = Math.round(Math.min(90, W / 18));
  drops = Array.from({ length: count }, (_, i) => { const z = rnd() ** 1.4; return { x: (i + rnd()) / count, y: rnd(), len: 12 + z * 30, speed: 190 + z * 280, wide: 1 + z * 0.5, alpha: 0.08 + z * 0.16 }; });
}
function draw(dt) {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = '#c9d3ff'; c.lineCap = 'round';
  const tall = H + 120, wide = W + 260;
  for (const d of drops) {
    d.y = (d.y + (d.speed * dt) / tall) % 1;
    const y = d.y * tall - 40, x = ((d.x * wide - TAN * y + wide) % wide) - 20;
    c.globalAlpha = d.alpha; c.lineWidth = d.wide; c.beginPath(); c.moveTo(x, y); c.lineTo(x + TAN * d.len, y - d.len); c.stroke();
  }
}

let last = 0;
function frame(ms) {
  const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0.016; last = ms;
  size(); draw(dt);
  if (auto) { // les écrans avancent seuls tant qu'on regarde le lecteur, et attendent si la souris est dessus
    const box = win.getBoundingClientRect();
    if (box.top < H * 0.7 && box.bottom > H * 0.3 && !win.matches(':hover') && (played += dt) >= LENGTH) { played = 0; show((now + 1) % 4); }
  }
  requestAnimationFrame(frame);
}
if (!calm) requestAnimationFrame(frame);
else { const still = () => { size(); draw(0); }; still(); addEventListener('resize', still); }

// ---------- la dernière version ----------
fetch('https://api.github.com/repos/Rain-Music-App/rain/releases/latest', { headers: { accept: 'application/vnd.github+json' } }).then((r) => (r.ok ? r.json() : Promise.reject())).then((r) => {
  const setup = r.assets.find((a) => a.name === 'Rain-Setup.exe'), ver = (r.name || '').match(/\d+(\.\d+)+/)?.[0];
  if (setup && ver) { $('[data-ver]').textContent = ver; $('[data-size]').textContent = `${Math.round(setup.size / 1048576)} MB`; }
}).catch(() => {}); // hors ligne : la page garde la version écrite dans le HTML
})();
