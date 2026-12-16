// One line at 13 degrees separates the black theme from the white one. Drag anywhere, or use the arrow keys.
export function themes() {
  const root = document.getElementById('themes'), range = document.getElementById('splitRange');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let box, grab = 0, at = 50, touched = false;

  const measure = () => { box = root.getBoundingClientRect(); root.style.setProperty('--half', `${(box.height * 0.2309) / 2}px`); };
  const set = (value) => { at = Math.min(100, Math.max(0, value)); root.style.setProperty('--x', `${at}%`); range.value = at; };
  // where the line is at the height of the pointer, so it never jumps when grabbed
  const lineAt = (y) => (at / 100) * box.width + (box.height / 2 - (y - box.top)) * 0.2309;

  new ResizeObserver(measure).observe(root);
  measure(); set(at);

  let start = null;
  root.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    touched = true; measure();
    const distance = event.clientX - box.left - lineAt(event.clientY);
    start = { x: event.clientX, y: event.clientY, near: Math.abs(distance) < 60 };
    grab = start.near ? distance : 0;
    if (event.pointerType === 'mouse') begin(event);
  });
  const begin = (event) => { root.setPointerCapture(event.pointerId); root.classList.add('drag'); move(event); };
  const move = (event) => {
    const x = event.clientX - box.left - grab - (box.height / 2 - (event.clientY - box.top)) * 0.2309;
    set((x / box.width) * 100);
  };
  root.addEventListener('pointermove', (event) => {
    if (!start) return;
    if (root.classList.contains('drag')) return move(event);
    if (Math.abs(event.clientX - start.x) > 8) begin(event); // touch: sideways drags the line, up and down scrolls the page
  });
  const end = () => { start = null; root.classList.remove('drag'); };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  range.addEventListener('input', () => { touched = true; set(Number(range.value)); });

  // first time it is seen, the line slides into place: shows that it moves
  if (calm) return;
  set(84);
  new IntersectionObserver(([entry], self) => {
    if (!entry.isIntersecting) return;
    self.disconnect();
    const from = at, begun = performance.now();
    const step = (now) => {
      if (touched) return;
      const t = Math.min(1, Math.max(0, (now - begun) / 900));
      set(from + (50 - from) * (1 - (1 - t) ** 4));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 0.35 }).observe(root);
}
