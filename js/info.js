// Inhalt des Info-Reiters: Hinweise, Anleitungen und Farben nach Monat.

import { MONTHS } from './months.js';

// Je Monat alle fünf Farben als Chips (Hauptfarbe, hell, Akzent, Text auf Hauptfarbe, Text auf hell/Akzent); Klick kopiert den Farbwert
// Beschriftung hell auf dunklen Farbflächen, dunkel auf hellen
const dark = (h) => (0.299 * parseInt(h.slice(1, 3), 16) + 0.587 * parseInt(h.slice(3, 5), 16) + 0.114 * parseInt(h.slice(5, 7), 16)) < 140;
const CHIPS = ['Haupt', 'Hell', 'Akzent', 'Text auf Haupt', 'Text auf Hell'];
const swatches = MONTHS.map(([m, name, ...c]) =>
  `<div class="swatch"><b>${m}</b><i>${name}</i>` +
  c.map((hex, i) => `<button type="button" class="chip" data-hex="${hex}" title="${CHIPS[i]}: Farbwert kopieren" style="background:${hex};color:${dark(hex) ? '#fff' : '#222'}"><span>${CHIPS[i]}</span><code>${hex}</code></button>`).join('') +
  '</div>').join('');

export const INFO = `
<article class="info">
  <h1>Info</h1>

  <h2>Über das Projekt</h2>
  <p>Der Journal Templater erzeugt Seiten für selbstgebundene Notizbücher und druckt sie maßstabsgetreu
  auf A4. Alles läuft im Browser, es wird nichts hochgeladen. Einstellungen merkt sich der Browser.</p>

  <h2>Drucken</h2>
  <ol>
    <li>Layout oben wählen, Muster, Abstand und Ränder einstellen.</li>
    <li>Im Druckdialog: <b>A4 quer</b> (bei „A4 hoch“ entsprechend Hochformat), Skalierung <b>100 %</b>, Ränder <b>keine</b>, Hintergrundgrafiken <b>an</b>.</li>
    <li>Beidseitig drucken, <b>Wenden über die kurze Kante</b>. Bei „Lange Kante“ im Panel umstellen.</li>
    <li>Zum Testen genügt 1 A4-Blatt (4 Seiten).</li>
  </ol>

  <h2>A5-Heft falten und binden</h2>
  <ol>
    <li>Jedes bedruckte Blatt in der Mitte falten.</li>
    <li>Die Blätter ineinanderlegen, Blatt 1 außen.</li>
    <li>Am Falz heften oder nähen. Der Innenrand sollte etwas Platz für die Bindung lassen.</li>
  </ol>

  <h2>Seitenzahlen</h2>
  <p>„Außen“ und „Innen“ beziehen sich auf den Falz und werden auf linken und rechten Seiten gespiegelt.
  Wer das Heft quer benutzt, dreht die Zahl um 90° oder 270°.</p>

  <h2>Farben nach Monat</h2>
  <p>Als Vorlage für Cover, Umschläge und die Monatsübersicht. Jeder Monat hat fünf Farben, ein Klick auf eine Farbe kopiert ihren Farbwert.</p>
  <div class="swatches">${swatches}</div>
</article>`;
