// Schriftauswahl für Cover und Monatsübersicht: Schlüssel → [Name, CSS-Familie, kursiv?]
export const FONT = {
  futura: ['Futura', "Futura, 'Century Gothic', 'Trebuchet MS', sans-serif"],
  avenir: ['Avenir Next', "'Avenir Next', Avenir, 'Segoe UI', sans-serif"],
  gill: ['Gill Sans', "'Gill Sans', 'Gill Sans MT', Calibri, sans-serif"],
  optima: ['Optima', "Optima, Candara, 'Segoe UI', sans-serif"],
  serif: ['Georgia kursiv', "Georgia, 'Times New Roman', serif", 1],
  georgia: ['Georgia', "Georgia, 'Times New Roman', serif"],
  baskerville: ['Baskerville', "Baskerville, 'Baskerville Old Face', Georgia, serif"],
  didot: ['Didot', "Didot, 'Bodoni MT', Georgia, serif"],
  typewriter: ['Schreibmaschine', "'American Typewriter', 'Courier New', monospace"],
  hand: ['Handschrift', "'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive"],
};
export const FONTS = Object.fromEntries(Object.entries(FONT).map(([k, [name]]) => [k, name]));
