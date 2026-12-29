// A5-Heft auf A4: Blätter werden mittig gefaltet und ineinandergelegt (Bindung in der Mitte).
// landscape: A4 quer, zwei A5-Hochformat-Seiten nebeneinander (Falz senkrecht).
// portrait:  A4 hoch, zwei A5-Querformat-Seiten übereinander (Falz waagrecht, oben gebunden).
import { page } from './page.js';
import { tn, t } from './i18n.js';

// Blattgröße und Seitenbreite in mm
export const size = (set) => (set.orient === 'portrait' ? { w: 210, h: 297, pw: 210 } : { w: 297, h: 210, pw: 148.5 });

// Seitenzahlen (erste, zweite Position) für Blatt k von n; Kurzkanten-Duplex.
// Gilt für beide Ausrichtungen: links/oben = erste, rechts/unten = zweite Position.
export function sheetPages(n, k, back, row = false) {
  if (row) return (back ? [2, 3] : [4, 1]).map((p) => p + 4 * (k - 1)); // jedes Blatt einzeln gefaltet: Seiten 4k-3 bis 4k
  const total = 4 * n;
  return back ? [2 * k, total - 2 * k + 1] : [total - 2 * k + 2, 2 * k - 1];
}

// Liefert eine Liste { title, svg } – Vorder- und Rückseite je Blatt.
export function render(set) {
  // Testdruck-Text steht nur auf der Vorderseite des ersten Bogens und links (letzte Seite) zuerst, rechts (Seite 1) danach
  if (set.mvOn) set = { ...set, monthView: true }; // Monatsübersicht auf Seite 2 | 3
  if (set.ciOn) set = { ...set, checkin: true }; // Monthly Check-in auf Seite 4, Brain Dump auf Seite 5
  if (set.wkOn) set = { ...set, week: true }; // Wochenkalender ab Seite wkFirst
  if (set.note) set = { ...set, noteLabels: [4 * set.sheets, 1] };
  const portrait = set.orient === 'portrait';
  const { w: W, h: H } = size(set);
  const pw = portrait ? W : W / 2, ph = portrait ? H / 2 : H;
  // Falzmarken (gedruckt) und Falzlinie (nur Vorschau) in der Blattmitte
  const fold = portrait
    ? { marks: `M3 ${ph}H8M${W - 8} ${ph}H${W - 3}`, line: `M0 ${ph}H${W}` }
    : { marks: `M${pw} 3V8M${pw} ${H - 8}V${H - 3}`, line: `M${pw} 0V${H}` };
  const marks = (set.foldMarks ? `<path d="${fold.marks}" stroke="#dcdcdc" stroke-width="0.2" stroke-dasharray="1 1"/>` : '') +
    (set.guides ? `<path class="guides" d="${fold.line}" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1"/>` : '');

  const out = [];
  for (let k = 1; k <= set.sheets; k++) {
    for (const back of [false, true]) {
      const id = `p${k}${back ? 'b' : 'f'}`;
      const [a, b] = sheetPages(set.sheets, k, back, set.bind === 'row');
      // Querformat-Seiten haben keinen Innen/Außen-Wechsel: Rand links = „Innen“-Feld, rechts = „Außen“-Feld
      const body = marks +
        page({ id: id + 'A', label: a, side: portrait ? 'R' : 'L', w: pw, h: ph }, set) +
        page({ id: id + 'B', label: b, side: 'R', ox: portrait ? 0 : pw, oy: portrait ? ph : 0, w: pw, h: ph }, set);
      // Langkanten-Duplex: Rückseite steht für den Drucker auf dem Kopf
      const g = back && set.flip === 'long' ? `<g transform="rotate(180 ${W / 2} ${H / 2})">${body}</g>` : body;
      out.push({
        title: `${tn('Blatt {n}', k)} · ${t(back ? 'Rückseite' : 'Vorderseite')} (${t('Seite')} ${a} | ${b})`,
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">${g}</svg>`,
      });
    }
  }
  return out;
}
