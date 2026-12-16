// A5-Heft auf A4 quer: Blätter werden mittig gefaltet und ineinandergelegt (Bindung in der Mitte).
import { page } from './page.js';

const W = 297, H = 210, PW = W / 2;

// Seitenzahlen (links, rechts) für Blatt k von n; Kurzkanten-Duplex (Rückseite wie Buchseite gewendet).
export function sheetPages(n, k, back) {
  const total = 4 * n;
  return back ? [2 * k, total - 2 * k + 1] : [total - 2 * k + 2, 2 * k - 1];
}

// Liefert eine Liste { title, svg } – Vorder- und Rückseite je Blatt.
export function render(set) {
  const out = [];
  for (let k = 1; k <= set.sheets; k++) {
    for (const back of [false, true]) {
      const id = `p${k}${back ? 'b' : 'f'}`;
      const [l, r] = sheetPages(set.sheets, k, back);
      // Falzmarken (gedruckt) und Falzlinie (nur Vorschau) in der Blattmitte
      const marks = (set.foldMarks ? `<path d="M${PW} 3V8M${PW} ${H - 8}V${H - 3}" stroke="#999" stroke-width="0.2"/>` : '') +
        (set.guides ? `<path class="guides" d="M${PW} 0V${H}" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1"/>` : '');
      const body = marks + page({ id: id + 'L', label: l, side: 'L', ox: 0, w: PW, h: H }, set) +
        page({ id: id + 'R', label: r, side: 'R', ox: PW, w: PW, h: H }, set);
      // Langkanten-Duplex: Rückseite steht für den Drucker auf dem Kopf
      const g = back && set.flip === 'long' ? `<g transform="rotate(180 ${W / 2} ${H / 2})">${body}</g>` : body;
      out.push({
        title: `Blatt ${k} · ${back ? 'Rückseite' : 'Vorderseite'} (Seite ${l} | ${r})`,
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">${g}</svg>`,
      });
    }
  }
  return out;
}
