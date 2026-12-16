// Zoom der Vorschau: Fit-Presets oder fester Faktor. Setzt die Blattbreite als CSS-Variable --w.

const MM = 96 / 25.4; // px pro mm bei 100 %
const PAD = 48; // Stage-Innenabstand links+rechts bzw. oben+unten
// Blattbreite in px je Fit-Modus; s = Blatt {w, h, pw} in mm
const FIT = {
  sheet: (w, h, s) => Math.min(w, (h * s.w) / s.h), // ganzes Blatt
  page: (w, h, s) => (w * s.w) / s.pw, // eine A5-Seite füllt die Breite
  width: (w) => w,
};

export function initZoom(stage, bar) {
  let zoom = 'sheet';
  let factor = 1;
  let sheet = { w: 297, h: 210, pw: 148.5 };

  const apply = () => {
    const w = stage.clientWidth - PAD, h = stage.clientHeight - PAD;
    const full = sheet.w * MM; // Blattbreite bei 100 %
    const px = typeof zoom === 'number' ? zoom * full : FIT[zoom](w, h, sheet);
    factor = Math.max(120, px) / full;
    stage.style.setProperty('--w', `${Math.round(factor * full)}px`);
    bar.querySelector('output').textContent = `${Math.round(factor * 100)} %`;
    for (const b of bar.querySelectorAll('[data-z]')) b.setAttribute('aria-pressed', String(b.dataset.z === String(zoom)));
  };
  const step = (m) => { zoom = Math.min(5, Math.max(0.2, factor * m)); apply(); };

  bar.innerHTML = `<button data-z="sheet">Ganzes Blatt</button><button data-z="page">Seitenbreite</button>` +
    `<button data-z="width">Blattbreite</button><button data-z="1">100 %</button><button data-z="2">200 %</button>` +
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
  return { apply, setSheet: (s) => { sheet = s; } };
}
