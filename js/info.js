// Inhalt des Info-Reiters: Hinweise, Anleitungen und Farben nach Monat.

import { MONTHS } from './months.js';
import { LANG, t } from './i18n.js';

// Je Monat alle fünf Farben als Chips (Hauptfarbe, hell, Akzent, Text auf Hauptfarbe, Text auf hell/Akzent); Klick kopiert den Farbwert
// Beschriftung hell auf dunklen Farbflächen, dunkel auf hellen
const dark = (h) => (0.299 * parseInt(h.slice(1, 3), 16) + 0.587 * parseInt(h.slice(3, 5), 16) + 0.114 * parseInt(h.slice(5, 7), 16)) < 140;
const CHIPS = ['Haupt', 'Hell', 'Akzent', 'Text auf Haupt', 'Text auf Hell'].map(t);
const swatches = MONTHS.map(([m, name, ...c]) =>
  `<div class="swatch"><b>${m}</b><i>${name}</i>` +
  c.map((hex, i) => `<button type="button" class="chip" data-hex="${hex}" title="${CHIPS[i]}: ${t('Farbwert kopieren')}" style="background:${hex};color:${dark(hex) ? '#fff' : '#222'}"><span>${CHIPS[i]}</span><code>${hex}</code></button>`).join('') +
  '</div>').join('');

const DE = `
<article class="info">
  <h1>Info</h1>

  <h2>Über das Projekt</h2>
  <p>Der Journal Templater erzeugt Seiten für selbstgebundene Notizbücher und druckt sie maßstabsgetreu
  auf A4. Alles läuft im Browser, es wird nichts hochgeladen. Einstellungen merkt sich der Browser.</p>
  <p>Quellcode und Lizenz (MIT): <a href="https://github.com/cblte/journal-templater" target="_blank" rel="noopener">github.com/cblte/journal-templater</a></p>

  <h2>Drucken</h2>
  <ol>
    <li>Layout oben wählen, Muster, Abstand und Ränder einstellen.</li>
    <li>Im Druckdialog: <b>A4 quer</b> (bei „A4 hoch“ entsprechend Hochformat), Skalierung <b>100 %</b>, Ränder <b>keine</b>, Hintergrundgrafiken <b>an</b>.</li>
    <li>Beidseitig drucken, <b>Wenden über die kurze Kante</b>. Bei „Lange Kante“ im Panel umstellen.</li>
    <li>Zum Testen genügt 1 A4-Blatt (4 Seiten).</li>
  </ol>

  <h2>Papier</h2>
  <p>Gute Erfahrungen gemacht mit:</p>
  <ul>
    <li><b>Innenseiten:</b> Clairefontaine 90 g, Clairefontaine DCP, PRO DESIGN 100 g und 160 g</li>
    <li><b>Cover:</b> 200 g und Kraftpapier</li>
  </ul>

  <h2>A5-Heft falten und binden</h2>
  <ol>
    <li>Jedes bedruckte Blatt in der Mitte falten.</li>
    <li>Die Blätter ineinanderlegen, Blatt 1 außen.</li>
    <li>Am Falz heften oder nähen. Der Innenrand sollte etwas Platz für die Bindung lassen.</li>
  </ol>

  <h2>PocketMod falten</h2>
  <ol>
    <li>Ein A4-Blatt, einseitig bedruckt. Alle Falzmarken am Rand vorfalten und wieder öffnen.</li>
    <li>Entlang der gestrichelten Linie in der Mitte einschneiden, nur zwischen den beiden mittleren Spalten.</li>
    <li>Das Blatt waagrecht in der Mitte falten, die Enden zur Mitte schieben, bis ein Kreuz entsteht, und zum Heftchen zusammenklappen. Seite 1 ist das Cover.</li>
  </ol>

  <h2>Seitenzahlen</h2>
  <p>„Außen“ und „Innen“ beziehen sich auf den Falz und werden auf linken und rechten Seiten gespiegelt.
  Wer das Heft quer benutzt, dreht die Zahl um 90° oder 270°.</p>

  <h2>Farben nach Monat</h2>
  <p>Als Vorlage für Cover, Umschläge und die Monatsübersicht. Jeder Monat hat fünf Farben, ein Klick auf eine Farbe kopiert ihren Farbwert.</p>
  <div class="swatches">${swatches}</div>
</article>`;

const EN = `
<article class="info">
  <h1>Info</h1>

  <h2>About the project</h2>
  <p>Journal Templater creates pages for hand-bound notebooks and prints them to scale on A4.
  Everything runs in your browser, nothing is uploaded. Your browser remembers the settings.</p>
  <p>Source code and license (MIT): <a href="https://github.com/cblte/journal-templater" target="_blank" rel="noopener">github.com/cblte/journal-templater</a></p>

  <h2>Printing</h2>
  <ol>
    <li>Pick a layout at the top, then set pattern, spacing and margins.</li>
    <li>In the print dialog: <b>A4 landscape</b> (portrait for “A4 portrait”), scale <b>100 %</b>, margins <b>none</b>, background graphics <b>on</b>.</li>
    <li>Print double-sided, <b>flip along the short edge</b>. For “long edge”, change it in the panel.</li>
    <li>One A4 sheet (4 pages) is enough for a test.</li>
  </ol>

  <h2>Paper</h2>
  <p>Good experiences with:</p>
  <ul>
    <li><b>Inside pages:</b> Clairefontaine 90 gsm, Clairefontaine DCP, PRO DESIGN 100 gsm and 160 gsm</li>
    <li><b>Covers:</b> 200 gsm and kraft paper</li>
  </ul>

  <h2>Folding and binding an A5 booklet</h2>
  <ol>
    <li>Fold each printed sheet in half.</li>
    <li>Nest the sheets, sheet 1 on the outside. Or stack them and glue the spine if you chose “in a row”.</li>
    <li>Staple or sew along the fold. Leave some room in the inner margin for the binding.</li>
  </ol>

  <h2>Folding a PocketMod</h2>
  <ol>
    <li>Use one A4 sheet, printed on one side. Pre-fold along all fold marks at the edge and open it again.</li>
    <li>Cut along the dashed line in the middle, only between the two middle columns.</li>
    <li>Fold the sheet in half horizontally, push the ends toward the middle until they form a cross, and fold it flat into a booklet. Page 1 is the cover.</li>
  </ol>

  <h2>Page numbers</h2>
  <p>“Outside” and “inside” refer to the fold and are mirrored on left and right pages.
  If you use the booklet in landscape, rotate the number by 90° or 270°.</p>

  <h2>Colors by month</h2>
  <p>A template for covers, jackets and the month overview. Each month has five colors; click a color to copy its value.</p>
  <div class="swatches">${swatches}</div>
</article>`;

export const INFO = LANG === 'de' ? DE : EN;
