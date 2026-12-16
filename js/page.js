// Layout-unabhängige Seiten-Bausteine (Muster + Seitenzahl), alle Maße in mm.
// Wiederverwendbar für A5, später A6.

const f = (n) => +n.toFixed(3);

// Muster als SVG-<pattern>: Raster zentriert in der Nutzfläche, Linien/Punkte auf Rasterpunkten.
function pattern(id, { type, gap, color, width: lw }, { x, y, w, h }) {
  if (type === 'blank' || gap <= lw * 2) return '';
  const nx = Math.floor(w / gap), ny = Math.floor(h / gap);
  if (nx < 1 || ny < 1) return '';
  const o = type === 'dots' ? lw : lw / 2;
  const ox = f(x + (w - nx * gap) / 2 - o), oy = f(y + (h - ny * gap) / 2 - o);
  const tile = {
    lines: `<rect width="${gap}" height="${lw}"/>`,
    grid: `<rect width="${gap}" height="${lw}"/><rect width="${lw}" height="${gap}"/>`,
    dots: `<circle cx="${lw}" cy="${lw}" r="${lw}"/>`,
  }[type];
  return `<pattern id="${id}" x="${ox}" y="${oy}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse">` +
    `<g fill="${color}">${tile}</g></pattern>` +
    `<rect x="${ox}" y="${oy}" width="${f(nx * gap + 2 * o)}" height="${f(ny * gap + 2 * o)}" fill="url(#${id})"/>`;
}

// Seitenzahl: horizontal außen/Mitte/innen (relativ zum Falz), vertikal oben/unten, optional gedreht.
function number(label, side, set, { x, y, w, h }) {
  if (set.numH === 'none') return '';
  const left = side === 'L';
  const edge = { outer: left ? 'l' : 'r', inner: left ? 'r' : 'l', center: 'c' }[set.numH];
  // numX: Versatz nach außen (negativ = nach innen), auf linken/rechten Seiten gespiegelt
  const px = { l: set.mo_l, r: w - set.mo_r, c: w / 2 }[edge] + (left ? -set.numX : set.numX);
  const anchor = { l: 'start', r: 'end', c: 'middle' }[edge];
  const py = set.numV === 'top' ? set.numOff : h - set.numOff;
  return `<text x="${f(x + px)}" y="${f(y + py)}" text-anchor="${anchor}" dominant-baseline="central" ` +
    `font-family="sans-serif" font-size="${set.numSize}" fill="#444" ` +
    `transform="rotate(${set.numRot} ${f(x + px)} ${f(y + py)})">${label}</text>`;
}

// Eine Seite an Position (ox, oy). side: 'L' (Falz rechts) oder 'R' (Falz links).
export function page({ id, label, side, ox = 0, oy = 0, w, h }, set) {
  const left = side === 'L';
  // Außenrand liegt bei linken Seiten links, bei rechten Seiten rechts
  const ml = left ? set.mo : set.mi, mr = left ? set.mi : set.mo;
  const box = { x: ox, y: oy, w, h };
  const area = { x: ox + ml, y: oy + set.mt, w: w - ml - mr, h: h - set.mt - set.mb };
  const s = { ...set, mo_l: ml, mo_r: mr };
  // Hilfslinien (class "guides") erscheinen nur in der Vorschau, nie im Druck
  const guides = set.guides
    ? `<g class="guides" fill="none" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1">` +
      `<rect x="${ox}" y="${oy}" width="${w}" height="${h}"/>` +
      `<rect x="${f(area.x)}" y="${f(area.y)}" width="${f(area.w)}" height="${f(area.h)}"/></g>`
    : '';
  return pattern(id, set, area) + number(label, side, s, box) + guides;
}
