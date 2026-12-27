// Wochenkalender (A5): eine Woche je Doppelseite, Seiten (links, rechts) ab Seite wkFirst.
// notes: links die Woche (Mo–Fr untereinander, Sa | So nebeneinander), rechts eine Notizseite mit eigenem Muster (ohne Vordruck).
// equal: Woche auf zwei Seiten, jedes Feld gleich hoch (links Mo–Do, rechts Fr–So und Notizen).
// Je Tag eine Überschriftzeile mit Linie in der Wochenfarbe; darunter schreibt man auf dem Muster.
import { FONT } from './fonts.js';
import { MONTHS } from './months.js';

const f = (n) => +n.toFixed(3);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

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
  const fs = +set.wkSize > 0 ? +set.wkSize : Math.min(gap * 1.1, 6);
  const equal = set.wkMode === 'equal';
  let text = '', rules = '', row = skip;

  // Titelzone (drei Rasterzeilen): Datumsbereich der Woche mit KW als Hinweis; bei zwei Seiten steht die Zone auch rechts, damit alle Felder gleich hoch sind
  if (left) {
    const sun = day(6), mn = (d) => MONTHS[d.getMonth()][0], same = mon.getMonth() === sun.getMonth();
    const range = `${mon.getDate()}. ${same ? '' : mn(mon).slice(0, 3) + ' '}– ${sun.getDate()}. ${same ? mn(sun) : mn(sun).slice(0, 3)} ${sun.getFullYear()}`;
    text += `<text x="${f(x0 + 1)}" y="${f(gy + (row + 2) * gap - gap * 0.35)}" ${font} font-size="${f(+set.wkTitleSize > 0 ? +set.wkTitleSize : fs * 1.5)}" fill="${color}">${esc(range)}` +
      `<tspan font-size="${f(fs * 0.6)}" fill="#777" dx="2.5">KW ${isoWeek(thu)}</tspan></text>`;
  }
  row += 3; // Titel (2 Zeilen) + 1 Zeile Abstand

  // Felder: Zeilen aus Tagen (zwei Tage = Spalten nebeneinander); null = Notizfeld
  const rowsOf = !equal ? [[0], [1], [2], [3], [4], [5, 6]] : left ? [[0], [1], [2], [3]] : [[4], [5], [6], [null]];
  const each = Math.floor((ny - cut - row) / rowsOf.length); // alle Felder gleich hoch; übrige Zeilen bleiben unten frei
  if (each < 3) return { bg: '', text };
  const c = Math.floor((nx - 1) / 2); // Spaltenbreite bei Sa | So, dazwischen mindestens eine Zelle Steg
  rowsOf.forEach((cols, r) => {
    const top = gy + (row + r * each) * gap, bot = top + gap;
    if (cols.length > 1) text += `<rect x="${f(x0 + c * gap)}" y="${f(top)}" width="${f((nx - 2 * c) * gap)}" height="${f(each * gap)}" fill="#fff"/>`;
    cols.forEach((d, k) => {
      const xa = cols.length > 1 ? (k ? x1 - c * gap : x0) : x0, xb = cols.length > 1 ? xa + c * gap : x1;
      rules += `M${f(xa)} ${f(bot)}H${f(xb)}`;
      const name = d === null ? set.wkNotes : set.wkShort ? DAYS[d].slice(0, 2) : DAYS[d];
      const date = d === null ? '' : `<tspan font-size="${f(fs * 0.6)}" fill="#777" dx="2.5">${day(d).getDate()}. ${MONTHS[day(d).getMonth()][0].slice(0, 3)}</tspan>`;
      if (name || date) text += `<text x="${f(xa + 1)}" y="${f(bot - gap * 0.4)}" ${font} font-size="${f(fs)}" fill="${color}">${esc(name || '')}${date}</text>`;
    });
  });
  return { bg: '', text: text + `<path d="${rules}" stroke="${color}" stroke-width="${w}" fill="none"/>` };
}
