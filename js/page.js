// Layout-unabhängige Seiten-Bausteine (Muster + Seitenzahl), alle Maße in mm.
// Wiederverwendbar für A5, später A6.

import { FONT } from './fonts.js';
import { MONTHS } from './months.js';
import { blocks } from './blocks.js';
import { week } from './week.js';

const f = (n) => +n.toFixed(3);
// font-Attribute für eine Schriftwahl (Schlüssel aus fonts.js)
const ff = (k) => { const [, fam, it] = FONT[k] || FONT.jost; return `font-family="${fam}"${it ? ' font-style="italic"' : ''}`; };

// Raster zentriert in der Nutzfläche: nx × ny Zellen, Ursprung (gx, gy).
export function grid({ x, y, w, h }, gap) {
  const nx = Math.floor(w / gap), ny = Math.floor(h / gap);
  return { nx, ny, gx: x + (w - nx * gap) / 2, gy: y + (h - ny * gap) / 2 };
}

// Muster als SVG-<pattern> ab Rasterzeile `skip` (darüber liegt die Kopfzone), Linien/Punkte auf Rasterpunkten.
export function pattern(id, { type, gap, color, width: lw, cellFrac }, { nx, ny, gx, gy }, skip, cut = 0) {
  const rows = ny - skip - cut; // cut: Rasterzeilen am unteren Rand ohne Muster
  if (type === 'blank' || gap <= lw * 2 || nx < 1 || rows < 1) return '';
  const o = type === 'dots' ? lw : lw / 2;
  // Punkte als Nulllängen-Striche mit runden Enden (eine Zeile = ein Pfad): bleibt bei jedem Zoom scharf, kein Kachel-Raster
  if (type === 'dots') {
    const y0 = gy + skip * gap, x1 = f(gx + nx * gap + 0.01);
    const d = Array.from({ length: rows + 1 }, (_, r) => `M${f(gx)} ${f(y0 + r * gap)}H${x1}`).join('');
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f(2 * lw)}" stroke-linecap="round" stroke-dasharray="0 ${gap}"/>`;
  }
  // Linien als echte Striche (ein Pfad): ein <pattern> rastern Browser beim Drucken und es wird verwaschen
  const frac = Math.min(1, Math.max(0.3, (cellFrac || 80) / 100)); // U-Form: senkrechte Striche nur bis frac der Zellhöhe
  const y0 = gy + skip * gap, x1 = gx + nx * gap, y1 = y0 + rows * gap;
  let d = '';
  for (let r = 0; r <= rows; r++) d += `M${f(gx - o)} ${f(y0 + r * gap)}H${f(x1 + o)}`;
  if (type === 'grid') for (let c = 0; c <= nx; c++) d += `M${f(gx + c * gap)} ${f(y0 - o)}V${f(y1 + o)}`;
  if (type === 'cells') for (let c = 0; c <= nx; c++) for (let r = 0; r < rows; r++) d += `M${f(gx + c * gap)} ${f(y0 + r * gap - o + gap * (1 - frac))}V${f(y0 + (r + 1) * gap - o)}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${lw}"/>`;
}

// Seitenzahl: sitzt mittig in einem Feld aus ganzen Rasterzellen (numBoxW × numBoxH), unabhängig von der Ziffernzahl.
// Horizontal außen/innen/Mitte (relativ zum Falz) oder absolut links/rechts; vertikal oben/unten.
// Das Feld ist auf Zellmitten gerastert: 2 × 2 Zellen überdecken genau 4 Punkte.
// Mit Kopfzone (header > 0) liegt eine obere Zahl mittig in der Zone.
function number(label, side, set, { nx, ny, gx, gy }, header, page) {
  if (set.numH === 'none') return '';
  const left = side === 'L', gap = set.gap;
  const edge = { outer: left ? 'l' : 'r', inner: left ? 'r' : 'l', center: 'c', left: 'l', right: 'r' }[set.numH];
  // Feld belegt numBoxW×numBoxH ganze Rasterzellen, beginnend an der Rasterkante (2×2 = genau 4 Punkte);
  // numX/numY verschieben zum Rand hin (Mitte: nach außen/oben bzw. unten)
  const bw = set.numBoxW * gap, bh = set.numBoxH * gap;
  const c0 = { l: 0, r: nx - set.numBoxW, c: Math.floor((nx - set.numBoxW) / 2) }[edge];
  const dx = (edge === 'l' || (edge === 'c' && left)) ? -set.numX : set.numX;
  const top = set.numV === 'top';
  const cx = f(gx + c0 * gap + bw / 2 + dx);
  const margin = set.numPlace === 'margin'; // Lage im Rand: Zahl fest im oberen/unteren Papierrand, Abstand vom Papierrand numDist (Mitte der Zahl)
  const cy = f(margin ? (top ? page.y0 + set.numDist : page.y1 - set.numDist) + (top ? -set.numY : set.numY)
    : (top ? (header ? gy + header / 2 : gy + bh / 2) : gy + ny * gap - bh / 2) + (top ? -set.numY : set.numY));
  // Linien/Punkte liegen auf den Zellkanten: zur Seitenkante hin um halbe Strichstärke (Punkt: Radius) (+ Reserve) vergrößern, damit die Randlinien ganz verschwinden;
  // zu den Nachbarzellen hin um halbe Strichstärke verkleinern, damit deren Linien unversehrt bleiben
  const lined = set.type !== 'blank', h = set.type === 'dots' ? set.width : set.width / 2; // Punkte: Radius = Strichstärke
  const grow = (outer) => !lined ? 0 : outer ? h + 0.05 : -h;
  const eL = grow(edge === 'l'), eR = grow(edge === 'r'), eT = grow(top), eB = grow(!top);
  const box = (extra) => `<rect${extra} x="${f(cx - bw / 2 - eL)}" y="${f(cy - bh / 2 - eT)}" width="${f(bw + eL + eR)}" height="${f(bh + eT + eB)}"`;
  const bg = set.numBg && !margin ? `${box('')} fill="#fff"/>` : ''; // im Rand liegt nichts unter der Zahl
  // Hilfsfarben: Feld warm eingefärbt (class "guides" = nie im Druck)
  const tint = set.tints ? `<rect class="guides" x="${f(cx - bw / 2)}" y="${f(cy - bh / 2)}" width="${f(bw)}" height="${f(bh)}" fill="#ff8a00" fill-opacity="0.3"/>` : '';
  // Grundlinie statt "central": Ziffern (Höhe ≈ 0,7 em) sitzen so in jedem Browser mittig im Feld
  return `${bg}${tint}<text x="${cx}" y="${f(cy + set.numSize * 0.35)}" text-anchor="middle" font-family="sans-serif" ` +
    `font-size="${set.numSize}" fill="${set.numColor}" transform="rotate(${set.numRot} ${cx} ${cy})">${label}</text>`;
}

// Rahmen nur an den Ecken des Rasters: L-Winkel mit Armlänge len Zellen, Mitte der Linie auf der Rasterkante
function corners({ nx, ny, gx, gy }, gap, len, color, lw) {
  const a = len * gap, x1 = gx + nx * gap, y1 = gy + ny * gap;
  const d = `M${f(gx)} ${f(gy + a)}V${f(gy)}H${f(gx + a)}M${f(x1 - a)} ${f(gy)}H${f(x1)}V${f(gy + a)}` +
    `M${f(x1)} ${f(y1 - a)}V${f(y1)}H${f(x1 - a)}M${f(gx + a)} ${f(y1)}H${f(gx)}V${f(y1 - a)}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${lw}" stroke-linejoin="miter"/>`;
}

// Testdruck: Einstellungen als Text auf Seite 1, je Zeile eine Rasterzeile (Mitte der Zelle, Anfang an der ersten Spalte).
// lines = [[Überschrift, Text mit " · " als Trenner]]; bricht an der Rasterbreite um, schneidet unten bei Platzmangel ab.
function note(lines, { nx, ny, gx, gy }, gap, skip, part, parts) {
  const room = (ny - skip - 2) * gap; // unten Platz für die Seitenzahl lassen
  // Normale Schrift (eine Textzeile je Rasterzeile); was nicht auf eine Seite passt, läuft auf der nächsten Seite des ersten Blatts weiter (part von parts).
  // Nur wenn es auf allen Seiten des Blatts zu lang ist: kleinere Schrift (2 bzw. 3 Zeilen je Rasterzeile)
  let rows = [], pitch = gap, fs = gap * 0.5;
  for (const k of [1, 2, 3]) {
    pitch = gap / k;
    fs = Math.min(gap * 0.5, pitch * 0.8);
    const cpl = Math.floor(((nx - 1) * gap) / (fs * 0.55));
    rows = [];
    for (const [head, text] of lines) {
      rows.push([head, 1]);
      let cur = '';
      for (const t of text.split(' · ')) {
        if (cur && cur.length + t.length + 3 > cpl) { rows.push([cur]); cur = t; } else cur = cur ? `${cur} · ${t}` : t;
      }
      rows.push([cur]);
    }
    if (rows.length * pitch <= parts * room) break;
  }
  const cap = Math.max(1, Math.floor(room / pitch));
  rows = rows.slice(part * cap, (part + 1) * cap);
  if (!rows.length) return '';
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const y0 = gy + skip * gap;
  return `<rect x="${f(gx - 0.3)}" y="${f(y0 - 0.3)}" width="${f(nx * gap + 0.6)}" height="${f(rows.length * pitch + 0.6)}" fill="#fff"/>` +
    rows.map(([t, bold], i) => `<text x="${f(gx + gap / 2)}" y="${f(y0 + (i + 0.5) * pitch + fs * 0.35)}" ` +
      `font-family="Jost, Futura, 'Century Gothic', 'Trebuchet MS', sans-serif" font-size="${f(fs)}" fill="#444"${bold ? ' font-weight="700"' : ''}>${esc(t)}</text>`).join('');
}

const MONTHS_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], WEEKDAY_LETTERS = ['S', 'M', 'D', 'M', 'D', 'F', 'S'];

// Monatsübersicht über die Doppelseite 2 | 3: Zeile je Tag, Tag 31 steht eine Zeile über der untersten Rasterzeile
// (Tag 1 steht in jedem Monat in derselben Zeile, kürzere Monate lassen unten Zeilen frei).
// Seite 2 trägt Überschrift, Tageszahl und Wochentag am Falz, Seite 3 die freien Zeilen; Wochenenden bekommen auf beiden Seiten einen Hintergrund.
// Größe in mm; 0 oder leer = automatisch (aus Raster bzw. Zeilenhöhe)
const size = (v, auto) => (+v > 0 ? +v : auto);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function monthView(label, { nx, ny, gx, gy }, set, skip) {
  const gap = set.gap, y = +set.mvYear, m = +set.mvMonth, days = new Date(y, m + 1, 0).getDate();
  const top = gy + skip * gap, bottom = gy + ny * gap;
  // 31 Zeilen + 1 freie Zeile unten + mindestens 1 Zeile für die Überschrift; nur wenn das nicht auf die Rasterzeilen passt, rücken sie enger (dann liegen die Linien nicht mehr auf dem Raster)
  const pitch = bottom - top >= 33 * gap - 1e-6 ? gap : Math.min(gap, (bottom - top - 3 * gap) / 32);
  const fs = Math.min(pitch * 0.58, 3.5), fsNum = size(set.mvNumSize, fs), fsDay = size(set.mvDaySize, fs);
  // Tageszahlen links, beginnend in Spalte 1 des Rasters
  const xl = gx + 1.2 + (+set.mvNumX || 0);
  // Wochenendfarbe: eigene Farbe oder Monatsfarbe aus dem Cover-Designer (hell / Akzent)
  // Farben: Titel (Monatsname, Überschriften) und übrige Texte getrennt wählbar: Grau (Standard), Hauptfarbe oder dunkle Textfarbe des Monats (wie im Cover-Designer) oder eigene Farbe;
  // Wochentage und Jahr bekommen bei Grau ein helleres Grau
  const pick = (tone, custom) => ({ main: MONTHS[m][2], dark: MONTHS[m][6], custom }[tone] || '#444444');
  const tc = pick(set.mvTextTone, set.mvTextColor), tc2 = tc === '#444444' ? '#8a8a8a' : tc;
  const tt = pick(set.mvTitleTone, set.mvTitleColor), tt2 = tt === '#444444' ? '#8a8a8a' : tt;
  const ruleColor = { main: MONTHS[m][2], dark: MONTHS[m][6], accent: MONTHS[m][4] }[set.mvRuleTone] || set.mvRuleColor;
  const wk = { soft: MONTHS[m][3], accent: MONTHS[m][4] }[set.mvWeekendTone] || set.mvWeekend;
  const y0 = bottom - 32 * pitch; // Tag 1 liegt immer in derselben Zeile (31 Zeilen enden eine Zeile über der untersten Rasterzeile); kürzere Monate lassen unten Zeilen frei
  let bg = '', text = '', title = '';
  const cw = pitch, trackW = label === 3 ? Math.max(0, +set.mvHabits || 0) * cw : 0, tx = gx + nx * gap - trackW; // Habit-Tracker ganz rechts auf Seite 3
  let track = '', cal = '', calBg = '';
  for (let i = 0; i < days; i++) {
    const dow = new Date(y, m, i + 1).getDay(), weekend = dow === 0 || dow === 6, ry = y0 + i * pitch;
    if (weekend && set.mvWeekendBg) {
      bg += `<rect x="${f(gx)}" y="${f(ry)}" width="${f(nx * gap)}" height="${f(pitch)}" fill="${wk}"/>`;
      if (trackW) track += `<rect x="${f(tx)}" y="${f(ry)}" width="${f(trackW)}" height="${f(pitch)}" fill="${wk}"/>`;
    }
    if (label === 2) {
      const by = f(ry + pitch / 2 + fs * 0.35), w = '';
      text += `<text x="${f(xl)}" y="${by}" ${ff(set.mvNumFont)} font-size="${f(fsNum)}" fill="${tc}"${w}>${i + 1}</text>` +
        `<text x="${f(gx + 1.5 * gap + (+set.mvNumX || 0))}" y="${by}" text-anchor="middle" ${ff(set.mvDayFont)} font-size="${f(fsDay)}" fill="${tc2}"${w}>${set.mvDayLetter ? WEEKDAY_LETTERS[dow] : WEEKDAYS[dow]}</text>`;
    }
  }
  if (trackW) {
    // Kästchen je Tag und Gewohnheit: weiße Fläche über dem Muster, Wochenendton, Gitter; die Zeilen sind dieselben wie die Tage links
    let d = '';
    if (set.mvHabitGrid !== false) {
      for (let i = 0; i <= days; i++) d += `M${f(tx)} ${f(y0 + i * pitch)}H${f(tx + trackW)}`;
      for (let c = 0; c <= set.mvHabits; c++) d += `M${f(tx + c * cw)} ${f(y0)}V${f(y0 + days * pitch)}`;
    }
    // darüber je Spalte eine senkrechte Schreiblinie für den Namen der Gewohnheit (Text von unten nach oben schreiben)
    for (let c = 0; c <= set.mvHabits; c++) d += `M${f(tx + c * cw)} ${f(top)}V${f(y0)}`;
    // Kästchen und Schreiblinien in Musterfarbe/-stärke, nur die Trennlinie zwischen Tagen und Tracker in der Linienfarbe
    track = `<rect x="${f(tx)}" y="${f(top)}" width="${f(trackW)}" height="${f(y0 - top + days * pitch)}" fill="#fff"/>` +
      track + `<path d="${d}" stroke="${set.color}" stroke-width="${set.width}" fill="none"/>` +
      `<path d="M${f(tx)} ${f(top)}V${f(y0 + days * pitch)}" stroke="${ruleColor}" stroke-width="${set.mvRuleW > 0 ? set.mvRuleW : set.width}" fill="none"/>`;
  }
  if (label === 2) {
    const ts = size(set.mvMonthSize, Math.min(gap * 2.4, 9));
    title = `<text x="${f(gx + (+set.mvMonthX || 0))}" y="${f(top + Math.ceil((ts * 1.05) / gap) * gap - 0.8 + (+set.mvMonthY || 0))}" ${ff(set.mvMonthFont)} font-size="${f(ts)}" fill="${tt}">${MONTHS_DE[m]}` +
      `<tspan font-size="${f(ts * 0.5)}" fill="${tt2}"> ${y}</tspan></text>`;
  }
  // Kalenderzellen = Rasterzellen (bei voller Größe auf Rasterspalten, damit die Zahlen in den Kästchen stehen)
  if (set.mvCal && label === (set.mvCalPage === '3' ? 3 : 2)) { // Mini-Kalender oben rechts auf Seite 2 (oder 3), Woche beginnt am Montag
    // rows = Kopfzeile + benötigte Wochen
    const first = (new Date(y, m, 1).getDay() + 6) % 7, rows = 1 + Math.ceil((first + days) / 7), over = Math.max(0, Math.min(gap, set.mt - 3)), // darf bis zu eine Zeile in den oberen Rand ragen (bleibt im bedruckbaren Bereich)
      cell = rows * gap <= y0 - top + over + 1e-6 ? gap : (y0 - top) / rows, ky = Math.min(top, y0 - rows * cell) , kx = cell === gap ? gx + (Math.floor((gx + nx * gap - (trackW ? trackW + gap : 0) - gx) / gap + 1e-6) - 7) * gap : gx + nx * gap - (trackW ? trackW + gap : 0) - 7 * cell, kfs = size(set.mvCalSize, cell * 0.55);
    let k = '';
    (set.mvDayLetter ? ['M', 'D', 'M', 'D', 'F', 'S', 'S'] : ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']).forEach((n, c) => { k += `<text x="${f(kx + (c + 0.5) * cell)}" y="${f(ky + 0.5 * cell + kfs * 0.35)}" text-anchor="middle" ${ff(set.mvDayFont)} font-size="${f(kfs * 0.85)}" fill="${tc2}">${n}</text>`; });
    for (let d = 1; d <= days; d++) {
      const c = (first + d - 1) % 7, r = 1 + Math.floor((first + d - 1) / 7), cx = kx + c * cell, cy = ky + r * cell;
      if (c > 4 && set.mvWeekendBg) calBg += `<rect x="${f(cx)}" y="${f(cy)}" width="${f(cell)}" height="${f(cell)}" fill="${wk}"/>`;
      k += `<text x="${f(cx + cell / 2)}" y="${f(cy + cell / 2 + kfs * 0.35)}" text-anchor="middle" ${ff(set.mvNumFont)} font-size="${f(kfs)}" fill="${tc}">${d}</text>`;
    }
    cal += k; // ohne Hintergrund: das Raster scheint durch, die Zahlen stehen in den Rasterzellen
  }
  if (label === 2 && set.mvText2) // Textfeld zentriert oberhalb der Tageszeilen, sitzt auf der Linie über Tag 1
    title += `<text x="${f(gx + (nx * gap) / 2 + (+set.mvText2X || 0))}" y="${f(y0 - 0.8 + (+set.mvText2Y || 0))}" text-anchor="middle" ${ff(set.mvText2Font)} font-size="${f(size(set.mvText2Size, Math.min(gap * 0.9, 4.5)))}" fill="${tt}">${esc(set.mvText2)}</text>`;
  if (label === 3 && (set.mvHead3 || set.mvText3)) { // Überschrift und Freitext links im freien Bereich über den Tageszeilen, Text sitzt auf den Linien
    const ts = size(set.mvHead3Size, Math.min(gap * 2.4, 9)), t = Math.ceil((ts * 1.05) / gap);
    if (set.mvHead3) title += `<text x="${f(gx + (+set.mvHead3X || 0))}" y="${f(top + t * gap - 0.8 + (+set.mvHead3Y || 0))}" ${ff(set.mvHead3Font)} font-size="${f(ts)}" fill="${tt}">${esc(set.mvHead3)}</text>`;
    String(set.mvText3 || '').split('\n').forEach((l, i) => {
      const ry = top + (t + 1 + i) * gap - 0.8 + (+set.mvText3Y || 0);
      if (l.trim() && ry < y0) title += `<text x="${f(gx + (+set.mvText3X || 0))}" y="${f(ry)}" ${ff(set.mvText3Font)} font-size="${f(size(set.mvText3Size, Math.min(gap * 0.6, 3.8)))}" fill="${tc}">${esc(l)}</text>`;
    });
  }
  // durchgehende Linien über Tag 1 und unter dem letzten Tag, über beide Seiten
  // Linien bleiben innerhalb des Rasterrahmens (wie die Musterlinien), auch wenn die Ränder groß sind; liegen über dem Habit-Tracker
  const rx0 = gx, rx1 = gx + nx * gap;
  const rules = set.mvRule && set.mvRuleW > 0
    ? `<path d="M${f(rx0)} ${f(y0)}H${f(rx1)}M${f(rx0)} ${f(y0 + days * pitch)}H${f(rx1)}" stroke="${ruleColor}" stroke-width="${set.mvRuleW}" fill="none"/>`
    : '';
  // Reihenfolge: Tracker-Fläche und Kalenderfelder, Linien (über dem Tracker), dann alle Texte und die Kalenderzahlen obenauf
  text = track + calBg + rules + title + text + cal;
  return { bg, text };
}

// Hilfslinien-Zählung: Spalten in der ersten Rasterzeile unter der Kopfzone, Reihen in der ersten Spalte.
function counts({ nx, ny, gx, gy }, skip, gap, cut = 0) {
  const t = (n, x, y) => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" ` +
    `font-family="sans-serif" font-size="${Math.min(gap * 0.45, 3)}" fill="#2b5fd9" stroke="none">${n}</text>`;
  let out = '';
  for (let i = 0; i < nx; i++) out += t(i + 1, gx + (i + 0.5) * gap, gy + (skip + 0.5) * gap);
  for (let j = 1; j < ny - skip - cut; j++) out += t(j + 1, gx + 0.5 * gap, gy + (skip + j + 0.5) * gap);
  return out;
}

// Eine Seite an Position (ox, oy). side: 'L' (Falz rechts) oder 'R' (Falz links).
export function page({ id, label, side, ox = 0, oy = 0, w, h }, set) {
  // Seiten mit Vordruck haben ein eigenes Raster und Muster (Monatsübersicht 2|3, Check-in/Brain Dump 4|5), damit alles draufpasst; 0 bzw. leer = wie das Heft
  // Wochenkalender (A5): ab Seite wkFirst je zwei Seiten eine Woche; Monatsübersicht und Check-in gehen vor.
  // Bei „Woche + Notizen“ ist die rechte Seite eine Notizseite ohne Vordruck, aber mit eigenem Muster (wkN…)
  const rel = label - (+set.wkFirst || 2), single = set.wkMode === 'single', isWeek = set.week && rel >= 0 && label + (single || rel % 2 ? 0 : 1) <= 4 * set.sheets && !(set.monthView && label <= 3) && !(set.checkin && label >= 4 && label <= 5);
  const notesPage = isWeek && !single && rel % 2 === 1 && set.wkMode !== 'equal';
  const pre = set.monthView && (label === 2 || label === 3) ? 'mv' : set.checkin && (label === 4 || label === 5) ? 'ci' : isWeek ? (notesPage ? 'wkN' : 'wk') : '';
  if (pre && (+set[pre + 'Gap'] > 0 || set[pre + 'Type'] > '')) set = { ...set, gap: +set[pre + 'Gap'] || set.gap, type: set[pre + 'Type'] && set[pre + 'Type'] !== 'auto' ? set[pre + 'Type'] : set.type };
  const left = side === 'L';
  // Außenrand liegt bei linken Seiten links, bei rechten Seiten rechts
  const ml = left ? set.mo : set.mi, mr = left ? set.mi : set.mo;
  const area = { x: ox + ml, y: oy + set.mt, w: w - ml - mr, h: h - set.mt - set.mb };
  const g = grid(area, set.gap);
  // Kopfzone: die obersten headRows Rasterzeilen bleiben frei (Platz für die Seitenzahl)
  const rows = Math.min(set.headRows || 0, g.ny);
  const header = rows * set.gap;
  const o = set.type === 'dots' ? set.width : set.width / 2;
  // Wo die Seitenzahl steht, bleibt das Muster frei: unten die Feldhöhe als Band ohne Zeilen, oben beginnt das Muster entsprechend später
  // (bei Kopfzone liegt die Zahl dort und das Muster beginnt ohnehin darunter)
  const numRows = set.numH !== 'none' && set.numPlace !== 'margin' ? Math.ceil(set.numBoxH) : 0, top = set.numV === 'top';
  // Hilfslinien (class "guides") erscheinen nur in der Vorschau, nie im Druck; ohne Seitenrahmen, der würde sich
  // an Falz/Schnitt mit deren gestrichelter Linie überlagern und sie durchgezogen aussehen lassen
  const guides = set.guides
    ? `<g class="guides" fill="none" stroke="#2b5fd9" stroke-width="0.2" stroke-dasharray="1 1">` +
      `<rect x="${f(area.x)}" y="${f(area.y)}" width="${f(area.w)}" height="${f(area.h)}"/>${counts(g, rows + (top && !header ? numRows : 0), set.gap, top ? 0 : numRows)}</g>`
    : '';
  const head = header
    // um o erweitert, damit Punkte/Linien auf den Rasterkanten nicht über die Fläche hinausragen
    ? `<rect x="${f(g.gx - o)}" y="${f(g.gy - o)}" width="${f(g.nx * set.gap + 2 * o)}" height="${f(header + 2 * o)}" fill="${set.headColor}"/>`
    : '';
  const mv = set.monthView && (label === 2 || label === 3) ? monthView(label, g, set, rows)
    : set.checkin && (label === 4 || label === 5) ? blocks(label, g, set, rows + (top && !header ? numRows : 0), top ? 0 : numRows)
    : isWeek && !notesPage ? week(label, g, set, rows + (top && !header ? numRows : 0), top ? 0 : numRows, single ? rel : Math.floor(rel / 2), single || rel % 2 === 0) : null;
  return (mv?.bg || '') + head + pattern(id, set, g, rows + (top && !header ? numRows : 0), top ? 0 : numRows) + (set.frame ? corners(g, set.gap, set.frameLen, set.color, f(set.width * 1.5)) : '') + (set.note && set.noteLabels?.includes(label) ? note(set.note, g, set.gap, rows, set.noteLabels.indexOf(label), set.noteLabels.length) : '') + (mv?.text || '') + number(label, side, set, g, header, { y0: oy, y1: oy + h }) + guides;
}
