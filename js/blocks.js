// Monthly Check-in (Seite 4) und Brain Dump (Seite 5): Seite in Felder aus ganzen Rasterzellen geteilt, je Feld eine Überschrift.
// Die Überschriftzone ist zwei Rasterzeilen hoch (überdeckt das Muster) und endet mit einer Linie in der Monatsfarbe; darunter schreibt man auf dem Muster.
import { FONT } from './fonts.js';
import { MONTHS } from './months.js';

const f = (n) => +n.toFixed(3);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// label 4: Titel + 3 Felder übereinander, label 5: 2 Spalten links | rechts. skip/cut: Rasterzeilen oben/unten ohne Muster (Seitenzahlband)
export function blocks(label, { nx, ny, gx, gy }, set, skip, cut) {
  const gap = set.gap, m = +set.mvMonth, color = { main: MONTHS[m][2], dark: MONTHS[m][6] }[set.mvTitleTone] || (set.mvTitleTone === 'custom' ? set.mvTitleColor : '#444444');
  const heads = (label === 4 ? [set.ciH1, set.ciH2, set.ciH3] : [set.bdH1, set.bdH2]).map((t) => t || '');
  const [, fam, it] = FONT[set.ciFont] || FONT.jost;
  const font = `font-family="${fam}"${it ? ' font-style="italic"' : ''}`;
  const x0 = gx, x1 = gx + nx * gap, w = set.ciRuleW > 0 ? set.ciRuleW : set.width;
  const fs = +set.ciSize > 0 ? +set.ciSize : Math.min(gap * 1.1, 6);
  let bg = '', text = '', rules = '', row = skip;
  const free = ny - skip - cut;
  // Seite 4: erste 3 Zeilen für den Titel (Zeile 1 leer, 2 Zeilen Titelzone)
  if (label === 4 && set.ciTitle) {
    const y = gy + (row + 2) * gap;
    bg += `<rect x="${f(x0)}" y="${f(gy + row * gap)}" width="${f(x1 - x0)}" height="${f(2 * gap)}" fill="#fff"/>`;
    text += `<text x="${f(x0 + 1)}" y="${f(y - gap * 0.35)}" ${font} font-size="${f(fs * 1.5)}" fill="${color}">${esc(set.ciTitle)}</text>`;
    row += 3;
  }
  if (label === 5) {
    // links | rechts: je Spalte ganze Zellen, dazwischen mindestens eine Zelle Steg ohne Muster
    const c = Math.floor((nx - 1) / 2), top = gy + row * gap, bot = top + 2 * gap;
    if (c < 2 || ny - cut - row < 3) return { bg: '', text: '' };
    bg += `<rect x="${f(x0 + c * gap)}" y="${f(top)}" width="${f((nx - 2 * c) * gap)}" height="${f((ny - cut - row) * gap)}" fill="#fff"/>`;
    [[x0, heads[0]], [x1 - c * gap, heads[1]]].forEach(([x, t]) => {
      bg += `<rect x="${f(x)}" y="${f(top)}" width="${f(c * gap)}" height="${f(2 * gap)}" fill="#fff"/>`;
      rules += `M${f(x)} ${f(bot)}H${f(x + c * gap)}`;
      if (t.trim()) text += `<text x="${f(x + 1)}" y="${f(bot - gap * 0.4)}" ${font} font-size="${f(fs)}" fill="${color}">${esc(t)}</text>`;
    });
    return { bg: '', text: bg + text + `<path d="${rules}" stroke="${color}" stroke-width="${w}" fill="none"/>` };
  }
  const n = heads.length, each = Math.floor((ny - cut - row) / n);
  if (free < 3 * n || each < 3) return { bg: '', text: bg + text };
  const texts = [set.ciT1, set.ciT2, set.ciT3], [, tfam, tit] = FONT[set.ciTFont] || FONT.jost, tsize = +set.ciTSize > 0 ? +set.ciTSize : Math.min(gap * 0.62, 3.4);
  heads.forEach((t, i) => {
    const top = gy + (row + i * each) * gap, bot = top + 2 * gap;
    bg += `<rect x="${f(x0)}" y="${f(top)}" width="${f(x1 - x0)}" height="${f(2 * gap)}" fill="#fff"/>`;
    rules += `M${f(x0)} ${f(bot)}H${f(x1)}`;
    if (t.trim()) text += `<text x="${f(x0 + 1)}" y="${f(bot - gap * 0.4)}" ${font} font-size="${f(fs)}" fill="${color}">${esc(t)}</text>`;
    // Leitsätze: eine Zeile je Rasterzeile unter der Überschrift, Schrift sitzt über der Musterlinie
    String(texts[i] || '').split('\n').slice(0, each - 3).forEach((l, j) => {
      if (l.trim()) text += `<text x="${f(x0 + 1)}" y="${f(bot + (j + 1) * gap - gap * 0.28)}" font-family="${tfam}"${tit ? ' font-style="italic"' : ''} font-size="${f(tsize)}" fill="#666">${esc(l)}</text>`;
    });
  });
  return { bg: '', text: bg + text + `<path d="${rules}" stroke="${color}" stroke-width="${w}" fill="none"/>` };
}
