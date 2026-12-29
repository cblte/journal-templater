// PocketMod: ein A4-Blatt (quer) mit 8 Seiten im Format A7 (4 Spalten × 2 Reihen), einmal in der Mitte eingeschnitten und zum Heftchen gefaltet.
// Obere Reihe von links 5 4 3 2 (auf dem Kopf), untere Reihe 6 7 8 1. Seite 1 ist das Cover, Seite 8 die Rückseite.
// Jede Seite hat ein eigenes Muster (pk1 bis pk8), Rand und Abstand gelten für alle.
import { page } from './page.js';
import { t } from './i18n.js';

const W = 297, H = 210, PW = W / 4, PH = H / 2;
const ORDER = [[5, 4, 3, 2], [6, 7, 8, 1]];

export const size = () => ({ w: W, h: H, pw: PW });

export function render(set) {
  const m = Math.max(0, +set.pkMargin || 0);
  const base = { ...set, mt: m, mb: m, mi: m, mo: m, gap: +set.pkGap > 0 ? +set.pkGap : set.gap };
  let pages = '';
  ORDER.forEach((row, r) => row.forEach((n, c) => {
    const type = set['pk' + n] && set['pk' + n] !== 'auto' ? set['pk' + n] : set.type;
    const numbered = set.pkNum && n > 1 && n < 8;
    const body = page({ id: `pm${n}`, label: n, side: 'R', ox: c * PW, oy: r * PH, w: PW, h: PH }, { ...base, type, numH: numbered ? set.numH : 'none' });
    // obere Reihe steht auf dem Kopf, damit sie nach dem Falten richtig herum liegt
    pages += r === 0 ? `<g transform="rotate(180 ${(c + 0.5) * PW} ${PH / 2})">${body}</g>` : body;
  }));
  // Falzmarken am Blattrand, Schnitt (Mitte, zwischen den beiden mittleren Spalten) als gestrichelte Linie
  const ticks = [1, 2, 3].map((i) => `M${i * PW} 3V8M${i * PW} ${H - 8}V${H - 3}`).join('') + `M3 ${PH}H8M${W - 8} ${PH}H${W - 3}`;
  const marks = (set.foldMarks ? `<path d="${ticks}" stroke="#dcdcdc" stroke-width="0.2" stroke-dasharray="1 1"/>` : '') +
    `<path d="M${PW} ${PH}H${3 * PW}" stroke="#999" stroke-width="0.3" stroke-dasharray="2 1.2"/>` +
    (set.guides ? `<path class="guides" d="M${PW} 0V${H}M${2 * PW} 0V${H}M${3 * PW} 0V${H}M0 ${PH}H${W}" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1"/>` : '');
  return [{ title: t('PocketMod · A4 quer, 8 Seiten'), svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">${pages}${marks}</svg>` }];
}
