// Einzelseiten-Vorlagen (DIN A5 hoch, 6-Loch-Ringordner). Maße in mm, Texte deutsch.
import { grid, pattern, page } from '../../js/page.js';

export const W = 148.5, H = 210;
// Lochmitten von oben (A5-Raster 19–19–70–19–19 mm, mittig)
export const HOLES = [32, 51, 70, 140, 159, 178];

const F = "Futura, 'Century Gothic', 'Avenir Next', sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const INK = '#333', LINE = '#bdbdbd', SOFT = '#d0d0d0', MINT = '#dce8e3';
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const f = (n) => +n.toFixed(2);
let uid = 0;
const pid = () => `e${uid++}`;

const text = (x, y, s, { size = 3, anchor = 'start', fill = INK, family = F, italic, bold, ls } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-family="${family}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="central"` +
  `${italic ? ' font-style="italic"' : ''}${bold ? ' font-weight="bold"' : ''}${ls ? ` letter-spacing="${ls}"` : ''}>${s}</text>`;
const line = (x1, y1, x2, y2, { c = LINE, w = 0.25, dash } = {}) =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const rect = (x, y, w, h, { fill = 'none', op = 1, stroke = 'none', sw = 0.25, rx = 0 } = {}) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-width="${sw}"/>`;
// Rasterfläche (Muster aus den Einstellungen, optional überschrieben)
const fill = (set, area, over = {}) => {
  const s = { ...set, ...over };
  return pattern(pid(), s, grid(area, s.gap), 0);
};

// Titel rechts, optional Beschriftung mit Linie links, darunter doppelte Haarlinie
function head({ L, R, T }, title, label) {
  let s = text(R, T + 6, title, { size: 7.5, anchor: 'end', family: SERIF, italic: true });
  if (label) s += text(L, T + 6, label, { size: 2.6, ls: 0.4 }) + line(L + label.length * 2.4 + 3, T + 8, L + 46, T + 8, { c: INK, w: 0.3 });
  return s + line(L, T + 12.5, R, T + 12.5, { c: SOFT }) + line(L, T + 13.3, R, T + 13.3, { c: SOFT });
}
const chipHead = (x, y, w, h, num, name, color, op = 0.25, chipW = 10) =>
  rect(x, y, chipW, h, { fill: color }) + rect(x + chipW, y, w - chipW, h, { fill: color, op }) +
  text(x + chipW / 2, y + h / 2, num, { size: 2.8, anchor: 'middle', fill: '#fff', family: SERIF, bold: true }) +
  text(x + chipW + (w - chipW) / 2, y + h / 2, name.toUpperCase(), { size: 2.5, anchor: 'middle', ls: 0.6 });

function goals(set, b) {
  const { L, R, T, cw } = b;
  const y0 = T + 19, hy = y0 + 11, bx = L + cw * 0.4, bw = cw * 0.42, cell = bw / 10;
  let s = head(b, 'Jahresziele') + text(L, y0, 'MANTRA DES JAHRES', { size: 2.6, ls: 0.4 }) + line(L + 38, y0 + 2, R, y0 + 2, { c: INK, w: 0.3 });
  s += text(L, hy, 'ZIEL', { size: 2.6, ls: 0.4 }) + text(bx, hy, 'BEGONNEN', { size: 1.9, ls: 0.1 }) +
    text(bx + bw / 2, hy, 'IN ARBEIT', { size: 1.9, anchor: 'middle', ls: 0.1 }) + text(bx + bw, hy, 'ERLEDIGT', { size: 1.9, anchor: 'end', ls: 0.1 }) +
    text(R, hy, 'FRIST', { size: 2.6, anchor: 'end', ls: 0.4 });
  const pitch = 13, gap = 6;
  for (let i = 0; i < 10; i++) {
    const y = hy + 4 + i * pitch + gap * (i >= 3) + gap * (i >= 6);
    s += text(L, y + pitch - 3.2, `${i + 1}.`, { size: 3.4 }) + line(L, y + pitch, R, y + pitch, { c: SOFT, w: 0.3 }) +
      rect(bx, y + pitch - 8, bw, 4.6, { stroke: LINE });
    for (let c = 1; c < 10; c++) s += line(bx + c * cell, y + pitch - 8, bx + c * cell, y + pitch - 3.4, { c: SOFT });
  }
  return s;
}

function future(set, b) {
  const { L, T, B, cw } = b;
  const y0 = T + 18, gx = 5, gy = 5, bw = (cw - gx) / 2, bh = (B - y0 - 2 * gy) / 3, n = 7, rh = (bh - 7) / n;
  let s = head(b, 'Zukunftslog', 'JAHR');
  for (let i = 0; i < 6; i++) {
    const x = L + (i % 2) * (bw + gx), y = y0 + Math.floor(i / 2) * (bh + gy), m = (set.half - 1) * 6 + i;
    s += rect(x, y, bw, bh, { stroke: LINE }) + chipHead(x, y, bw, 7, String(m + 1).padStart(2, '0'), MONTHS[m], set.accent) +
      line(x + 10, y + 7, x + 10, y + bh, { c: SOFT, dash: '1 0.8' });
    for (let r = 1; r < n; r++) s += line(x, y + 7 + r * rh, x + bw, y + 7 + r * rh, { c: SOFT, dash: '1 0.8' });
  }
  return s;
}

function week(set, b) {
  const { L, T, B, cw } = b;
  const y0 = T + 18, y1 = y0 + 13, gx = 5, gy = 4, bw = (cw - gx) / 2, bh = (B - y1 - 3 * gy) / 4, n = Math.floor((bh - 6) / 6), rh = (bh - 6) / n;
  let s = head(b, 'Wochenlog', 'JAHR');
  MONTHS.forEach((m, i) => { s += rect(L + (i * cw) / 12, y0, cw / 12, 5, { stroke: LINE }) + text(L + ((i + 0.5) * cw) / 12, y0 + 2.5, m.slice(0, 3).toUpperCase(), { size: 2, anchor: 'middle', ls: 0.3 }); });
  for (let d = 1; d <= 31; d++) s += text(L + ((d - 0.5) * cw) / 31, y0 + 8.5, d, { size: 2.1, anchor: 'middle', fill: '#777' });
  for (let i = 0; i < 8; i++) {
    const x = L + (i % 2) * (bw + gx), y = y1 + Math.floor(i / 2) * (bh + gy);
    s += rect(x, y, bw, bh, { stroke: LINE });
    if (i === 7) { s += fill(set, { x: x + 2, y: y + 2, w: bw - 4, h: bh - 4 }, { type: 'dots', gap: 5 }); continue; }
    s += chipHead(x, y, bw, 6, '', DAYS[i], set.accent, 0.22);
    for (let r = 0; r < n; r++) {
      const yy = y + 6 + r * rh;
      if (r % 2) s += rect(x, yy, bw, rh, { fill: '#000', op: 0.05 });
      s += rect(x + 2, yy + (rh - 2.6) / 2, 2.6, 2.6, { stroke: LINE });
    }
  }
  return s;
}

function habits(set, b) {
  const { L, R, T, cw } = b;
  const y0 = T + 19, hh = 14, rh = 4.8, dw = 9, cols = 8, colW = (cw - dw) / cols, by = y0 + hh;
  let s = head(b, 'Gewohnheiten', 'MONAT') + rect(L, y0, cw, hh, { stroke: LINE }) + text(L + dw / 2, y0 + hh / 2, 'Tag', { size: 2.2, anchor: 'middle', fill: '#777' });
  for (let d = 0; d < 31; d++) {
    const y = by + d * rh;
    if (d % 2 === 0) s += rect(L, y, cw, rh, { fill: '#000', op: 0.05 });
    s += text(L + dw / 2, y + rh / 2, d + 1, { size: 2.4, anchor: 'middle' });
    for (let c = 0; c < cols; c++) s += `<circle cx="${f(L + dw + (c + 0.5) * colW)}" cy="${f(y + rh / 2)}" r="1.7" fill="none" stroke="#c8c8c8" stroke-width="0.25" stroke-dasharray="0.4 0.4"/>`;
  }
  s += rect(L, by, cw, 31 * rh, { stroke: LINE });
  for (let c = 0; c <= cols; c++) s += line(L + dw + c * colW, y0, L + dw + c * colW, by + 31 * rh);
  return s + line(R, y0, R, by + 31 * rh);
}

// Kleine Symbole (4 × 4 mm) für die Journal-Abschnitte
const ICONS = {
  waves: '<path d="M0 1q1-1 2 0t2 0M0 3q1-1 2 0t2 0" fill="none" stroke="#333" stroke-width=".45"/>',
  flag: '<path d="M.8 0V4M.8 .2H4L3 1.3L4 2.4H.8Z" fill="#333" stroke="#333" stroke-width=".3"/>',
  heart: '<path d="M2 3.8L.4 2.2A1.1 1.1 0 0 1 2 .6A1.1 1.1 0 0 1 3.6 2.2Z" fill="#333"/>',
  sprout: '<path d="M2 4V2M2 2Q.5 2 .3 .5Q1.9 .5 2 2Q2.1 .5 3.7 .5Q3.5 2 2 2Z" fill="#333" stroke="#333" stroke-width=".3"/>',
  target: '<circle cx="2" cy="2" r="1.8" fill="none" stroke="#333" stroke-width=".4"/><circle cx="2" cy="2" r="1" fill="none" stroke="#333" stroke-width=".4"/><circle cx="2" cy="2" r=".4" fill="#333"/>',
};

function journal(set, b) {
  const { L, T, cw } = b;
  const parts = [['Steinchen', 'waves', 34], ['Wahrheit', 'flag', 28], ['Gebet', 'heart', 28], ['Dankbarkeit', 'sprout', 28], ['Veränderung', 'target', 32]];
  let s = head(b, 'Tagesjournal', 'DATUM'), y = T + 18;
  for (const [name, icon, h] of parts) {
    s += `<g transform="translate(${L} ${f(y)})">${ICONS[icon]}</g>` + text(L + 6, y + 2.2, name.toUpperCase(), { size: 2.8, ls: 0.6 }) +
      fill(set, { x: L, y: y + 6, w: cw, h: h - 6 });
    y += h + 3;
  }
  return s;
}

function wheel(set, b) {
  const { L, R, T, B, cw } = b;
  const cx = L + cw / 2, cy = T + 18 + (B - T - 18) / 2 - 8, r = 38;
  const q = [['GESUNDHEIT', '#8fb59c', `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 0 0 ${cx - r} ${cy}Z`, L, T + 20, 'start'],
    ['BEZIEHUNGEN', '#e9a9a3', `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`, R, T + 20, 'end'],
    ['WOHLSTAND', '#e5bd78', `M${cx} ${cy}L${cx} ${cy + r}A${r} ${r} 0 0 1 ${cx - r} ${cy}Z`, L, B - 32, 'start'],
    ['WACHSTUM', '#8fb4d0', `M${cx} ${cy}L${cx + r} ${cy}A${r} ${r} 0 0 1 ${cx} ${cy + r}Z`, R, B - 32, 'end']];
  let s = head(b, 'Lebensrad');
  for (const [name, c, path, x, y, anchor] of q) {
    s += `<path d="${path}" fill="${c}" fill-opacity="0.35"/>` + rect(anchor === 'start' ? x : x - 28, y, 28, 5.5, { fill: c }) +
      text(anchor === 'start' ? x + 14 : x - 14, y + 2.75, name, { size: 2.4, anchor: 'middle', fill: '#fff', ls: 0.5 });
  }
  for (let i = 1; i <= 5; i++) s += `<circle cx="${cx}" cy="${cy}" r="${f((r * i) / 5)}" fill="none" stroke="#aaa" stroke-width="0.25"/>`;
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6, m = a + Math.PI / 12, sn = Math.sin(m), cs = Math.cos(m);
    const bx = cx + (r + 6) * sn, by = cy - (r + 6) * cs, dir = sn > 0 ? 1 : -1;
    s += line(cx, cy, cx + r * Math.sin(a), cy - r * Math.cos(a), { c: '#aaa' }) + `<circle cx="${f(bx)}" cy="${f(by)}" r="3" fill="#fff" stroke="${LINE}" stroke-width="0.3"/>` +
      line(bx + dir * 3.4, by + 2.5, bx + dir * 20, by + 2.5, { c: SOFT, w: 0.3 });
  }
  for (let i = 1; i <= 5; i++) s += `<circle cx="${cx}" cy="${f(cy - (r * i) / 5)}" r="2.2" fill="#5bbcc4"/>` + text(cx, cy - (r * i) / 5, i, { size: 2.2, anchor: 'middle', fill: '#fff', bold: true });
  return s + text(R - 40, B - 3, 'DATUM', { size: 2.6, ls: 0.4 }) + line(R - 28, B - 1.4, R, B - 1.4, { c: INK, w: 0.3 });
}

function highlights(set, b) {
  const { L, T, B, cw } = b;
  const y0 = T + 18, gx = 4, w = (cw - 2 * gx) / 3, qh = 24, bottom = B - qh - 6;
  let s = head(b, 'Monatshighlights', 'JAHR');
  for (let i = 0; i < 3; i++) {
    const x = L + i * (w + gx), m = (set.quarter - 1) * 3 + i;
    s += rect(x, y0, 9, 7, { fill: '#1f1f1f' }) + rect(x + 9, y0, w - 9, 7, { fill: '#98989b' }) +
      text(x + 4.5, y0 + 3.5, String(m + 1).padStart(2, '0'), { size: 2.8, anchor: 'middle', fill: '#fff', family: SERIF, bold: true }) +
      text(x + 9 + (w - 9) / 2, y0 + 3.5, MONTHS[m].toUpperCase(), { size: 2.2, anchor: 'middle', fill: '#fff', ls: 0.5 }) +
      rect(x, y0 + 7, w, bottom - y0 - 7, { fill: MINT, stroke: '#a9b8b2' });
    for (let y = y0 + 14; y < bottom - 3; y += 7) s += line(x, y, x + w, y, { c: '#a9b8b2', dash: '1 0.8' });
  }
  s += rect(L, B - qh, cw, qh, { fill: MINT, stroke: '#a9b8b2' }) + rect(L, B - qh, 12, 7, { fill: '#7fa892' }) +
    text(L + 6, B - qh + 3.5, `Q${set.quarter}`, { size: 2.8, anchor: 'middle', fill: '#fff', family: SERIF, bold: true });
  for (const y of [B - qh + 14, B - qh + 21]) s += line(L + 12, y, L + cw, y, { c: '#a9b8b2', dash: '1 0.8' });
  return s;
}

// Rasterseite nach den Muster-Einstellungen (gleiche Engine wie die Heft-Seiten)
function notes(set, b) {
  const s = { ...set, numH: 'none', headRows: 0, mt: set.mt + 10, mb: set.mb, mi: set.ml, mo: set.mr };
  return text(b.R, b.T + 4, 'DATUM', { size: 2.6, anchor: 'end', ls: 0.4 }) + line(b.R - 40, b.T + 6.5, b.R - 14, b.T + 6.5, { c: INK, w: 0.3 }) +
    page({ id: pid(), label: '', side: 'R', w: W, h: H }, s);
}

function sayings(set, b) {
  const { L, T, B, cw } = b;
  const y0 = T + 19;
  return head(b, 'Leitsätze') +
    `<rect x="${f(L)}" y="${f(y0)}" width="${f(cw)}" height="${f(B - y0 - 6)}" rx="3" fill="none" stroke="#999" stroke-width="0.6" stroke-dasharray="0.1 1" stroke-linecap="round"/>` +
    fill(set, { x: L + 3, y: y0 + 3, w: cw - 6, h: B - y0 - 12 });
}

export const TEMPLATES = [
  { id: 'goals', label: 'Jahresziele', draw: goals },
  { id: 'future', label: 'Zukunftslog', draw: future },
  { id: 'week', label: 'Wochenlog', draw: week },
  { id: 'habits', label: 'Gewohnheiten', draw: habits },
  { id: 'journal', label: 'Tagesjournal', draw: journal },
  { id: 'wheel', label: 'Lebensrad', draw: wheel },
  { id: 'highlights', label: 'Highlights', draw: highlights },
  { id: 'notes', label: 'Notizen', draw: notes },
  { id: 'sayings', label: 'Leitsätze', draw: sayings },
];

// Eine fertige Seite als SVG inkl. Lochmarken (gedruckt) und Hilfslinien (nur Vorschau)
export function renderPage(tpl, set) {
  const b = { L: set.ml, R: W - set.mr, T: set.mt, B: H - set.mb, cw: W - set.ml - set.mr };
  const holes = HOLES.map((y) => `<circle cx="${set.holeX}" cy="${y}" r="2.5"/>`).join('');
  const marks = set.holes ? `<g fill="none" stroke="#dcdcdc" stroke-width="0.2">${holes}</g>` : '';
  const guides = set.guides
    ? `<g class="guides" fill="none" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1">${holes}` +
      `<rect x="${b.L}" y="${b.T}" width="${f(b.cw)}" height="${f(b.B - b.T)}"/></g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm">${tpl.draw(set, b)}${marks}${guides}</svg>`;
}
