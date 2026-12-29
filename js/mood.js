// Moodtracker auf A6-Karten: A4 quer trägt bis zu vier Karten (A6 quer, 148,5 × 105 mm).
// Links Stimmungsstufen und Einflüsse (Gewohnheiten), rechts je Tag eine Spalte; die Stimmungsreihen sind zum Ausmalen vorgefärbt.
// Alles liegt auf einem Raster aus ganzen Zellen (Karo), Linien und Bänder darüber.
import { FONT } from './fonts.js';
import { grid, pattern } from './page.js';
import { MONTHS } from './months.js';
import { WEEKDAY_LETTERS as LETTERS, t } from './i18n.js';

const f = (n) => +n.toFixed(3);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const lines = (t) => String(t || '').split('\n').map((l) => l.trim()).filter(Boolean);
const PALETTES = {
  rainbow: ['#9fdbe0', '#c9e58f', '#f7ea7a', '#f6bd7e', '#f2998f'],
  cool: ['#bfe3ee', '#9ccbe3', '#7fb2d8', '#7d99cf', '#8a82c4'],
  warm: ['#fbe9a6', '#f9d38b', '#f6b87e', '#ef9879', '#e57a74'],
  gray: ['#f0f0f0', '#d9d9d9', '#c0c0c0', '#a6a6a6', '#8c8c8c'],
  none: [],
};
const pick = (pal, i, n) => pal[n < 2 ? 0 : Math.round((i * (pal.length - 1)) / (n - 1))];

export const size = () => ({ w: 297, h: 210, pw: 148.5 });

// Eine Karte an (ox, oy); second: zweite Monatshälfte (Tage 16 bis Monatsende); notes: Rückseite nur mit Muster und Titel
function card(set, ox, oy, id, second, notes, mOff = null) { // mOff: Monatsversatz (null = ein Monat für alle Karten)
  const W = 148.5, H = 105, gap = +set.mdGap > 0 ? +set.mdGap : 5, m = Math.max(0, +set.mdMargin || 0);
  const full = grid({ x: 0, y: 0, w: W - 2 * m, h: H - 2 * m }, gap); // größtmögliches Raster auf der A6-Fläche
  const moods = lines(set.mdMoods), habits = lines(set.mdHabits), n = moods.length;
  const pal = PALETTES[set.mdPalette] || [];
  const dt = new Date(+set.mdYear, +set.mdMonth + (mOff || 0), 1), y = dt.getFullYear(), mo = dt.getMonth(), len = new Date(y, mo + 1, 0).getDate();
  const nd = Math.min(16, full.nx - 4); // Tagesspalten: erste Karte 1–15 (Spalte 16 bleibt leer), zweite 16–31, beide gleich breit
  const sw = set.mdHand ? Math.max(1, Math.round(+set.mdHandCols || 2)) : 0; // Streifen links zum Handschreiben von Monat und Jahr
  const L = Math.min(+set.mdLabelCols > 0 ? +set.mdLabelCols : 10, full.nx - nd - sw); // Beschriftungsspalten
  // Die Karte ist nur so groß wie ihr Inhalt (Kopf 2 + Stimmungen + Einflüsse-Band + Gewohnheiten + Zusatzzeilen) und sitzt mittig auf dem A6-Feld
  const nx = sw + L + nd, ny = Math.min(full.ny, 3 + n + habits.length + Math.max(0, +set.mdExtra || 0));
  const cw = nx * gap + 2 * m, ch = ny * gap + 2 * m, cx0 = ox + (W - cw) / 2, cy0 = oy + (H - ch) / 2;
  const gx = cx0 + m, gy = cy0 + m, g = { nx, ny, gx, gy };
  const [, fam, it] = FONT[set.mdFont] || FONT.jost;
  const font = `font-family="${fam}"${it ? ' font-style="italic"' : ''}`;
  const pad = +set.mdPad >= 0 ? +set.mdPad : 1.5; // Abstand des Textes zur ersten Spalte
  const fs = +set.mdSize > 0 ? +set.mdSize : Math.min(gap * 0.6, 3.4);
  const bx = gx + sw * gap, xd = bx + L * gap, yb = gy + ny * gap, rowY = (r) => gy + r * gap;
  const cy = (r) => rowY(r) + gap / 2 + fs * 0.35; // Grundlinie für Text mittig in Zeile r
  const fit = (r) => rowY(r + 1) <= yb + 1e-6; // Zeile passt noch auf die Karte
  let out = pattern(id, { type: set.mdType, gap, color: set.mdColor, width: set.mdW, cellFrac: 80 }, g, 0), text = '';

  // Bänder: Titel über den zwei Kopfzeilen, „Einflüsse“ unter den Stimmungsreihen
  const band = (r, rows, label) => `<rect x="${f(bx)}" y="${f(rowY(r))}" width="${f(L * gap)}" height="${f(rows * gap)}" fill="${set.mdBand}"/>` +
    (label ? `<text x="${f(bx + (L * gap) / 2)}" y="${f(rowY(r) + (rows * gap) / 2 + fs * 0.4)}" text-anchor="middle" ${font} font-size="${f(fs * 1.25)}" fill="#444">${esc(label)}</text>` : '');
  if (!notes) out += band(0, 2, mOff !== null && !sw ? `${set.mdTitle} ${MONTHS[mo][0]}` : set.mdTitle); // bei mehreren Monaten steht der Monat im Titel

  if (notes) { // Notizseite: gleiches Raster, nur Titelband
    const cut = set.mdCut ? `<rect x="${f(cx0)}" y="${f(cy0)}" width="${f(cw)}" height="${f(ch)}" fill="none" stroke="#b0b0b0" stroke-width="0.15" stroke-dasharray="1 1"/>` : '';
    return out + band(0, 2, set.mdNotesTitle) + cut;
  }

  // Tagesspalten: Wochentagsbuchstabe und Datum
  const first = second ? 16 : 1;
  for (let c = 0; c < nd; c++) {
    const d = first + c;
    if (d > len || (!second && d > 15)) break;
    const cx = xd + (c + 0.5) * gap;
    text += `<text x="${f(cx)}" y="${f(cy(0))}" text-anchor="middle" ${font} font-size="${f(fs)}" fill="#444">${LETTERS[new Date(y, mo, d).getDay()]}</text>` +
      `<text x="${f(cx)}" y="${f(cy(1))}" text-anchor="middle" ${font} font-size="${f(fs * 0.85)}" fill="#777">${d}</text>`;
  }

  // Stimmungsreihen: Buchstabe in Stufenfarbe, Name daneben, rechts die Reihe zum Ausmalen
  moods.forEach((line, i) => {
    const r = 2 + i;
    if (!fit(r)) return;
    const col = pick(pal, i, n), m1 = line.match(/^(\S)\s+(.*)$/), letter = m1 ? m1[1] : '', name = m1 ? m1[2] : line;
    if (col) out += `<rect x="${f(bx)}" y="${f(rowY(r))}" width="${f(gap)}" height="${f(gap)}" fill="${col}"/>` +
      `<rect x="${f(xd)}" y="${f(rowY(r))}" width="${f(nd * gap)}" height="${f(gap)}" fill="${col}" fill-opacity="0.6"/>`;
    if (letter) text += `<text x="${f(bx + gap / 2)}" y="${f(cy(r))}" text-anchor="middle" ${font} font-size="${f(fs)}" font-weight="700" fill="#444">${esc(letter)}</text>`;
    text += `<text x="${f(bx + (letter ? gap : 0) + pad)}" y="${f(cy(r))}" ${font} font-size="${f(fs)}" fill="#444">${esc(name)}</text>`;
  });

  // Einflüsse: Band und darunter je Zeile eine Gewohnheit
  const rb = 2 + n;
  if (set.mdInfl && fit(rb)) { out += band(rb, 1, set.mdInfl); }
  habits.forEach((h, i) => { if (fit(rb + 1 + i)) text += `<text x="${f(bx + pad)}" y="${f(cy(rb + 1 + i))}" ${font} font-size="${f(fs)}" fill="#444">${esc(h)}</text>`; });

  // kräftigere Linien: unter Kopf, unter den Stimmungsreihen, unter dem Einflüsse-Band; senkrecht zwischen Text und Tagen
  const x1 = gx + nx * gap;
  let d = `M${f(xd)} ${f(gy)}V${f(yb)}`;
  if (sw) { // Streifen: farbige Fläche mit kleinem Hinweis (von oben nach unten gelesen, linksbündig = Anfang oben), Trennlinie rechts davon
    out += `<rect x="${f(gx)}" y="${f(gy)}" width="${f(sw * gap)}" height="${f(ny * gap)}" fill="${set.mdBand}"/>`;
    if (set.mdHandHint) text += `<text transform="translate(${f(gx + (sw * gap) / 2 - fs * 0.3)} ${f(gy + pad)}) rotate(90)" ${font} font-size="${f(fs * 0.85)}" fill="#8a8a8a">${esc(set.mdHandHint)}</text>`;
    d += `M${f(bx)} ${f(gy)}V${f(yb)}`;
  }
  for (const r of [2, rb, rb + 1]) if (r <= ny) d += `M${f(bx)} ${f(rowY(r))}H${f(x1)}`;
  const cut = set.mdCut ? `<rect x="${f(cx0)}" y="${f(cy0)}" width="${f(cw)}" height="${f(ch)}" fill="none" stroke="#b0b0b0" stroke-width="0.15" stroke-dasharray="1 1"/>` : '';
  return out + text + `<path d="${d}" stroke="${set.mdRuleColor}" stroke-width="${set.mdRuleW}" fill="none"/>` + cut;
}

// Vorder- und Rückseite für Duplexdruck auf dickem Papier: auf der Rückseite sitzen die Karten spiegelbildlich (Spalten getauscht),
// bei Wenden über die lange Kante steht das Blatt zusätzlich auf dem Kopf
export function render(set) {
  const cells = [[0, 0], [1, 0], [0, 1], [1, 1]].slice(0, { 1: 1, 2: 2, 4: 4 }[+set.mdCards] || 4);
  const halves = set.mdSplit === 'halves', months = set.mdSplit === 'months', svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="297mm" height="210mm">${body}</svg>`;
  const out = [{ title: t('Moodtracker · Vorderseite (A4 quer, A6-Karten)'), svg: svg(cells.map(([cx, cy], i) => card(set, cx * 148.5, cy * 105, `md${i}`, halves && cx === 1, false, months ? i : null)).join('')) }];
  if (set.mdBack && set.mdBack !== 'none') {
    const back = cells.map(([cx, cy], i) => {
      const second = halves && cx === 1;
      // Rückseite gehört zur Vorderseite der Karte an der gespiegelten Stelle
      return card(set, (1 - cx) * 148.5, cy * 105, `mb${i}`, set.mdBack === 'same' ? second : !second, set.mdBack === 'notes', months ? i : null);
    }).join('');
    out.push({ title: t(`Moodtracker · Rückseite (Wenden über die ${set.mdFlip === 'long' ? 'lange' : 'kurze'} Kante)`), svg: svg(set.mdFlip === 'long' ? `<g transform="rotate(180 148.5 105)">${back}</g>` : back) });
  }
  return out;
}
