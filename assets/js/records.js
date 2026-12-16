// Three recordings of the real app. The chosen record also sets the accent color of the whole page (html[data-rec]).
export function records() {
  const screen = document.getElementById('screen');
  const buttons = [...document.querySelectorAll('#sleeves button')];
  const takes = [...screen.querySelectorAll('.take')];
  const still = document.getElementById('still');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  let paused = calm, visible = false;

  const load = (video) => { if (!video.src) { video.preload = 'auto'; video.src = video.dataset.src; } };
  const update = () => {
    for (const take of takes) {
      const video = take.querySelector('video');
      if (visible && !paused && take.classList.contains('on')) {
        load(video);
        video.play().then(() => video.classList.add('live')).catch(() => {}); // refused: the still capture stays
      } else video.pause();
    }
  };

  const choose = (name) => {
    document.documentElement.dataset.rec = name;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.rec === name)));
    takes.forEach((take) => take.classList.toggle('on', take.dataset.rec === name));
    update();
  };
  for (const button of buttons) {
    button.onclick = () => choose(button.dataset.rec);
    if (!calm) button.onpointerenter = () => load(takes.find((take) => take.dataset.rec === button.dataset.rec).querySelector('video'));
  }

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { rootMargin: '25% 0px' }).observe(screen);
  document.addEventListener('visibilitychange', () => { if (document.hidden) takes.forEach((take) => take.querySelector('video').pause()); else update(); });

  // on a computer, the first one is fetched once the page is quiet, so it starts without a hitch
  if (!calm && matchMedia('(min-width: 721px)').matches) {
    const early = () => (window.requestIdleCallback || setTimeout)(() => load(takes[0].querySelector('video')), { timeout: 2500 });
    if (document.readyState === 'complete') early(); else addEventListener('load', early, { once: true });
  }

  still.hidden = false;
  const label = () => { still.textContent = paused ? 'Play' : 'Pause'; };
  still.onclick = () => { paused = !paused; label(); update(); };
  label();
}
