// Cover für das A6-Heft: ein A5-Blatt (148,5 × 210), mittig gefaltet. Entworfen wird die aufrechte Doppelseite
// 210 × 148,5 (links Rückseite, rechts Vorderseite, Rücken in der Mitte) auf einem größeren Papier mit Beschnitt;
// gedruckt wird sie um 90° gedreht auf das Hochformat-Papier (wie die Innenseiten: Seitenoberkante zeigt nach rechts).
import { MONTHS } from './months.js';

const SPREAD = { w: 210, h: 148.5 }, PANEL = SPREAD.w / 2;
const PAPER = { a4: [210, 297], a5: [148.5, 210] };
// Schriften (lokal installiert, Standard Futura): Schlüssel → [Name im Menü, CSS-Familie, kursiv]
const FONT = {
  futura: ['Futura', "Futura, 'Century Gothic', 'Trebuchet MS', sans-serif"],
  avenir: ['Avenir Next', "'Avenir Next', Avenir, 'Segoe UI', sans-serif"],
  gill: ['Gill Sans', "'Gill Sans', 'Gill Sans MT', Calibri, sans-serif"],
  optima: ['Optima', "Optima, Candara, 'Segoe UI', sans-serif"],
  serif: ['Georgia kursiv', "Georgia, 'Times New Roman', serif", 1],
  georgia: ['Georgia', "Georgia, 'Times New Roman', serif"],
  baskerville: ['Baskerville', "Baskerville, 'Baskerville Old Face', Georgia, serif"],
  didot: ['Didot', "Didot, 'Bodoni MT', Georgia, serif"],
  typewriter: ['Schreibmaschine', "'American Typewriter', 'Courier New', monospace"],
  hand: ['Handschrift', "'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive"],
};
export const FONTS = Object.fromEntries(Object.entries(FONT).map(([k, [name]]) => [k, name]));
const f = (n) => +n.toFixed(3);

// Papier im Hochformat [Breite, Höhe]; Mindestmaß = A5-Blatt
const paper = (s) => {
  const [a, b] = s.paper === 'custom' ? [s.paperW, s.paperH] : PAPER[s.paper];
  return [Math.max(Math.min(a, b), 148.5), Math.max(Math.max(a, b), 210)];
};
// Entwurfsansicht liegt quer; pw = Breite einer Cover-Seite für den Zoom „Seitenbreite"
export const size = (s) => { const [w, h] = paper(s); return { w: h, h: w, pw: PANEL }; };
export const pageCss = (s) => { const [w, h] = paper(s); return `${w}mm ${h}mm`; };

// Schrift immer s.fg; Hintergrund nur bei „Vollfarbe" (sonst bleibt das Papier unbedruckt, Kartonfarbe nur in der Vorschau)
function colors(s) {
  const [, , main, soft, accent] = MONTHS[+s.month] || MONTHS[0];
  const bg = s.fill === 'full' ? { primary: main, soft, accent, custom: s.bg }[s.tone] : null;
  const carton = { month: soft, white: '#ffffff', kraft: '#cdb892', dark: '#2e2e2e' }[s.carton] || soft;
  return { bg, fg: s.fg, accent: s.fg, carton };
}

// Text mit Zeilenumbruch (Enter oder „|"), Block um (x, y) vertikal zentriert (top: erste Zeile bei y); x% / y% beziehen sich auf die Cover-Seite
function text(t, { x, y, size, align, font, fg, spacing = 1.15, top }) {
  const lines = String(t || '').split(/\||\n/), lh = size * spacing, fnt = FONT[font] || FONT.futura;
  const anchor = { left: 'start', center: 'middle', right: 'end' }[align];
  const esc = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return lines.map((l, i) => `<text x="${f(x)}" y="${f(y + (i - (top ? 0 : (lines.length - 1) / 2)) * lh + size * 0.35)}" text-anchor="${anchor}" ` +
    `font-family="${fnt[1]}"${fnt[2] ? ' font-style="italic"' : ''} font-size="${size}" fill="${fg}">${esc(l)}</text>`).join('');
}

export function render(s) {
  const [PW, PH] = paper(s), DW = PH, DH = PW; // Entwurf: quer
  const ox = (DW - SPREAD.w) / 2, oy = (DH - SPREAD.h) / 2; // Doppelseite mittig auf dem Papier
  const { bg, fg, accent, carton } = colors(s);
  const px = (side) => ox + (side === 'front' ? PANEL : 0); // linke Kante der Cover-Seite
  const at = (side, xp, yp) => [px(side) + (xp / 100) * PANEL, oy + (yp / 100) * SPREAD.h];

  const [tx, ty] = at('front', s.titleX, s.titleY), [sx, sy] = at('front', s.subX, s.subY);
  const [fx, fy] = at('front', s.freeX, s.freeY), [bx, by] = at('back', s.backX, s.backY);
  const [cx0, cy0] = at(s.creditSide === 'back' ? 'back' : 'front', s.creditX, s.creditY);
  const ruleW = 18, anchorX = { left: 0, center: -ruleW / 2, right: -ruleW }[s.titleAlign];
  const lines = String(s.title || '').split(/\||\n/).length, ry = ty + ((lines - 1) / 2) * s.titleSize * 1.15 + s.titleSize * 0.75;
  const art =
    text(s.title, { x: tx, y: ty, size: s.titleSize, align: s.titleAlign, font: s.titleFont, fg }) +
    (s.rule ? `<path d="M${f(tx + anchorX)} ${f(ry)}h${ruleW}" stroke="${accent}" stroke-width="0.6"/>` : '') +
    text(s.sub, { x: sx, y: sy, size: s.subSize, align: s.titleAlign, font: s.subFont, fg }) +
    text(s.freeText, { x: fx, y: fy, size: s.freeSize, align: s.freeAlign, font: s.freeFont, fg, spacing: 1.45, top: 1 }) +
    text(s.backText, { x: bx, y: by, size: s.backSize, align: s.backAlign, font: s.backFont, fg, spacing: 1.45, top: 1 }) +
    (s.creditSide === 'none' ? '' : text(s.credit, { x: cx0, y: cy0, size: s.creditSize, align: 'center', font: s.creditFont, fg }));

  // Marken (Schnitt-, Falz-, Tackerpunkte): doppelt gezeichnet (weiß unter dunkel), damit sie auf jeder Farbe lesbar sind
  const gap = 1.5, room = (m) => Math.min(5, m - gap - 0.5);
  const lx = room(ox), ly = room(oy), x0 = ox, x1 = ox + SPREAD.w, y0 = oy, y1 = oy + SPREAD.h, cx = ox + PANEL;
  let crop = '';
  if (s.cMarks) {
    if (lx >= 1) for (const [x, dir] of [[x0, -1], [x1, 1]]) for (const y of [y0, y1]) crop += `M${f(x + dir * gap)} ${f(y)}h${f(dir * lx)}`;
    if (ly >= 1) for (const y of [[y0, -1], [y1, 1]]) for (const x of [x0, x1]) crop += `M${f(x)} ${f(y[0] + y[1] * gap)}v${f(y[1] * ly)}`;
  }
  // Falzmarken (gestrichelt) am Rücken: im Beschnitt, bei knappem Papier innen am Rand
  let fold = '';
  if (s.cMarks) {
    const out = ly >= 1;
    fold = out ? `M${f(cx)} ${f(y0 - gap)}v${-ly}M${f(cx)} ${f(y1 + gap)}v${ly}` : `M${f(cx)} ${f(y0 + 3)}v5M${f(cx)} ${f(y1 - 8)}v5`;
  }
  const mark = (d, dash = '') => d ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="0.7"${dash}/><path d="${d}" fill="none" stroke="#444" stroke-width="0.25"${dash}/>` : '';
  const staples = s.staples
    ? [s.stapleInset, SPREAD.h - s.stapleInset].map((d) => `<circle cx="${f(cx)}" cy="${f(oy + d)}" r="0.45" fill="#c8c8c8"/>`).join('')
    : '';

  // Vorschau-Hilfen (class guides: nie im Druck): Beschnitt abgedunkelt, Hilfslinien
  const tint = s.tints
    ? `<path class="guides" fill-rule="evenodd" fill="#000" fill-opacity="0.14" d="M0 0H${f(DW)}V${f(DH)}H0ZM${f(x0)} ${f(y0)}V${f(y1)}H${f(x1)}V${f(y0)}Z"/>` : '';
  const guides = s.guides
    ? `<g class="guides" fill="none" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1"><path d="M${f(cx)} ${f(y0)}V${f(y1)}"/>` +
      `<rect x="${f(x0 + 5)}" y="${f(y0 + 5)}" width="${f(SPREAD.w - 10)}" height="${f(SPREAD.h - 10)}"/>` +
      `<rect x="${f(x0)}" y="${f(y0)}" width="${SPREAD.w}" height="${SPREAD.h}"/></g>` : '';

  const body = `${bg ? `<rect width="${f(DW)}" height="${f(DH)}" fill="${bg}"/>` : ''}${art}${staples}${mark(crop)}${mark(fold, ' stroke-dasharray="1 1"')}`;
  const svg = (cls, w, h, inner, view = `0 0 ${f(w)} ${f(h)}`) => `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${f(w)}mm" height="${f(h)}mm">${inner}</svg>`;
  return [{
    title: `Cover · Entwurf (Rückseite links, Vorderseite rechts) · Papier ${PW} × ${PH} mm`,
    // Bildschirm: aufrechter Entwurf; Druck: um 90° gedrehtes Hochformat
    svg: svg('cover-design', DW, DH, (bg ? '' : `<rect width="${f(DW)}" height="${f(DH)}" fill="${carton}"/>`) + body + tint + guides) + svg('cover-print', PW, PH, `<g transform="translate(${f(PW)},0) rotate(90)">${body}</g>`),
  }];
}
