// Monthly Check-in (Seite 4) und Brain Dump (Seite 5): Seite in Felder aus ganzen Rasterzellen geteilt, je Feld eine Überschrift.
// Die Überschriftzone ist zwei Rasterzeilen hoch (überdeckt das Muster) und endet mit einer Linie in der Monatsfarbe; darunter schreibt man auf dem Muster.
import { FONT } from './fonts.js';
import { MONTHS } from './months.js';

const f = (n) => +n.toFixed(3);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// label 4: Titel + 3 Felder übereinander, label 5: 2 Spalten links | rechts. skip/cut: Rasterzeilen oben/unten ohne Muster (Seitenzahlband)
export function blocks(label, { nx, ny, gx, gy }, set, skip, cut) {
  const pos = (k) => [+set[k + 'X'] || 0, +set[k + 'Y'] || 0]; // Versatz in mm
  // Ausrichtung je Text (links/Mitte/rechts) innerhalb der Spalte [xl, xr]; Versatz dx kommt dazu
  const at = (k, xl, xr, dx) => { const a = set[k + 'A']; return a === 'c' ? `x="${f((xl + xr) / 2 + dx)}" text-anchor="middle"` : a === 'r' ? `x="${f(xr - 1 + dx)}" text-anchor="end"` : `x="${f(xl + 1 + dx)}"`; };
  // Hinweis klein hinter der Überschrift (gleiche Zeile, läuft mit dem Text mit)
  const [, hfam, hit] = FONT[set.ciHintFont] || FONT.jost;
  const hint = (h) => String(h || '').trim() ? `<tspan font-family="${hfam}"${hit ? ' font-style="italic"' : ' font-style="normal"'} font-size="${f(+set.ciHintSize > 0 ? +set.ciHintSize : 3)}" fill="#777" dx="2.5">${esc(h)}</tspan>` : '';
  const gap = set.gap, m = +set.mvMonth, color = { main: MONTHS[m][2], dark: MONTHS[m][6] }[set.mvTitleTone] || (set.mvTitleTone === 'custom' ? set.mvTitleColor : '#444444');
  const heads = (label === 4 ? [set.ciH1, set.ciH2, set.ciH3] : [set.bdH1, set.bdH2]).map((t) => t || '');
  const [, fam, it] = FONT[set.ciFont] || FONT.jost;
  const font = `font-family="${fam}"${it ? ' font-style="italic"' : ''}`;
  const x0 = gx, x1 = gx + nx * gap, w = set.ciRuleW > 0 ? set.ciRuleW : set.width;
  const fs = +set.ciSize > 0 ? +set.ciSize : Math.min(gap * 1.1, 6);
  let bg = '', text = '', rules = '', row = skip;
  const free = ny - skip - cut;
  // Seitentitel: 2 Zeilen Titelzone (Brain Dump: dazu 1 Zeile Abstand)
  const title = label === 4 ? set.ciTitle : set.bdTitle;
  if (title) {
    const y = gy + (row + 2) * gap, [dx, dy] = pos(label === 4 ? 'ciTitle' : 'bdTitle');
    text += `<text ${at(label === 4 ? 'ciTitle' : 'bdTitle', x0, x1, dx)} y="${f(y - gap * 0.35 + dy)}" ${font} font-size="${f(+set.ciTitleSize > 0 ? +set.ciTitleSize : fs * 1.5)}" fill="${color}">${esc(title)}${label === 4 ? hint(set.ciTitleHint) : ''}</text>`;
    row += label === 4 ? 2 : 3; // Check-in: Felder beginnen direkt unter dem Titel
  }
  if (label === 5) {
    // links | rechts: je Spalte ganze Zellen, dazwischen mindestens eine Zelle Steg ohne Muster
    const c = Math.floor((nx - 1) / 2), top = gy + row * gap, bot = top + 2 * gap;
    if (c < 2 || ny - cut - row < 3) return { bg: '', text: '' };
    bg += `<rect x="${f(x0 + c * gap)}" y="${f(top)}" width="${f((nx - 2 * c) * gap)}" height="${f((ny - cut - row) * gap)}" fill="#fff"/>`;
    // optionale Trennlinie mittig im Steg, von der Überschriftzeile bis zum Ende des Musters
    if (set.bdDivider) rules += `M${f((x0 + x1) / 2)} ${f(top)}V${f(gy + (ny - cut) * gap)}`;
    [[x0, heads[0], 'bdH1'], [x1 - c * gap, heads[1], 'bdH2']].forEach(([x, t, k]) => {
      const [dx, dy] = pos(k);
      rules += `M${f(x)} ${f(bot)}H${f(x + c * gap)}`;
      if (t.trim()) text += `<text ${at(k, x, x + c * gap, dx)} y="${f(bot - gap * 0.4 + dy)}" ${font} font-size="${f(fs)}" fill="${color}">${esc(t)}</text>`;
    });
    return { bg: '', text: bg + text + `<path d="${rules}" stroke="${color}" stroke-width="${w}" fill="none"/>` };
  }
  const n = heads.length, each = Math.floor((ny - cut - row) / n), rem = (ny - cut - row) - each * n; // übrige Zeilen verteilen sich auf die Abstände zwischen den Feldern
  if (free < 3 * n || each < 3) return { bg: '', text: bg + text };
  heads.forEach((t, i) => {
    const [dx, dy] = pos('ciH' + (i + 1));
    const top = gy + (row + i * each + Math.min(i, rem)) * gap, bot = top + 2 * gap;
    rules += `M${f(x0)} ${f(bot)}H${f(x1)}`;
    if (t.trim()) text += `<text ${at('ciH' + (i + 1), x0, x1, dx)} y="${f(bot - gap * 0.4 + dy)}" ${font} font-size="${f(fs)}" fill="${color}">${esc(t)}${hint(set['ciHint' + (i + 1)])}</text>`;
  });
  return { bg: '', text: bg + text + `<path d="${rules}" stroke="${color}" stroke-width="${w}" fill="none"/>` };
}
