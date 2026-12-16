// Zoom der Vorschau: Fit-Presets oder fester Faktor. Setzt die Blattbreite als CSS-Variable --w.

const PX = (297 / 25.4) * 96; // Blattbreite (A4 quer) bei 100 % in px
const PAD = 48; // Stage-Innenabstand links+rechts bzw. oben+unten
const FIT = {
  sheet: (w, h) => Math.min(w, (h * 297) / 210), // ganzes Blatt
  page: (w, h) => 2 * Math.min(w, (h * 148.5) / 210), // eine A5-Seite
  width: (w) => w,
};

export function initZoom(stage, bar) {
  let zoom = 'sheet';
  let factor = 1;

  const apply = () => {
    const w = stage.clientWidth - PAD, h = stage.clientHeight - PAD;
    const px = typeof zoom === 'number' ? zoom * PX : FIT[zoom](w, h);
    factor = Math.max(120, px) / PX;
    stage.style.setProperty('--w', `${Math.round(factor * PX)}px`);
    bar.querySelector('output').textContent = `${Math.round(factor * 100)} %`;
    for (const b of bar.querySelectorAll('[data-z]')) b.setAttribute('aria-pressed', String(b.dataset.z === String(zoom)));
  };
  const step = (m) => { zoom = Math.min(5, Math.max(0.2, factor * m)); apply(); };

  bar.innerHTML = `<button data-z="sheet">Ganzes Blatt</button><button data-z="page">Eine Seite</button>` +
    `<button data-z="width">Breite</button><button data-z="1">100 %</button><button data-z="2">200 %</button>` +
    `<button data-m="0.8" title="Verkleinern">−</button><output></output><button data-m="1.25" title="Vergrößern">+</button>`;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.m) return step(+b.dataset.m);
    zoom = isNaN(b.dataset.z) ? b.dataset.z : +b.dataset.z;
    apply();
  });
  // Strg/⌘ + Mausrad zoomt stufenlos
  stage.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    step(e.deltaY < 0 ? 1.1 : 1 / 1.1);
  }, { passive: false });
  window.addEventListener('resize', apply);
  return { apply };
}
