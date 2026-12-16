// Inhalt des Info-Reiters: Hinweise, Anleitungen und Farben nach Monat.

const MONTHS = [
  ['Januar', 'Eisblau', '#9db8d2'], ['Februar', 'Flieder', '#b9a5cf'],
  ['März', 'Frühlingsgrün', '#a9d6a0'], ['April', 'Kirschblüte', '#f2b5c4'],
  ['Mai', 'Maigelb', '#f5df8a'], ['Juni', 'Minze', '#86cfc0'],
  ['Juli', 'Aprikose', '#f4b183'], ['August', 'Sonnenrot', '#e8806f'],
  ['September', 'Salbei', '#b5c4a1'], ['Oktober', 'Bernstein', '#d99a4e'],
  ['November', 'Nebelgrau', '#a7aeb8'], ['Dezember', 'Tannengrün', '#5f8a74'],
];

const swatches = MONTHS.map(([m, name, hex]) =>
  `<button type="button" class="swatch" data-hex="${hex}" title="Farbwert kopieren">` +
  `<span style="background:${hex}"></span><b>${m}</b>${name}<code>${hex}</code></button>`).join('');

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
  <p>Als Vorlage für Cover und Umschläge. Ein Klick kopiert den Farbwert.</p>
  <div class="swatches">${swatches}</div>
</article>`;
