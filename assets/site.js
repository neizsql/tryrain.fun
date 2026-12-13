/* tryrain.fun : langue, navigation, apparitions et petites animations des tuiles. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = () => document.documentElement.dataset.lang;

  /* langue */
  function setLang(l) {
    document.documentElement.dataset.lang = l; document.documentElement.lang = l;
    $$('.lang button').forEach((b) => b.classList.toggle('on', b.dataset.set === l));
    try { localStorage.setItem('rain-lang', l); } catch {}
    buildLyrics(); toastText();
  }
  $$('.lang button').forEach((b) => (b.onclick = () => setLang(b.dataset.set)));

  /* nav qui se resserre au défilement */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* apparitions */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el) => io.observe(el));

  /* lumière qui suit la souris sur les tuiles */
  $$('.tile').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* paroles (texte écrit pour le site) */
  const LY = {
    fr: ['La pluie tombe sur la ville', 'Les néons coulent dans la nuit', 'Mets le son un peu plus fort', 'Que les basses fassent trembler', 'Chaque note à sa place', 'Chaque mot au bon moment', 'Ferme les yeux, laisse-toi porter', 'Et Rain joue encore'],
    en: ['The rain falls on the city', 'Neon bleeding through the night', 'Turn the sound up a little more', 'Let the bass shake the floor', 'Every note in its place', 'Every word right on time', 'Close your eyes and drift away', 'And Rain keeps playing'],
  };
  let li = 0, lyrT;
  function buildLyrics() {
    const box = $('#lyr'); if (!box) return;
    box.innerHTML = LY[L()].map((t) => `<div>${t}</div>`).join('');
    li = 0; stepLyrics(); clearInterval(lyrT); if (!reduce) lyrT = setInterval(stepLyrics, 2300);
  }
  function stepLyrics() {
    const rows = $$('#lyr div'); if (!rows.length) return;
    rows.forEach((r, i) => (r.className = i === li ? 'on' : i < li ? 'past' : ''));
    const r = rows[li]; $('#lyr').style.transform = `translateY(${-(r.offsetTop + r.offsetHeight / 2)}px)`;
    li = (li + 1) % rows.length;
  }

  /* égaliseur qui passe d'un préréglage à l'autre */
  const ticks = $('#eqTicks'), knobs = $('#eqK');
  for (let k = 0; k < 10; k++) {
    const x = 20 + k * 40;
    ticks.insertAdjacentHTML('beforeend', `<line x1="${x}" y1="0" x2="${x}" y2="140" stroke="rgba(255,255,255,.07)" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
    knobs.insertAdjacentHTML('beforeend', `<i style="left:${(x / 400) * 100}%"></i>`);
  }
  const P = [[7, 6, 4, 2, 0, -1, -1, 0, 1, 2], [-2, -1, 0, 2, 4, 5, 4, 2, 0, -1], [5, 4, 1, -1, -2, 0, 2, 4, 5, 5], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [3, 2, 1, 1, 2, 2, 3, 3, 2, 1]];
  let eqFrom = P[3], eqTo = P[0], eqT0 = performance.now(), pi = 0;
  function eqFrame(now) {
    if (now - eqT0 > 2800) { eqFrom = eqTo; pi = (pi + 1) % P.length; eqTo = P[pi]; eqT0 = now; }
    let k = Math.min(1, (now - eqT0) / 1500); k = 1 - Math.pow(1 - k, 4);
    const ys = eqTo.map((v, i) => 70 - ((eqFrom[i] + (v - eqFrom[i]) * k) / 8) * 60);
    const xs = ys.map((_, i) => 20 + i * 40);
    let d = `M0 ${ys[0]} L${xs[0]} ${ys[0]}`;
    for (let i = 0; i < 9; i++) { const m = (xs[i] + xs[i + 1]) / 2; d += ` C${m} ${ys[i]} ${m} ${ys[i + 1]} ${xs[i + 1]} ${ys[i + 1]}`; }
    d += ` L400 ${ys[9]}`;
    $('#eqL').setAttribute('d', d); $('#eqA').setAttribute('d', d + ' L400 140 L0 140Z');
    [...knobs.children].forEach((c, i) => (c.style.top = (ys[i] / 140) * 100 + '%'));
    if (!reduce) requestAnimationFrame(eqFrame);
  }
  requestAnimationFrame(eqFrame);

  /* pochette 3D qui suit la souris */
  const st = $('#stgTile'), cov = $('#stgCov');
  st.addEventListener('pointermove', (e) => {
    const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    cov.style.transform = `rotateY(${x * 40}deg) rotateX(${-y * 30}deg) scale(1.06)`;
  });
  st.addEventListener('pointerleave', () => (cov.style.transform = ''));

  /* thèmes et langues qui défilent */
  const cycle = (els, ms) => { let i = 0; const f = () => { els.forEach((d, j) => d.classList.toggle('on', j === i)); i = (i + 1) % els.length; }; f(); if (!reduce) setInterval(f, ms); };
  cycle($$('#ths2>div'), 1800);
  cycle($$('#hello>div'), 1600);

  /* mise à jour qui se télécharge */
  let up = 0, ver = 'v2.0';
  function toastText() {
    const ready = up >= 1, fr = L() === 'fr';
    $('#toast').classList.toggle('ready', ready);
    $('#tTitle').textContent = ready ? (fr ? 'Mise à jour prête' : 'Update ready') : (fr ? 'Téléchargement de la mise à jour' : 'Downloading update');
    $('#tSub').textContent = ready ? `Rain ${ver}` : `${Math.round(up * 100)} %`;
  }
  function upFrame() {
    up += 0.0065; if (up >= 1.7) up = 0;
    $('#ringFg').style.strokeDashoffset = 107 * (1 - Math.min(1, up));
    toastText();
    if (!reduce) setTimeout(upFrame, 40);
  }
  upFrame();

  /* logo Rain en pixels du bas de page */
  if (window.RainPixel) window.RainPixel.mount($('#finalPix'), { playing: () => true, still: reduce });

  /* version et taille réelles depuis GitHub */
  fetch('https://api.github.com/repos/Rain-Music-App/rain/releases/latest').then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j) return;
    const v = String(j.tag_name || '').replace(/^v/, '');
    if (v) { ver = 'v' + v; $('#ver').textContent = ver; window.dispatchEvent(new CustomEvent('rain:version', { detail: ver })); }
    const a = (j.assets || []).find((x) => /RainSetup\.exe$/i.test(x.name));
    if (a) { const n = (a.size / 1048576).toFixed(0); $$('.size').forEach((e) => (e.innerHTML = `<span lang="fr">${n} Mo</span><span lang="en">${n} MB</span>`)); }
  }).catch(() => {});

  /* démarrage */
  // anglais par défaut ; le bouton FR reste disponible et le choix est mémorisé
  let l = 'en';
  try { l = localStorage.getItem('rain-lang') || 'en'; } catch {}
  setLang(l === 'fr' ? 'fr' : 'en');
})();
