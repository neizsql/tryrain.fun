// "Lately in Rain" is written from the notes of the GitHub releases.
// Only top-level bullet points are read ("- Two themes, black and white."). A release without any keeps
// the entries written in the page for that version (data-notes), so the list is never empty.
const MOST_ENTRIES = 4, MOST_POINTS = 6;

export const newer = (a, b) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};

export const day = (date, year = date.getFullYear() !== new Date().getFullYear()) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(year && { year: 'numeric' }) });

// lines GitHub generates by itself are not notes: "Fix x by @someone in https://…", "@someone made their first contribution"
const generated = /\bby @\S+ in https?:|^@\S+ made their/i;
const plain = (text) => text
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/<[^>]*>/g, '').replace(/https?:\/\/\S+/g, '').replace(/\*\*|__|~~|`|^\[[ x]\] /g, '')
  .replace(/\s+/g, ' ').trim();

export const points = (notes) => (notes || '').split(/\r?\n/)
  .map((line) => /^[-*•] +(.+)$/.exec(line)?.[1] ?? '')
  .filter((text) => text && !generated.test(text))
  .map(plain).filter(Boolean)
  .map((text) => (/[.!?…]$/.test(text) ? text : `${text}.`));

function entry({ version, date, notes, url }) {
  const item = document.createElement('li'), when = document.createElement('time'), name = document.createElement('small'), list = document.createElement('ul');
  when.dateTime = date.toISOString().slice(0, 10);
  name.textContent = `Rain ${version}`;
  when.append(`${day(date)} `, name);
  const add = (child) => { const point = document.createElement('li'); point.append(child); list.append(point); };
  notes.slice(0, MOST_POINTS).forEach(add);
  if (notes.length > MOST_POINTS && url?.startsWith('https://github.com/')) {
    const more = Object.assign(document.createElement('a'), { className: 'link', href: url, target: '_blank', rel: 'noopener', textContent: `${notes.length - MOST_POINTS} more on GitHub` });
    add(more);
  }
  item.append(when, list);
  return item;
}

export function updates(releases) {
  const list = document.getElementById('log');
  const noted = releases.filter((release) => release.notes.length);
  if (!noted.length) return;
  const rows = [
    ...noted.map((release) => ({ version: release.version, node: entry(release) })),
    ...[...list.children].filter((item) => !noted.some((release) => release.version === item.dataset.notes)).map((item) => ({ version: item.dataset.notes, node: item })),
  ].sort((a, b) => (newer(a.version, b.version) ? -1 : newer(b.version, a.version) ? 1 : 0)).slice(0, MOST_ENTRIES);

  const { bottom, height } = list.getBoundingClientRect();
  list.replaceChildren(...rows.map((row) => row.node));
  // Safari doesn't hold the page still when something above it changes height
  if (bottom < 0 && !CSS.supports('overflow-anchor', 'auto')) scrollBy({ top: list.getBoundingClientRect().height - height, behavior: 'instant' });
}
