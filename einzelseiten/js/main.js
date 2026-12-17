import { TEMPLATES, renderPage, W, H } from './templates.js';
import { INFO } from './info.js';
import { initZoom } from '../../js/zoom.js';

const DEFAULTS = {
  copies: 1, half: 1, quarter: 1, accent: '#e8826f',
  type: 'dots', gap: 5, color: '#dcdcdc', width: 0.2, cellFrac: 80,
  ml: 20, mr: 10, mt: 12, mb: 10, holes: false, holeX: 7, guides: false,
};
const SEL = (o) => ({ opts: o });
// [Gruppe, [[key, Label, Typ, Optionen, Bedingung(set, Vorlage)]]]
const FIELDS = [
  ['Seiten', [
    ['copies', 'Anzahl Seiten', 'number', { min: 1, max: 40, step: 1 }],
    ['half', 'Halbjahr', 'select', SEL({ 1: 'Januar – Juni', 2: 'Juli – Dezember' }), (s, t) => t.id === 'future'],
    ['quarter', 'Quartal', 'select', SEL({ 1: 'Q1 (Jan–Mär)', 2: 'Q2 (Apr–Jun)', 3: 'Q3 (Jul–Sep)', 4: 'Q4 (Okt–Dez)' }), (s, t) => t.id === 'highlights'],
    ['accent', 'Akzentfarbe', 'color'],
  ]],
  ['Raster', [
    ['type', 'Muster', 'select', SEL({ lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['gap', 'Abstand (mm)', 'number', { min: 2, step: 0.5 }],
    ['color', 'Farbe', 'color'],
    ['width', 'Strichstärke (mm)', 'number', { min: 0.05, step: 0.05 }],
    ['cellFrac', 'U-Form: Strichhöhe (%)', 'number', { min: 30, max: 100, step: 5 }, (s) => s.type === 'cells'],
  ]],
  ['Ränder (mm)', [
    ['ml', 'Links (Lochseite)', 'number', { min: 0 }], ['mr', 'Rechts', 'number', { min: 0 }],
    ['mt', 'Oben', 'number', { min: 0 }], ['mb', 'Unten', 'number', { min: 0 }],
  ]],
  ['Lochung', [
    ['holes', 'Lochmarken drucken', 'checkbox'],
    ['holeX', 'Lochmitte vom Rand (mm)', 'number', { min: 3, step: 0.5 }],
  ]],
];

let set = { ...DEFAULTS };
try { Object.assign(set, JSON.parse(localStorage.getItem('jt-einzel'))); } catch {}
const INFO_TAB = { id: 'info', label: 'Info', info: true };
let tab = TEMPLATES[0];

const $ = (id) => document.getElementById(id);
const zoom = initZoom($('stage'), $('zoom'));
zoom.setSheet({ w: W, h: H, pw: W });

const guides = Object.assign(document.createElement('label'), { className: 'guides-toggle', innerHTML: '<input type="checkbox"> Hilfslinien' });
guides.firstChild.checked = set.guides;
guides.firstChild.addEventListener('input', (e) => { set.guides = e.target.checked; draw(); });
$('zoom').append(guides);

const conditional = []; // [Element, Bedingung]
function field([key, label, type, o = {}, cond]) {
  const el = document.createElement(type === 'select' ? 'select' : 'input');
  if (type === 'select') el.innerHTML = Object.entries(o.opts).map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  else { el.type = type; Object.assign(el, o); }
  el.name = key;
  if (type === 'checkbox') el.checked = set[key]; else el.value = set[key];
  el.addEventListener('input', () => {
    const v = type === 'checkbox' ? el.checked : type === 'number' ? el.valueAsNumber : type === 'select' && !isNaN(el.value) ? +el.value : el.value;
    if (v === v) { set[key] = v; draw(); }
  });
  const wrap = document.createElement('label');
  wrap.append(label, el);
  if (cond) conditional.push([wrap, cond]);
  return wrap;
}

function draw() {
  try { localStorage.setItem('jt-einzel', JSON.stringify(set)); } catch {}
  const info = !!tab.info;
  $('panel').hidden = info;
  $('print').hidden = info;
  $('zoom').hidden = info;
  for (const [el, cond] of conditional) el.hidden = !cond(set, tab);
  $('stage').innerHTML = info ? INFO
    : Array.from({ length: set.copies }, (_, i) => `<figure><figcaption>${tab.label} · Seite ${i + 1}</figcaption>${renderPage(tab, set)}</figure>`).join('');
  zoom.apply();
}

for (const [title, fields] of FIELDS) {
  const sec = document.createElement('section');
  sec.append(Object.assign(document.createElement('h2'), { textContent: title }), ...fields.map(field));
  $('panel').append(sec);
}
// Farb-Presets unter der Akzentfarbe
const swatches = Object.assign(document.createElement('div'), { className: 'presets' });
for (const c of ['#e8826f', '#e6b85c', '#8fb59c', '#9db8d2', '#b9a5cf', '#8a8a8a']) {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: ' ' });
  b.style.background = c;
  b.addEventListener('click', () => { set.accent = c; $('panel').querySelector('[name=accent]').value = c; draw(); });
  swatches.append(b);
}
$('panel').querySelector('[name=accent]').closest('label').after(swatches);

for (const t of [...TEMPLATES, INFO_TAB]) {
  const btn = Object.assign(document.createElement('button'), { type: 'button', textContent: t.label });
  btn.addEventListener('click', () => {
    tab = t;
    for (const b of $('layouts').children) b.setAttribute('aria-current', String(b === btn));
    draw();
  });
  $('layouts').append(btn);
}
$('layouts').firstChild.setAttribute('aria-current', 'true');
$('print').addEventListener('click', () => window.print());
document.getElementById('pagestyle').textContent = '@page { size: A5 portrait; margin: 0; }';
draw();
