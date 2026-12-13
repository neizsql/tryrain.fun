/* Démo interactive de Rain (réplique de l'interface, sans son). */
(() => {
  const host = document.getElementById('demo');
  if (!host) return;
  const IC = window.RAIN_ICONS || {};
  const ic = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = () => (document.documentElement.dataset.lang === 'en' ? 'en' : 'fr');
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------------- textes ---------------- */
  const TX = {
    fr: {
      home: 'Accueil', search: 'Rechercher', library: 'Bibliothèque', liked: 'Coups de cœur', recent: 'Historique', local: 'Sur cet ordinateur',
      newpl: 'Nouvelle playlist', import: 'Importer', sound: 'Son', settings: 'Réglages',
      ph: 'Rechercher un titre, un artiste, un album', morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir',
      stats: (n, a) => `${n} écoutes cette semaine, surtout <b>${a}</b>.`, openPlayer: 'Ouvrir le lecteur', shuffle: 'Lecture aléatoire',
      resume: 'Reprendre', mayLike: 'Tu pourrais aimer', playAll: 'Tout lire', explore: 'Explorer',
      cats: ['Tendances', 'Classements', 'Hip-hop', 'Nouveautés', 'Chill', 'Nuit', 'Focus', 'Électro'],
      results: 'Résultats', none: 'Aucun résultat pour', tracks: 'Titres', albums: 'Albums', artists: 'Artistes',
      title: 'Titre', album: 'Album', playlist: 'Playlist', nTracks: (n) => `${n} titres`, play: 'Lire',
      likedEmpty: 'Clique sur le cœur d’un titre pour l’ajouter ici.', localPath: 'C:\\Users\\Musique · surveillé',
      dropT: 'Dépose tes fichiers ou un dossier', dropS: 'MP3, FLAC, ALAC, OGG, Opus, WAV, AIFF', browse: 'Parcourir…',
      eq: 'Égaliseur', eqS: '10 bandes, appliqué en temps réel', presets: ['Plat', 'Basses', 'Voix', 'Électro', 'Acoustique'],
      bass: 'Basses renforcées', bassS: 'Plus de rondeur dans le grave', cross: 'Fondu enchaîné', crossS: 'Entre deux titres',
      limit: 'Limiteur', limitS: 'Évite la saturation à fort volume', norm: 'Volume uniforme', normS: 'Même niveau pour tous les titres',
      queue: "File d'attente", lyrics: 'Paroles', nowPlaying: 'En lecture', next: 'Ensuite', fromLib: 'Depuis ta bibliothèque',
      sNav: ['Général', 'Apparence', 'Plein écran', 'Accueil', 'Bibliothèque', 'Son', 'Discord', 'Raccourcis', 'À propos'],
      sGenD: 'Langue, nom et premier lancement', lang: 'Langue', name: 'Nom', nameL: 'Comment Rain t’appelle', nameS: 'Dans le message d’accueil',
      sAppD: 'Thème, couleurs et fond d’écran', theme: 'Thème', themes: ['Béton', 'Nuit', 'Brume', 'Papier'], wall: 'Fond d’écran perso', wallS: 'Ton image derrière l’interface',
      blur: 'Flou du fond', disc: 'Présence Discord', discS: 'Tes amis voient ce que tu écoutes', discD: 'Affiche ta musique sur ton profil',
      cover: 'Afficher la pochette', time: 'Afficher le temps restant', aboutD: 'Version et mises à jour', check: 'Rechercher des mises à jour',
      checking: 'Recherche…', upToDate: 'Rain est à jour', autoUp: 'Mises à jour automatiques', autoUpS: 'Au démarrage puis toutes les 4 heures',
      fsD: 'La scène quand tu passes en plein écran', viz: 'Animation', vizN: ['Pluie', 'Aura', 'Particules', 'Barres'], cov3d: 'Pochette en 3D', cov3dS: 'Suit ta souris',
      genericD: 'Options de cette section', opt1: 'Afficher les suggestions', opt2: 'Animations fluides', opt3: 'Raccourcis clavier globaux',
      stageCtx: 'Lecture depuis', today: (d) => d,
    },
    en: {
      home: 'Home', search: 'Search', library: 'Library', liked: 'Liked songs', recent: 'History', local: 'On this computer',
      newpl: 'New playlist', import: 'Import', sound: 'Sound', settings: 'Settings',
      ph: 'Search for a track, an artist, an album', morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
      stats: (n, a) => `${n} plays this week, mostly <b>${a}</b>.`, openPlayer: 'Open player', shuffle: 'Shuffle play',
      resume: 'Jump back in', mayLike: 'You might like', playAll: 'Play all', explore: 'Explore',
      cats: ['Trending now', 'Charts', 'Hip-hop', 'New releases', 'Chill', 'Night', 'Focus', 'Electronic'],
      results: 'Results', none: 'No results for', tracks: 'Tracks', albums: 'Albums', artists: 'Artists',
      title: 'Title', album: 'Album', playlist: 'Playlist', nTracks: (n) => `${n} tracks`, play: 'Play',
      likedEmpty: 'Tap the heart on a track to add it here.', localPath: 'C:\\Users\\Music · watched',
      dropT: 'Drop your files or a folder', dropS: 'MP3, FLAC, ALAC, OGG, Opus, WAV, AIFF', browse: 'Browse…',
      eq: 'Equalizer', eqS: '10 bands, applied in real time', presets: ['Flat', 'Bass', 'Vocal', 'Electronic', 'Acoustic'],
      bass: 'Bass boost', bassS: 'More warmth in the low end', cross: 'Crossfade', crossS: 'Between tracks',
      limit: 'Limiter', limitS: 'Prevents clipping at high volume', norm: 'Normalize volume', normS: 'Same loudness for every track',
      queue: 'Queue', lyrics: 'Lyrics', nowPlaying: 'Now playing', next: 'Next up', fromLib: 'From your library',
      sNav: ['General', 'Appearance', 'Fullscreen', 'Home', 'Library', 'Sound', 'Discord', 'Shortcuts', 'About'],
      sGenD: 'Language, name and first launch', lang: 'Language', name: 'Name', nameL: 'What Rain calls you', nameS: 'In the home greeting',
      sAppD: 'Theme, colours and wallpaper', theme: 'Theme', themes: ['Concrete', 'Night', 'Mist', 'Paper'], wall: 'Custom wallpaper', wallS: 'Your image behind the interface',
      blur: 'Background blur', disc: 'Discord presence', discS: 'Your friends see what you’re listening to', discD: 'Show your music on your profile',
      cover: 'Show cover art', time: 'Show time remaining', aboutD: 'Version and updates', check: 'Check for updates',
      checking: 'Checking…', upToDate: 'Rain is up to date', autoUp: 'Automatic updates', autoUpS: 'At launch, then every 4 hours',
      fsD: 'The stage when you go fullscreen', viz: 'Animation', vizN: ['Rain', 'Aura', 'Particles', 'Bars'], cov3d: '3D cover art', cov3dS: 'Follows your mouse',
      genericD: 'Options for this section', opt1: 'Show suggestions', opt2: 'Smooth animations', opt3: 'Global keyboard shortcuts',
      stageCtx: 'Playing from',
    },
  };
  const t = (k) => TX[lang()][k];

  /* ---------------- données (titres inventés) ---------------- */
  const TR = [
    ['Néons', 'Lune Basse', 'Ville Haute', 214, 222, 0], ['Minuit sous la pluie', 'Kaito Vale', 'Asphalte', 187, 250, 1],
    ['Glass Hearts', 'Orion Sky', 'Prism', 203, 290, 2], ['Velours', 'Ninon', 'Satin', 176, 330, 3],
    ['Static Bloom', 'Pale Wire', 'Signal', 231, 160, 1], ['Après l’orage', 'Lune Basse', 'Ville Haute', 199, 205, 2],
    ['Satellite', 'Kaito Vale', 'Asphalte', 242, 195, 0], ['Blue Hour', 'Mira Sol', 'Daybreak', 168, 215, 3],
    ['Cendres', 'Ninon', 'Satin', 221, 12, 2], ['Low Tide', 'Pale Wire', 'Signal', 254, 180, 0],
    ['Écho', 'Mira Sol', 'Daybreak', 192, 40, 1], ['Afterglow', 'Orion Sky', 'Prism', 209, 300, 3],
  ].map(([title, artist, album, dur, h, st], i) => ({ i, title, artist, album, dur, h, st }));
  const LY = {
    fr: ['La pluie tombe sur la ville', 'Les néons coulent dans la nuit', 'Mets le son un peu plus fort', 'Que les basses fassent trembler', 'Chaque note à sa place', 'Chaque mot au bon moment', 'Ferme les yeux, laisse-toi porter', 'La ville s’endort sous l’averse', 'Et Rain joue encore'],
    en: ['The rain falls on the city', 'Neon bleeding through the night', 'Turn the sound up a little more', 'Let the bass shake the floor', 'Every note in its place', 'Every word right on time', 'Close your eyes and drift away', 'The city sleeps beneath the storm', 'And Rain keeps playing'],
  };
  const PLS = [
    { name: 'Nuit blanche', ids: [1, 0, 8, 5, 6, 9] }, { name: 'Focus', ids: [7, 10, 3, 11, 2] }, { name: 'Route', ids: [4, 2, 9, 6, 0, 3, 11] },
  ];

  /* pochettes générées */
  function makeCover(tr) {
    const c = document.createElement('canvas'), S = 240; c.width = c.height = S;
    const x = c.getContext('2d'), h = tr.h;
    let seed = tr.i * 9301 + 49297; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const g = x.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, `hsl(${h} 55% 14%)`); g.addColorStop(1, `hsl(${(h + 40) % 360} 70% 42%)`);
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    if (tr.st === 0) { // soleil
      const r = x.createRadialGradient(S * .62, S * .4, 0, S * .62, S * .4, S * .34);
      r.addColorStop(0, `hsl(${(h + 60) % 360} 95% 82%)`); r.addColorStop(.5, `hsl(${(h + 30) % 360} 85% 60% / .8)`); r.addColorStop(1, 'transparent');
      x.fillStyle = r; x.fillRect(0, 0, S, S);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, S * .72, S, S * .28);
    } else if (tr.st === 1) { // vagues
      for (let k = 0; k < 5; k++) {
        x.beginPath(); x.moveTo(0, S);
        const y0 = S * (.35 + k * .13);
        for (let px = 0; px <= S; px += 8) x.lineTo(px, y0 + Math.sin(px / 30 + k * 1.7) * 10 * (1 + k * .3));
        x.lineTo(S, S); x.closePath();
        x.fillStyle = `hsl(${(h + k * 12) % 360} 70% ${55 - k * 9}% / .55)`; x.fill();
      }
    } else if (tr.st === 2) { // anneaux
      x.lineWidth = 3;
      for (let k = 0; k < 9; k++) { x.strokeStyle = `hsl(${(h + k * 9) % 360} 90% 75% / ${0.75 - k * .07})`; x.beginPath(); x.arc(S * .5, S * .5, 14 + k * 13, 0, 6.3); x.stroke(); }
    } else { // taches
      for (let k = 0; k < 6; k++) {
        const cx = rnd() * S, cy = rnd() * S, r = 40 + rnd() * 70;
        const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        rg.addColorStop(0, `hsl(${(h + rnd() * 80) % 360} 90% 65% / .8)`); rg.addColorStop(1, 'transparent');
        x.fillStyle = rg; x.fillRect(0, 0, S, S);
      }
    }
    const id = x.getImageData(0, 0, S, S), d = id.data; // grain
    for (let p = 0; p < d.length; p += 4) { const n = (rnd() - .5) * 18; d[p] += n; d[p + 1] += n; d[p + 2] += n; }
    x.putImageData(id, 0, 0);
    return c.toDataURL('image/jpeg', .85);
  }
  TR.forEach((tr) => { tr.cover = makeCover(tr); });
  const cvs = (tr) => `background-image:url(${tr.cover})`;
  const mosaic = (ids) => ids.slice(0, 4).map((i) => `<i style="${cvs(TR[i])}"></i>`).join('');

  /* paysages « Explorer » */
  const SCN = [[230, 250, 260], [255, 230, 210], [290, 300, 310], [195, 180, 165], [160, 170, 200], [240, 260, 280], [30, 15, 350], [180, 200, 220]];
  function scene(hs, k) {
    const W = 271, H = 152; let s = k * 7 + 3; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const wave = (y, a) => { let d = `M0 ${y}`; for (let i = 0; i <= 4; i++) { const x = (i + 1) * W / 4; d += ` Q${x - W / 8} ${y + (r() - .5) * a * 2} ${x} ${y + (r() - .5) * a}`; } return d; };
    const L = [[60, 26, 62], [92, 20, 50], [122, 16, 36]];
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sk${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hs[0]} 45% 12%)"/><stop offset="1" stop-color="hsl(${hs[0]} 55% 22%)"/></linearGradient><radialGradient id="mg${k}"><stop offset="0" stop-color="hsl(${hs[0]} 90% 85% / .6)"/><stop offset="1" stop-color="hsl(${hs[0]} 90% 85% / 0)"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#sk${k})"/><circle cx="${110 + k * 23 % 90}" cy="22" r="60" fill="url(#mg${k})"/><circle cx="${110 + k * 23 % 90}" cy="14" r="20" fill="hsl(${hs[0]} 80% 88%)"/>
      ${L.map(([y, a, l], j) => `<path d="${wave(y, a)} L${W} ${H} L0 ${H}Z" fill="hsl(${hs[j]} 60% ${l}%)" stroke="hsl(${hs[j]} 90% 80% / .7)" stroke-width="1.2"/>`).join('')}</svg>`;
  }

  /* ---------------- état ---------------- */
  const S = {
    route: 'home', arg: null, back: [], fwd: [], q: '', libTab: 0, setTab: 0,
    cur: 1, playing: true, pos: 47, liked: new Set([1, 3, 7, 11, 4]), recent: [1, 7, 0, 3, 9, 11, 5, 2],
    vol: .78, shuffle: false, repeat: false, panel: null, stage: false, viz: 0,
    eq: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], preset: 0, theme: 'beton', ulang: null, name: 'Nova',
    tg: { bass: true, cross: true, limit: true, norm: false, disc: true, cover: true, time: false, auto: true, wall: false, c3d: true, o1: true, o2: true, o3: false },
    upd: 0, scan: false,
    sg: { density: 'comfort', fps: '60', imp: 'stream', out: 'def', dtype: 'listening' },
    rg: { glass: 35, wblur: 40, dim: 30, lsize: 55, sblur: 60, xfade: 30 },
    rows: (document.documentElement.dataset.lang === 'fr' ? ['Tendances | nouveautés de la semaine', 'Chill | lo-fi pluie', 'Hip-hop | rap fr', 'Nuit | ambient', 'Focus | instrumental'] : ['Trending | new this week', 'Chill | rainy lo-fi', 'Hip-hop | rap', 'Night | ambient', 'Focus | instrumental']).join(String.fromCharCode(10)),
    folders: ['C:/Users/Nova/Music'.split('/').join(String.fromCharCode(92)), 'D:/FLAC'.split('/').join(String.fromCharCode(92))],
  };
  Object.assign(S.tg, { reduce: false, focus: true, dcover: true, dalbum: true, dtime: true, dpause: false });
  const ROWS0 = S.rows;
  const RNGMAX = { glass: [90, 1], wblur: [80, 1], dim: [85, 1], lsize: [100, 1], sblur: [120, 1], xfade: [12, 0.1] };
  const PRESETS = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [7, 6, 4, 2, 0, -1, -1, 0, 1, 2], [-2, -1, 0, 2, 4, 5, 4, 2, 0, -1], [5, 4, 1, -1, -2, 0, 2, 4, 5, 5], [3, 2, 1, 1, 2, 2, 3, 3, 2, 1]];
  const FQ = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];

  /* ---------------- squelette ---------------- */
  host.innerHTML = `
  <div class="demo-hint"><span><i></i><span lang="fr">Démo interactive : clique partout</span><span lang="en">Interactive demo: click around</span></span></div>
  <div class="demo-tilt" id="dTilt"><div class="demo-scale" id="dScale"><div class="rw" id="rw" data-theme="beton">
    <aside class="rw-side" id="rwSide"></aside>
    <header class="rw-top">
      <button class="ib" data-a="back">${ic('chevL')}</button><button class="ib" data-a="fwd">${ic('chevR')}</button>
      <label class="rw-search">${ic('search')}<input id="rwQ" type="text" autocomplete="off" spellcheck="false"><kbd>Ctrl K</kbd></label>
      <div class="rw-win"><span><svg viewBox="0 0 10 10"><path d="M0 5h10"/></svg></span><span><svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9"/></svg></span><span><svg viewBox="0 0 10 10"><path d="M0 0l10 10M10 0 0 10"/></svg></span></div>
    </header>
    <main class="rw-main"><div class="rw-view" id="rwView"></div></main>
    <aside class="rw-panel" id="rwPanel"></aside>
    <footer class="rw-dock" id="rwDock"></footer>
    <section class="rw-stage" id="rwStage"></section>
    <div class="rw-tip" id="rwTip"></div>
  </div></div><div class="demo-glare" id="dGlare"></div></div>`;
  const $ = (s) => host.querySelector(s);
  const rw = $('#rw'), view = $('#rwView'), side = $('#rwSide'), dock = $('#rwDock'), panel = $('#rwPanel'), stage = $('#rwStage'), tip = $('#rwTip'), qIn = $('#rwQ');

  /* ---------------- rail ---------------- */
  function renderSide() {
    const it = (r, icn, label, extra = '') => `<button class="ni ${extra} ${S.route === r && !S.arg ? 'on' : ''}" data-go="${r}" data-tip="${label}">${ic(icn)}</button>`;
    side.innerHTML = `<div class="rw-brand"><svg class="mark" width="26" height="26" viewBox="0 0 32 32"><line x1="8.16" y1="12.30" x2="7.44" y2="15.50"/><line x1="12.86" y1="10.50" x2="10.94" y2="19.10"/><line x1="17.70" y1="8.40" x2="14.30" y2="23.60" class="hi"/><line x1="20.78" y1="13.40" x2="19.22" y2="20.40"/><line x1="24.25" y1="16.80" x2="23.75" y2="19.00"/></svg></div>
      ${it('home', 'home', t('home'))}${it('search', 'search', t('search'))}${it('library', 'library', t('library'))}<div class="sep"></div>
      <button class="ni tint ${S.route === 'liked' ? 'on' : ''}" style="--h:250" data-go="liked" data-tip="${t('liked')}">${ic('heartFill')}</button>
      <button class="ni tint ${S.route === 'recent' ? 'on' : ''}" style="--h:22" data-go="recent" data-tip="${t('recent')}">${ic('clock')}</button>
      <button class="ni tint ${S.route === 'local' ? 'on' : ''}" style="--h:180" data-go="local" data-tip="${t('local')}">${ic('folder')}</button><div class="sep"></div>
      <button class="ni" data-a="newpl" data-tip="${t('newpl')}">${ic('plus')}</button>
      ${PLS.map((p, k) => `<button class="ni pl ${S.route === 'pl' && S.arg === k ? 'on' : ''}" data-go="pl" data-arg="${k}" data-tip="${esc(p.name)}"><span class="mos">${mosaic(p.ids)}</span></button>`).join('')}
      <div class="foot">${it('import', 'import', t('import'))}${it('sound', 'sound', t('sound'))}${it('settings', 'gear', t('settings'))}</div>`;
  }

  /* ---------------- morceaux de vues ---------------- */
  const bars = () => `<span class="np-bars ${S.playing ? '' : 'pa'}"><b></b><b></b><b></b></span>`;
  const row = (tr, n) => `<div class="tr ${tr.i === S.cur ? 'cur' : ''}" data-play="${tr.i}">
      <span class="n">${tr.i === S.cur ? bars() : n}</span><div class="cv" style="${cvs(tr)}"></div>
      <div class="tt"><b>${esc(tr.title)}</b><span>${esc(tr.artist)}</span></div><span class="al">${esc(tr.album)}</span>
      <button class="lk ${S.liked.has(tr.i) ? 'on' : ''}" data-like="${tr.i}">${ic(S.liked.has(tr.i) ? 'heartFill' : 'heart')}</button><span class="du">${fmt(tr.dur)}</span></div>`;
  const list = (ids) => `<div class="tl-h"><span style="text-align:center">#</span><span></span><span>${t('title')}</span><span>${t('album')}</span><span></span><span style="text-align:right">${ic('clock').replace('class="ico ', 'style="width:14px;height:14px" class="ico ')}</span></div>${ids.map((i, k) => row(TR[i], k + 1)).join('')}`;
  const albumsOf = () => { const m = new Map(); TR.forEach((tr) => { if (!m.has(tr.album)) m.set(tr.album, tr); }); return [...m.values()]; };
  const artistsOf = () => { const m = new Map(); TR.forEach((tr) => { if (!m.has(tr.artist)) m.set(tr.artist, tr); }); return [...m.values()]; };
  const header = (k, title, sub, big, ids) => `<div class="ch">${big}<div><div class="k">${k}</div><h1 class="wide">${esc(title)}</h1><p>${sub}</p>
      <div class="acts"><button class="pill pri" data-playlist="${ids.join(',')}">${ic('play')}${t('play')}</button><button class="pill sec" data-playlist="${ids.join(',')}" data-shuf="1">${ic('shuffle')}${t('shuffle')}</button></div></div></div>`;
  const tg = (key) => `<button class="tg ${S.tg[key] ? 'on' : ''}" data-tg="${key}"></button>`;
  const sl = (label, sub, ctl) => `<div class="sl"><div class="lb"><b>${label}</b><span>${sub}</span></div>${ctl}</div>`;

  function greet() {
    const h = new Date().getHours();
    return h < 12 ? t('morning') : h < 18 ? t('afternoon') : t('evening');
  }

  const V = {
    home() {
      const d = new Date().toLocaleDateString(lang() === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
      return `<div class="hm-top"><canvas class="hm-pix" id="hmPix"></canvas>
        <div class="hm-date">${d.charAt(0).toUpperCase() + d.slice(1)}</div>
        <h1 class="hm-hi wide">${greet()}, <em>${esc(S.name || 'toi')}</em></h1>
        <p class="hm-sub">${t('stats')(463, 'Lune Basse')}</p>
        <div class="hm-btns"><button class="pill pri" data-a="stage">${ic('expand')}${t('openPlayer')}</button><button class="pill sec" data-playlist="${TR.map((x) => x.i).join(',')}" data-shuf="1">${ic('shuffle')}${t('shuffle')}</button></div></div>
        <h2 class="st">${t('resume')}</h2>
        <div class="res">${S.recent.slice(0, 6).map((i) => { const tr = TR[i]; return `<button class="rc" data-play="${i}"><div class="cv" style="${cvs(tr)}"></div><div style="min-width:0"><b>${esc(tr.title)}</b><span>${esc(tr.artist)}</span></div>${i === S.cur ? `<span class="np">${bars()}</span>` : ''}</button>`; }).join('')}</div>
        <h2 class="st">${t('mayLike')}<small data-playlist="2,4,8,10,6">${ic('play')}${t('playAll')}</small></h2>
        <div class="cards">${[2, 4, 8, 10, 6].map((i) => { const tr = TR[i]; return `<button class="ac" data-play="${i}"><div class="cv" style="${cvs(tr)}"><span class="pb">${ic('play')}</span></div><b>${esc(tr.title)}</b><span>${esc(tr.artist)}</span></button>`; }).join('')}</div>`;
    },
    search() {
      const q = S.q.trim().toLowerCase();
      if (!q) return `<h1 class="pt wide">${t('search')}</h1><h2 class="st">${t('explore')}</h2>
        <div class="exp">${t('cats').map((c, k) => `<button class="ex" data-cat="${k}">${scene(SCN[k], k)}<b>${c}</b></button>`).join('')}</div>`;
      const hits = TR.filter((x) => (x.title + ' ' + x.artist + ' ' + x.album).toLowerCase().includes(q));
      return `<h1 class="pt wide">${t('results')}</h1>${hits.length ? list(hits.map((x) => x.i)) : `<div class="empty">${t('none')} « ${esc(S.q)} »</div>`}`;
    },
    library() {
      const tabs = [t('tracks'), t('albums'), t('artists')];
      let body;
      if (S.libTab === 0) body = list(TR.map((x) => x.i));
      else if (S.libTab === 1) body = `<div class="cards">${albumsOf().map((tr) => `<button class="ac" data-playlist="${TR.filter((x) => x.album === tr.album).map((x) => x.i).join(',')}"><div class="cv" style="${cvs(tr)}"><span class="pb">${ic('play')}</span></div><b>${esc(tr.album)}</b><span>${esc(tr.artist)}</span></button>`).join('')}</div>`;
      else body = `<div class="art">${artistsOf().map((tr) => `<button class="ac" data-playlist="${TR.filter((x) => x.artist === tr.artist).map((x) => x.i).join(',')}"><div class="cv" style="${cvs(tr)}"></div><b>${esc(tr.artist)}</b><span>${t('nTracks')(TR.filter((x) => x.artist === tr.artist).length)}</span></button>`).join('')}</div>`;
      return `<h1 class="pt wide">${t('library')}</h1><div class="chips">${tabs.map((x, k) => `<button class="chip ${k === S.libTab ? 'on' : ''}" data-lib="${k}">${x}</button>`).join('')}</div>${body}`;
    },
    liked() {
      const ids = [...S.liked];
      return header(t('playlist'), t('liked'), t('nTracks')(ids.length), `<div class="big" style="background:linear-gradient(135deg,hsl(250 85% 64%),hsl(236 70% 42%))">${ic('heartFill')}</div>`, ids)
        + (ids.length ? list(ids) : `<div class="empty">${t('likedEmpty')}</div>`);
    },
    recent() {
      return header(t('playlist'), t('recent'), t('nTracks')(S.recent.length), `<div class="big" style="background:linear-gradient(135deg,hsl(22 85% 64%),hsl(8 70% 42%))">${ic('clock')}</div>`, S.recent) + list(S.recent);
    },
    local() {
      const ids = TR.map((x) => x.i);
      return header(t('playlist'), t('local'), t('localPath'), `<div class="big" style="background:linear-gradient(135deg,hsl(180 85% 64%),hsl(166 70% 42%))">${ic('folder')}</div>`, ids) + list(ids);
    },
    pl() {
      const p = PLS[S.arg];
      return header(t('playlist'), p.name, t('nTracks')(p.ids.length), `<div class="big mos">${mosaic(p.ids)}</div>`, p.ids) + list(p.ids);
    },
    import() {
      return `<h1 class="pt wide">${t('import')}</h1><div class="drop">${ic('import')}<b>${t('dropT')}</b><span>${t('dropS')}</span><button class="pill sec" style="margin-top:6px">${t('browse')}</button></div>`;
    },
    sound() {
      return `<h1 class="pt wide">${t('sound')}</h1>
        <div class="eqc"><div class="eqh">${ic('sound')}<b>${t('eq')}</b><span style="color:var(--t3);font-size:13px">· ${t('eqS')}</span></div>
          <div class="eqp">${t('presets').map((p, k) => `<button class="chip ${S.preset === k ? 'on' : ''}" data-preset="${k}">${p}</button>`).join('')}</div>
          <div class="eqw"><svg class="cur" id="eqCurve" viewBox="0 0 1000 190" preserveAspectRatio="none"><defs><linearGradient id="eqg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".35"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path id="eqFill" fill="url(#eqg)"/><path id="eqLine" fill="none" stroke="var(--acc)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
          <div class="eqb">${FQ.map((f, k) => `<div class="band" data-band="${k}"><div class="trk"><span class="knob"></span></div><span class="fq">${f}</span></div>`).join('')}</div></div></div>
        <div class="cards2"><div class="eqc">${sl(t('bass'), t('bassS'), tg('bass'))}${sl(t('cross'), t('crossS'), tg('cross'))}</div><div class="eqc">${sl(t('limit'), t('limitS'), tg('limit'))}${sl(t('norm'), t('normS'), tg('norm'))}</div></div>`;
    },
    settings() {
      const nav = t('sNav'), icons = ['user', 'palette', 'expand', 'home', 'library', 'sound', 'lyrics', 'more', 'info'];
      const L2 = (fr, en) => (lang() === 'fr' ? fr : en);
      const seg = (key, opts) => `<div class="seg">${opts.map(([v, lb]) => `<button class="${S.sg[key] === v ? 'on' : ''}" data-seg="${key}:${v}">${lb}</button>`).join('')}</div>`;
      const rng = (key, unit = '') => `<div class="rngw"><div class="rng" data-rng="${key}" data-unit="${unit}"><i style="width:${S.rg[key]}%"></i></div><output class="num" data-rngo="${key}">${rngVal(key)}${unit}</output></div>`;
      const grp = (title, body) => `<div class="box">${title ? `<div class="k">${title}</div>` : ''}${body}</div>`;
      const DESC = [t('sGenD'), t('sAppD'), t('fsD'), L2('Les rubriques de ta page d’accueil', 'The rows on your home page'), L2('Imports et dossiers surveillés', 'Imports and watched folders'),
        L2('Égaliseur, sortie et qualité sonore', 'Equalizer, output and sound quality'), t('discD'), L2('Tout Rain au clavier', 'All of Rain from the keyboard'), t('aboutD')];
      const k = S.setTab;
      let c = `<h3>${nav[k]}</h3><p class="d">${DESC[k]}</p>`;
      if (k === 0) {
        const LG = [['FR', 'Bonjour', 'Français', 'fr'], ['EN', 'Hello', 'English', 'en'], ['RU', 'Привет', 'Русский', 'ru']];
        const ul = S.ulang || lang();
        c += grp(t('lang'), `<div class="lgs">${LG.map(([a, b, n, v]) => `<button class="lg ${ul === v ? 'on' : ''}" data-ulang="${v}"><small>${a}</small><b>${b}</b><span>${n}</span><span class="ck">${ic('check')}</span></button>`).join('')}</div>`)
          + grp(L2('Pseudo', 'Nickname'), sl(t('nameL'), t('nameS'), `<input class="inp" id="rwName" value="${esc(S.name)}" maxlength="18">`))
          + grp(L2('Premier lancement', 'First launch'), sl(L2('Revoir l’écran de bienvenue', 'See the welcome screen again'), L2('Langue, pseudo et thème, comme au premier lancement', 'Language, nickname and theme, like the first time'), `<button class="pill sec sm">${ic('refresh')}${L2('Revoir', 'Show again')}</button>`));
      } else if (k === 1) {
        const TH = [['beton', '#0c0d0f', '#121316', '#8fb3ff'], ['nuit', '#070a13', '#0d1220', '#8fb3ff'], ['brume', '#16181d', '#1d2027', '#a9b8d6'], ['papier', '#f2f0eb', '#fbfaf7', '#2f6bff']];
        c += grp(t('theme'), `<div class="ths">${TH.map(([id, a, b, acc], j) => `<button class="th ${S.theme === id ? 'on' : ''}" data-theme="${id}"><div class="pv" style="background:${a}"><i style="background:${b}"></i><div><i style="background:${acc};width:60%"></i><i style="background:${b}"></i><i style="background:${b};width:70%"></i></div></div><b>${t('themes')[j]}</b></button>`).join('')}</div>`)
          + grp(L2('Fond d’écran', 'Wallpaper'), `<div class="wallset"><div class="wallprev">${ic('plus')}<b>${L2('Choisir une image', 'Choose an image')}</b><small>${L2('ou glisse-la ici', 'or drop it here')}</small></div><div style="flex:1">
              ${sl(L2('Transparence', 'Transparency'), '', rng('glass', ' %'))}${sl(L2('Flou', 'Blur'), '', rng('wblur', ' px'))}${sl(L2('Assombrir', 'Dim'), '', rng('dim', ' %'))}</div></div>`)
          + grp(L2('Listes', 'Lists'), sl(L2('Densité', 'Density'), L2('Hauteur des lignes de titres', 'Height of track rows'), seg('density', [['comfort', L2('Confortable', 'Comfortable')], ['compact', L2('Compacte', 'Compact')]])))
          + grp(L2('Mouvement', 'Motion'), sl(L2('Réduire les animations', 'Reduce motion'), L2('Supprime les fondus et les défilements animés', 'Removes fades and animated scrolling'), tg('reduce')));
      } else if (k === 2) {
        const VZ = [['drop', t('vizN')[0]], ['aura', t('vizN')[1]], ['dots', t('vizN')[2]], ['bars', t('vizN')[3]], ['close', L2('Aucun', 'None')]];
        c += grp(L2('Visualiseur', 'Visualizer'), `<div class="vzs">${VZ.map(([i, n], j) => `<button class="vzc ${S.viz === j ? 'on' : ''}" data-viz="${j}">${ic(i)}<span>${n}</span></button>`).join('')}</div>`
            + sl(L2('Fluidité', 'Smoothness'), L2('60 i/s : le plus fluide. Moins d’images = moins de processeur', '60 fps: smoothest. Fewer frames = less CPU'), seg('fps', [['15', L2('Économe · 15', 'Saver · 15')], ['30', '30'], ['60', '60']])))
          + grp(L2('Paroles', 'Lyrics'), sl(L2('Taille du texte', 'Text size'), '', rng('lsize', ' px'))
            + `<div class="lyp"><span>${LY[lang()][1]}</span><b style="font-size:${18 + S.rg.lsize * 0.22}px">${LY[lang()][2]}</b><span>${LY[lang()][3]}</span></div>`
            + sl(L2('Profondeur', 'Depth'), L2('Les lignes éloignées de celle chantée sont légèrement floutées', 'Lines far from the sung one are slightly blurred'), tg('focus')))
          + grp(L2('Fond', 'Background'), sl(L2('Flou de la pochette', 'Cover blur'), L2('Plus de flou = un fond plus doux derrière les paroles', 'More blur = a softer background behind lyrics'), rng('sblur', ' px')))
          + `<button class="pill pri" data-a="stage">${ic('expand')}${t('openPlayer')}</button>`;
      } else if (k === 3) {
        c += grp(L2('Rubriques de l’accueil', 'Home rows'), `<textarea class="inp ta" id="rwRows" spellcheck="false">${esc(S.rows)}</textarea>
            <p class="hint">${L2('Une rubrique par ligne : <b>Titre | ce qu’il faut chercher</b>, ou un lien de playlist.', 'One row per line: <b>Title | what to search</b>, or a playlist link.')}</p>
            <div class="acts2"><button class="pill sec sm" data-go="home">${ic('refresh')}${L2('Actualiser l’accueil', 'Refresh home')}</button><button class="pill sec sm ghost2" data-a="rowsReset">${L2('Rétablir par défaut', 'Reset to default')}</button></div>`);
      } else if (k === 4) {
        c += grp(L2('Imports', 'Imports'), sl(L2('Playlists importées', 'Imported playlists'), L2('Mode utilisé par défaut à l’import', 'Default mode when importing'), seg('imp', [['stream', L2('En ligne', 'Online')], ['dl', L2('Hors ligne', 'Offline')]])))
          + grp(L2('Dossiers surveillés', 'Watched folders'), `<div class="fds">${S.folders.map((f, j) => `<div class="fd">${ic('folder')}<span>${esc(f)}</span><button class="ib sm" data-rmf="${j}">${ic('close')}</button></div>`).join('') || `<p class="hint">${L2('Aucun dossier pour l’instant.', 'No folders yet.')}</p>`}</div>
            <p class="hint">${L2('Rain y détecte automatiquement les nouveaux fichiers.', 'Rain picks up new files there automatically.')}</p>
            <div class="acts2"><button class="pill sec sm" data-a="addf">${ic('plus')}${L2('Ajouter un dossier', 'Add a folder')}</button><button class="pill sec sm ghost2" data-a="rescan">${ic('refresh', S.scan ? 'spin' : '')}${L2('Réanalyser', 'Rescan')}</button></div>`);
      } else if (k === 5) {
        c += `<button class="sglink" data-go="sound"><span class="sgi">${ic('sound')}</span><span><b>${L2('Égaliseur et qualité sonore', 'Equalizer and sound quality')}</b><small>${L2('10 bandes, préréglages, basses, rehausseur, anti-saturation, sortie audio', '10 bands, presets, bass, enhancer, limiter, audio output')}</small></span>${ic('chevR')}</button>`
          + grp(L2('Sortie audio', 'Audio output'), sl(L2('Périphérique', 'Device'), L2('Où Rain envoie le son', 'Where Rain sends the sound'), seg('out', [['def', L2('Par défaut', 'Default')], ['hp', L2('Casque', 'Headphones')], ['spk', L2('Enceintes', 'Speakers')]])))
          + grp(L2('Lecture', 'Playback'), sl(t('cross'), t('crossS'), rng('xfade', ' s')) + sl(t('norm'), t('normS'), tg('norm')));
      } else if (k === 6) {
        const tr = TR[S.cur];
        c += `<div class="box"><div class="dch"><span class="dcl">${ic('lyrics')}</span><div><b>${t('disc')}</b><small>${L2('Ton profil affiche ce que tu écoutes, avec la pochette et le temps.', 'Your profile shows what you’re listening to, with cover and time.')}</small></div>${tg('disc')}</div>
            <div class="dcs ${S.tg.disc ? '' : 'off'}"><i></i>${S.tg.disc ? L2('Connecté en tant que <b>Nova</b>', 'Connected as <b>Nova</b>') : L2('Désactivée', 'Off')}</div></div>`
          + grp(L2('Aperçu sur ton profil', 'Preview on your profile'), `<div class="dcp ${S.tg.disc ? '' : 'off'}"><small>${S.sg.dtype === 'playing' ? L2('JOUE À', 'PLAYING') : L2('ÉCOUTE', 'LISTENING TO')} RAIN</small>
              <div class="dcr"><div class="cv" style="${S.tg.dcover ? cvs(tr) : ''}"></div><div style="min-width:0"><b>${esc(tr.title)}</b><span>${L2('par', 'by')} ${esc(tr.artist)}</span>${S.tg.dalbum ? `<span>${L2('sur', 'on')} ${esc(tr.album)}</span>` : ''}
              ${S.tg.dtime ? `<div class="dct"><span class="num" data-t="cur">0:00</span><div class="bar" data-seek="1"><div class="rl"><div class="fl"></div></div></div><span class="num">${fmt(tr.dur)}</span></div>` : ''}</div></div></div>`)
          + grp(L2('Affichage', 'Display'), sl(L2('Type d’activité', 'Activity type'), L2('Le verbe affiché sur ton profil', 'The verb shown on your profile'), seg('dtype', [['listening', L2('Écoute', 'Listening')], ['playing', L2('Joue à', 'Playing')]]))
            + sl(L2('Pochette', 'Cover art'), L2('La pochette du titre en grand', 'The track’s cover, large'), tg('dcover'))
            + sl(L2('Nom de l’album', 'Album name'), L2('Sous l’artiste', 'Under the artist'), tg('dalbum'))
            + sl(L2('Progression', 'Progress'), L2('Barre de progression et temps', 'Progress bar and time'), tg('dtime'))
            + sl(L2('Rester visible en pause', 'Stay visible when paused'), L2('Sinon la présence disparaît quand la musique s’arrête', 'Otherwise the presence hides when music stops'), tg('dpause')));
      } else if (k === 7) {
        const SK = [[[L2('Espace', 'Space')], L2('Lecture / pause', 'Play / pause')], [['Ctrl', 'K'], t('search')], [['←', '→'], L2('Reculer / avancer de 5 s', 'Back / forward 5 s')], [['Ctrl', '←'], L2('Titre précédent', 'Previous track')],
          [['Ctrl', '→'], L2('Titre suivant', 'Next track')], [['↑', '↓'], 'Volume'], [['L'], t('lyrics')], [['Q'], t('queue')], [['F'], L2('Plein écran', 'Fullscreen')], [['M'], L2('Couper le son', 'Mute')], [['S'], L2('Aléatoire', 'Shuffle')], [['R'], L2('Répétition', 'Repeat')]];
        c += `<div class="box"><div class="sks">${SK.map(([ks, l]) => `<div><span>${l}</span><span>${ks.map((x) => `<kbd>${x}</kbd>`).join('')}</span></div>`).join('')}</div></div>`;
      } else {
        const st = S.upd === 1 ? `<span class="upst">${ic('refresh', 'spin')}${t('checking')}</span>` : S.upd === 2 ? `<span class="upst ok">${ic('check')}${t('upToDate')}</span>` : '';
        c += `<div class="box"><div class="upd"><svg class="mark" width="44" height="44" viewBox="0 0 32 32"><line x1="8.16" y1="12.30" x2="7.44" y2="15.50"/><line x1="12.86" y1="10.50" x2="10.94" y2="19.10"/><line x1="17.70" y1="8.40" x2="14.30" y2="23.60" class="hi"/><line x1="20.78" y1="13.40" x2="19.22" y2="20.40"/><line x1="24.25" y1="16.80" x2="23.75" y2="19.00"/></svg>
            <div style="flex:1"><b class="wide" style="font-size:20px">Rain</b><div style="color:var(--t2);font-size:13px">${esc(host.dataset.ver || 'v2.0')} · Electron</div></div></div></div>`
          + grp(L2('Mises à jour', 'Updates'), `<div class="upd">${ic('download')}<div style="flex:1"><b>${t('autoUp')}</b><div style="color:var(--t2);font-size:13px">${t('autoUpS')}</div></div>${st}<button class="pill sec sm" data-a="upd">${ic('refresh')}${L2('Rechercher', 'Check')}</button></div>`)
          + grp(L2('Réinitialiser', 'Reset'), sl(L2('Tout remettre par défaut', 'Reset everything'), L2('Apparence et accueil. Playlists, bibliothèque, son et Discord ne sont pas touchés.', 'Appearance and home. Playlists, library, sound and Discord are kept.'), `<button class="pill sec sm danger" data-a="reset">${L2('Réinitialiser', 'Reset')}</button>`));
      }
      return `<div class="set"><nav>${nav.map((n, j) => `<button class="${j === k ? 'on' : ''}" data-set="${j}">${ic(icons[j])}${n}</button>`).join('')}</nav><div class="setc">${c}</div></div>`;
    },
  };

  function rngVal(key) { const [mx, st] = RNGMAX[key]; const v = S.rg[key] / 100 * mx; return st < 1 ? v.toFixed(1) : Math.round(v); }
  function renderView(anim = true) {
    view.innerHTML = V[S.route]();
    if (anim) { view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); }
    if (S.route === 'sound') drawEq();
    pixInit();
    rw.classList.toggle('compact', S.sg.density === 'compact');
  }
  function go(route, arg = null, push = true) {
    if (route === S.route && arg === S.arg) return;
    if (push) { S.back.push([S.route, S.arg]); S.fwd = []; }
    S.route = route; S.arg = arg; view.scrollTop = 0;
    if (route !== 'search') { S.q = ''; qIn.value = ''; }
    renderSide(); renderView(); syncNav();
  }
  function syncNav() {
    host.querySelector('[data-a="back"]').classList.toggle('dis', !S.back.length);
    host.querySelector('[data-a="fwd"]').classList.toggle('dis', !S.fwd.length);
  }

  /* ---------------- lecteur ---------------- */
  function renderDock() {
    const tr = TR[S.cur];
    dock.innerHTML = `<div class="dk-now"><div class="cv" style="${cvs(tr)}" data-a="stage"></div><div class="dk-meta"><b>${esc(tr.title)}</b><span>${esc(tr.artist)} · ${esc(tr.album)}</span></div>
        <button class="ib like ${S.liked.has(tr.i) ? 'on' : ''}" data-like="${tr.i}">${ic(S.liked.has(tr.i) ? 'heartFill' : 'heart')}</button></div>
      <div class="dk-mid"><div class="tp"><button class="ib ${S.shuffle ? 'on' : ''}" data-a="shuffle">${ic('shuffle')}</button><button class="ib" data-a="prev">${ic('prev')}</button>
        <button class="play" data-a="play">${ic(S.playing ? 'pause' : 'play')}</button><button class="ib" data-a="next">${ic('next')}</button><button class="ib ${S.repeat ? 'on' : ''}" data-a="repeat">${ic('repeat')}</button></div>
        <div class="seek"><span class="num" data-t="cur">0:00</span><div class="bar" data-seek="1"><div class="rl"><div class="fl"></div></div><div class="kn"></div></div><span class="num">${fmt(tr.dur)}</span></div></div>
      <div class="dk-right"><span class="q">FLAC</span><button class="ib ${S.panel === 'lyrics' ? 'on' : ''}" data-a="lyrics">${ic('lyrics')}</button><button class="ib ${S.panel === 'queue' ? 'on' : ''}" data-a="queue">${ic('queue')}</button><button class="ib">${ic('speaker')}</button>
        <button class="ib" data-a="mute">${ic('vol')}</button><div class="bar vol" data-vol="1"><div class="rl"><div class="fl" style="width:${S.vol * 100}%"></div></div><div class="kn" style="left:${S.vol * 100}%"></div></div><button class="ib" data-a="stage">${ic('expand')}</button></div>`;
    tick(true);
  }
  function renderPanel() {
    panel.classList.toggle('open', !!S.panel);
    if (!S.panel) return;
    const tabs = `<div class="pn-h"><div class="tabs"><button class="${S.panel === 'queue' ? 'on' : ''}" data-a="queue">${t('queue')}</button><button class="${S.panel === 'lyrics' ? 'on' : ''}" data-a="lyrics">${t('lyrics')}</button></div><button class="ib" data-a="closePanel">${ic('close')}</button></div>`;
    let body;
    if (S.panel === 'queue') {
      const nx = []; for (let k = 1; k <= 7; k++) nx.push((S.cur + k) % TR.length);
      const r = (i) => `<div class="tr ${i === S.cur ? 'cur' : ''}" data-play="${i}"><div class="cv" style="${cvs(TR[i])}"></div><div class="tt"><b>${esc(TR[i].title)}</b><span>${esc(TR[i].artist)}</span></div><span class="du">${i === S.cur ? bars() : fmt(TR[i].dur)}</span></div>`;
      body = `<div class="pn-b"><div class="k">${t('nowPlaying')}</div>${r(S.cur)}<div class="k">${t('next')}</div>${nx.map(r).join('')}</div>`;
    } else body = `<div class="pn-b"><div class="ly"><div class="ly-in" data-ly="1">${LY[lang()].map((l, k) => `<div data-lyl="${k}">${l}</div>`).join('')}</div></div></div>`;
    panel.innerHTML = tabs + body;
    lyrSync(true);
  }
  function renderStage() {
    const tr = TR[S.cur];
    stage.innerHTML = `<div class="sg-bg" style="${cvs(tr)}"></div><canvas class="sg-viz" id="sgViz"></canvas>
      <div class="sg-top"><button class="ib" data-a="closeStage">${ic('chevD')}</button><div class="sg-ctx">${t('stageCtx')}<b>${esc(tr.album)}</b></div>
        <div class="vz">${['drop', 'aura', 'dots', 'bars'].map((v, j) => `<button class="${S.viz === j ? 'on' : ''}" data-viz="${j}">${ic(v)}</button>`).join('')}</div></div>
      <div class="sg-body"><div><div class="sg-tilt" id="sgTilt"><div class="sg-cover" id="sgCover" style="${cvs(tr)}"></div></div>
        <div class="sg-meta"><div><b>${esc(tr.title)}</b><span>${esc(tr.artist)}</span></div><button class="ib like ${S.liked.has(tr.i) ? 'on' : ''}" data-like="${tr.i}">${ic(S.liked.has(tr.i) ? 'heartFill' : 'heart')}</button></div>
        <div class="seek"><span class="num" data-t="cur">0:00</span><div class="bar" data-seek="1"><div class="rl"><div class="fl"></div></div><div class="kn"></div></div><span class="num">${fmt(tr.dur)}</span></div>
        <div class="tp"><button class="ib ${S.shuffle ? 'on' : ''}" data-a="shuffle">${ic('shuffle')}</button><button class="ib" data-a="prev">${ic('prev')}</button><button class="play" data-a="play">${ic(S.playing ? 'pause' : 'play')}</button><button class="ib" data-a="next">${ic('next')}</button><button class="ib ${S.repeat ? 'on' : ''}" data-a="repeat">${ic('repeat')}</button></div></div>
        <div class="ly"><div class="ly-in" data-ly="1">${LY[lang()].map((l, k) => `<div data-lyl="${k}">${l}</div>`).join('')}</div></div></div>`;
    tick(true); lyrSync(true);
  }
  function setStage(on) {
    S.stage = on; stage.classList.toggle('open', on);
    if (on) renderStage();
  }
  function refreshPlayingBits() {
    renderDock();
    if (S.panel) renderPanel();
    if (S.stage) renderStage();
    host.querySelectorAll('.rw-view .np-bars').forEach((b) => b.classList.toggle('pa', !S.playing));
  }
  function playTrack(i, keepView) {
    if (S.cur !== i) { S.cur = i; S.pos = 0; S.recent = [i, ...S.recent.filter((x) => x !== i)].slice(0, 10); }
    S.playing = true; refreshPlayingBits();
    if (!keepView) renderView(false);
  }
  function step(d) {
    let i;
    if (S.shuffle) { do { i = Math.floor(Math.random() * TR.length); } while (i === S.cur); }
    else i = (S.cur + d + TR.length) % TR.length;
    if (d < 0 && S.pos > 3) { S.pos = 0; tick(true); return; }
    playTrack(i);
  }

  /* temps et paroles */
  let last = performance.now(), lyrIdx = -1;
  function tick(force) {
    const tr = TR[S.cur], p = Math.min(1, S.pos / tr.dur);
    host.querySelectorAll('[data-seek] .fl').forEach((e) => { e.style.width = p * 100 + '%'; });
    host.querySelectorAll('[data-seek] .kn').forEach((e) => { e.style.left = p * 100 + '%'; });
    host.querySelectorAll('[data-t="cur"]').forEach((e) => { e.textContent = fmt(S.pos); });
    lyrSync(force);
  }
  function lyrSync(force) {
    const n = LY.fr.length, per = TR[S.cur].dur / (n + 1);
    const k = Math.min(n - 1, Math.floor(S.pos / per));
    if (k === lyrIdx && !force) return;
    lyrIdx = k;
    host.querySelectorAll('[data-ly]').forEach((box) => {
      const rows = [...box.children];
      rows.forEach((r, j) => { r.className = j === k ? 'on' : j < k ? 'past' : ''; });
      const r = rows[k]; if (r) box.style.transform = `translateY(${-(r.offsetTop + r.offsetHeight / 2)}px)`;
    });
  }
  function loop(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (S.playing && visible) {
      S.pos += dt;
      if (S.pos >= TR[S.cur].dur) { if (S.repeat) S.pos = 0; else step(1); }
      tick();
    }
    tiltStep(); pixStep(now); vizStep(now);
    requestAnimationFrame(loop);
  }

  /* ---------------- interactions ---------------- */
  host.addEventListener('click', (e) => {
    const el = e.target.closest('button,[data-play],[data-a],[data-playlist],[data-cat],[data-lyl]');
    if (!el || !host.contains(el)) return;
    const d = el.dataset;
    if (d.like !== undefined) { const i = +d.like; S.liked.has(i) ? S.liked.delete(i) : S.liked.add(i); refreshPlayingBits(); if (S.route === 'liked') renderView(false); else view.querySelectorAll(`[data-like="${i}"]`).forEach((b) => { b.classList.toggle('on', S.liked.has(i)); b.innerHTML = ic(S.liked.has(i) ? 'heartFill' : 'heart'); }); e.stopPropagation(); return; }
    if (d.go) return go(d.go, d.arg !== undefined ? +d.arg : null);
    if (d.play !== undefined) return playTrack(+d.play);
    if (d.playlist) { const ids = d.playlist.split(',').map(Number); if (d.shuf) S.shuffle = true; return playTrack(d.shuf ? ids[Math.floor(Math.random() * ids.length)] : ids[0]); }
    if (d.cat !== undefined) { S.q = ''; return go('library'); }
    if (d.lib !== undefined) { S.libTab = +d.lib; return renderView(false); }
    if (d.set !== undefined) { S.setTab = +d.set; S.upd = 0; return renderView(false); }
    if (d.preset !== undefined) { S.preset = +d.preset; S.eq = PRESETS[S.preset].slice(); host.querySelectorAll('[data-preset]').forEach((c) => c.classList.toggle('on', +c.dataset.preset === S.preset)); return drawEq(); }
    if (d.tg) { S.tg[d.tg] = !S.tg[d.tg]; el.classList.toggle('on', S.tg[d.tg]); if (d.tg === 'reduce') rw.classList.toggle('still', S.tg.reduce); if (/^d/.test(d.tg)) setTimeout(() => renderView(false), 180); return; }
    if (d.theme) { S.theme = d.theme; rw.dataset.theme = d.theme; return renderView(false); }
    if (d.ulang) { S.ulang = d.ulang; return renderView(false); }
    if (d.viz !== undefined) { S.viz = +d.viz; host.querySelectorAll('[data-viz]').forEach((b) => b.classList.toggle('on', +b.dataset.viz === S.viz)); return; }
    if (d.seg) { const [k, v] = d.seg.split(':'); S.sg[k] = v; return renderView(false); }
    if (d.rmf !== undefined) { S.folders.splice(+d.rmf, 1); return renderView(false); }
    if (d.lyl !== undefined) { const per = TR[S.cur].dur / (LY.fr.length + 1); S.pos = +d.lyl * per + .2; return tick(true); }
    switch (d.a) {
      case 'back': if (S.back.length) { S.fwd.push([S.route, S.arg]); const [r, a] = S.back.pop(); S.route = ''; go(r, a, false); } break;
      case 'fwd': if (S.fwd.length) { S.back.push([S.route, S.arg]); const [r, a] = S.fwd.pop(); S.route = ''; go(r, a, false); } break;
      case 'play': S.playing = !S.playing; refreshPlayingBits(); break;
      case 'next': step(1); break;
      case 'prev': step(-1); break;
      case 'shuffle': S.shuffle = !S.shuffle; refreshPlayingBits(); break;
      case 'repeat': S.repeat = !S.repeat; refreshPlayingBits(); break;
      case 'lyrics': case 'queue': S.panel = S.panel === d.a ? null : d.a; renderPanel(); renderDock(); break;
      case 'closePanel': S.panel = null; renderPanel(); renderDock(); break;
      case 'stage': setStage(true); break;
      case 'closeStage': setStage(false); break;
      case 'mute': S.vol = S.vol > 0 ? 0 : .78; renderDock(); break;
      case 'newpl': go('pl', 0); break;
      case 'addf': S.folders.push((lang() === 'fr' ? 'E:/Musique/Vinyles' : 'E:/Music/Vinyl').split('/').join(String.fromCharCode(92))); renderView(false); break;
      case 'rescan': S.scan = true; renderView(false); setTimeout(() => { S.scan = false; if (S.route === 'settings') renderView(false); }, 1300); break;
      case 'rowsReset': S.rows = ROWS0; renderView(false); break;
      case 'reset': S.theme = 'beton'; rw.dataset.theme = 'beton'; S.sg.density = 'comfort'; S.tg.reduce = false; rw.classList.remove('still'); S.rows = ROWS0; renderView(false); break;
      case 'upd': S.upd = 1; renderView(false); setTimeout(() => { S.upd = 2; if (S.route === 'settings' && S.setTab === 8) renderView(false); }, 1400); break;
    }
  });
  host.addEventListener('input', (e) => {
    if (e.target === qIn) { S.q = qIn.value; if (S.route !== 'search') { S.back.push([S.route, S.arg]); S.route = 'search'; S.arg = null; renderSide(); syncNav(); renderView(); } else renderView(false); }
    if (e.target.id === 'rwName') S.name = e.target.value;
    if (e.target.id === 'rwRows') S.rows = e.target.value;
  });
  host.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.stage) setStage(false); e.stopPropagation(); });
  qIn.addEventListener('focus', () => { if (S.route !== 'search') go('search'); });

  /* glisser : barre de lecture, volume, égaliseur */
  host.addEventListener('pointerdown', (e) => {
    const bar = e.target.closest('[data-seek],[data-vol],.band,[data-rng]');
    if (!bar) return;
    e.preventDefault(); bar.setPointerCapture?.(e.pointerId); bar.classList.add('drag');
    const move = (ev) => {
      const r = bar.getBoundingClientRect();
      if (bar.classList.contains('band')) {
        const trk = bar.querySelector('.trk').getBoundingClientRect();
        const v = Math.max(0, Math.min(1, (ev.clientY - trk.top) / trk.height));
        S.eq[+bar.dataset.band] = Math.round((0.5 - v) * 24 * 2) / 2; S.preset = -1;
        host.querySelectorAll('[data-preset]').forEach((c) => c.classList.remove('on'));
        drawEq(); return;
      }
      const p = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
      if (bar.dataset.rng) {
        const key = bar.dataset.rng; S.rg[key] = p * 100; bar.querySelector('i').style.width = p * 100 + '%';
        const o = host.querySelector(`[data-rngo="${key}"]`); if (o) o.textContent = rngVal(key) + bar.dataset.unit;
        if (key === 'lsize') { const b = host.querySelector('.lyp b'); if (b) b.style.fontSize = 18 + S.rg.lsize * 0.22 + 'px'; }
        return;
      }
      if (bar.dataset.vol) { S.vol = p; bar.querySelector('.fl').style.width = p * 100 + '%'; bar.querySelector('.kn').style.left = p * 100 + '%'; }
      else { S.pos = p * TR[S.cur].dur; tick(true); }
    };
    move(e);
    const up = () => { bar.classList.remove('drag'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });

  function drawEq() {
    const ys = S.eq.map((v) => 95 - (v / 12) * 95);
    host.querySelectorAll('.band').forEach((b, k) => { b.querySelector('.knob').style.top = (ys[k] / 190) * 100 + '%'; });
    const xs = S.eq.map((_, k) => (k + .5) * 100);
    let d = `M0 ${ys[0]} L${xs[0]} ${ys[0]}`;
    for (let k = 0; k < 9; k++) { const mx = (xs[k] + xs[k + 1]) / 2; d += ` C${mx} ${ys[k]} ${mx} ${ys[k + 1]} ${xs[k + 1]} ${ys[k + 1]}`; }
    d += ` L1000 ${ys[9]}`;
    const l = host.querySelector('#eqLine'), f = host.querySelector('#eqFill');
    if (l) { l.setAttribute('d', d); f.setAttribute('d', d + ' L1000 190 L0 190Z'); }
  }

  /* infobulles du rail */
  side.addEventListener('pointerover', (e) => {
    const b = e.target.closest('[data-tip]');
    if (!b) { tip.classList.remove('on'); return; }
    const rr = rw.getBoundingClientRect(), br = b.getBoundingClientRect(), k = rr.width / 1280;
    tip.textContent = b.dataset.tip; tip.style.top = ((br.top + br.height / 2 - rr.top) / k) + 'px'; tip.classList.add('on');
  });
  side.addEventListener('pointerleave', () => tip.classList.remove('on'));

  /* pochette 3D de la scène */
  stage.addEventListener('pointermove', (e) => {
    const c = host.querySelector('#sgCover'); if (!c || !S.tg.c3d) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const k = Math.max(Math.abs(x), Math.abs(y)) > .9 ? 0 : 1;
    c.style.transform = `rotateY(${x * 22 * k}deg) rotateX(${-y * 22 * k}deg) scale(${1 + .03 * k})`;
    c.style.setProperty('--cx', (x + .5) * 100 + '%'); c.style.setProperty('--cy', (y + .5) * 100 + '%');
  });
  stage.addEventListener('pointerleave', () => { const c = host.querySelector('#sgCover'); if (c) c.style.transform = ''; });

  /* ---------------- échelle + inclinaison 3D ---------------- */
  const tiltEl = $('#dTilt'), scaleEl = $('#dScale'), glare = $('#dGlare');
  let sc = 1;
  function fit() {
    const w = host.clientWidth; sc = w / 1280;
    rw.style.transform = `scale(${sc})`;
    scaleEl.style.height = 800 * sc + 'px'; scaleEl.style.position = 'relative';
    glare.style.height = 800 * sc + 'px'; glare.style.top = tiltEl.offsetTop + 'px';
  }
  addEventListener('resize', fit);
  let tx = 0, ty = 0, cx = 0, cy = 0, entry = 1, inside = false;
  const zone = host.closest('.hero') || host;
  zone.addEventListener('pointermove', (e) => {
    const r = tiltEl.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    inside = x > -.5 && x < .5 && y > -.5 && y < .5;
    const amp = inside ? 3.2 : 7;
    ty = Math.max(-1, Math.min(1, x)) * amp; tx = -Math.max(-1, Math.min(1, y)) * amp * .7;
    glare.style.setProperty('--gx', (x + .5) * 100 + '%'); glare.style.setProperty('--gy', (y + .5) * 100 + '%');
  });
  zone.addEventListener('pointerleave', () => { tx = ty = 0; });
  function tiltStep() {
    if (reduce) { tiltEl.style.transform = 'none'; return; }
    cx += (tx - cx) * .07; cy += (ty - cy) * .07;
    if (started) entry += (0 - entry) * .045;
    const sy = Math.min(1, scrollY / 700);
    tiltEl.style.transform = `translateY(${entry * 50}px) rotateX(${cx + entry * 22 + sy * -4}deg) rotateY(${cy}deg) scale(${1 - entry * .06})`;
    glare.style.transform = tiltEl.style.transform;
  }

  /* ---------------- art pixel de l'accueil ---------------- */
  let stopPix = null;
  function pixInit() {
    if (stopPix) { stopPix(); stopPix = null; }
    const c = host.querySelector('#hmPix');
    if (c && window.RainPixel) stopPix = window.RainPixel.mount(c, { playing: () => S.playing, still: reduce });
  }
  function pixStep() {}

  /* ---------------- animations de la scène ---------------- */
  const P = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), v: .2 + Math.random() * .8, s: Math.random() }));
  function vizStep(now) {
    if (!S.stage || !visible) return;
    const c = host.querySelector('#sgViz'); if (!c) return;
    if (c.width !== 1280) { c.width = 1280; c.height = 800; }
    const x = c.getContext('2d'), T = now / 1000, beat = S.playing ? .55 + .45 * Math.pow(Math.abs(Math.sin(T * 3.1)), 4) : .2;
    x.clearRect(0, 0, 1280, 800);
    if (S.viz === 0) { x.strokeStyle = 'rgba(220,232,255,.28)'; x.lineWidth = 1.2;
      for (const p of P) { p.y += p.v * .012 * (S.playing ? 1 : .3); if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); } x.beginPath(); x.moveTo(p.x * 1280, p.y * 800); x.lineTo(p.x * 1280 - 4, p.y * 800 + 16 + p.v * 20); x.stroke(); } }
    else if (S.viz === 1) { for (let k = 0; k < 3; k++) { const r = 200 + k * 140 + beat * 90; const g = x.createRadialGradient(330, 400, 0, 330, 400, r); g.addColorStop(0, `rgba(143,179,255,${.16 - k * .04})`); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 1280, 800); } }
    else if (S.viz === 2) { for (const p of P) { p.y -= p.v * .0015 * (S.playing ? 1 : .3); if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); } x.fillStyle = `rgba(255,255,255,${.15 + p.s * .45})`; x.beginPath(); x.arc(p.x * 1280 + Math.sin(T + p.s * 6) * 12, p.y * 800, 1 + p.s * 2.2 * beat, 0, 6.3); x.fill(); } }
    else { const n = 64, w = 1280 / n; for (let k = 0; k < n; k++) { const h = (S.playing ? 1 : .2) * (30 + 180 * Math.abs(Math.sin(T * 2 + k * .4) * Math.cos(T * 1.3 + k * .13))) * (1 - Math.abs(k / n - .5)); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(k * w + 2, 800 - h, w - 4, h); } }
  }

  /* ---------------- démarrage ---------------- */
  let visible = true, started = false;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !started) { started = true; host.classList.add('ready'); } }, { threshold: .05 }).observe(host);
  qIn.placeholder = t('ph');
  renderSide(); renderView(false); renderDock(); syncNav(); fit();
  requestAnimationFrame((n) => { last = n; requestAnimationFrame(loop); });

  // changement de langue du site
  new MutationObserver(() => { qIn.placeholder = t('ph'); renderSide(); renderView(false); renderDock(); renderPanel(); if (S.stage) renderStage(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  // version réelle depuis le site
  window.addEventListener('rain:version', (e) => { host.dataset.ver = e.detail; });
})();
