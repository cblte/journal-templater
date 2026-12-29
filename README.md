# Journal Templater

A small web app (plain HTML/CSS/JS, no build step) that prints notebook templates to scale on A4. Everything runs in the browser, nothing is uploaded. Settings are stored in the browser.

The interface is available in English and German (selector at the top right; `?lang=en` or `?lang=de` in the URL also works). German documentation: [README.de.md](README.de.md).

## Layouts

- **A5 notebook on A4** – A4 landscape (A5 portrait) or A4 portrait (A5 landscape, bound at the top). Sheets are folded in the middle and nested, or folded one by one and stacked for glue binding. Page order is correct for duplex printing (short or long edge). Optional month overview, monthly check-in with brain dump, and a weekly planner.
- **A6 notebook on A4** – A4 landscape, cut once, fold the A5 sheets (cut and stack, 8 pages per sheet). A6 landscape or portrait.
- **Cover** – cover and inside pages for A6 or A5 booklets, colors by month, optional image.
- **PocketMod** – one A4 sheet cut once and folded into an 8-page mini booklet; every page has its own pattern.
- **Mood tracker** – A6 cards on A4 landscape, up to four per sheet, double-sided: mood levels to color in, influences (habits) and one column per day.
- **Info** – printing and binding notes, colors by month.

Patterns: lines, grid, grid (U-shape), dots, blank. Adjustable spacing, color, line weight, margins, header zone, page numbers, fold marks. The “Test print” checkbox prints all settings as text on page 1. “Save” stores the current settings as a named favorite; export and import work with JSON files.

## Run

```bash
python3 -m http.server 9000
# http://localhost:9000
```

### Docker

```bash
docker build -t journal-templater .
docker run --rm -p 8080:80 journal-templater
# http://localhost:8080
```

## Printing

A4 landscape, scale 100 %, no margins, background graphics on, double-sided, flip along the short edge.

## Structure

```text
index.html     shell
css/app.css    UI and print CSS
js/main.js     panel, presets, rendering
js/page.js     pattern and page number of one page
js/a5.js       A5 booklet on A4: page order
js/a6.js       A6 booklet: cut A4, fold A5
js/week.js     weekly planner
js/mood.js     mood tracker cards
js/cover.js    cover designer
js/i18n.js     language selection, t()
js/en.js       English texts (key = German text from the code)
js/info.js     content of the Info tab
js/zoom.js     preview zoom
```

New language: add the texts to `js/en.js` (or a new file) and extend `js/i18n.js`. Missing texts stay German and are listed in `window.__missing` in the browser console.

Fonts in `fonts/` are served from this repository (Google Fonts, SIL Open Font License).

## License

MIT, see [LICENSE](LICENSE). The fonts in `fonts/` are under the SIL Open Font License.
