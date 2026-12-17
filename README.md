# Journal Templater

Kleine Web-App (HTML/CSS/JS, kein Build) zum Drucken von Notizbuch-Vorlagen auf A4.

Layouts (Topbar):
- **DIN A5 Notebook auf A4** – A4 quer (A5 hoch) oder A4 hoch (A5 quer, oben gebunden), mittig gefaltet, Blätter ineinandergelegt. Seitenfolge für Duplex stimmt (kurze oder lange Kante).
- **DIN A6 Notebook auf A4** – A4 quer, einmal schneiden, A5-Blätter falten (Cut-and-Stack, 8 Seiten je Bogen). A6 quer oder hoch (90° gedreht).
- **Info** – Hinweise, Druck- und Bindeanleitung, Farben nach Monat für Cover.

Einstellbar: Falzmarken, Hilfslinien mit Zählung der Spalten/Reihen (nur Vorschau), Blattzahl (Presets 16/32/48 Seiten), Muster (Linien, Kariert, Kariert U-Form, Punkte, Blanko), Abstand, Farbe (Standard #dcdcdc, Grau-Presets), Strichstärke (0,2 mm), Ränder (Presets 0/5/10 mm), Kopfzone (freie Zeilen oben), Seitenzahl (Position, 90°-Drehung), Duplex-Kante.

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
```

## Designs

Drei Varianten der Oberfläche (gleiche App, nur anderes CSS), erreichbar über den laufenden Server:
- http://localhost:9000/designs/papier/
- http://localhost:9000/designs/dunkel/
- http://localhost:9000/designs/mono/

Neues Design: Ordner mit `index.html` (Kopie der Haupt-`index.html`, Pfade `../../`) und einer `theme.css`, die die Variablen in `:root` überschreibt.
