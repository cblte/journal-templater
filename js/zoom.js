// Zoom der Vorschau: Fit-Presets oder fester Faktor. Setzt die Blattbreite als CSS-Variable --w.
import { t } from './i18n.js';

const MM = 96 / 25.4; // px pro mm bei 100 %
const PAD = 48; // Stage-Innenabstand links+rechts bzw. oben+unten
// Blattbreite in px je Fit-Modus; s = Blatt {w, h, pw} in mm
const FIT = {
  sheet: (w, h, s) => 0.93 * Math.min(w, (h * s.w) / s.h), // ganzes Blatt, etwas Luft um das Blatt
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
  const clamp = (z) => Math.min(5, Math.max(0.2, z));
  const step = (m) => { zoom = clamp(factor * m); apply(); }; // stufenlos (Mausrad)
  const stepPct = (d) => { zoom = clamp(Math.round(factor * 20) / 20 + d); apply(); }; // ±5-%-Raster (Buttons)

  bar.innerHTML = `<button data-z="sheet">${t('Ganzes Blatt')}</button><button data-z="page">${t('Seitenbreite')}</button>` +
    `<button data-z="width">${t('Blattbreite')}</button><button data-z="1">100 %</button><button data-z="2">200 %</button>` +
    `<button data-d="-0.05" title="${t('Verkleinern (−5 %)')}">−</button><output></output><button data-d="0.05" title="${t('Vergrößern (+5 %)')}">+</button>`;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.d) return stepPct(+b.dataset.d);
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
