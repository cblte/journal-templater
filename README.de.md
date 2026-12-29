# Journal Templater

Kleine Web-App (HTML/CSS/JS, kein Build) zum Drucken von Notizbuch-Vorlagen auf A4.

Layouts (Topbar):
- **DIN A5 Notebook auf A4** – A4 quer (A5 hoch) oder A4 hoch (A5 quer, oben gebunden), mittig gefaltet, Blätter ineinandergelegt. Seitenfolge für Duplex stimmt (kurze oder lange Kante).
- **DIN A6 Notebook auf A4** – A4 quer, einmal schneiden, A5-Blätter falten (Cut-and-Stack, 8 Seiten je Bogen). A6 quer oder hoch (90° gedreht).
- **Moodtracker** – A6-Karten (quer) auf A4 quer, bis zu vier je Blatt: Stimmungsstufen zum Ausmalen, Einflüsse (Gewohnheiten) und eine Spalte je Tag. Stufen, Einflüsse, Monat, Tage und Farben einstellbar; auch beide Monatshälften auf einem Blatt.
- **Info** – Hinweise, Druck- und Bindeanleitung, Farben nach Monat für Cover.

Einstellbar: Falzmarken, Hilfslinien (Zählung der Spalten/Reihen) und Hilfsfarben (Zahlenfeld, A5-Blätter), beide nur in der Vorschau, Blattzahl (Presets 16/32/48 Seiten), Muster (Linien, Kariert, Kariert U-Form, Punkte, Blanko), Abstand, Farbe (Standard #dcdcdc, Grau-Presets), Strichstärke (0,2 mm), Ränder (Presets 0/5/10 mm), Kopfzone (freie Zeilen oben), Seitenzahl (Position, 90°-Drehung), Duplex-Kante.

Testdruck: Haken „Testdruck" in der Topbar druckt alle Einstellungen als Text auf Seite 1 (weiß hinterlegt).

Der Browser merkt sich Einstellungen und Layout. „Standard" setzt alles zurück (A6 hoch, 48 Seiten, Kariert U-Form 80 %, Zahl außen unten); „Merken" legt die aktuellen Einstellungen als benannten Favoriten ab.

## Starten

```bash
python3 -m http.server 9000
# http://localhost:9000
```

## Druck

A4 quer, Skalierung 100 %, Ränder keine, Hintergrundgrafiken an, Duplex über die kurze Kante.

## Aufbau

```text
index.html     Grundgerüst
css/app.css    Oberfläche + Druck-CSS
js/page.js     Muster + Seitenzahl einer Seite (wiederverwendbar)
js/a5.js       A5-Heft auf A4: Seitenfolge/Aufteilung
js/main.js     Panel, Presets, Rendering
js/a6.js       A6-Heft: A4 schneiden, A5 falten (quer oder hoch)
js/info.js     Inhalt des Info-Reiters
js/zoom.js     Zoom der Vorschau (Fit-Presets, Strg+Mausrad)
legacy/        alter Stand, nur als Referenz (v. a. A6-Logik)
archiv/        zurückgestellt: einzelseiten/ (A5-Vorlagen für 6-Loch-Ringordner, läuft unter /archiv/einzelseiten/)
```

Cover-Reiter: Innenseite (Lineal, Linien/Punkte/Kariert mit Überschrift, Freitext), Bild-Upload (bleibt im Browser, verkleinert), Schrift passt sich dem Untergrund an (optional mit Rahmen). Entwurf einer aufrechten Doppelseite (links Rückseite, rechts Vorderseite) mit Monatsfarben, Titel, Untertitel, Schnitt-/Falzmarken und Tackerpunkten. Heft A6 (A5-Blatt gefaltet, Doppelseite 210 × 148,5) oder A5 (A4-Blatt gefaltet, Doppelseite 297 × 210, randlos auf A4 – gut für ein Bild über das ganze Blatt). Papier beim A6-Heft A4 (Beschnitt rundum), A5 oder frei (z. B. 160 × 220); gedruckt wird um 90° gedreht auf Hochformat. Monatsfarben stehen in `js/months.js` (auch im Info-Reiter).

## Schriften

Die Auswahl enthält die macOS-Systemschriften (Futura, Avenir, Gill Sans, Optima, Georgia, Baskerville, Didot u. a.) und fünf selbst gehostete Google Fonts in `fonts/` (Jost, Cormorant Garamond, Playfair Display, Caveat, Amatic SC; SIL Open Font License). Eingebunden über `css/fonts.css`, nur lateinischer Zeichensatz inkl. Umlaute.

## Lizenz

MIT, siehe [LICENSE](LICENSE). Die Schriften in `fonts/` stehen unter der SIL Open Font License.
