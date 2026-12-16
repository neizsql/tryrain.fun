// tryrain.fun. Each part lives in its own file and only runs if its section is on the page.
import { nav } from './nav.js';
import { records } from './records.js';
import { equalizer } from './equalizer.js';
import { themes } from './themes.js';
import { release } from './release.js?v=21';

for (const start of [nav, records, equalizer, themes, release]) {
  try { start(); } catch (error) { console.error(error); } // one part failing never takes the page down
}
