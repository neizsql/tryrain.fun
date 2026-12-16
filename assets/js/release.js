// Version, size, date and the list of updates come from the GitHub releases. If GitHub doesn't answer, the page keeps what is written in it.
import { day, newer, points, updates } from './updates.js?v=21';

const RELEASES = 'https://api.github.com/repos/Rain-Music-App/rain/releases?per_page=10';
const SCREENS = '1.0.2'; // the version the captures were taken in
const write = (selector, text) => document.querySelectorAll(selector).forEach((node) => { node.textContent = text; });

async function load() {
  const answer = await fetch(RELEASES, { headers: { accept: 'application/vnd.github+json' } });
  if (!answer.ok) return;
  const releases = (await answer.json())
    .filter((release) => !release.draft && !release.prerelease)
    .map((release) => ({
      version: /(\d+\.\d+(?:\.\d+)?)/.exec(`${release.tag_name} ${release.name}`)?.[1],
      date: new Date(release.published_at),
      notes: points(release.body),
      url: release.html_url,
      size: release.assets?.find((asset) => asset.name === 'Rain-Setup.exe')?.size,
    }))
    .filter((release) => release.version && release.size)
    .sort((a, b) => (newer(a.version, b.version) ? -1 : 1));
  const [latest] = releases;
  if (!latest) return;
  write('[data-version]', `Version ${latest.version}`);
  write('[data-size]', `${Math.round(latest.size / 1e6)} MB`);
  write('[data-date]', day(latest.date, true));
  if (!newer(SCREENS, latest.version)) write('#logNote', `Rain ${latest.version} is the current version. If Rain is already installed, it updates by itself.`);
  updates(releases);
}

export function release() {
  // dates written in the page gain their year once it is over
  document.querySelectorAll('#log time').forEach((time) => { time.firstChild.data = `${day(new Date(time.dateTime))} `; });
  // once the page is quiet, long before the list is on screen: nothing moves under the visitor
  const start = () => (window.requestIdleCallback || setTimeout)(() => load().catch(() => {}));
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });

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
