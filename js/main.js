import { render as renderA5, size as sizeA5 } from './a5.js';
import { render as renderA6, size as sizeA6, perSheet as psA6, mirrored as mirA6 } from './a6.js';
import { FONTS, KEY_NAMES, dragInfo, hasImage, setImage, clearImage, loadImage, fitZoom, imageBox, imageRect, view, render as renderCover, size as sizeCover, pageCss as cssCover } from './cover.js';
import { MONTHS } from './months.js';
import { render as renderMood, size as sizeMood } from './mood.js';
import { INFO } from './info.js';
import { render as renderPocket, size as sizePocket } from './pocket.js';
import { initZoom } from './zoom.js';
import { LANG, t, tn, setLang, locale } from './i18n.js';

const SK = LANG === 'de' ? '' : '-' + LANG; // Speicherschlüssel je Sprache (Texte der Vorgaben sind sprachabhängig)

// perSheet = Seiten je A4-Blatt, mirrored(set) = wechseln Innen/Außen-Ränder (sonst Links/Rechts)
const LAYOUTS = [
  { id: 'a5', booklet: true, label: 'DIN A5 Notebook auf A4', render: renderA5, size: sizeA5, perSheet: 4, mirrored: (s) => s.orient !== 'portrait' },
  { id: 'a6', booklet: true, label: 'DIN A6 Notebook auf A4', render: renderA6, size: sizeA6, perSheet: psA6, mirrored: mirA6 },
  { id: 'cover', label: 'Cover', render: renderCover, size: sizeCover, pageCss: cssCover },
  { id: 'mood', label: 'Moodtracker', render: renderMood, size: sizeMood },
  { id: 'pocket', booklet: true, label: 'PocketMod', render: renderPocket, size: sizePocket, perSheet: 8, total: 8, mirrored: () => false },
  { id: 'info', label: 'Info', info: true },
];

// Standardfarbe je Muster: Punkte sind klein und brauchen mehr Grau (150), Linien/Kästchen 220
const COLOR = (type) => (type === 'dots' ? '#969696' : '#dcdcdc');

const DEFAULTS = {
  coverFmt: 'a6', orient: 'landscape', a6: 'portrait', sheets: 6, cellFrac: 80, type: 'cells', gap: 5, color: '#dcdcdc', width: 0.2,
  mt: 10, mb: 10, mi: 10, mo: 10,
  numH: 'outer', numV: 'bottom', headRows: 0, headColor: '#f2f2f2', numRot: 0, numX: 0, numY: 0, numSize: 3.5, numBoxW: 2, numBoxH: 2,
  paper: 'a4', paperW: 160, paperH: 220, month: new Date().getMonth(), fill: 'none', tone: 'primary', bg: '#3E5669', fg: MONTHS[new Date().getMonth()][2], carton: 'month',
  statsOn: false, statFormat: true, statPages: true, statSheets: false, statPattern: true, statGap: true, statWidth: false, statMargins: false, statsSide: 'back', statsFlow: 'list', statsBox: 0, statsX: 50, statsY: 78, statsSize: 2.8, statsAlign: 'center', statsFont: 'jost',
  title: 'Journal', titleFrame: 'none', titleFramePad: 6, titleFrameW: 0.4, titleFrameSub: true, titleFont: 'jost', subFont: 'jost', freeFont: 'jost', backFont: 'jost', creditFont: 'jost', titleSize: 11, titleAlign: 'center', titleX: 50, titleY: 38, rule: true,
  sub: String(new Date().getFullYear()), subSize: 4.5, subX: 50, subY: 49, freeText: '', freeSize: 3.5, freeAlign: 'left', freeX: 15, freeY: 68,
  credit: 'Made by Carsten', creditSide: 'front', creditSize: 2.8, creditX: 50, creditY: 94,
  backText: '', backSize: 3.5, backAlign: 'center', backX: 50, backY: 92,
  imgMode: 'none', imgZoom: 100, imgX: 0, imgY: 0, imgDim: 0, textAuto: false, textOutline: 'none', outlineW: 0.5,
  cMarks: true, staples: true, stapleInset: 30, stapleLen: 10,
  wkOn: false, wkMode: 'notes', wkYear: 2027, wkWeek: 1, wkFirst: 2, wkType: 'auto', wkGap: 0, wkNType: 'dots', wkNGap: 0, wkTone: 'main', wkColor: '#444444', wkFont: 'jost', wkHeadRow: true, wkTitleSize: 0, wkTitleX: 0, wkTitleY: 0, wkDayX: 0, wkDayY: 0, wkSize: 0, wkRuleW: 0.3,
  mdCards: 4, mdSplit: 'months', mdMonth: (new Date().getMonth() + 1) % 12, mdYear: new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0), mdPad: 1.5, mdHand: false, mdHandCols: 2, mdHandHint: 'Monat / Jahr', mdBack: 'second', mdFlip: 'short', mdNotesTitle: 'Notizen', mdExtra: 0, mdGap: 5, mdMargin: 5, mdLabelCols: 0, mdType: 'grid', mdColor: '#d0d0d0', mdW: 0.2, mdBand: '#d6dae4', mdPalette: 'rainbow', mdTitle: 'Stimmung', mdInfl: 'Einflüsse', mdMoods: 'S Sonnig\nH Heiter\nW Wolkig\nR Regnerisch\nG Gewitter', mdHabits: 'Tagebuch\nMeditation\nDraußen\nBewegung\nKreativ\nLesen', mdFont: 'jost', mdSize: 0, mdRuleColor: '#8c8c8c', mdRuleW: 0.3, mdCut: true,
  ciOn: false, mvGap: 5, mvType: 'auto', ciGap: 5, ciType: 'auto', bdDivider: false, ciHint1: 'Was hat mich beschäftigt? Wie war mein Stresslevel?', ciHint2: 'Schlaf, Bewegung, Zipperlein – was fällt auf?', ciHint3: 'Wie liefen meine Routinen und Beziehungen? Was war mir wichtig?', ciTitleHint: 'Was lief nicht gut? Was ändere ich?', ciHintSize: 2.6, ciHintFont: 'jost', ciTitleA: 'l', ciH1A: 'l', ciH2A: 'l', ciH3A: 'l', bdTitleA: 'l', bdH1A: 'l', bdH2A: 'l', ciTitleX: 0, ciTitleY: 1, ciH1X: 0, ciH1Y: 1, ciH2X: 0, ciH2Y: 1, ciH3X: 0, ciH3Y: 1, bdTitleX: 0, bdTitleY: 1, bdH1X: 0, bdH1Y: 1, bdH2X: 0, bdH2Y: 1, ciTitle: 'Monats-Fazit', ciH1: 'Kopf & Stimmung', ciH2: 'Körper & Energie', ciH3: 'Umfeld & Alltag', bdTitle: 'Brain Dump', bdH1: 'Arbeit', bdH2: 'Privat / Admin', ciFont: 'serif', ciSize: 5.5, ciTitleSize: 8, ciRuleW: 0.3,
  mvOn: false, mvMonth: new Date().getMonth(), mvYear: new Date().getFullYear(), mvWeekendBg: true, mvWeekend: '#f0f0f0', mvWeekendTone: 'soft', mvHabits: 5, mvHabitGrid: true, mvCal: false, mvRule: false, mvRuleTone: 'main', mvRuleColor: '#8c8c8c', mvRuleW: 0.3, mvCalPage: '2', mvText2: 'Highlights', mvDayLetter: true, mvTitleTone: 'main', mvTitleColor: '#3E5669', mvTextTone: 'default', mvTextColor: '#444444', mvMonthSize: 9, mvNumSize: 2.9, mvDaySize: 2.9, mvText2Size: 4.5, mvHead3Size: 9, mvText3Size: 3, mvCalSize: 2.75, mvPos2: false, mvPos3: false, mvText2Font: 'serif', mvHead3Font: 'serif', mvText3Font: 'jost', mvText2X: 0, mvText2Y: 0, mvHead3: '', mvText3: '', mvMonthX: 5, mvMonthY: 5, mvNumX: 0, mvHead3X: 0, mvHead3Y: 0, mvText3X: 0, mvText3Y: 0, mvMonthFont: 'serif', mvDayFont: 'jost', mvNumFont: 'jost',
  inOn: false, inLFont: 'auto', inRFont: 'auto', inFont: 'jost', inKeySet: 'bujo', inClear: true, inFlip: 'short', inKeyNames: KEY_NAMES.join('\n'), inLKey: false, inLKeySize: 3.2, inRKey: false, inRKeySize: 3.2,
  pkMargin: 5, pkGap: 4, pkNum: true, pk1: 'blank', pk2: 'auto', pk3: 'auto', pk4: 'auto', pk5: 'auto', pk6: 'auto', pk7: 'auto', pk8: 'blank',
  inLHead: 'Notizen', inLHeadSize: 6, inLPattern: 'lines', inLGap: 7, inLRuler: 'outer', inLRulerInset: 0, inLRulerShift: 0, inLText: '', inLSize: 3.5, inLAlign: 'left', inLX: 12, inLY: 40,
  inRHead: '', inRHeadSize: 6, inRPattern: 'dots', inRGap: 5, inRRuler: 'none', inRRulerInset: 0, inRRulerShift: 0, inRText: '', inRSize: 3.5, inRAlign: 'left', inRX: 12, inRY: 40,
  bind: 'nest', flip: 'short', numBg: true, numPlace: 'grid', numDist: 6, numColor: '#c8c8c8', foldMarks: true, frame: false, frameLen: 1, guides: false, tints: false, snap: true, testPrint: false,
};

// Innenseite: gleiche Felder für beide Hälften (k = inL Vorderdeckel innen, inR Rückdeckel innen)
const inside = (k) => {
  const on = (s) => s.inOn;
  return [
    [k + 'Font', 'Schrift', 'select', SEL({ auto: 'wie Innenseite', ...FONTS }), on],
    [k + 'Head', 'Überschrift', 'text', {}, on],
    [k + 'HeadSize', 'Überschrift: Größe (mm)', 'number', { min: 2, step: 0.5 }, on],
    [k + 'Key', 'Legende (Bullet-Journal-Key)', 'checkbox', {}, on],
    [k + 'KeySize', 'Legende: Größe (mm)', 'number', { min: 2, step: 0.5 }, (s) => s.inOn && s[k + 'Key']],
    [k + 'Pattern', 'Muster', 'select', SEL({ none: 'Keines', lines: 'Linien', dots: 'Punkte', grid: 'Kariert' }), on],
    [k + 'Gap', 'Abstand (mm)', 'number', { min: 2, step: 0.5 }, on],
    [k + 'Ruler', 'Lineal an der Kante', 'select', SEL({ none: 'Keines', outer: 'Außenkante (14 cm)', bottom: 'Unterkante (9 cm)', top: 'Oberkante (9 cm)' }), on],
    [k + 'RulerInset', 'Lineal: Abstand zur Kante (mm)', 'number', { min: 0, step: 0.5 }, (s) => s.inOn && s[k + 'Ruler'] !== 'none'],
    [k + 'RulerShift', 'Lineal: entlang der Kante (mm)', 'number', { step: 0.5 }, (s) => s.inOn && s[k + 'Ruler'] !== 'none'],
    [k + 'Text', 'Freitext', 'textarea', {}, on],
    [k + 'Size', 'Freitext: Größe (mm)', 'number', { min: 2, step: 0.5 }, on],
    [k + 'Align', 'Freitext: Ausrichtung', 'select', SEL({ left: 'Links', center: 'Mitte', right: 'Rechts' }), on],
    [k, 'Freitext: Pos. (%)', 'xy', { step: 1 }, on],
  ];
};

// [Gruppe, [[key, Label, Typ, Optionen, nur-für-Layout]]] – Reihenfolge = Reihenfolge im Panel
const SEL = (o) => ({ opts: o });
const FIELDS = [
  ['Papier & Farbe', [
    ['coverFmt', 'Heft', 'select', SEL({ a6: 'A6-Heft (A5-Blatt gefaltet)', a5: 'A5-Heft (A4-Blatt gefaltet)' }), 'cover'],
    ['paper', 'Papier', 'select', SEL({ a4: 'A4 (A6: Beschnitt, A5: randlos)', a5: 'A5 (A6: randlos)', custom: 'Eigenes Format' }), 'cover'],
    ['paperW', 'Breite (mm)', 'number', { min: 148.5, step: 1 }, (s) => s.paper === 'custom'],
    ['paperH', 'Höhe (mm)', 'number', { min: 210, step: 1 }, (s) => s.paper === 'custom'],
    ['month', 'Monat', 'select', SEL(Object.fromEntries(MONTHS.map(([mo, name], i) => [i, `${mo} · ${name}`]))), 'cover'],
    ['fg', 'Schriftfarbe', 'color', {}, 'cover'],
    ['fill', 'Hintergrund drucken', 'select', SEL({ none: 'Nein (farbiger Karton)', full: 'Vollfarbe' }), 'cover'],
    ['tone', 'Hintergrundfarbe', 'select', SEL({ primary: 'Dunkel (Hauptfarbe)', soft: 'Hell', accent: 'Akzentfarbe', custom: 'Eigene' }), (s) => s.fill === 'full'],
    ['bg', 'Eigene Hintergrundfarbe', 'color', {}, (s) => s.fill === 'full' && s.tone === 'custom'],
    ['carton', 'Kartonfarbe (nur Vorschau)', 'select', SEL({ month: 'Passend zum Monat', white: 'Weiß', kraft: 'Kraft', dark: 'Dunkel' }), (s) => s.fill === 'none'],
  ]],
  ['Bild', [
    ['photo', 'Bild wählen', 'file', {}, 'cover'],
    ['imgMode', 'Bild als', 'select', SEL({ none: 'Kein Bild', paper: 'Ganzes Papier (mit Beschnitt)', sheet: 'A5-Doppelseite', front: 'Nur Vorderseite', back: 'Nur Rückseite' }), 'cover'],
    ['imgFit', 'Einpassen (ganzes Bild)', 'action', { fn: () => Object.assign(set, { imgZoom: fitZoom(set), imgX: 0, imgY: 0 }) }, (s) => s.imgMode !== 'none'],
    ['imgFill', 'Füllen (Rand beschneiden)', 'action', { fn: () => Object.assign(set, { imgZoom: 100, imgX: 0, imgY: 0 }) }, (s) => s.imgMode !== 'none'],
    ['imgZoom', 'Zoom (%)', 'number', { min: 10, max: 400, step: 5 }, (s) => s.imgMode !== 'none'],
    ['img', 'Verschieben (%)', 'xy', { step: 1 }, (s) => s.imgMode !== 'none'],
    ['imgDim', 'Abdunkeln (+) / Aufhellen (−) (%)', 'number', { min: -80, max: 80, step: 5 }, (s) => s.imgMode !== 'none'],
    ['photoDel', 'Bild entfernen', 'action', { fn: () => { clearImage(); set.imgMode = 'none'; } }, () => hasImage()],
  ]],
  ['Lesbarkeit', [
    ['textAuto', 'Schriftfarbe automatisch anpassen', 'checkbox', {}, 'cover'],
    ['textOutline', 'Schrift-Rahmen', 'select', SEL({ none: 'Keiner', auto: 'Automatisch (Gegenfarbe)', light: 'Hell', dark: 'Dunkel' }), 'cover'],
    ['outlineW', 'Rahmenbreite (mm)', 'number', { min: 0.1, step: 0.1 }, (s) => s.textOutline !== 'none'],
  ]],
  ['Titel', [
    ['title', 'Titel (Enter = neue Zeile)', 'textarea', {}, 'cover'],
    ['titleFont', 'Schrift', 'select', SEL(FONTS), 'cover'],
    ['titleSize', 'Größe (mm)', 'number', { min: 2, step: 0.5 }, 'cover'],
    ['titleAlign', 'Ausrichtung', 'select', SEL({ left: 'Links', center: 'Mitte', right: 'Rechts' }), 'cover'],
    ['title', 'Pos. (%)', 'xy', { step: 1 }, 'cover'],
    ['rule', 'Akzentlinie unter dem Titel', 'checkbox', {}, 'cover'],
    ['titleFrame', 'Rahmen um den Titel', 'select', SEL({ none: 'Kein Rahmen', simple: 'Einfach', double: 'Doppelt (außen 2× so dick)' }), 'cover'],
    ['titleFrameW', 'Rahmen: Linienstärke innen (mm)', 'number', { min: 0.1, step: 0.1 }, (s) => s.titleFrame !== 'none'],
    ['titleFramePad', 'Rahmen: Abstand zum Text (mm)', 'number', { min: 0, step: 0.5 }, (s) => s.titleFrame !== 'none'],
    ['titleFrameSub', 'Rahmen: Untertitel einschließen', 'checkbox', {}, (s) => s.titleFrame !== 'none'],
  ]],
  ['Untertitel', [
    ['sub', 'Untertitel', 'text', {}, 'cover'],
    ['subFont', 'Schrift', 'select', SEL(FONTS), 'cover'],
    ['subSize', 'Größe (mm)', 'number', { min: 2, step: 0.5 }, 'cover'],
    ['sub', 'Pos. (%)', 'xy', { step: 1 }, 'cover'],
  ]],
  ['Freitext Vorderseite', [
    ['freeText', 'Text', 'textarea', {}, 'cover'],
    ['freeFont', 'Schrift', 'select', SEL(FONTS), 'cover'],
    ['freeSize', 'Größe (mm)', 'number', { min: 2, step: 0.5 }, 'cover'],
    ['freeAlign', 'Ausrichtung', 'select', SEL({ left: 'Links', center: 'Mitte', right: 'Rechts' }), 'cover'],
    ['free', 'Pos. (%)', 'xy', { step: 1 }, 'cover'],
  ]],
  ['Freitext Rückseite', [
    ['backText', 'Text', 'textarea', {}, 'cover'],
    ['backFont', 'Schrift', 'select', SEL(FONTS), 'cover'],
    ['backSize', 'Größe (mm)', 'number', { min: 2, step: 0.5 }, 'cover'],
    ['backAlign', 'Ausrichtung', 'select', SEL({ left: 'Links', center: 'Mitte', right: 'Rechts' }), 'cover'],
    ['back', 'Pos. (%)', 'xy', { step: 1 }, 'cover'],
  ]],
  ['Buchdaten', [
    ['statsOn', 'Buchdaten auf dem Cover anzeigen', 'checkbox', {}, 'cover'],
    ['statFormat', 'Format (A5 / A6, hoch / quer)', 'checkbox', {}, (s) => s.statsOn],
    ['statPages', 'Seitenanzahl', 'checkbox', {}, (s) => s.statsOn],
    ['statSheets', 'A4-Blätter', 'checkbox', {}, (s) => s.statsOn],
    ['statPattern', 'Muster', 'checkbox', {}, (s) => s.statsOn],
    ['statGap', 'Abstand', 'checkbox', {}, (s) => s.statsOn],
    ['statWidth', 'Strichstärke', 'checkbox', {}, (s) => s.statsOn],
    ['statMargins', 'Ränder', 'checkbox', {}, (s) => s.statsOn],
    ['statsSide', 'Auf', 'select', SEL({ back: 'Rückseite', front: 'Vorderseite', inL: 'Innen links (Vorderdeckel)', inR: 'Innen rechts (Rückdeckel)' }), (s) => s.statsOn],
    ['statsFlow', 'Darstellung', 'select', SEL({ list: 'Untereinander', inline: 'Fließtext (hintereinander)' }), (s) => s.statsOn],
    ['statsBox', 'Breite des Fließtexts (mm, 0=auto)', 'number', { min: 0, step: 1 }, (s) => s.statsOn && s.statsFlow === 'inline'],
    ['statsFont', 'Schrift', 'select', SEL(FONTS), (s) => s.statsOn],
    ['statsSize', 'Größe (mm)', 'number', { min: 1.5, step: 0.1 }, (s) => s.statsOn],
    ['statsAlign', 'Ausrichtung', 'select', SEL({ left: 'Links', center: 'Mitte', right: 'Rechts' }), (s) => s.statsOn],
    ['stats', 'Pos. (%)', 'xy', { step: 1 }, (s) => s.statsOn],
  ]],
  ['Signatur', [
    ['credit', 'Text', 'text', {}, 'cover'],
    ['creditFont', 'Schrift', 'select', SEL(FONTS), 'cover'],
    ['creditSide', 'Signatur auf', 'select', SEL({ front: 'Vorderseite', back: 'Rückseite', none: 'Nirgends' }), 'cover'],
    ['creditSize', 'Größe (mm)', 'number', { min: 1.5, step: 0.5 }, 'cover'],
    ['credit', 'Pos. (%)', 'xy', { step: 1 }, 'cover'],
  ]],
  ['Innenseite', [
    ['inOn', 'Innenseite drucken (2. Seite)', 'checkbox', {}, 'cover'],
    ['inFont', 'Schrift', 'select', SEL(FONTS), (s) => s.inOn],
    ['inClear', 'Freitext: Muster endet über dem Text', 'checkbox', {}, (s) => s.inOn],
    ['inKeySet', 'Legende: Symbole', 'select', SEL({ bujo: 'Bullet Journal', box: 'Kästchen', simple: 'Einfach' }), (s) => s.inOn && (s.inLKey || s.inRKey)],
    ['inKeyNames', 'Legende: Namen (eine Zeile je Zeichen)', 'textarea', {}, (s) => s.inOn && (s.inLKey || s.inRKey)],
    ['inFlip', 'Wenden über', 'select', SEL({ short: 'Kurze Kante', long: 'Lange Kante' }), (s) => s.inOn],
  ]],
  ['Innen links (Vorderdeckel)', inside('inL')],
  ['Innen rechts (Rückdeckel)', inside('inR')],
  ['Cover-Marken', [
    ['cMarks', 'Schnitt- und Falzmarken', 'checkbox', {}, 'cover'],
    ['staples', 'Tackerpunkte am Falz', 'checkbox', {}, 'cover'],
    ['stapleLen', 'Tackermarke: Länge (mm)', 'number', { min: 1, step: 1 }, (s) => s.staples],
    ['stapleInset', 'Tackerpunkte: Abstand vom Rand (mm)', 'number', { min: 5, step: 1 }, (s) => s.staples],
  ]],
  ['Heft', [
    ['orient', 'Blatt', 'select', SEL({ landscape: 'A4 quer (A5 hoch)', portrait: 'A4 hoch (A5 quer)' }), 'a5'],
    ['a6', 'Seiten', 'select', SEL({ landscape: 'A6 quer', portrait: 'A6 hoch (90° gedreht)' }), 'a6'],
    ['bind', 'Heften', 'select', SEL({ nest: 'ineinander (Mitte heften)', row: 'in Reihe (Blätter einzeln falten, stapeln)' }), 'a5'],
    ['sheets', 'A4-Blätter', 'number', { min: 1, max: 40, step: 1 }, () => layout.id !== 'pocket']]],
  ['Monatsübersicht', [
    ['mvOn', 'Monatsübersicht (Seite 2 und 3)', 'checkbox', {}, 'a5'],
    ['mvType', 'Muster auf diesen Seiten', 'select', SEL({ auto: 'wie Heft', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' }), (s) => s.mvOn && layout.id === 'a5'],
    ['mvGap', 'Abstand auf diesen Seiten (mm, 0=wie Heft)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvMonth', 'Monat', 'select', SEL(Object.fromEntries(MONTHS.map(([n], i) => [i, n]))), (s) => s.mvOn && layout.id === 'a5'],
    ['mvYear', 'Jahr', 'number', { min: 1900, max: 2200, step: 1 }, (s) => s.mvOn && layout.id === 'a5'],
  ]],
  ['Übersicht: Darstellung', [
    ['mvWeekendBg', 'Wochenende einfärben', 'checkbox', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvWeekendTone', 'Wochenende: Farbe von', 'select', SEL({ soft: 'Monatsfarbe hell', accent: 'Monatsfarbe Akzent', custom: 'Eigene Farbe' }), (s) => s.mvOn && s.mvWeekendBg && layout.id === 'a5'],
    ['mvWeekend', 'Wochenende: Eigenfarbe', 'color', {}, (s) => s.mvOn && s.mvWeekendBg && s.mvWeekendTone === 'custom' && layout.id === 'a5'],
    ['mvTitleTone', 'Titel: Farbe von', 'select', SEL({ default: 'Grau (Standard)', main: 'Monatsfarbe Haupt', dark: 'Monatsfarbe dunkel', custom: 'Eigene Farbe' }), (s) => s.mvOn && layout.id === 'a5'],
    ['mvTitleColor', 'Titel: Eigenfarbe', 'color', {}, (s) => s.mvOn && s.mvTitleTone === 'custom' && layout.id === 'a5'],
    ['mvTextTone', 'Texte: Farbe von', 'select', SEL({ default: 'Grau (Standard)', main: 'Monatsfarbe Haupt', dark: 'Monatsfarbe dunkel', custom: 'Eigene Farbe' }), (s) => s.mvOn && layout.id === 'a5'],
    ['mvTextColor', 'Texte: Eigenfarbe', 'color', {}, (s) => s.mvOn && s.mvTextTone === 'custom' && layout.id === 'a5'],
    ['mvRule', 'Linie über und unter den Tagen', 'checkbox', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvRuleTone', 'Linie: Farbe von', 'select', SEL({ main: 'Monatsfarbe Haupt', dark: 'Monatsfarbe dunkel', accent: 'Monatsfarbe Akzent', custom: 'Eigene Farbe' }), (s) => s.mvOn && s.mvRule && layout.id === 'a5'],
    ['mvRuleColor', 'Linie: Eigenfarbe', 'color', {}, (s) => s.mvOn && s.mvRule && s.mvRuleTone === 'custom' && layout.id === 'a5'],
    ['mvRuleW', 'Linie: Stärke (mm)', 'number', { min: 0.05, step: 0.05 }, (s) => s.mvOn && s.mvRule && layout.id === 'a5'],
    ['mvCal', 'Kalender (oben rechts)', 'checkbox', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvCalPage', 'Kalender: Seite', 'select', SEL({ 2: 'Seite 2', 3: 'Seite 3' }), (s) => s.mvOn && s.mvCal && layout.id === 'a5'],
    ['mvCalSize', 'Kalender: Schriftgröße (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && s.mvCal && layout.id === 'a5'],
    ['mvHabits', 'Habit-Tracker: Spalten (Seite 3, rechts)', 'number', { min: 0, max: 12, step: 1 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvHabitGrid', 'Habit-Tracker: Raster um die Kästchen', 'checkbox', {}, (s) => s.mvOn && s.mvHabits > 0 && layout.id === 'a5'],
  ]],
  ['Übersicht: Seite 2', [
    ['mvMonthFont', 'Monatsname: Schrift', 'select', SEL(FONTS), (s) => s.mvOn && layout.id === 'a5'],
    ['mvMonthSize', 'Monatsname: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvNumFont', 'Tageszahlen und Kalender: Schrift', 'select', SEL(FONTS), (s) => s.mvOn && layout.id === 'a5'],
    ['mvNumSize', 'Tageszahlen: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvDayFont', 'Wochentage: Schrift', 'select', SEL(FONTS), (s) => s.mvOn && layout.id === 'a5'],
    ['mvDayLetter', 'Wochentage: nur ein Buchstabe', 'checkbox', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvDaySize', 'Wochentage: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvText2', 'Text über den Tagen', 'text', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvText2Font', 'Text über den Tagen: Schrift', 'select', SEL(FONTS), (s) => s.mvOn && layout.id === 'a5'],
    ['mvText2Size', 'Text über den Tagen: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvPos2', 'Positionen anpassen', 'checkbox', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvMonth', 'Monatsname: Pos. (mm)', 'xy', { step: 0.5 }, (s) => s.mvOn && s.mvPos2 && layout.id === 'a5'],
    ['mvNumX', 'Tageszahlen: Versatz x (mm)', 'number', { step: 0.5 }, (s) => s.mvOn && s.mvPos2 && layout.id === 'a5'],
    ['mvText2', 'Text über den Tagen: Pos. (mm)', 'xy', { step: 0.5 }, (s) => s.mvOn && s.mvPos2 && layout.id === 'a5'],
  ]],
  ['Übersicht: Seite 3', [
    ['mvHead3', 'Überschrift', 'text', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvHead3Font', 'Überschrift: Schrift', 'select', SEL(FONTS), (s) => s.mvOn && layout.id === 'a5'],
    ['mvHead3Size', 'Überschrift: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvText3', 'Freitext', 'textarea', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvText3Font', 'Freitext: Schrift', 'select', SEL(FONTS), (s) => s.mvOn && layout.id === 'a5'],
    ['mvText3Size', 'Freitext: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.mvOn && layout.id === 'a5'],
    ['mvPos3', 'Positionen anpassen', 'checkbox', {}, (s) => s.mvOn && layout.id === 'a5'],
    ['mvHead3', 'Überschrift: Pos. (mm)', 'xy', { step: 0.5 }, (s) => s.mvOn && s.mvPos3 && layout.id === 'a5'],
    ['mvText3', 'Freitext: Pos. (mm)', 'xy', { step: 0.5 }, (s) => s.mvOn && s.mvPos3 && layout.id === 'a5'],
  ]],
  ['Moodtracker', [
    ['mdCards', 'Karten je A4-Blatt', 'select', SEL({ 4: '4', 2: '2', 1: '1' })],
    ['mdSplit', 'Monate auf den Karten', 'select', SEL({ months: 'fortlaufend (ein Monat je Karte)', same: 'alle gleich', halves: 'links 1. Hälfte, rechts 2. Hälfte' }), (s) => s.mdCards > 1],
    ['mdBack', 'Rückseite', 'select', SEL({ second: 'zweite Monatshälfte', same: 'gleich wie vorn', notes: 'Notizen (nur Raster)', none: 'keine (einseitig)' })],
    ['mdFlip', 'Wenden über', 'select', SEL({ short: 'Kurze Kante', long: 'Lange Kante' }), (s) => s.mdBack !== 'none'],
    ['mdNotesTitle', 'Notizen: Titel', 'text', {}, (s) => s.mdBack === 'notes'],
    ['mdHand', 'Monat und Jahr von Hand schreiben (Streifen links)', 'checkbox'],
    ['mdHandCols', 'Streifen: Breite (Spalten)', 'number', { min: 1, max: 4, step: 1 }, (s) => s.mdHand],
    ['mdHandHint', 'Streifen: Hinweistext', 'text', {}, (s) => s.mdHand],
    ['mdMonth', 'Monat', 'select', SEL(Object.fromEntries(MONTHS.map(([n], i) => [i, n])))],
    ['mdYear', 'Jahr', 'number', { min: 1900, max: 2200, step: 1 }],
    ['mdTitle', 'Titel', 'text'],
    ['mdMoods', 'Stimmungen (eine Zeile je Stufe, erster Buchstabe vorweg)', 'textarea'],
    ['mdPalette', 'Farben der Stufen', 'select', SEL({ rainbow: 'Regenbogen', cool: 'Kühl', warm: 'Warm', gray: 'Grau', none: 'Keine' })],
    ['mdInfl', 'Titel der Einflüsse', 'text'],
    ['mdHabits', 'Einflüsse (eine Zeile je Gewohnheit)', 'textarea'],
    ['mdBand', 'Farbe der Titelbänder', 'color'],
    ['mdFont', 'Schrift', 'select', SEL(FONTS)],
    ['mdExtra', 'Zusatzzeilen unten', 'number', { min: 0, step: 1 }],
    ['mdPad', 'Text: Abstand links (mm)', 'number', { min: 0, step: 0.5 }],
    ['mdSize', 'Schriftgröße (mm, 0=auto)', 'number', { min: 0, step: 0.1 }],
    ['mdType', 'Muster', 'select', SEL({ grid: 'Kariert', lines: 'Linien', dots: 'Punkte', cells: 'Kariert (U-Form)', blank: 'Blanko' })],
    ['mdGap', 'Abstand (mm)', 'number', { min: 2, step: 0.5 }],
    ['mdColor', 'Musterfarbe', 'color'],
    ['mdW', 'Muster: Stärke (mm)', 'number', { min: 0.05, step: 0.05 }],
    ['mdMargin', 'Rand der Karte (mm)', 'number', { min: 0, step: 0.5 }],
    ['mdLabelCols', 'Spalten für Beschriftung (0=10)', 'number', { min: 0, step: 1 }],
    ['mdRuleColor', 'Linien: Farbe', 'color'],
    ['mdRuleW', 'Linien: Stärke (mm)', 'number', { min: 0.05, step: 0.05 }],
    ['mdCut', 'Schnittlinien um die Karten', 'checkbox'],
  ]],
  ['Wochenkalender', [
    ['wkOn', 'Wochenkalender (eine Woche je Doppelseite)', 'checkbox', {}, 'a5'],
    ['wkMode', 'Aufbau', 'select', SEL({ notes: 'Woche + Notizseite', equal: 'Woche auf 2 Seiten', single: 'Eine Woche pro Seite' }), (s) => s.wkOn && layout.id === 'a5'],
    ['wkYear', 'Jahr', 'number', { min: 1900, max: 2200, step: 1 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkWeek', 'Erste Woche (KW)', 'number', { min: 1, max: 53, step: 1 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkFirst', 'Erste Seite (links)', 'number', { min: 1, step: 1 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkType', 'Muster der Woche', 'select', SEL({ auto: 'wie Heft', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' }), (s) => s.wkOn && layout.id === 'a5'],
    ['wkGap', 'Abstand der Woche (mm, 0=wie Heft)', 'number', { min: 0, step: 0.5 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkNType', 'Muster der Notizseite', 'select', SEL({ auto: 'wie Heft', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' }), (s) => s.wkOn && s.wkMode === 'notes' && layout.id === 'a5'],
    ['wkNGap', 'Abstand der Notizseite (mm, 0=wie Heft)', 'number', { min: 0, step: 0.5 }, (s) => s.wkOn && s.wkMode === 'notes' && layout.id === 'a5'],
    ['wkTone', 'Farbe von', 'select', SEL({ main: 'Wochenfarbe Haupt', dark: 'Wochenfarbe dunkel', accent: 'Wochenfarbe Akzent', custom: 'Eigene Farbe', gray: 'Grau' }), (s) => s.wkOn && layout.id === 'a5'],
    ['wkColor', 'Eigenfarbe', 'color', {}, (s) => s.wkOn && s.wkTone === 'custom' && layout.id === 'a5'],
    ['wkFont', 'Schrift', 'select', SEL(FONTS), (s) => s.wkOn && layout.id === 'a5'],
    ['wkTitleSize', 'Titel: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkHeadRow', 'Monat/KW in eigener Zeile (aus: im Rand, spart eine Zeile)', 'checkbox', {}, (s) => s.wkOn && layout.id === 'a5'],
    ['wkTitle', 'Monat/KW: Pos. (mm)', 'xy', { step: 0.5 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkDay', 'Tage: Pos. (mm)', 'xy', { step: 0.5 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkSize', 'Tage: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.wkOn && layout.id === 'a5'],
    ['wkRuleW', 'Linie: Stärke (mm)', 'number', { min: 0.05, step: 0.05 }, (s) => s.wkOn && layout.id === 'a5'],
  ]],
  ['Check-in und Brain Dump', [
    ['ciOn', 'Monthly Check-in (Seite 4) und Brain Dump (Seite 5)', 'checkbox', {}, 'a5'],
    ['ciType', 'Muster auf diesen Seiten', 'select', SEL({ auto: 'wie Heft', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' }), (s) => s.ciOn && layout.id === 'a5'],
    ['ciGap', 'Abstand auf diesen Seiten (mm, 0=wie Heft)', 'number', { min: 0, step: 0.5 }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciTitle', 'Seite 4: Titel', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciTitle', 'Pos. (mm)', 'xy', { step: 0.5, align: true }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciTitleHint', 'Seite 4: Titel-Hinweis', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciH1', 'Seite 4: Feld 1', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciH1', 'Pos. (mm)', 'xy', { step: 0.5, align: true }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciHint1', 'Feld 1: Hinweis', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciH2', 'Seite 4: Feld 2', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciH2', 'Pos. (mm)', 'xy', { step: 0.5, align: true }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciHint2', 'Feld 2: Hinweis', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciH3', 'Seite 4: Feld 3', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciH3', 'Pos. (mm)', 'xy', { step: 0.5, align: true }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciHint3', 'Feld 3: Hinweis', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['bdTitle', 'Seite 5: Titel', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['bdTitle', 'Pos. (mm)', 'xy', { step: 0.5, align: true }, (s) => s.ciOn && layout.id === 'a5'],
    ['bdH1', 'Seite 5: Feld 1', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['bdH1', 'Pos. (mm)', 'xy', { step: 0.5, align: true }, (s) => s.ciOn && layout.id === 'a5'],
    ['bdH2', 'Seite 5: Feld 2', 'text', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['bdH2', 'Pos. (mm)', 'xy', { step: 0.5, align: true }, (s) => s.ciOn && layout.id === 'a5'],
    ['bdDivider', 'Seite 5: Trennlinie zwischen den Spalten', 'checkbox', {}, (s) => s.ciOn && layout.id === 'a5'],
    ['ciFont', 'Überschriften und Titel: Schrift', 'select', SEL(FONTS), (s) => s.ciOn && layout.id === 'a5'],
    ['ciTitleSize', 'Seitentitel: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciHintFont', 'Hinweise: Schrift', 'select', SEL(FONTS), (s) => s.ciOn && layout.id === 'a5'],
    ['ciHintSize', 'Hinweise: Größe (mm)', 'number', { min: 1, step: 0.5 }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciSize', 'Feld-Überschriften: Größe (mm, 0=auto)', 'number', { min: 0, step: 0.5 }, (s) => s.ciOn && layout.id === 'a5'],
    ['ciRuleW', 'Linie unter Überschrift: Stärke (mm)', 'number', { min: 0.05, step: 0.05 }, (s) => s.ciOn && layout.id === 'a5'],
  ]],
  ['PocketMod', [
    ['pkMargin', 'Rand (mm)', 'number', { min: 0, step: 0.5 }],
    ['pkGap', 'Abstand (mm)', 'number', { min: 2, step: 0.5 }],
    ['pkNum', 'Seitenzahlen (Seite 2–7)', 'checkbox'],
    ['pk1', 'Seite 1 (Cover)', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['pk2', 'Seite 2', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['pk3', 'Seite 3', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['pk4', 'Seite 4', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['pk5', 'Seite 5', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['pk6', 'Seite 6', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['pk7', 'Seite 7', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['pk8', 'Seite 8 (Rückseite)', 'select', SEL({ auto: 'wie Standard-Muster', lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
  ]],
  ['Muster', [
    ['type', 'Muster', 'select', SEL({ lines: 'Linien', grid: 'Kariert', cells: 'Kariert (U-Form)', dots: 'Punkte', blank: 'Blanko' })],
    ['gap', 'Abstand (mm)', 'number', { min: 2, step: 0.5 }, () => layout.id !== 'pocket'],
    ['cellFrac', 'U-Form: Strichhöhe (%)', 'number', { min: 30, max: 100, step: 5 }, (s) => s.type === 'cells'],
    ['color', 'Farbe', 'color'],
    ['width', 'Stärke (mm)', 'number', { min: 0.05, step: 0.05 }],
    ['frame', 'Rahmen an den Ecken', 'checkbox'],
    ['frameLen', 'Rahmen: Armlänge (Zellen)', 'number', { min: 0.5, step: 0.5 }, (s) => s.frame],
  ]],
  ['Ränder (mm)', [
    ['mt', 'Oben', 'number', { min: 0 }, () => layout.id !== 'pocket'], ['mb', 'Unten', 'number', { min: 0 }, () => layout.id !== 'pocket'],
    ['mi', ['Innen (Falz)', 'Links'], 'number', { min: 0 }, () => layout.id !== 'pocket'], ['mo', ['Außen', 'Rechts'], 'number', { min: 0 }, () => layout.id !== 'pocket'],
  ]],
  ['Seitenzahl', [
    ['headRows', 'Kopfzone (Zeilen)', 'number', { min: 0, step: 1 }],
    ['headColor', 'Kopfzone Farbe', 'color'],
    ['numPlace', 'Lage', 'select', SEL({ grid: 'Im Raster', margin: 'Im Rand (außerhalb des Rasters)' })],
    ['numDist', 'Abstand vom Papierrand (mm)', 'number', { min: 1, step: 0.5 }, (s) => s.numPlace === 'margin'],
    ['numH', 'Horizontal', 'select', SEL({ outer: 'Außen', inner: 'Innen', center: 'Mitte', left: 'Links', right: 'Rechts', none: 'Keine' })],
    ['numV', 'Vertikal', 'select', SEL({ top: 'Oben', bottom: 'Unten' })],
    ['numRot', 'Drehung', 'select', SEL({ 0: '0°', 90: '90°', 270: '270°' })],
    ['num', 'Versatz (mm)', 'xy', { step: 0.5 }],
    ['numBoxW', 'Feldbreite (Rasterzellen)', 'number', { min: 0.5, step: 0.5 }],
    ['numBoxH', 'Feldhöhe (Rasterzellen)', 'number', { min: 0.5, step: 0.5 }, (s) => s.numPlace !== 'margin'],
    ['numSize', 'Größe (mm)', 'number', { min: 1, step: 0.5 }],
    ['numColor', 'Farbe', 'color'],
    ['numBg', 'Feld weiß hinterlegen', 'checkbox', {}, (s) => s.numPlace !== 'margin'],
  ]],
  ['Marken', [
    ['foldMarks', 'Falz-/Schnittmarken drucken', 'checkbox'],
  ]],
  ['Duplex', [['flip', 'Wenden über', 'select', SEL({ short: 'Kurze Kante', long: 'Lange Kante' }), () => layout.id !== 'pocket']]],
];

// Vorgabetexte in der gewählten Sprache
for (const k of ['mdHandHint', 'mdNotesTitle', 'mdTitle', 'mdInfl', 'mdMoods', 'mdHabits', 'ciHint1', 'ciHint2', 'ciHint3', 'ciTitleHint', 'ciTitle', 'ciH1', 'ciH2', 'ciH3', 'bdTitle', 'bdH1', 'bdH2', 'mvText2', 'inLHead']) DEFAULTS[k] = t(DEFAULTS[k]);

let set = { ...DEFAULTS };
try {
  const saved = JSON.parse(localStorage.getItem('jt-settings' + SK));
  // Alte Einstellungen (vor dem Raster-Feld) hatten numOff/numX = −2: verwerfen, sonst sitzt die Zahl versetzt
  if (saved && 'numOff' in saved) { delete saved.numOff; delete saved.numX; }
  // Legendennamen waren früher englisch: unveränderte alte Standardliste durch die deutsche ersetzen
  if (saved?.inKeyNames === 'Task\nEvent\nAppointment\nIn progress\nCompleted\nCancelled\nMigrated\nNote\nIdea\nExplore\nUrgent') delete saved.inKeyNames;
  Object.assign(set, saved);
} catch {}
const START = LAYOUTS[1]; // Standard-Layout: A6 auf A4
let layout = START;
try { layout = LAYOUTS.find((l) => l.id === localStorage.getItem('jt-layout')) || START; } catch {}

const $ = (id) => document.getElementById(id);
const zoom = initZoom($('stage'), $('zoom'));

// Schalter (nur Vorschau, nie im Druck) in der Leiste über der Vorschau: Hilfslinien und Hilfsfarben
const toggles = [['guides', t('Hilfslinien')], ['tints', t('Hilfsfarben')], ['snap', t('Einrasten')]].map(([key, text]) => {
  const label = Object.assign(document.createElement('label'), { className: 'guides-toggle', innerHTML: `<input type="checkbox"> ${text}` });
  label.firstChild.addEventListener('input', (e) => { set[key] = e.target.checked; draw(); });
  return [key, label];
});
toggles[0][1].style.marginLeft = 'auto';
$('zoom').append(...toggles.map(([, l]) => l));

// Testdruck: alle sichtbaren Einstellungen als [Überschrift, Text]-Zeilen
function summary() {
  const shown = (only) => (typeof only === 'function' ? only(set) : !only || only === layout.id);
  const lines = FIELDS.filter(([title]) => !COVER.has(title) && !MOOD.has(title)).map(([title, fields]) => [title, fields.filter(([key, , , , only]) => key !== 'testPrint' && shown(only)).map(([key, label, type, o]) => {
    const name = t(Array.isArray(label) ? label[layout.mirrored?.(set) ? 0 : 1] : label);
    const gray = type === 'color' && /^#([0-9a-f]{2})\1\1$/i.test(set[key]) ? parseInt(set[key].slice(1, 3), 16) : null; // Grautöne wie im Panel als Zahl
    const v = type === 'select' ? t(o.opts[set[key]]) : type === 'checkbox' ? (set[key] ? t('ja') : t('nein')) : gray !== null ? `${gray} (${set[key]})` : set[key];
    return `${name}: ${v}`;
  }).join(' · ')]).filter(([, text]) => text);
  return [[t('Testdruck'), `${new Date().toLocaleDateString(locale)} · ${t(layout.label)} · ${tn('{n} Seiten', layout.total ?? layout.perSheet * set.sheets)}`], ...lines.map(([h, x]) => [t(h), x])];
}

function draw() {
  for (const [key, label] of toggles) label.firstChild.checked = set[key];
  toggles.find(([k]) => k === 'snap')[1].hidden = layout.id !== 'cover'; // Einrasten gibt es nur beim Cover
  try { localStorage.setItem('jt-settings' + SK, JSON.stringify(set)); } catch {}
  $('panel').hidden = !!layout.info;
  $('print').hidden = !!layout.info;
  $('testprint').hidden = !layout.booklet || layout.id === 'pocket';
  $('testprint').firstChild.checked = set.testPrint;
  $('zoom').hidden = !layout.render;
  $('stage').innerHTML = layout.info ? INFO : layout.render
    ? layout.render(set.testPrint && layout.booklet ? { ...set, note: summary() } : set).map((s) => `<figure><figcaption>${s.title}</figcaption>${s.svg}</figure>`).join('')
    : `<p class="placeholder">${t(layout.label)}: ${t('noch nicht implementiert')}</p>`;
  for (const [node, mirrored, plain] of dynLabels) node.data = layout.mirrored?.(set) ? mirrored : plain;
  for (const [el, only, cover] of onlyFor) {
    el.hidden = (cover ? layout.id !== cover : !layout.booklet) || (typeof only === 'function' ? !only(set) : only !== undefined && only !== layout.id);
  }
  for (const sec of $('panel').querySelectorAll('details')) sec.hidden = [...sec.querySelectorAll('.fields > label')].every((l) => l.hidden);
  if (layout.size) {
    const sheet = layout.size(set);
    document.getElementById('pagestyle').textContent = `@page { size: ${layout.pageCss?.(set) ?? `A4 ${sheet.w > sheet.h ? 'landscape' : 'portrait'}`}; margin: 0; }`;
    zoom.setSheet(sheet.preview ?? sheet);
  }
  paintFg();
  zoom.apply();
  $('info').textContent = layout.booklet ? tn('{n} Seiten', layout.total ?? layout.perSheet * set.sheets) : '';
}

// Felder mit zwei Beschriftungen: [Textknoten, Innen/Außen-Variante, Links/Rechts-Variante]
const dynLabels = [];
const onlyFor = []; // alle Felder: [Element, Layout-ID oder Funktion(set) oder undefined, Cover-Feld?]
const MOOD = new Set(['Moodtracker', 'PocketMod']); // Blöcke nur für den jeweiligen Reiter (Layout-ID siehe OWNER)
const OWNER = { Moodtracker: 'mood', PocketMod: 'pocket' };
const COVER = new Set(['Papier & Farbe', 'Bild', 'Lesbarkeit', 'Titel', 'Untertitel', 'Freitext Vorderseite', 'Freitext Rückseite', 'Buchdaten', 'Signatur', 'Innenseite', 'Innen links (Vorderdeckel)', 'Innen rechts (Rückdeckel)', 'Cover-Marken']); // Blöcke nur für den Cover-Reiter

function field([key, label, type, o = {}, only], cover) {
  if (type === 'file' || type === 'action') {
    const wrap = document.createElement('label');
    wrap.className = 'stack';
    if (type === 'file') {
      const el = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
      el.addEventListener('change', async () => {
        if (!el.files[0]) return;
        await setImage(el.files[0]);
        if (set.imgMode === 'none') { set.imgMode = 'paper'; $('panel').querySelector('[name=imgMode]').value = 'paper'; }
        el.value = '';
        draw();
      });
      wrap.append(t(label), el);
    } else {
      wrap.append(btn(t(label), () => { o.fn(); syncFields(); draw(); }));
    }
    onlyFor.push([wrap, only, cover]);
    return wrap;
  }
  if (type === 'xy') {
    // zwei kurze Zahlenfelder (x, y) in einer Zeile: key + 'X' und key + 'Y'
    const wrap = document.createElement('label');
    wrap.className = 'xy';
    wrap.append(t(label));
    if (o.align) {
      // Ausrichtung des Textes: key + 'A' = l | c | r
      const sel = Object.assign(document.createElement('select'), { name: key + 'A', title: t('Ausrichtung') });
      sel.innerHTML = `<option value="l">${t('links')}</option><option value="c">${t('mitte')}</option><option value="r">${t('rechts')}</option>`;
      sel.value = set[key + 'A'];
      sel.addEventListener('input', () => { set[key + 'A'] = sel.value; draw(); });
      wrap.append(sel);
    }
    for (const ax of ['X', 'Y']) {
      const el = Object.assign(document.createElement('input'), { type: 'number', name: key + ax, step: o.step, title: t(ax === 'X' ? 'horizontal' : 'vertikal') });
      el.value = set[key + ax];
      el.addEventListener('input', () => { if (el.valueAsNumber === el.valueAsNumber) { set[key + ax] = el.valueAsNumber; draw(); } });
      const part = document.createElement('span');
      part.append(ax.toLowerCase() + ' ', el);
      wrap.append(part);
    }
    onlyFor.push([wrap, only, cover]);
    return wrap;
  }
  const el = document.createElement(type === 'select' ? 'select' : type === 'textarea' ? 'textarea' : 'input');
  if (type === 'textarea') {
    el.rows = key === 'title' ? 2 : 3;
  } else if (type === 'select') {
    el.innerHTML = Object.entries(o.opts).map(([v, text]) => `<option value="${v}">${t(text)}</option>`).join('');
  } else {
    el.type = type;
    Object.assign(el, o);
  }
  el.name = key;
  if (type === 'checkbox') el.checked = set[key]; else el.value = set[key];
  el.addEventListener('input', () => {
    const v = type === 'checkbox' ? el.checked : type === 'number' ? el.valueAsNumber : type === 'select' && !isNaN(el.value) ? +el.value : el.value;
    if (v === v) {
      // Musterwechsel: unveränderte Standardfarbe des alten Musters wandert mit
      if (key === 'type' && set.color === COLOR(set.type)) $('panel').querySelector('[name=color]').value = set.color = COLOR(v);
      set[key] = v;
      if (key === 'month') $('panel').querySelector('[name=fg]').value = set.fg = MONTHS[v][2]; // Schrift passend zum Monat
      draw();
    }
  });
  const wrap = document.createElement('label');
  if (type === 'text' || type === 'textarea') wrap.className = 'stack'; // Beschriftung über dem Feld, volle Breite
  const text = document.createTextNode(t(Array.isArray(label) ? label[0] : label));
  if (Array.isArray(label)) dynLabels.push([text, ...label.map(t)]);
  wrap.append(text, el);
  onlyFor.push([wrap, only, cover]);
  return wrap;
}

// Ein fokussiertes Zahlenfeld schluckt das Mausrad (Chrome ändert dann den Wert, statt die Leiste zu scrollen): beim Scrollen den Fokus lösen
$('panel').addEventListener('wheel', (e) => { if (e.target.matches?.('input[type=number]')) e.target.blur(); }, { passive: true });
$('panel').append(Object.assign(document.createElement('p'), { id: 'info' }));
const tools = Object.assign(document.createElement('div'), { className: 'tools' });
$('info').after(tools);
const store = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
// Felder an `set` angleichen
function syncFields() {
  for (const el of $('panel').querySelectorAll('[name]')) el[el.type === 'checkbox' ? 'checked' : 'value'] = set[el.name];
}
// Einstellungen übernehmen: Felder, Schalter und Layout nachziehen
function apply(next, l) {
  set = { ...DEFAULTS, ...next };
  syncFields();
  show(l);
}
const btn = (text, fn) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick: fn });

// Favoriten: benannte Einstellungen samt Layout, im Browser gespeichert
let favs = {};
try { favs = JSON.parse(localStorage.getItem('jt-favs' + SK)) || {}; } catch {}
const favSel = document.createElement('select');
let favCur = ''; // zuletzt geladener oder gespeicherter Favorit
const snap = () => JSON.stringify([layout.id, set]);
let base = snap(); // Stand beim Laden/Speichern: Abweichung = ungespeicherte Änderungen
const favList = (pick) => {
  favSel.innerHTML = `<option value="">${t('Favoriten …')}</option>` + Object.keys(favs).map((n) => `<option>${n.replace(/</g, '&lt;')}</option>`).join('');
  favSel.value = pick || '';
};
favList();

// Dialog: Titel, Text, optional Namensfeld mit vorhandenen Favoriten zum Überschreiben, Tasten [Text, Aktion, braucht Namen?]
const dlg = document.createElement('dialog');
dlg.className = 'fav';
document.body.append(dlg);
function ask({ title, text, name, buttons }) {
  return new Promise((resolve) => {
    const done = (v) => { dlg.close ? dlg.close() : dlg.removeAttribute('open'); resolve(v); };
    dlg.replaceChildren(Object.assign(document.createElement('h3'), { textContent: title }));
    if (text) dlg.append(Object.assign(document.createElement('p'), { textContent: text }));
    let input, note;
    const row = Object.assign(document.createElement('div'), { className: 'row' });
    const refresh = () => {
      const n = input?.value.trim() ?? '';
      if (note) note.textContent = !n ? '' : favs[n] ? t('Überschreibt den vorhandenen Favoriten.') : t('Wird als neuer Favorit gespeichert.');
      for (const [b, needsName] of bs) b.disabled = needsName && !n;
    };
    if (name !== undefined) {
      input = Object.assign(document.createElement('input'), { type: 'text', value: name, placeholder: t('Name') });
      input.addEventListener('input', refresh);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = bs.find(([x]) => x.dataset.primary); if (b && !b[0].disabled) b[0].click(); } });
      dlg.append(input);
      const names = Object.keys(favs);
      if (names.length) {
        const chips = Object.assign(document.createElement('div'), { className: 'chips' });
        for (const n of names) chips.append(btn(n, () => { input.value = n; refresh(); input.focus(); }));
        dlg.append(Object.assign(document.createElement('p'), { textContent: t('Zum Überschreiben anklicken:') }), chips);
      }
      note = Object.assign(document.createElement('p'), { className: 'note' });
      dlg.append(note);
    }
    const bs = buttons.map(([text, action, needsName], k) => {
      const b = btn(text, () => done({ action, name: input?.value.trim() }));
      if (k === 0) b.dataset.primary = '1';
      row.append(b);
      return [b, needsName];
    });
    dlg.append(row);
    dlg.oncancel = (e) => { e.preventDefault(); done({ action: 'cancel' }); };
    refresh();
    dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
    input?.focus();
  });
}
const saveFav = (name) => {
  favs[name] = { layout: layout.render ? layout.id : START.id, set: { ...set } };
  store('jt-favs' + SK, favs);
  favCur = name;
  base = snap();
  favList(name);
  favState();
};
// Auswahl: bei ungespeicherten Änderungen erst fragen (speichern & laden / verwerfen & laden / abbrechen)
favSel.addEventListener('input', async () => {
  const n = favSel.value, f = favs[n];
  favState();
  if (!f) return;
  if (snap() !== base) {
    const r = await ask({ title: LANG === 'de' ? `„${n}“ laden` : `Load “${n}”`, text: t('Die aktuellen Einstellungen sind nicht gespeichert. Erst speichern?'), name: favCur, buttons: [[t('Speichern & laden'), 'save', true], [t('Ohne Speichern laden'), 'load'], [t('Abbrechen'), 'cancel']] });
    if (r.action === 'cancel') { favList(favCur); favState(); return; }
    if (r.action === 'save') { saveFav(r.name); if (r.name === n) return; } // dieselbe Zielwahl: nur überschrieben, nichts zu laden
  }
  apply(f.set, LAYOUTS.find((l) => l.id === f.layout) || START);
  favCur = n;
  base = snap();
});
// Favoriten oben als eigener Block: Auswahl über die ganze Breite, darunter drei gleich breite Tasten
const delBtn = btn(t('Löschen'), async () => {
  const n = favSel.value;
  if (!favs[n]) return;
  const r = await ask({ title: LANG === 'de' ? `„${n}“ löschen?` : `Delete “${n}”?`, text: t('Der Favorit wird aus diesem Browser entfernt.'), buttons: [[t('Löschen'), 'del'], [t('Abbrechen'), 'cancel']] });
  if (r.action !== 'del') return;
  delete favs[n];
  store('jt-favs' + SK, favs);
  if (favCur === n) favCur = '';
  favList();
  favState();
});
tools.append(favSel, btn(t('Merken'), async () => {
  const r = await ask({ title: t('Favorit speichern'), name: favCur, buttons: [[t('Speichern'), 'save', true], [t('Abbrechen'), 'cancel']] });
  if (r.action === 'save') saveFav(r.name);
}), delBtn, btn(t('Zurücksetzen'), () => { apply({}, START); favCur = ''; favList(); base = snap(); favState(); }));
tools.querySelector('button:nth-of-type(3)').title = t('Alle Einstellungen auf die Standardwerte setzen');
const favState = () => { delBtn.disabled = !favs[favSel.value]; };
favState();

// Export/Import als JSON: aktuelle Einstellungen samt Layout und alle Favoriten (ohne Cover-Bild)
const FILE_TYPE = 'journal-templater';
const clean = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => k in DEFAULTS && typeof v === typeof DEFAULTS[k])); // nur bekannte Felder gleichen Typs
const layoutOf = (id) => LAYOUTS.find((l) => l.id === id) || START;
function exportJson() {
  const data = { type: FILE_TYPE, version: 1, layout: layout.render ? layout.id : START.id, set, favs };
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })),
    download: `journal-templater-${new Date().toISOString().slice(0, 10)}.json`,
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function importJson(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch {}
  if (!data || data.type !== FILE_TYPE) { await ask({ title: t('Import nicht möglich'), text: t('Die Datei ist keine Export-Datei dieser App.'), buttons: [['OK', 'cancel']] }); return; }
  const incoming = Object.fromEntries(Object.entries(data.favs && typeof data.favs === 'object' ? data.favs : {}).map(([n, f]) => [n, { layout: layoutOf(f?.layout).id, set: clean(f?.set) }]));
  const names = Object.keys(incoming), over = names.filter((n) => favs[n]).length, hasSet = data.set && typeof data.set === 'object';
  const parts = [hasSet ? t('aktuelle Einstellungen') : '', names.length ? (LANG === 'de' ? `${names.length} Favorit${names.length === 1 ? '' : 'en'}${over ? ` (${over} überschreiben vorhandene)` : ''}` : `${names.length} favorite${names.length === 1 ? '' : 's'}${over ? ` (${over} overwrite existing)` : ''}`) : ''].filter(Boolean);
  if (!parts.length) { await ask({ title: t('Import nicht möglich'), text: t('Die Datei enthält nichts zum Importieren.'), buttons: [['OK', 'cancel']] }); return; }
  const buttons = [[t('Importieren'), 'all'], ...(hasSet && names.length ? [[t('Nur Einstellungen'), 'set'], [t('Nur Favoriten'), 'favs']] : []), [t('Abbrechen'), 'cancel']];
  const r = await ask({ title: t('Import'), text: LANG === 'de' ? `Die Datei enthält: ${parts.join(' und ')}. Aktuelle Einstellungen werden bei „Importieren“ ersetzt.` : `The file contains: ${parts.join(' and ')}. “Import” replaces the current settings.`, buttons });
  if (r.action === 'cancel') return;
  if (r.action !== 'set' && names.length) {
    Object.assign(favs, incoming);
    store('jt-favs' + SK, favs);
    favList(favSel.value);
    favState();
  }
  if (r.action !== 'favs' && hasSet) {
    apply(clean(data.set), layoutOf(data.layout));
    favCur = '';
    favList();
    base = snap();
  }
}
const picker = Object.assign(document.createElement('input'), { type: 'file', accept: 'application/json,.json', hidden: true });
picker.addEventListener('change', () => { if (picker.files[0]) importJson(picker.files[0]); picker.value = ''; });
const io = Object.assign(document.createElement('div'), { className: 'tools two' });
io.append(btn('Export (JSON)', exportJson), btn('Import (JSON)', () => picker.click()), picker);
tools.after(io);

// Breite der Seitenleiste: am Griff ziehen, Doppelklick setzt zurück; wird gemerkt
const PANEL_W = [240, 640, 320]; // min, max, Standard in px
const setPanelW = (w) => {
  w = Math.min(PANEL_W[1], Math.max(PANEL_W[0], Math.round(w)));
  $('panel').style.width = `${w}px`;
  return w;
};
try { const w = +localStorage.getItem('jt-panel-w'); if (w) setPanelW(w); } catch {}
$('resizer').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try { $('resizer').setPointerCapture(e.pointerId); } catch {}
  const move = (ev) => { setPanelW(ev.clientX - $('panel').getBoundingClientRect().left); zoom.apply(); };
  const up = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    try { localStorage.setItem('jt-panel-w', String(parseInt($('panel').style.width))); } catch {}
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
});
$('resizer').addEventListener('dblclick', () => {
  setPanelW(PANEL_W[2]);
  zoom.apply();
  try { localStorage.removeItem('jt-panel-w'); } catch {}
});

// Einklappbare Blöcke mit eigener Tönung; offen/zu wird gemerkt
const TINTS = ['#e8826f', '#8fb59c', '#e6b85c', '#9db8d2', '#b9a5cf', '#a7aeb8'];
let openState = {};
try { openState = JSON.parse(localStorage.getItem('jt-open')) || {}; } catch {}
let tintAt = -1;
FIELDS.forEach(([title, fields]) => {
  const sub = title.startsWith('Übersicht:'); // gehört zur Monatsübersicht: gleiche Tönung, leicht eingerückt
  if (!sub) tintAt++;
  const sec = document.createElement('details');
  if (sub) sec.className = 'sub';
  sec.open = openState[title] !== false;
  sec.style.setProperty('--tint', TINTS[tintAt % TINTS.length]);
  sec.addEventListener('toggle', () => {
    openState[title] = sec.open;
    try { localStorage.setItem('jt-open', JSON.stringify(openState)); } catch {}
  });
  const body = Object.assign(document.createElement('div'), { className: 'fields' });
  body.append(...fields.map((d) => field(d, COVER.has(title) ? 'cover' : MOOD.has(title) ? OWNER[title] : '')));
  // Reset der Karte: setzt nur ihre Felder auf die Standardwerte
  const keys = fields.flatMap(([k, , type, o]) => type === 'xy' ? [k + 'X', k + 'Y', ...(o?.align ? [k + 'A'] : [])] : type === 'file' || type === 'action' ? [] : [k]);
  const reset = Object.assign(document.createElement('button'), { type: 'button', className: 'reset', textContent: '↺', title: t('Diese Karte auf die Standardwerte zurücksetzen') });
  reset.addEventListener('click', (e) => {
    e.preventDefault(); // nicht auf-/zuklappen
    for (const k of keys) if (k in DEFAULTS) set[k] = DEFAULTS[k];
    syncFields();
    draw();
  });
  const head = Object.assign(document.createElement('summary'), { textContent: t(title) });
  head.append(reset);
  sec.append(head, body);
  $('panel').append(sec);
});

// Preset-Buttons (paint = Wert als Hintergrundfarbe) unter dem Feld `after`; setzen alle `keys` auf den Wert.
function presets(after, keys, values, text, paint, map = (v) => v) {
  const row = Object.assign(document.createElement('div'), { className: 'presets' });
  for (const v of values) {
    const btn = Object.assign(document.createElement('button'), { type: 'button', textContent: text(v) });
    if (paint) btn.style.background = v;
    btn.addEventListener('click', () => {
      for (const k of keys) {
        set[k] = map(v);
        $('panel').querySelector(`[name=${k}]`).value = map(v);
      }
      draw();
    });
    row.append(btn);
  }
  $('panel').querySelector(`[name=${after}]`).closest('label').after(row);
}

// 16/32/48 Seiten → A4-Blätter je nach Layout (A5: 4 Seiten/Blatt, A6: 8)
// Schriftfarben passend zum Monat (Haupt-, Dunkelton, Akzent, Hell, Weiß); die Leiste folgt dem gewählten Monat
const FG = [['Haupt', 2], ['Dunkel', 6], ['Akzent', 4], ['Hell', 3], ['Weiß', 5]].map(([n, i]) => [t(n), i]);
const fgRow = Object.assign(document.createElement('div'), { className: 'presets' });
const fgBtns = FG.map(([text, i]) => {
  const b = btn(text, () => {
    $('panel').querySelector('[name=fg]').value = set.fg = MONTHS[set.month][i];
    draw();
  });
  fgRow.append(b);
  return [b, i];
});
$('panel').querySelector('[name=fg]').closest('label').after(fgRow);
function paintFg() {
  for (const [b, i] of fgBtns) {
    const c = (MONTHS[set.month] || MONTHS[0])[i], n = parseInt(c.slice(1), 16);
    b.style.background = c;
    b.style.color = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? '#222' : '#fff';
  }
}

presets('sheets', ['sheets'], [16, 32, 48], (n) => tn('{n} S.', n), false, (n) => n / layout.perSheet);
presets('mo', ['mt', 'mb', 'mi', 'mo'], [0, 5, 10], (mm) => `${mm} mm`);

const tabs = new Map();
function show(l) {
  layout = l;
  try { localStorage.setItem('jt-layout', l.id); } catch {}
  for (const [id, b] of tabs) b.setAttribute('aria-current', String(id === l.id));
  draw();
}
for (const l of LAYOUTS) {
  const b = btn(t(l.label), () => show(l));
  tabs.set(l.id, b);
  $('layouts').append(b);
}
$('stage').addEventListener('click', (e) => {
  const hex = e.target.closest('[data-hex]')?.dataset.hex;
  if (hex) navigator.clipboard?.writeText(hex);
});
// Cover mit der Maus: Texte ziehen (rasten ein, wenn "Einrasten" an ist), sonst das Bild verschieben und zoomen (Alt + Mausrad)
let drag = null, frame = 0;
const SNAP_MARGIN = 8, SNAP_DIST = 1.5; // Seitenkanten-Linie in mm Abstand vom Seitenrand, Einrastweite in mm
$('stage').addEventListener('pointerdown', (e) => {
  if (layout.id !== 'cover') return;
  const svg = e.target.closest('svg.cover-design');
  const el = svg && e.target.closest('text[data-k]');
  const info = el && dragInfo(set, el.dataset.k);
  if (info) {
    e.preventDefault();
    // Umriss des ganzen Textes (alle Zeilen) in Entwurfs-mm
    const r = [...svg.querySelectorAll(`text[data-k="${el.dataset.k}"]`)].map((t) => t.getBBox());
    const x0 = Math.min(...r.map((b) => b.x)), y0 = Math.min(...r.map((b) => b.y));
    const box = [x0, y0, Math.max(...r.map((b) => b.x + b.width)) - x0, Math.max(...r.map((b) => b.y + b.height)) - y0];
    drag = { text: info, x: e.clientX, y: e.clientY, ix: set[info.xk], iy: set[info.yk], box, mm: svg.viewBox.baseVal.width / svg.clientWidth };
    view.dragging = true;
    return;
  }
  const movable = svg?.classList.contains('movable') && imageBox(set);
  if (!movable) return;
  e.preventDefault();
  drag = { x: e.clientX, y: e.clientY, ix: set.imgX, iy: set.imgY, box: movable, rect: imageRect(set), mm: svg.viewBox.baseVal.width / svg.clientWidth };
  view.dragging = true;
});
// Verschiebung dx in mm so korrigieren, dass Mitte oder Kanten des Textes auf Mitte bzw. Seitenkanten der Seite einrasten
function snapAxis(start, size, d, p0, ps) {
  const targets = [[start, p0 + SNAP_MARGIN], [start + size, p0 + ps - SNAP_MARGIN], [start + size / 2, p0 + ps / 2]];
  let best = null;
  for (const [from, to] of targets) {
    const off = to - (from + d);
    if (Math.abs(off) <= SNAP_DIST && (!best || Math.abs(off) < Math.abs(best.off))) best = { off, line: to };
  }
  return best;
}
// Bild: wie snapAxis, aber auf die Kanten und die Mitte der Bildfläche selbst (ohne Randabstand)
function snapImage(start, size, d, p0, ps) {
  let best = null;
  for (const [from, to] of [[start, p0], [start + size, p0 + ps], [start + size / 2, p0 + ps / 2]]) {
    const off = to - (from + d);
    if (Math.abs(off) <= SNAP_DIST * 2 && (!best || Math.abs(off) < Math.abs(best.off))) best = { off, line: to };
  }
  return best;
}
window.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (drag.text) {
    const { xk, yk, panel, inside } = drag.text, [px, py, pw, ph] = panel;
    let dx = (e.clientX - drag.x) * drag.mm, dy = (e.clientY - drag.y) * drag.mm;
    view.snap = null;
    if (set.snap) {
      const sx = snapAxis(drag.box[0], drag.box[2], dx, px, pw), sy = snapAxis(drag.box[1], drag.box[3], dy, py, ph);
      if (sx) dx += sx.off;
      if (sy) dy += sy.off;
      if (sx || sy) view.snap = { x: sx?.line ?? null, y: sy?.line ?? null, inside };
    }
    set[xk] = +(drag.ix + (dx / pw) * 100).toFixed(1);
    set[yk] = +(drag.iy + (dy / ph) * 100).toFixed(1);
  } else {
    // Bild: Mitte und Kanten rasten auf Mitte und Kanten der Bildfläche ein (Seite, Blatt oder Papier)
    let dx = (e.clientX - drag.x) * drag.mm, dy = (e.clientY - drag.y) * drag.mm;
    view.snap = null;
    if (set.snap && drag.rect) {
      const [bx, by, bw, bh] = drag.box, [rx, ry, rw, rh] = drag.rect;
      const sx = snapImage(rx, rw, dx, bx, bw), sy = snapImage(ry, rh, dy, by, bh);
      if (sx) dx += sx.off;
      if (sy) dy += sy.off;
      if (sx || sy) view.snap = { x: sx?.line ?? null, y: sy?.line ?? null, inside: false };
    }
    set.imgX = +(drag.ix + (dx / drag.box[2]) * 100).toFixed(1);
    set.imgY = +(drag.iy + (dy / drag.box[3]) * 100).toFixed(1);
  }
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => { syncFields(); draw(); });
});
window.addEventListener('pointerup', () => {
  if (!drag) return;
  drag = null;
  view.dragging = false;
  view.snap = null;
  syncFields();
  draw();
});
$('stage').addEventListener('wheel', (e) => {
  if (!e.altKey || layout.id !== 'cover' || !imageBox(set)) return;
  e.preventDefault();
  set.imgZoom = Math.min(400, Math.max(10, set.imgZoom + (e.deltaY < 0 ? 5 : -5)));
  syncFields();
  draw();
}, { passive: false });
$('testprint').firstChild.addEventListener('input', (e) => { set.testPrint = e.target.checked; draw(); });
$('print').addEventListener('click', () => window.print());

// feste Texte aus index.html und Sprachwahl
$('testprint').title = t('Alle Einstellungen als Text auf Seite 1 drucken');
$('testprint').lastChild.textContent = ` ${t('Testdruck')}`;
$('print').textContent = t('Drucken');
$('resizer').title = t('Breite ziehen · Doppelklick: zurücksetzen');
const langSel = Object.assign(document.createElement('select'), { id: 'lang', title: 'Language / Sprache', innerHTML: '<option value="de">Deutsch</option><option value="en">English</option>', value: LANG });
langSel.addEventListener('input', () => setLang(langSel.value));
$('print').after(langSel);

loadImage().then(() => draw()); // gespeichertes Cover-Bild nachladen
show(layout);
const gray = (v) => parseInt(v.slice(1, 3), 16); // Grauwert 0–255 als Beschriftung
presets('color', ['color'], ['#dcdcdc', '#c8c8c8', '#b4b4b4', '#a0a0a0', '#969696', '#828282'], gray, true);
presets('headColor', ['headColor'], ['#f5f5f5', '#f0f0f0', '#ebebeb', '#e6e6e6'], gray, true);
