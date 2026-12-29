// Cover für das A6-Heft (ein A5-Blatt 148,5 × 210, mittig gefaltet) oder das A5-Heft (ein A4-Blatt 210 × 297). Entworfen wird die aufrechte Doppelseite
// 210 × 148,5 bzw. 297 × 210 (links Rückseite, rechts Vorderseite, Rücken in der Mitte), beim A6-Heft auf einem größeren Papier mit Beschnitt;
// gedruckt wird sie um 90° gedreht auf das Hochformat-Papier (wie die Innenseiten: Seitenoberkante zeigt nach rechts).
import { MONTHS } from './months.js';
import { t, DEC } from './i18n.js';

// Doppelseite je Heftformat; SPREAD/PANEL folgen der Einstellung (gesetzt in paper(), das jede Geometrie zuerst aufruft)
const SPREADS = { a6: { w: 210, h: 148.5 }, a5: { w: 297, h: 210 } };
let SPREAD = SPREADS.a6, PANEL = SPREAD.w / 2;
const PAPER = { a4: [210, 297], a5: [148.5, 210] };
// Schriften (lokal installiert, Standard Futura): Schlüssel → [Name im Menü, CSS-Familie, kursiv]
import { FONT, FONTS } from './fonts.js';
export { FONTS };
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

// Papier im Hochformat [Breite, Höhe]; Mindestmaß = gefaltetes Blatt des Hefts (A5-Heft: A4, randlos)
const paper = (s) => {
  SPREAD = SPREADS[s.coverFmt] || SPREADS.a6;
  PANEL = SPREAD.w / 2;
  const [a, b] = s.paper === 'custom' ? [s.paperW, s.paperH] : PAPER[s.paper];
  return [Math.max(Math.min(a, b), SPREAD.h), Math.max(Math.max(a, b), SPREAD.w)];
};
// Entwurfsansicht liegt quer; pw = Breite einer Cover-Seite für den Zoom „Seitenbreite"
export const size = (s) => { const [w, h] = paper(s); return { w: h, h: w, pw: PANEL }; };
export const pageCss = (s) => { const [w, h] = paper(s); return `${w}mm ${h}mm`; };

// Doppelseite mittig auf dem (quer gedachten) Papier: Entwurfsmaße und Versatz
function geometry(s) {
  const [PW, PH] = paper(s), DW = PH, DH = PW;
  return { PW, PH, DW, DH, ox: (DW - SPREAD.w) / 2, oy: (DH - SPREAD.h) / 2 };
}
// Ziehbare Texte: Positionsfelder (in % der Seite) und Seitenfläche [x, y, Breite, Höhe] in Entwurfs-mm
export function dragInfo(s, k) {
  const { ox, oy } = geometry(s), front = [ox + PANEL, oy, PANEL, SPREAD.h], back = [ox, oy, PANEL, SPREAD.h];
  const [xk, yk, panel] = {
    title: ['titleX', 'titleY', front], sub: ['subX', 'subY', front], free: ['freeX', 'freeY', front], back: ['backX', 'backY', back], stats: ['statsX', 'statsY', { front, inL: back, inR: front }[s.statsSide] || back],
    credit: ['creditX', 'creditY', s.creditSide === 'back' ? back : front], inL: ['inLX', 'inLY', back], inR: ['inRX', 'inRY', front],
  }[k] || [];
  return xk ? { xk, yk, panel, inside: k.startsWith('in') || (k === 'stats' && s.statsSide.startsWith('in')) } : null;
}
// Fläche des Bildes je Modus [x, y, Breite, Höhe] in Entwurfs-mm (null = kein Bild)
export function imageBox(s) {
  if (!img.src || s.imgMode === 'none') return null;
  const { DW, DH, ox, oy } = geometry(s);
  return { paper: [0, 0, DW, DH], sheet: [ox, oy, SPREAD.w, SPREAD.h], front: [ox + PANEL, oy, PANEL, SPREAD.h], back: [ox, oy, PANEL, SPREAD.h] }[s.imgMode];
}
// Lage des Bildes [x, y, Breite, Höhe] in Entwurfs-mm (null = kein Bild), für das Einrasten beim Ziehen
export function imageRect(s) {
  const box = imageBox(s);
  if (!box || !img.w) return null;
  const [bx0, by0, bw, bh] = box, sc = Math.max(bw / img.w, bh / img.h) * (s.imgZoom / 100), iw = img.w * sc, ih = img.h * sc;
  return [bx0 + (bw - iw) / 2 + (s.imgX / 100) * bw, by0 + (bh - ih) / 2 + (s.imgY / 100) * bh, iw, ih];
}
// Zoom (%), bei dem das ganze Bild in die Fläche passt (100 % = Fläche gefüllt, Rand wird beschnitten)
export function fitZoom(s) {
  const b = imageBox(s);
  if (!b) return 100;
  const a = b[2] / img.w, c = b[3] / img.h;
  return Math.round((100 * Math.min(a, c)) / Math.max(a, c));
}
export const view = { dragging: false, snap: null }; // snap: {x, y, inside} Einrast-Linien beim Ziehen
 // beim Ziehen nur den Entwurf neu zeichnen (Druckansicht spart das große Bild)

// Schrift immer s.fg; Hintergrund nur bei „Vollfarbe" (sonst bleibt das Papier unbedruckt, Kartonfarbe nur in der Vorschau)
function colors(s) {
  const [, , main, soft, accent] = MONTHS[+s.month] || MONTHS[0];
  const bg = s.fill === 'full' ? { primary: main, soft, accent, custom: s.bg }[s.tone] : null;
  const carton = { month: soft, white: '#ffffff', kraft: '#cdb892', dark: '#2e2e2e' }[s.carton] || soft;
  return { bg, fg: s.fg, accent: s.fg, carton };
}

// Text mit Zeilenumbruch (Enter oder „|"), Block um (x, y) vertikal zentriert (top: erste Zeile bei y); x% / y% beziehen sich auf die Cover-Seite.
// ctx.fgFor(Rahmen, Wunschfarbe) wählt die lesbare Farbe, ctx.outline(Farbe) liefert die Kontur-Attribute.
// Bullet-Journal-Key: Zeichen (u = halbe Zeichengröße) und vorkonfigurierte Namen in derselben Reihenfolge
export const KEY_NAMES = ['Aufgabe', 'Ereignis', 'Termin', 'In Arbeit', 'Erledigt', 'Abgesagt', 'Verschoben', 'Notiz', 'Idee', 'Recherche', 'Dringend'].map(t);
function glyph(i, x, y, u, fg, set = 'bujo') {
  const p = (a, b) => `${f(x + a * u)} ${f(y + b * u)}`, ring = (r, fill) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * u)}"${fill ? ` fill="${fg}"` : ''}/>`;
  const line = (d) => `<path d="${d}"/>`;
  const box = `<rect x="${f(x - 0.65 * u)}" y="${f(y - 0.65 * u)}" width="${f(1.3 * u)}" height="${f(1.3 * u)}"/>`;
  const diamond = (fill) => `<path d="M${p(0, -0.85)}L${p(0.85, 0)}L${p(0, 0.85)}L${p(-0.85, 0)}Z"${fill ? ` fill="${fg}"` : ''}/>`;
  const star = (fill) => `<path d="M${Array.from({ length: 10 }, (_, k) => { const a = (-90 + 36 * k) * Math.PI / 180, r = k % 2 ? 0.4 : 0.95; return p(r * Math.cos(a), r * Math.sin(a)); }).join('L')}Z"${fill ? ` fill="${fg}"` : ''}/>`;
  const check = line(`M${p(-0.45, 0.05)}L${p(-0.1, 0.45)}L${p(0.5, -0.45)}`), cross = line(`M${p(-0.45, -0.45)}L${p(0.45, 0.45)}M${p(0.45, -0.45)}L${p(-0.45, 0.45)}`);
  const arrow = line(`M${p(-0.55, 0)}H${f(x + 0.55 * u)}M${p(0.1, -0.45)}L${p(0.55, 0)}L${p(0.1, 0.45)}`);
  const magnifier = `<circle cx="${f(x - 0.15 * u)}" cy="${f(y - 0.15 * u)}" r="${f(0.5 * u)}"/>${line(`M${p(0.22, 0.22)}L${p(0.8, 0.8)}`)}`;
  const urgent = `${line(`M${p(0, -0.9)}V${f(y + 0.3 * u)}`)}<circle cx="${f(x)}" cy="${f(y + 0.8 * u)}" r="${f(0.2 * u)}" fill="${fg}" stroke="none"/>`;
  const note = line(`M${p(-0.7, -0.25)}H${f(x + 0.7 * u)}M${p(-0.7, 0.25)}H${f(x + 0.7 * u)}`);
  // Kästchen: Aufgaben als Checkbox-Familie; Einfach: klare Formen ohne Spielerei
  if (set === 'box') {
    return [box, ring(0.7), diamond(), `${box}<path d="M${p(-0.65, -0.65)}L${p(0, -0.65)}L${p(0, 0.65)}L${p(-0.65, 0.65)}Z" fill="${fg}"/>`, box + check, box + cross, box + arrow, note, star(), magnifier,
      `<path d="M${p(0, -0.85)}L${p(0.85, 0.7)}L${p(-0.85, 0.7)}Z"/>${line(`M${p(0, -0.2)}V${f(y + 0.2 * u)}`)}<circle cx="${f(x)}" cy="${f(y + 0.45 * u)}" r="${f(0.1 * u)}" fill="${fg}" stroke="none"/>`][i];
  }
  if (set === 'simple') return [ring(0.55, 1), ring(0.7), diamond(1), `${ring(0.7)}<path d="M${p(0, -0.7)}A${f(0.7 * u)} ${f(0.7 * u)} 0 0 1 ${p(0, 0.7)}Z" fill="${fg}"/>`, check, cross, arrow, note, star(1), magnifier, urgent][i];
  return [
    ring(0.45, 1), ring(0.7), `<rect x="${f(x - 0.65 * u)}" y="${f(y - 0.65 * u)}" width="${f(1.3 * u)}" height="${f(1.3 * u)}"/>`,
    `${ring(0.7)}<path d="M${p(0, -0.7)}A${f(0.7 * u)} ${f(0.7 * u)} 0 0 0 ${p(0, 0.7)}Z" fill="${fg}"/>`,
    line(`M${p(-0.7, -0.7)}L${p(0.7, 0.7)}M${p(0.7, -0.7)}L${p(-0.7, 0.7)}`),
    `${ring(0.45, 1)}${line(`M${p(-1, 0)}H${f(x + u)}`)}`,
    line(`M${p(-0.4, -0.7)}L${p(0.4, 0)}L${p(-0.4, 0.7)}`),
    line(`M${p(-0.7, 0)}H${f(x + 0.7 * u)}`),
    `<circle cx="${f(x)}" cy="${f(y - 0.2 * u)}" r="${f(0.6 * u)}"/>${line(`M${p(-0.3, 0.7)}H${f(x + 0.3 * u)}M${p(-0.2, 0.95)}H${f(x + 0.2 * u)}`)}`,
    `${line(`M${p(-1, 0)}Q${p(0, -1.1)} ${p(1, 0)}Q${p(0, 1.1)} ${p(-1, 0)}Z`)}<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 * u)}" fill="${fg}"/>`,
    `${line(`M${p(0, -0.9)}V${f(y + 0.3 * u)}`)}<circle cx="${f(x)}" cy="${f(y + 0.8 * u)}" r="${f(0.2 * u)}" fill="${fg}" stroke="none"/>`,
  ][i];
}

// Breite einer Textzeile in mm: gemessen (Canvas, wenn verfügbar), sonst geschätzt
let cv;
function measure(str, size, font) {
  const fnt = FONT[font] || FONT.jost;
  try {
    cv ||= document.createElement('canvas').getContext('2d');
    if (cv) { cv.font = `${fnt[2] ? 'italic ' : ''}100px ${fnt[1]}`; const w = cv.measureText(str).width; if (w > 0) return (w / 100) * size; }
  } catch {}
  return str.length * size * 0.56;
}
// Rahmen um Titel (und Untertitel): einfach oder doppelt (außen doppelt so dick wie innen); ox/oy/ow/oh = Rahmen um den Text mit Abstand pad
function frameArt(kind, box, pad, w, fg) {
  const [x0, y0, x1, y1] = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad], r = (x, y, ww, hh, sw) => `<rect x="${f(x)}" y="${f(y)}" width="${f(ww)}" height="${f(hh)}" fill="none" stroke="${fg}" stroke-width="${f(sw)}"/>`;
  if (kind === 'simple') return r(x0, y0, x1 - x0, y1 - y0, w);
  const g = Math.max(1, w * 3); // Abstand zwischen den Linien
  return r(x0 - g, y0 - g, x1 - x0 + 2 * g, y1 - y0 + 2 * g, w * 2) + r(x0, y0, x1 - x0, y1 - y0, w);
}

// Buchdaten für das Cover: Zeilen „Name: Wert“ aus den gewählten Angaben und den Heft-Einstellungen
const PATTERNS = Object.fromEntries(Object.entries({ lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' }).map(([k, v]) => [k, t(v)]));
export function bookStats(s) {
  const a5 = s.coverFmt === 'a5', sheets = +s.sheets || 0, nr = (n) => String(+n).replace('.', DEC);
  const edges = [s.mt, s.mb, s.mi, s.mo], margins = edges.every((v) => v === edges[0]) ? `${nr(edges[0])} mm` : `${edges.map(nr).join(' / ')} mm`;
  const rows = [
    ['statFormat', t('Format'), a5 ? `A5 ${t(s.orient === 'portrait' ? 'quer' : 'hoch')}` : `A6 ${t(s.a6 === 'landscape' ? 'quer' : 'hoch')}`],
    ['statPages', t('Seiten'), sheets * (a5 ? 4 : 8)],
    ['statSheets', t('A4-Blätter'), sheets],
    ['statPattern', t('Muster'), PATTERNS[s.type] || s.type],
    ['statGap', t('Abstand'), `${nr(s.gap)} mm`],
    ['statWidth', t('Strichstärke'), `${nr(s.width)} mm`],
    ['statMargins', t('Ränder'), margins],
  ];
  const items = rows.filter(([k]) => s[k]).map(([, name, v]) => `${name}: ${v}`);
  if (s.statsFlow !== 'inline') return items.join('\n');
  // Fließtext: Angaben hintereinander mit „·“; was zusammengehört („Muster: Kariert (U-Form)“) bleibt in einer Zeile, umbrochen wird nur zwischen den Angaben
  // bei der gewählten Breite (0 = ca. 85 % der Seitenbreite)
  const max = +s.statsBox > 0 ? +s.statsBox : PANEL * 0.85, lines = [];
  for (const it of items) {
    const cur = lines.length ? `${lines[lines.length - 1]} · ${it}` : '';
    if (cur && measure(cur, s.statsSize, s.statsFont) <= max) lines[lines.length - 1] = cur; else lines.push(it);
  }
  return lines.join('\n');
}

function text(t, { x, y, size, align, font, fg, spacing = 1.15, top, key }, ctx) {
  const lines = String(t || '').split(/\||\n/), lh = size * spacing, fnt = FONT[font] || FONT.jost;
  if (!lines.some((l) => l.trim())) return { svg: '', fg };
  const anchor = { left: 'start', center: 'middle', right: 'end' }[align];
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.56, y0 = y - (top ? 0 : ((lines.length - 1) / 2) * lh) - size * 0.6;
  const x0 = { left: x, center: x - w / 2, right: x - w }[align];
  fg = ctx.fgFor({ x0, x1: x0 + w, y0, y1: y0 + lines.length * lh + size * 0.2 }, fg);
  const esc = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return { fg, svg: lines.map((l, i) => `<text x="${f(x)}" y="${f(y + (i - (top ? 0 : (lines.length - 1) / 2)) * lh + size * 0.35)}" text-anchor="${anchor}"${key ? ` data-k="${key}"` : ''} ` +
    `font-family="${fnt[1]}"${fnt[2] ? ' font-style="italic"' : ''} font-size="${size}" fill="${fg}"${ctx.outline(fg)}>${esc(l)}</text>`).join('') };
}

export function render(s) {
  const { PW, PH, DW, DH, ox, oy } = geometry(s); // Entwurf: quer, Doppelseite mittig auf dem Papier
  const { bg, fg, accent, carton } = colors(s);
  const px = (side) => ox + (side === 'front' ? PANEL : 0); // linke Kante der Cover-Seite
  const at = (side, xp, yp) => [px(side) + (xp / 100) * PANEL, oy + (yp / 100) * SPREAD.h];

  const [tx, ty] = at('front', s.titleX, s.titleY), [sx, sy] = at('front', s.subX, s.subY);
  const [fx, fy] = at('front', s.freeX, s.freeY), [bx, by] = at('back', s.backX, s.backY);
  const [stx, sty] = at(s.statsSide === 'front' ? 'front' : 'back', s.statsX, s.statsY); // Innenseiten: siehe insideArt
  const [cx0, cy0] = at(s.creditSide === 'back' ? 'back' : 'front', s.creditX, s.creditY);
  const ruleW = 18, anchorX = { left: 0, center: -ruleW / 2, right: -ruleW }[s.titleAlign];
  const lines = String(s.title || '').split(/\||\n/).length, half = ((lines - 1) / 2) * s.titleSize * 1.15;
  // Strich mittig in der Lücke zwischen Titel und Untertitel (Grundlinie unten, Oberkante etwa 0,7 × Größe darüber); ohne Untertitel knapp unter dem Titel
  const tBot = ty + half + s.titleSize * 0.35, tTop = ty - half - s.titleSize * 0.35, sBot = sy + s.subSize * 0.35, sTop = sy - s.subSize * 0.35;
  const ry = !String(s.sub || '').trim() ? ty + half + s.titleSize * 0.75 : sy >= ty ? (tBot + sTop) / 2 : (sBot + tTop) / 2;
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
  const mkCtx = (lumAt) => ({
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
  });
  const ctx = mkCtx(lumAt), ctxIn = mkCtx(() => base); // Innenseite: kein Bild
  const T = (str, o) => text(str, { fg, ...o }, ctx);
  const title = T(s.title, { key: 'title', x: tx, y: ty, size: s.titleSize, align: s.titleAlign, font: s.titleFont });
  // Rahmen um Titel (+ Untertitel): Textfläche aus Zeilenbreiten und -höhen
  let frame = '';
  if (s.titleFrame && s.titleFrame !== 'none' && String(s.title || '').trim()) {
    const box = (str, x, y, size, align, font, centered) => {
      const ls = String(str || '').split(/\||\n/), lh = size * (centered ? 1.15 : 1.45), wd = Math.max(...ls.map((l) => measure(l, size, font)));
      const half = ((ls.length - 1) / 2) * lh, x0 = { left: x, center: x - wd / 2, right: x - wd }[align];
      return [x0, y - half + size * 0.35 - size * 0.75, x0 + wd, y + half + size * 0.35 + size * 0.22];
    };
    let b = box(s.title, tx, ty, s.titleSize, s.titleAlign, s.titleFont, true);
    if (s.titleFrameSub && String(s.sub || '').trim()) {
      const c = box(s.sub, sx, sy, s.subSize, s.titleAlign, s.subFont, true);
      b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[2]), Math.max(b[3], c[3])];
    }
    frame = frameArt(s.titleFrame, b, s.titleFramePad, s.titleFrameW, title.fg);
  }
  const art =
    frame +
    title.svg +
    (s.rule ? `<path d="M${f(tx + anchorX)} ${f(ry)}h${ruleW}" stroke="${title.fg}" stroke-width="0.6"/>` : '') +
    T(s.sub, { key: 'sub', x: sx, y: sy, size: s.subSize, align: s.titleAlign, font: s.subFont }).svg +
    T(s.freeText, { key: 'free', x: fx, y: fy, size: s.freeSize, align: s.freeAlign, font: s.freeFont, spacing: 1.45, top: 1 }).svg +
    (s.statsOn && !s.statsSide.startsWith('in') ? T(bookStats(s), { key: 'stats', x: stx, y: sty, size: s.statsSize, align: s.statsAlign, font: s.statsFont, spacing: 1.45, top: 1 }).svg : '') +
    T(s.backText, { key: 'back', x: bx, y: by, size: s.backSize, align: s.backAlign, font: s.backFont, spacing: 1.45, top: 1 }).svg +
    (s.creditSide === 'none' ? '' : T(s.credit, { key: 'credit', x: cx0, y: cy0, size: s.creditSize, align: 'center', font: s.creditFont }).svg);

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
    ? [s.stapleInset, SPREAD.h - s.stapleInset].map((d) => `<path d="M${f(cx)} ${f(oy + d - s.stapleLen / 2)}V${f(oy + d + s.stapleLen / 2)}" stroke="#c8c8c8" stroke-width="0.25" fill="none"/>`).join('')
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

  // Innenseite (Rückseite des Papiers): links Vorderdeckel innen, rechts Rückdeckel innen – Muster, Lineal, Überschrift, Freitext
  const insideArt = () => {
    const H = SPREAD.h, G = '#bebebe';
    let out = '';
    for (const [side, x0] of [['L', ox], ['R', ox + PANEL]]) {
      const k = 'in' + side, M = 9, rul = s[k + 'Ruler'], R = 8 + (rul && rul !== 'none' ? s[k + 'RulerInset'] : 0), left = side === 'L';
      let ax = x0 + M + (rul === 'outer' && left ? R : 0), aw = PANEL - 2 * M - (rul === 'outer' ? R : 0);
      let ay = oy + M + (rul === 'top' ? R : 0), ah = H - 2 * M - (rul === 'top' || rul === 'bottom' ? R : 0);
      if (s[k + 'Head']) {
        const size = s[k + 'HeadSize'];
        out += T(s[k + 'Head'], { x: ax, y: ay + size * 0.5, size, align: 'left', font: s[k + 'Font'] && s[k + 'Font'] !== 'auto' ? s[k + 'Font'] : s.inFont }, ctxIn).svg;
        ay += size * 1.7; ah -= size * 1.7;
      }
      if (s[k + 'Key']) {
        // Key: ein Zeichen je Zeile aus inKeyNames (leere Zeile = Eintrag entfällt), Muster beginnt darunter
        const sz = s[k + 'KeySize'], pitch = sz * 1.9, names = s.inKeyNames.split('\n');
        let n = 0;
        out += `<g fill="none" stroke="${fg}" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round">`;
        names.slice(0, KEY_NAMES.length).forEach((name, i) => {
          if (!name.trim()) return;
          const cy = ay + pitch / 2 + n++ * pitch;
          out += glyph(i, ax + sz * 0.5, cy, sz * 0.5, fg, s.inKeySet) + T(name, { x: ax + sz * 1.6, y: cy, size: sz, align: 'left', font: s[k + 'Font'] && s[k + 'Font'] !== 'auto' ? s[k + 'Font'] : s.inFont }, ctxIn).svg;
        });
        out += '</g>';
        ay += n * pitch + 3; ah -= n * pitch + 3;
      }
      const g = s[k + 'Gap'], pat = s[k + 'Pattern'];
      let pah = ah; // Höhe, über die das Muster gezeichnet wird (endet oberhalb eines Freitextes; kein clipPath, der im Druck nicht griff)
      // Freitext: Muster endet oberhalb des Textes (Klappentext ohne Linien/Kästchen darunter und daneben)
      const onStats = s.statsOn && s.statsSide === k, tops = [];
      if (s.inClear && String(s[k + 'Text'] || '').trim()) tops.push(oy + (s[k + 'Y'] / 100) * H - s[k + 'Size'] * 0.45);
      if (s.inClear && onStats && bookStats(s)) tops.push(oy + (s.statsY / 100) * H - s.statsSize * 0.45);
      if (tops.length) pah = Math.max(0, Math.min(ah, Math.min(...tops) - 2.5 - ay));
      if (pat !== 'none' && g >= 2 && pah > 0) {
        const rows = Array.from({ length: Math.floor(pah / g) + 1 }, (_, r) => ay + r * g), cols = Math.floor(aw / g);
        if (pat === 'lines' || pat === 'grid') out += `<path d="${rows.map((y) => `M${f(ax)} ${f(y)}h${f(cols * g)}`).join('')}" stroke="${G}" stroke-width="0.2" fill="none"/>`;
        if (pat === 'grid') out += `<path d="${Array.from({ length: cols + 1 }, (_, c) => `M${f(ax + c * g)} ${f(ay)}v${f((rows.length - 1) * g)}`).join('')}" stroke="${G}" stroke-width="0.2" fill="none"/>`;
        if (pat === 'dots') out += `<path d="${rows.map((y) => `M${f(ax)} ${f(y)}h${f(cols * g + 0.01)}`).join('')}" stroke="${G}" stroke-width="0.5" stroke-linecap="round" stroke-dasharray="0 ${g}" fill="none"/>`;
      }
      if (rul && rul !== 'none') {
        // Lineal in mm: Teilstriche am Rand nach innen, Zahlen je cm; Länge auf volle cm gekürzt
        const horizontal = rul !== 'outer', dir = rul === 'outer' ? (left ? 1 : -1) : rul === 'top' ? 1 : -1;
        // Abstand zur Kante (Druckerrand) schiebt das Lineal nach innen, Verschiebung entlang der Kante
        const edge = (rul === 'outer' ? (left ? x0 : x0 + PANEL) : rul === 'top' ? oy : oy + H) + dir * s[k + 'RulerInset'];
        const span = horizontal ? PANEL : H, len = Math.floor((span - 8) / 10) * 10, start = (span - len) / 2 + s[k + 'RulerShift'];
        let d = '', nums = '';
        for (let i = 0; i <= len; i++) {
          const t = i % 10 === 0 ? 4 : i % 5 === 0 ? 3 : 1.8, p = (horizontal ? x0 : oy) + start + i;
          d += horizontal ? `M${f(p)} ${f(edge)}v${f(dir * t)}` : `M${f(edge)} ${f(p)}h${f(dir * t)}`;
          if (i % 10 === 0 && i > 0) {
            const n = String(i / 10), q = dir * 5.6;
            nums += horizontal ? `<text x="${f(p)}" y="${f(edge + q + 0.8)}" text-anchor="middle"` : `<text x="${f(edge + q)}" y="${f(p + 0.8)}" text-anchor="middle"`;
            nums += ` font-family="${FONT[s.inFont]?.[1] || FONT.jost[1]}" font-size="2.2" fill="${fg}">${n}</text>`;
          }
        }
        out += `<path d="${d}" stroke="${fg}" stroke-width="0.25" fill="none"/>${nums}`;
      }
      if (onStats && bookStats(s)) out += T(bookStats(s), { key: 'stats', x: x0 + (s.statsX / 100) * PANEL, y: oy + (s.statsY / 100) * H, size: s.statsSize, align: s.statsAlign, font: s.statsFont, spacing: 1.45, top: 1 }, ctxIn).svg;
      if (s[k + 'Text']) out += T(s[k + 'Text'], { key: k, x: x0 + (s[k + 'X'] / 100) * PANEL, y: oy + (s[k + 'Y'] / 100) * H, size: s[k + 'Size'], align: s[k + 'Align'], font: s[k + 'Font'] && s[k + 'Font'] !== 'auto' ? s[k + 'Font'] : s.inFont, spacing: 1.45, top: 1 }, ctxIn).svg;
    }
    return out;
  };
  const body = `${bg ? `<rect width="${f(DW)}" height="${f(DH)}" fill="${bg}"/>` : ''}${photo}${art}${staples}${mark(crop)}${mark(fold, ' stroke-dasharray="1 1"')}`;
  // Einrast-Linien beim Ziehen (class guides: nie im Druck), nur auf der Seite, auf der gezogen wird
  const snapLines = (inside) => view.snap && !!view.snap.inside === inside
    ? `<g class="guides" stroke="#e0218a" stroke-width="0.25">${view.snap.x != null ? `<path d="M${f(view.snap.x)} 0V${f(DH)}"/>` : ''}${view.snap.y != null ? `<path d="M0 ${f(view.snap.y)}H${f(DW)}"/>` : ''}</g>` : '';
  const svg = (cls, w, h, inner, view = `0 0 ${f(w)} ${f(h)}`) => `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${f(w)}mm" height="${f(h)}mm">${inner}</svg>`;
  const figs = [{
    title: `${t('Cover · Entwurf (Rückseite links, Vorderseite rechts) · Papier')} ${PW} × ${PH} mm`,
    // Bildschirm: aufrechter Entwurf; Druck: um 90° gedrehtes Hochformat
    svg: svg('cover-design' + (place ? ' movable' : ''), DW, DH, (bg ? '' : `<rect width="${f(DW)}" height="${f(DH)}" fill="${carton}"/>`) + body + tint + guides + snapLines(false)) + (view.dragging ? '' : svg('cover-print', PW, PH, `<g transform="translate(${f(PW)},0) rotate(90)">${body.replace(/cv-clip/g, 'cv-clip-p')}</g>`)),
  }];
  if (s.inOn) {
    const body2 = `${bg ? `<rect width="${f(DW)}" height="${f(DH)}" fill="${bg}"/>` : ''}${insideArt()}`;
    // Wenden über die kurze Seitenkante (Hochformat: oben) ergibt dieselbe Drehung wie die Außenseite; über die lange Kante um 90° andersherum
    const turn = s.inFlip === 'long' ? `translate(0,${f(DW)}) rotate(-90)` : `translate(${f(PW)},0) rotate(90)`;
    figs.push({
      title: t('Cover · Innenseite (links Vorderdeckel innen, rechts Rückdeckel innen) · Rückseite desselben Papiers'),
      svg: svg('cover-design', DW, DH, (bg ? '' : `<rect width="${f(DW)}" height="${f(DH)}" fill="${carton}"/>`) + body2 + tint + guides + snapLines(true)) +
        svg('cover-print', PW, PH, `<g transform="${turn}">${body2}</g>`),
    });
  }
  return figs;
}
