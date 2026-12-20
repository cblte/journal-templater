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

// Bild: im Browser gehalten (verkleinert, JPEG) und separat von den Einstellungen gespeichert.
// lum = Raster aus relativer Helligkeit (0–1) für die automatische Schriftfarbe.
const img = { src: '', w: 0, h: 0, lum: null, nx: 0, ny: 0 };
const MAXPX = 1800, GRID = 48;
export const hasImage = () => !!img.src;
export const _img = img; // nur für Tests

const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const relLum = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

function grid(el) {
  try {
    const nx = GRID, ny = Math.max(1, Math.round((GRID * img.h) / img.w)), c = Object.assign(document.createElement('canvas'), { width: nx, height: ny });
    const g = c.getContext('2d');
    g.drawImage(el, 0, 0, nx, ny);
    const d = g.getImageData(0, 0, nx, ny).data, lum = new Float32Array(nx * ny);
    for (let i = 0; i < lum.length; i++) lum[i] = 0.2126 * lin(d[i * 4]) + 0.7152 * lin(d[i * 4 + 1]) + 0.0722 * lin(d[i * 4 + 2]);
    Object.assign(img, { lum, nx, ny });
  } catch { img.lum = null; }
}
const decode = (src) => new Promise((ok, no) => Object.assign(new Image(), { src, onload() { ok(this); }, onerror: no }));

// Datei verkleinern (längste Seite ≤ 1800 px), als JPEG merken
export async function setImage(file) {
  const el = await decode(URL.createObjectURL(file)), k = Math.min(1, MAXPX / Math.max(el.naturalWidth, el.naturalHeight));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(el.naturalWidth * k), height: Math.round(el.naturalHeight * k) });
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(el, 0, 0, c.width, c.height);
  Object.assign(img, { src: c.toDataURL('image/jpeg', 0.85), w: c.width, h: c.height });
  grid(c);
  try { localStorage.setItem('jt-cover-img', img.src); } catch { /* zu groß: Bild bleibt nur für diese Sitzung */ }
}
export function clearImage() {
  Object.assign(img, { src: '', lum: null });
  try { localStorage.removeItem('jt-cover-img'); } catch {}
}
export async function loadImage() {
  let src;
  try { src = localStorage.getItem('jt-cover-img'); } catch {}
  if (!src) return;
  const el = await decode(src);
  Object.assign(img, { src, w: el.naturalWidth, h: el.naturalHeight });
  grid(el);
}

// Papier im Hochformat [Breite, Höhe]; Mindestmaß = A5-Blatt
const paper = (s) => {
  const [a, b] = s.paper === 'custom' ? [s.paperW, s.paperH] : PAPER[s.paper];
  return [Math.max(Math.min(a, b), 148.5), Math.max(Math.max(a, b), 210)];
};
// Entwurfsansicht liegt quer; pw = Breite einer Cover-Seite für den Zoom „Seitenbreite"
export const size = (s) => { const [w, h] = paper(s); return { w: h, h: w, pw: PANEL }; };
export const pageCss = (s) => { const [w, h] = paper(s); return `${w}mm ${h}mm`; };

// Doppelseite mittig auf dem (quer gedachten) Papier: Entwurfsmaße und Versatz
function geometry(s) {
  const [PW, PH] = paper(s), DW = PH, DH = PW;
  return { PW, PH, DW, DH, ox: (DW - SPREAD.w) / 2, oy: (DH - SPREAD.h) / 2 };
}
// Fläche des Bildes je Modus [x, y, Breite, Höhe] in Entwurfs-mm (null = kein Bild)
export function imageBox(s) {
  if (!img.src || s.imgMode === 'none') return null;
  const { DW, DH, ox, oy } = geometry(s);
  return { paper: [0, 0, DW, DH], sheet: [ox, oy, SPREAD.w, SPREAD.h], front: [ox + PANEL, oy, PANEL, SPREAD.h], back: [ox, oy, PANEL, SPREAD.h] }[s.imgMode];
}
// Zoom (%), bei dem das ganze Bild in die Fläche passt (100 % = Fläche gefüllt, Rand wird beschnitten)
export function fitZoom(s) {
  const b = imageBox(s);
  if (!b) return 100;
  const a = b[2] / img.w, c = b[3] / img.h;
  return Math.round((100 * Math.min(a, c)) / Math.max(a, c));
}
export const view = { dragging: false }; // beim Ziehen nur den Entwurf neu zeichnen (Druckansicht spart das große Bild)

// Schrift immer s.fg; Hintergrund nur bei „Vollfarbe" (sonst bleibt das Papier unbedruckt, Kartonfarbe nur in der Vorschau)
function colors(s) {
  const [, , main, soft, accent] = MONTHS[+s.month] || MONTHS[0];
  const bg = s.fill === 'full' ? { primary: main, soft, accent, custom: s.bg }[s.tone] : null;
  const carton = { month: soft, white: '#ffffff', kraft: '#cdb892', dark: '#2e2e2e' }[s.carton] || soft;
  return { bg, fg: s.fg, accent: s.fg, carton };
}

// Text mit Zeilenumbruch (Enter oder „|"), Block um (x, y) vertikal zentriert (top: erste Zeile bei y); x% / y% beziehen sich auf die Cover-Seite.
// ctx.fgFor(Rahmen, Wunschfarbe) wählt die lesbare Farbe, ctx.outline(Farbe) liefert die Kontur-Attribute.
function text(t, { x, y, size, align, font, fg, spacing = 1.15, top }, ctx) {
  const lines = String(t || '').split(/\||\n/), lh = size * spacing, fnt = FONT[font] || FONT.futura;
  if (!lines.some((l) => l.trim())) return { svg: '', fg };
  const anchor = { left: 'start', center: 'middle', right: 'end' }[align];
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.56, y0 = y - (top ? 0 : ((lines.length - 1) / 2) * lh) - size * 0.6;
  const x0 = { left: x, center: x - w / 2, right: x - w }[align];
  fg = ctx.fgFor({ x0, x1: x0 + w, y0, y1: y0 + lines.length * lh + size * 0.2 }, fg);
  const esc = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return { fg, svg: lines.map((l, i) => `<text x="${f(x)}" y="${f(y + (i - (top ? 0 : (lines.length - 1) / 2)) * lh + size * 0.35)}" text-anchor="${anchor}" ` +
    `font-family="${fnt[1]}"${fnt[2] ? ' font-style="italic"' : ''} font-size="${size}" fill="${fg}"${ctx.outline(fg)}>${esc(l)}</text>`).join('') };
}

export function render(s) {
  const { PW, PH, DW, DH, ox, oy } = geometry(s); // Entwurf: quer, Doppelseite mittig auf dem Papier
  const { bg, fg, accent, carton } = colors(s);
  const px = (side) => ox + (side === 'front' ? PANEL : 0); // linke Kante der Cover-Seite
  const at = (side, xp, yp) => [px(side) + (xp / 100) * PANEL, oy + (yp / 100) * SPREAD.h];

  const [tx, ty] = at('front', s.titleX, s.titleY), [sx, sy] = at('front', s.subX, s.subY);
  const [fx, fy] = at('front', s.freeX, s.freeY), [bx, by] = at('back', s.backX, s.backY);
  const [cx0, cy0] = at(s.creditSide === 'back' ? 'back' : 'front', s.creditX, s.creditY);
  const ruleW = 18, anchorX = { left: 0, center: -ruleW / 2, right: -ruleW }[s.titleAlign];
  const lines = String(s.title || '').split(/\||\n/).length, ry = ty + ((lines - 1) / 2) * s.titleSize * 1.15 + s.titleSize * 0.75;
  // Bildfläche je nach Modus und Platzierung (Zoom, Verschiebung in % der Fläche)
  const box = imageBox(s);
  let place = null;
  if (box) {
    const [bx0, by0, bw, bh] = box, sc = Math.max(bw / img.w, bh / img.h) * (s.imgZoom / 100), iw = img.w * sc, ih = img.h * sc;
    place = { x: bx0 + (bw - iw) / 2 + (s.imgX / 100) * bw, y: by0 + (bh - ih) / 2 + (s.imgY / 100) * bh, w: iw, h: ih };
  }
  // Helligkeit unter einem Punkt: Bild (inkl. Abdunkeln/Aufhellen), sonst Papier bzw. Hintergrundfarbe
  const base = relLum(bg || carton), dim = s.imgDim / 100;
  const lumAt = (x, y) => {
    if (box && img.lum && x >= box[0] && x <= box[0] + box[2] && y >= box[1] && y <= box[1] + box[3]) {
      const u = (x - place.x) / place.w, v = (y - place.y) / place.h;
      if (u >= 0 && u < 1 && v >= 0 && v < 1) {
        const l = img.lum[Math.floor(v * img.ny) * img.nx + Math.floor(u * img.nx)];
        return dim > 0 ? l * (1 - dim) : l + (1 - l) * -dim;
      }
    }
    return base;
  };
  const [light, dark] = [(MONTHS[+s.month] || MONTHS[0])[5], (MONTHS[+s.month] || MONTHS[0])[6]];
  const ctx = {
    // Wunschfarbe behalten, wenn sie auf dem Untergrund lesbar ist (Kontrast ≥ 3), sonst hell oder dunkel
    fgFor({ x0, x1, y0, y1 }, want) {
      if (!s.textAuto) return want;
      let sum = 0, n = 0;
      for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++, n++) sum += lumAt(x0 + ((x1 - x0) * i) / 5, y0 + ((y1 - y0) * k) / 3);
      const L = sum / n;
      return ratio(relLum(want), L) >= 3 ? want : ratio(relLum(light), L) > ratio(relLum(dark), L) ? light : dark;
    },
    // Kontur um die Schrift (Rahmen): hell, dunkel oder automatisch die Gegenfarbe
    outline(c) {
      if (s.textOutline === 'none') return '';
      const oc = s.textOutline === 'light' ? '#ffffff' : s.textOutline === 'dark' ? '#1e1e1e' : relLum(c) > 0.35 ? '#1e1e1e' : '#ffffff';
      return ` stroke="${oc}" stroke-width="${f(s.outlineW * 2)}" stroke-linejoin="round" paint-order="stroke"`;
    },
  };
  const T = (str, o) => text(str, { fg, ...o }, ctx);
  const title = T(s.title, { x: tx, y: ty, size: s.titleSize, align: s.titleAlign, font: s.titleFont });
  const art =
    title.svg +
    (s.rule ? `<path d="M${f(tx + anchorX)} ${f(ry)}h${ruleW}" stroke="${title.fg}" stroke-width="0.6"/>` : '') +
    T(s.sub, { x: sx, y: sy, size: s.subSize, align: s.titleAlign, font: s.subFont }).svg +
    T(s.freeText, { x: fx, y: fy, size: s.freeSize, align: s.freeAlign, font: s.freeFont, spacing: 1.45, top: 1 }).svg +
    T(s.backText, { x: bx, y: by, size: s.backSize, align: s.backAlign, font: s.backFont, spacing: 1.45, top: 1 }).svg +
    (s.creditSide === 'none' ? '' : T(s.credit, { x: cx0, y: cy0, size: s.creditSize, align: 'center', font: s.creditFont }).svg);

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

  const photo = place
    ? `<clipPath id="cv-clip"><rect x="${f(box[0])}" y="${f(box[1])}" width="${f(box[2])}" height="${f(box[3])}"/></clipPath><g clip-path="url(#cv-clip)">` +
      `<image href="${img.src}" x="${f(place.x)}" y="${f(place.y)}" width="${f(place.w)}" height="${f(place.h)}" preserveAspectRatio="none"/>` +
      (dim ? `<rect x="${f(box[0])}" y="${f(box[1])}" width="${f(box[2])}" height="${f(box[3])}" fill="${dim > 0 ? '#000' : '#fff'}" fill-opacity="${f(Math.abs(dim))}"/>` : '') + '</g>'
    : '';
  const body = `${bg ? `<rect width="${f(DW)}" height="${f(DH)}" fill="${bg}"/>` : ''}${photo}${art}${staples}${mark(crop)}${mark(fold, ' stroke-dasharray="1 1"')}`;
  const svg = (cls, w, h, inner, view = `0 0 ${f(w)} ${f(h)}`) => `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${f(w)}mm" height="${f(h)}mm">${inner}</svg>`;
  return [{
    title: `Cover · Entwurf (Rückseite links, Vorderseite rechts) · Papier ${PW} × ${PH} mm`,
    // Bildschirm: aufrechter Entwurf; Druck: um 90° gedrehtes Hochformat
    svg: svg('cover-design' + (place ? ' movable' : ''), DW, DH, (bg ? '' : `<rect width="${f(DW)}" height="${f(DH)}" fill="${carton}"/>`) + body + tint + guides) + (view.dragging ? '' : svg('cover-print', PW, PH, `<g transform="translate(${f(PW)},0) rotate(90)">${body.replace(/cv-clip/g, 'cv-clip-p')}</g>`)),
  }];
}
