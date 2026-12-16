// Header: follows the tone of the section under it, marks the current section with the app's slash. Phone menu.
export function nav() {
  const bar = document.getElementById('bar');
  const sections = [...document.querySelectorAll('[data-tone]')];
  const links = [...bar.querySelectorAll('.bar-nav a[href^="#"]')];

  const under = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const section = entry.target;
      bar.dataset.tone = section.dataset.tone;
      for (const link of links) {
        if (link.hash === `#${section.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-32px 0px -100% 0px' }); // a line in the middle of the header
  sections.forEach((section) => under.observe(section));

  const solid = () => bar.classList.toggle('on', scrollY > 8);
  addEventListener('scroll', solid, { passive: true });
  solid();

  const menu = document.getElementById('menu');
  document.getElementById('menuOpen').onclick = () => menu.showModal();
  document.getElementById('menuClose').onclick = () => menu.close();
  menu.addEventListener('click', (event) => { if (event.target.closest('a')) menu.close(); });
  matchMedia('(min-width: 721px)').addEventListener('change', (query) => { if (query.matches) menu.close(); });
}
