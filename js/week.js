// Wochenkalender (A5): eine Woche je Doppelseite, Seiten (links, rechts) ab Seite wkFirst.
// notes: links die Woche (Mo–Fr untereinander, Sa | So nebeneinander), rechts eine Notizseite mit eigenem Muster (ohne Vordruck).
// equal: Woche auf zwei Seiten, jedes Feld gleich hoch (links Mo–Mi, rechts Do, Fr und Sa | So nebeneinander).
// Kopfzeile: Monat und KW; je Tag eine Überschriftzeile (Wochentag, Tageszahl) unter einer Linie in der Wochenfarbe; darunter schreibt man auf dem Muster.
import { FONT } from './fonts.js';
import { MONTHS } from './months.js';
import { WEEKDAYS, t } from './i18n.js';

const f = (n) => +n.toFixed(3);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DAYS = [1, 2, 3, 4, 5, 6, 0].map((i) => WEEKDAYS[i]);

// Montag der i-ten Woche (KW wkWeek im Jahr wkYear ist Woche 0)
function monday(set, i) {
  const y = +set.wkYear || 2027, j4 = new Date(y, 0, 4);
  return new Date(y, 0, 4 - ((j4.getDay() + 6) % 7) + ((+set.wkWeek || 1) - 1 + i) * 7);
}

// ISO-Kalenderwoche aus dem Donnerstag der Woche
function isoWeek(thu) {
  const j4 = new Date(thu.getFullYear(), 0, 4), mon1 = new Date(thu.getFullYear(), 0, 4 - ((j4.getDay() + 6) % 7));
  return Math.round((new Date(thu.getFullYear(), thu.getMonth(), thu.getDate()) - mon1) / (7 * 864e5)) + 1;
}

// label: Seitenzahl, i: Nummer der Woche, left: linke Seite der Doppelseite; skip/cut: Rasterzeilen oben/unten ohne Muster
export function week(label, { nx, ny, gx, gy }, set, skip, cut, i, left) {
  const mon = monday(set, i), day = (d) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + d);
  const thu = day(3), m = thu.getMonth();
  const color = { main: MONTHS[m][2], dark: MONTHS[m][6], accent: MONTHS[m][4], custom: set.wkColor }[set.wkTone] || '#444444';
  const [, fam, it] = FONT[set.wkFont] || FONT.jost;
  const font = `font-family="${fam}"${it ? ' font-style="italic"' : ''}`;
  const gap = set.gap, x0 = gx, x1 = gx + nx * gap, w = set.wkRuleW > 0 ? set.wkRuleW : set.width;
  const fs = +set.wkSize > 0 ? +set.wkSize : Math.min(gap * 0.9, 5);
  const pos = (k) => [+set[k + 'X'] || 0, +set[k + 'Y'] || 0]; // Versatz in mm (Schriften sitzen je nach Form unterschiedlich hoch)
  const [tx, ty] = pos('wkTitle'), [dx, dy] = pos('wkDay');
  const equal = set.wkMode === 'equal';
  let text = '', rules = '', row = skip;

  // Kopfzeile (eine Rasterzeile): Monatsname links, daneben die Kalenderwoche; bei zwei Seiten bleibt sie rechts leer, damit alle Felder gleich hoch sind
  if (left) text += `<text x="${f(x0 + 1 + tx)}" y="${f(gy + (row + (set.wkHeadRow === false ? 0 : 1)) * gap - 0.8 + ty)}" ${font} font-size="${f(+set.wkTitleSize > 0 ? +set.wkTitleSize : fs)}" fill="${color}">${MONTHS[m][0]}` +
    `<tspan font-size="${f(fs * 0.7)}" fill="#777" dx="2.5">${t('KW')} ${String(isoWeek(thu)).padStart(2, '0')}</tspan></text>`;
  if (set.wkHeadRow !== false) row += 1; // sonst steht die Kopfzeile im oberen Rand über der ersten Linie und braucht keine Rasterzeile

  // Felder: Zeilen aus Tagen (zwei Tage = Spalten nebeneinander)
  const rowsOf = !equal ? [[0], [1], [2], [3], [4], [5, 6]] : left ? [[0], [1], [2]] : [[3], [4], [5, 6]];
  const each = Math.floor((ny - cut - row) / rowsOf.length); // alle Felder gleich hoch; übrige Zeilen bleiben unten frei
  if (each < 3) return { bg: '', text };
  const c = Math.floor((nx - 1) / 2); // Spaltenbreite bei Sa | So, dazwischen mindestens eine Zelle Steg
  rowsOf.forEach((cols, r) => {
    const top = gy + (row + r * each) * gap, bot = top + gap;
    if (cols.length > 1) text += `<rect x="${f(x0 + c * gap)}" y="${f(top)}" width="${f((nx - 2 * c) * gap)}" height="${f(each * gap)}" fill="#fff"/>`;
    cols.forEach((d, k) => {
      const xa = cols.length > 1 ? (k ? x1 - c * gap : x0) : x0, xb = cols.length > 1 ? xa + c * gap : x1;
      rules += `M${f(xa)} ${f(top)}H${f(xb)}`; // Linie über dem Tag, darunter Wochentag und Zahl
      // Wochentag (zwei Buchstaben, fett) und zweistellige Tageszahl ohne Punkt
      const label = `<tspan font-weight="700">${DAYS[d].slice(0, 2)}</tspan><tspan dx="1.5">${String(day(d).getDate()).padStart(2, '0')}</tspan>`;
      text += `<text x="${f(xa + 1 + dx)}" y="${f(bot - 0.8 + dy)}" ${font} font-size="${f(fs)}" fill="${color}">${label}</text>`;
    });
  });
  return { bg: '', text: text + `<path d="${rules}" stroke="${color}" stroke-width="${w}" fill="none"/>` };
}
