// Layout-unabhängige Seiten-Bausteine (Muster + Seitenzahl), alle Maße in mm.
// Wiederverwendbar für A5, später A6.

const f = (n) => +n.toFixed(3);

// Raster zentriert in der Nutzfläche: nx × ny Zellen, Ursprung (gx, gy).
export function grid({ x, y, w, h }, gap) {
  const nx = Math.floor(w / gap), ny = Math.floor(h / gap);
  return { nx, ny, gx: x + (w - nx * gap) / 2, gy: y + (h - ny * gap) / 2 };
}

// Muster als SVG-<pattern> ab Rasterzeile `skip` (darüber liegt die Kopfzone), Linien/Punkte auf Rasterpunkten.
export function pattern(id, { type, gap, color, width: lw, cellFrac }, { nx, ny, gx, gy }, skip) {
  const rows = ny - skip;
  if (type === 'blank' || gap <= lw * 2 || nx < 1 || rows < 1) return '';
  const o = type === 'dots' ? lw : lw / 2;
  const ox = f(gx - o), oy = f(gy + skip * gap - o);
  // U-Form: senkrechte Striche steigen von der Linie darunter nur bis frac der Zellhöhe auf (Lücke zur Linie darüber)
  const frac = Math.min(1, Math.max(0.3, (cellFrac || 80) / 100));
  const tile = {
    lines: `<rect width="${gap}" height="${lw}"/>`,
    grid: `<rect width="${gap}" height="${lw}"/><rect width="${lw}" height="${gap}"/>`,
    cells: `<rect width="${gap}" height="${lw}"/><rect y="${f(gap * (1 - frac))}" width="${lw}" height="${f(gap * frac)}"/>`,
    dots: `<circle cx="${lw}" cy="${lw}" r="${lw}"/>`,
  }[type];
  return `<pattern id="${id}" x="${ox}" y="${oy}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse">` +
    `<g fill="${color}">${tile}</g></pattern>` +
    `<rect x="${ox}" y="${oy}" width="${f(nx * gap + 2 * o)}" height="${f(rows * gap + 2 * o)}" fill="url(#${id})"/>`;
}

// Seitenzahl: horizontal außen/Mitte/innen (relativ zum Falz) oder absolut links/rechts, oben/unten, optional gedreht.
// Mit Kopfzone (header > 0) sitzt eine Zahl oben mittig in der Zone.
function number(label, side, set, { x, y, w, h }, headTop, header) {
  if (set.numH === 'none') return '';
  const left = side === 'L';
  const edge = { outer: left ? 'l' : 'r', inner: left ? 'r' : 'l', center: 'c', left: 'l', right: 'r' }[set.numH];
  // numX: Versatz zum Rand, an dem die Zahl verankert ist (Mitte: nach außen)
  const dx = (edge === 'l' || (edge === 'c' && left)) ? -set.numX : set.numX;
  const px = { l: set.mo_l, r: w - set.mo_r, c: w / 2 }[edge] + dx;
  const anchor = { l: 'start', r: 'end', c: 'middle' }[edge];
  const py = set.numV === 'top' ? (header ? headTop + header / 2 : set.numOff) : h - set.numOff;
  const [tx, ty] = [f(x + px), f(y + py)];
  // Freisteller: weißes Rechteck hinter der Zahl (Breite grob nach Ziffernzahl), im Anker passend verschoben
  let bg = '';
  if (set.numBg) {
    const bw = String(label).length * set.numSize * 0.62 + 2.4, bh = set.numSize * 1.5;
    const bx = tx - { start: 0, middle: bw / 2, end: bw }[anchor] - (anchor === 'start' ? 1.2 : anchor === 'end' ? -1.2 : 0);
    bg = `<rect x="${f(bx)}" y="${f(ty - bh / 2)}" width="${f(bw)}" height="${f(bh)}" fill="#fff"/>`;
  }
  return `<g transform="rotate(${set.numRot} ${tx} ${ty})">${bg}<text x="${tx}" y="${ty}" text-anchor="${anchor}" dominant-baseline="central" ` +
    `font-family="sans-serif" font-size="${set.numSize}" fill="#444">${label}</text></g>`;
}

// Hilfslinien-Zählung: Spalten in der ersten Rasterzeile unter der Kopfzone, Reihen in der ersten Spalte.
function counts({ nx, ny, gx, gy }, skip, gap) {
  const t = (n, x, y) => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" ` +
    `font-family="sans-serif" font-size="${Math.min(gap * 0.45, 3)}" fill="#2b5fd9" stroke="none">${n}</text>`;
  let out = '';
  for (let i = 0; i < nx; i++) out += t(i + 1, gx + (i + 0.5) * gap, gy + (skip + 0.5) * gap);
  for (let j = 1; j < ny - skip; j++) out += t(j + 1, gx + 0.5 * gap, gy + (skip + j + 0.5) * gap);
  return out;
}

// Eine Seite an Position (ox, oy). side: 'L' (Falz rechts) oder 'R' (Falz links).
export function page({ id, label, side, ox = 0, oy = 0, w, h }, set) {
  const left = side === 'L';
  // Außenrand liegt bei linken Seiten links, bei rechten Seiten rechts
  const ml = left ? set.mo : set.mi, mr = left ? set.mi : set.mo;
  const area = { x: ox + ml, y: oy + set.mt, w: w - ml - mr, h: h - set.mt - set.mb };
  const g = grid(area, set.gap);
  // Kopfzone: die obersten headRows Rasterzeilen bleiben frei (Platz für die Seitenzahl)
  const rows = Math.min(set.headRows || 0, g.ny);
  const header = rows * set.gap;
  const o = set.type === 'dots' ? set.width : set.width / 2;
  // Seitenzahl orientiert sich an den Rastergrenzen, nicht am Rand
  const s = { ...set, mo_l: g.gx - ox, mo_r: ox + w - (g.gx + g.nx * set.gap) };
  // Hilfslinien (class "guides") erscheinen nur in der Vorschau, nie im Druck
  const guides = set.guides
    ? `<g class="guides" fill="none" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1">` +
      `<rect x="${ox}" y="${oy}" width="${w}" height="${h}"/>` +
      `<rect x="${f(area.x)}" y="${f(area.y)}" width="${f(area.w)}" height="${f(area.h)}"/>${counts(g, rows, set.gap)}</g>`
    : '';
  const head = header
    // um o erweitert, damit Punkte/Linien auf den Rasterkanten nicht über die Fläche hinausragen
    ? `<rect x="${f(g.gx - o)}" y="${f(g.gy - o)}" width="${f(g.nx * set.gap + 2 * o)}" height="${f(header + 2 * o)}" fill="${set.headColor}"/>`
    : '';
  return head + pattern(id, set, g, rows) + number(label, side, s, { x: ox, y: oy, w, h }, g.gy - oy, header) + guides;
}
