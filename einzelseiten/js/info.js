// Info-Reiter der Einzelseiten: wofür welche Vorlage da ist.
const ROWS = [
  ['Jahresziele', 'Bis zu 10 Ziele fürs Jahr mit Fortschrittsbalken (begonnen → in Arbeit → erledigt) und Frist. Oben steht das Mantra des Jahres, also ein Leitgedanke.', 'Einmal im Jahr, am Anfang.'],
  ['Zukunftslog', 'Sechs Monate auf einer Seite (Halbjahr 1 oder 2). Hier kommen Termine, Geburtstage und Vorhaben hin, die noch weit weg sind. Die linke gestrichelte Spalte ist für das Datum.', 'Zweimal im Jahr. Für das Jahr zwei Seiten drucken.'],
  ['Wochenlog', 'Eine Woche (Montag bis Sonntag) mit Kästchen zum Abhaken und einem Punkte-Feld für Notizen. Oben markierst du den Monat und die Tage.', 'Jede Woche. Passt, wenn du die Woche vorplanst.'],
  ['Gewohnheiten', 'Ein Monat, bis zu 8 Gewohnheiten. Du schreibst sie in die Kopfzeile und hakst jeden Tag die Kreise ab.', 'Jeden Monat eine Seite.'],
  ['Tagesjournal', 'Fünf Fragen für den Tag: Steinchen (was hat heute gedrückt oder beschäftigt?), Wahrheit (was habe ich verstanden?), Gebet (was liegt mir am Herzen, was wünsche ich mir?), Dankbarkeit (wofür bin ich dankbar?), Veränderung (was mache ich morgen anders?).', 'Jeden Tag, ruhig auch mit Lücken.'],
  ['Lebensrad', 'Zwölf Lebensbereiche in vier Feldern (Gesundheit, Beziehungen, Wohlstand, Wachstum). Du trägst je Bereich ein Stichwort ein und markierst auf den Ringen 1 bis 5, wie zufrieden du bist. Die Form des Rads zeigt, wo es hakt.', 'Monatlich, zusammen mit den Highlights.'],
  ['Highlights', 'Drei Monate nebeneinander plus ein Feld für das Quartal. Hier sammelst du die besten Momente und Erfolge. Quartal 1 bis 4 wählst du im Panel.', 'Monatsrückblick, 4 Seiten fürs ganze Jahr.'],
  ['Notizen', 'Freie Seite im Raster deiner Wahl (Punkte, Linien, Kariert, U-Form oder leer), mit Datumsfeld.', 'Immer.'],
  ['Leitsätze', 'Eine gerahmte Seite für Sätze, nach denen du leben willst, Zitate oder Vorsätze.', 'Einmal, vorne im Ordner.'],
];

export const INFO = `
<article class="info">
  <h1>Einzelseiten</h1>
  <p>Fünf Vorlagen (und ein paar freie Seiten) für einen DIN-A5-Ringordner. Es ist keine Datumsvorlage, du kannst also jederzeit einsteigen und Tage auslassen.</p>

  <h2>Vorlagen im Überblick</h2>
  ${ROWS.map(([n, what, when]) => `<p><b>${n}</b><br>${what}<br><span class="when">Wann: ${when}</span></p>`).join('')}

  <h2>Ringordner und Lochung</h2>
  <p>Die Seiten sind DIN A5 hoch (148,5 × 210 mm) und für einen 6-Loch-Ringordner gemacht. Der linke Rand ist breiter, damit nichts in der Lochung verschwindet.
  Die Löcher folgen dem A5-Raster 19–19–70–19–19 mm (Lochmitten von oben bei 32, 51, 70, 140, 159 und 178 mm). Der Abstand vom Rand zur Lochmitte ist einstellbar (Standard 7 mm), prüfe ihn einmal an deiner Locher-Vorlage oder einer Einlage.</p>
  <p>Mit „Hilfslinien“ siehst du in der Vorschau die Löcher und den bedruckten Bereich. „Lochmarken drucken“ setzt hellgraue Kreise zum Ausrichten des Lochers.</p>

  <h2>Drucken</h2>
  <ol>
    <li>Papierformat A5, Skalierung 100 %, Ränder keine, Hintergrundgrafiken an.</li>
    <li>Kein A5-Papier? Auf A4 drucken und im Druckdialog „2 Seiten pro Blatt“ wählen. Danach in der Mitte schneiden.</li>
    <li>Mit „Anzahl Seiten“ druckst du eine Vorlage mehrfach, zum Beispiel Gewohnheiten für 12 Monate.</li>
  </ol>
</article>`;
