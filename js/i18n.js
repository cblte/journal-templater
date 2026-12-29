// Sprache: ?lang=de|en, sonst gemerkte Wahl, sonst Browsersprache. t() übersetzt deutsche Texte, was fehlt, bleibt deutsch.
import { EN } from './en.js';

const stored = () => { try { return localStorage.getItem('jt-lang'); } catch { return null; } };
const wanted = new URLSearchParams(location.search).get('lang') || stored() || navigator.language || 'de';
export const LANG = /^de/i.test(wanted) ? 'de' : 'en';
document.documentElement.lang = LANG;

export const missing = new Set(); // für Tests: Texte ohne Übersetzung
const known = new Set(Object.values(EN)); // schon übersetzt oder Eigenname
export const t = (s) => {
  if (LANG === 'de' || typeof s !== 'string') return s;
  if (s in EN) return EN[s];
  if (!known.has(s) && /[A-Za-zÄÖÜäöüß]{3}/.test(s) && /[äöüß]|[A-Z][a-zäöü]+ [a-zäöü]|^[A-ZÄÖÜ][a-zäöü]+$/.test(s)) missing.add(s);
  return s;
};
export const tn = (s, n) => t(s).replace('{n}', n); // Text mit Platzhalter {n}
export const setLang = (l) => { try { localStorage.setItem('jt-lang', l); } catch {} location.reload(); };
window.__missing = missing;

// Sprachabhängige Kalenderdaten: Wochentage ab Sonntag, Buchstaben, Dezimaltrenner
export const WEEKDAYS = LANG === 'de' ? ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
export const WEEKDAY_LETTERS = LANG === 'de' ? ['S', 'M', 'D', 'M', 'D', 'F', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const DEC = LANG === 'de' ? ',' : '.';
export const locale = LANG === 'de' ? 'de-DE' : 'en-GB';
