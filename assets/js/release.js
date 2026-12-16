// Version, size and date come from the latest GitHub release. If GitHub doesn't answer, the page keeps what is written in it.
const LATEST = 'https://api.github.com/repos/Rain-Music-App/rain/releases/latest';
const SCREENS = '1.0.2'; // the version the captures were taken in
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const write = (selector, text) => document.querySelectorAll(selector).forEach((node) => { node.textContent = text; });

export function release() {
  const load = async () => {
    const answer = await fetch(LATEST, { headers: { accept: 'application/vnd.github+json' } });
    if (!answer.ok) return;
    const data = await answer.json();
    const version = /(\d+\.\d+(?:\.\d+)?)/.exec(data.tag_name || '')?.[1];
    const file = data.assets?.find((asset) => asset.name === 'Rain-Setup.exe');
    if (!version || !file) return;
    write('[data-version]', `Version ${version}`);
    write('[data-size]', `${Math.round(file.size / 1e6)} MB`);
    write('[data-date]', new Date(data.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
    if (!newer(SCREENS, version)) write('#logNote', `Rain ${version} is the current version. If Rain is already installed, it updates by itself.`);
  };
  // only when the visitor gets near the sections that need it
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    watch.disconnect();
    load().catch(() => {});
  }, { rootMargin: '800px' });
  ['updates', 'download'].forEach((id) => watch.observe(document.getElementById(id)));

  const got = document.getElementById('got');
  const windows = /Windows/i.test(navigator.userAgent);
  if (!windows) {
    // the installer is no use here: every Download button leads to the section that helps carry the link to a PC
    document.documentElement.classList.add('elsewhere');
    document.querySelectorAll('a.btn[data-download]').forEach((link) => { link.href = '#download'; link.removeAttribute('data-download'); });
  }
  document.querySelectorAll('[data-download]').forEach((link) => link.addEventListener('click', () => {
    got.textContent = windows ? 'Rain-Setup.exe is on its way. Open it when it lands; it takes a few seconds.' : 'This is the Windows installer. Open it on a PC.';
  }));

  const share = document.getElementById('share'), label = share.querySelector('em');
  share.onclick = async () => {
    const link = { title: 'Rain, a music player for Windows', url: 'https://tryrain.fun/' };
    try {
      if (navigator.share) return await navigator.share(link);
      await navigator.clipboard.writeText(link.url);
      label.textContent = 'Link copied';
      setTimeout(() => { label.textContent = 'Send the link'; }, 2400);
    } catch { /* closed by the visitor */ }
  };
}
