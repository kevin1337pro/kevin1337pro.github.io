(() => {
  // Move older project addresses to the neutral public URL without losing deep links.
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    const target = new URL(canonical.href);
    const base = new URL('./', target);
    if (location.origin === target.origin && !location.pathname.startsWith(base.pathname)) {
      target.search = location.search;
      target.hash = location.hash;
      location.replace(target.href);
      return;
    }
  }
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('navigation');
  if (menu && nav) {
    document.documentElement.classList.add('js-nav');
    function setMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      nav.toggleAttribute('data-open', open);
    }
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('focusin', event => {
      if (!event.target.closest('.masthead') && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.masthead')) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menu.focus();
      }
    });
    matchMedia('(max-width:880px)').addEventListener('change', () => setMenu(false));
  }
  const choices = document.getElementById('finder-options');
  if (choices) {
    const panels = document.querySelectorAll('.finder-result');
    const status = document.getElementById('finder-status');
    function showExercise(announce) {
      const selected = choices.querySelector('input:checked').getAttribute('aria-controls');
      for (const panel of panels) panel.hidden = panel.id !== selected;
      if (announce) status.textContent = 'Passende Übung: ' + document.getElementById(selected).querySelector('h3').textContent;
    }
    showExercise(false);
    choices.hidden = false;
    choices.addEventListener('change', () => showExercise(true));
    window.addEventListener('pageshow', () => showExercise(false));
  }
  const picture = document.querySelector('#hero-img');
  if (!picture) return;
  const views = [
    {
      src: picture.getAttribute('src'), srcset: picture.getAttribute('srcset'),
      width: Number(picture.getAttribute('width')), height: Number(picture.getAttribute('height')),
      alt: picture.alt, caption: 'Belohnung im richtigen Moment'
    },
    {
      src: 'assets/platz-weit.webp', srcset: 'assets/platz-weit-640.webp 640w, assets/platz-weit.webp 1344w',
      width: 1344, height: 896,
      alt: 'Blick auf eine eingezäunte Übungswiese mit Holztor.', caption: 'Die Übungswiese · KI-Beispielbild'
    },
    {
      src: 'assets/platz-detail.webp', srcset: 'assets/platz-detail-640.webp 640w, assets/platz-detail.webp 1344w',
      width: 1344, height: 896,
      alt: 'Ein Golden Retriever übt zwischen Markierungen.', caption: 'Orientierung auf dem Platz · KI-Beispielbild'
    }
  ];
  let current = 0;
  function changePhoto(step) {
    current = (current + step + views.length) % views.length;
    const view = views[current];
    picture.width = view.width;
    picture.height = view.height;
    picture.alt = view.alt;
    picture.srcset = view.srcset;
    picture.src = view.src;
    document.getElementById('hero-caption').textContent = view.caption;
    document.getElementById('gallery-position').textContent = (current + 1) + ' / ' + views.length;
  }
  document.querySelector('.gallery-nav').hidden = false;
  document.querySelector('#prev-photo').addEventListener('click', () => changePhoto(-1));
  document.querySelector('#next-photo').addEventListener('click', () => changePhoto(1));
})();
