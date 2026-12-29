// A6-Heft aus A4 quer: 1× mittig schneiden → zwei A5-Stapel, jedes A5-Blatt mittig falten (Cut-and-Stack).
// Je Bogenseite 4 A6-Seiten (2 Spalten × 2 Reihen); Seitenfolge wie ein Falt-Heft aus 2·Bögen Blättern.
// quer: A6-Seiten liegen quer im Slot (oben gebunden); hoch: A6 hochkant, 90° gedreht in den Slot gesetzt.
import { page } from './page.js';
import { sheetPages } from './a5.js';
import { tn, t } from './i18n.js';

const W = 297, H = 210, CUT = W / 2, FOLD = H / 2;

// preview: Bildschirmmaße; bei „A6 hoch“ steht das Blatt in der Vorschau aufrecht (Druck bleibt A4 quer)
export const size = (set) => ({ w: W, h: H, pw: CUT, ...(set?.a6 === 'portrait' && { preview: { w: H, h: W, pw: FOLD } }) });
export const perSheet = 8; // A6-Seiten je A4-Bogen (beidseitig)
// Innen/Außen-Ränder wechseln nur im Hochformat (linke/rechte Seiten am Falz)
export const mirrored = (set) => set.a6 === 'portrait';

export function render(set) {
  // Testdruck-Text steht nur auf der Vorderseite des ersten A4-Bogens, auf zwei nebeneinander liegenden Seiten: hoch = erste und letzte Seite (in der aufrechten Vorschau links/rechts), quer = unten links/rechts
  if (set.note) { const m = set.sheets; set = { ...set, noteLabels: set.a6 === 'portrait' ? [8 * m, 1] : [1, 2 * m + 1] }; }
  const portrait = set.a6 === 'portrait';
  const M = set.sheets, N = 2 * M; // N A5-Blätter, im Heft ineinandergelegt
  const pw = portrait ? FOLD : CUT, ph = portrait ? CUT : FOLD;

  // Schnitt- (durchgezogen) und Falzmarken (gestrichelt) sowie Hilfslinien
  const marks = (set.foldMarks
    ? `<g stroke="#dcdcdc" stroke-width="0.2"><path d="M${CUT} 3V8M${CUT} ${H - 8}V${H - 3}"/>` +
      `<path stroke-dasharray="1 1" d="M3 ${FOLD}H8M${CUT - 8} ${FOLD}H${CUT - 3}M${CUT + 3} ${FOLD}H${CUT + 8}M${W - 8} ${FOLD}H${W - 3}"/></g>`
    : '') +
    (set.guides // Schnitt durchgezogen, Falz gestrichelt (wie die gedruckten Marken)
      ? `<g class="guides" stroke="#2b5fd9" stroke-width="0.2"><path d="M${CUT} 0V${H}"/><path stroke-dasharray="1 1" d="M0 ${FOLD}H${W}"/></g>`
      : '');

  // Eine A6-Seite im Slot (x, y); im Hochformat 90° gedreht, Parität bestimmt linke/rechte Seite
  // Quer ist das Heft an der langen Kante gebunden: obere Seiten haben den Falz unten, untere oben –
  // „unten" (außen) heißt deshalb für obere Seiten: oben, an der vom Falz abgewandten Kante.
  const slot = (id, label, x, y, upper) => {
    const side = portrait && label % 2 === 0 ? 'L' : 'R';
    const num = !portrait && upper ? { ...set, numV: set.numV === 'top' ? 'bottom' : 'top' } : set;
    const body = page({ id, label, side, w: pw, h: ph }, num);
    return `<g transform="${portrait ? `translate(${x + CUT},${y}) rotate(90)` : `translate(${x},${y})`}">${body}</g>`;
  };

  const out = [];
  for (let k = 1; k <= M; k++) {
    for (const back of [false, true]) {
      const parts = [];
      const titles = [];
      [k, M + k].forEach((leaf, col) => {
        const [top, bottom] = sheetPages(N, leaf, back);
        const id = `p${k}${back ? 'b' : 'f'}${col}`;
        // Vorschau: jedes A5-Blatt (eine Spalte) in eigener Farbe; die Rückseite trägt dieselbe Farbe wie ihre Vorderseite
        if (set.tints) parts.push(`<rect class="guides" x="${col * CUT}" width="${CUT}" height="${H}" fill="${col ? '#2f9e6b' : '#3b6fd9'}" fill-opacity="0.1"/>`);
        parts.push(slot(id + 't', top, col * CUT, 0, true), slot(id + 'b', bottom, col * CUT, FOLD));
        titles.push(`${top} | ${bottom}`);
      });
      // Kurzkanten-Duplex wendet links↔rechts: Rückseite wird 180° gedreht (Langkante: nicht)
      const body = marks + parts.join('');
      const g = back && set.flip === 'short' ? `<g transform="rotate(180 ${W / 2} ${H / 2})">${body}</g>` : body;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm"`;
      out.push({
        title: `${tn('A4-Bogen {n}', k)} · ${t(back ? 'Rückseite' : 'Vorderseite')} (${t('Seite')} ${titles.join(' · ')})`,
        svg: portrait
          ? `${svg} class="cover-print">${g}</svg><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${H} ${W}" class="cover-design"><g transform="translate(0,${W}) rotate(-90)">${g}</g></svg>`
          : `${svg}>${g}</svg>`,
      });
    }
  }
  return out;
}
