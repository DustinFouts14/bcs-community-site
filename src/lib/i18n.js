import { useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { createStore } from './store.js';
import { ES, ES_PATTERNS } from '../i18n/es.js';

/*
 * English / Spanish. Pages are written in English; t(text) returns the Spanish from i18n/es.js when
 * the visitor has picked Español. Lookup order for a string:
 *   1. an exact entry in ES
 *   2. a date ("Sat, Nov 21, 2026", "Nov 21") or a time range ("4:00 PM to 11:00 PM")
 *   3. a pattern in ES_PATTERNS, such as "{n} rooms available" (each {part} is translated too)
 *   4. parts joined by " · " or ": ", each translated on its own
 * Anything else stays in English and, in development, is listed in window.__i18nMissing.
 */

/** The chosen language, kept in the browser. /es always shows Spanish. */
export const language = createStore('bcs.lang', { lang: 'en' }, 'local');

export function useLang() {
  const { pathname } = useLocation();
  const [{ lang }, setLang] = language.use();
  const forced = pathname === '/es' ? 'es' : null;
  useEffect(() => {
    if (forced && forced !== lang) setLang({ lang: forced });
  }, [forced, lang, setLang]);
  return forced ?? lang;
}

/** const t = useT(); t('Book now') */
export function useT() {
  const lang = useLang();
  return useCallback((s) => translate(s, lang), [lang]);
}

const DAY = { Sun: 'dom', Mon: 'lun', Tue: 'mar', Wed: 'mié', Thu: 'jue', Fri: 'vie', Sat: 'sáb' };
const MON = { Jan: 'ene', Feb: 'feb', Mar: 'mar', Apr: 'abr', May: 'may', Jun: 'jun', Jul: 'jul', Aug: 'ago', Sep: 'sept', Oct: 'oct', Nov: 'nov', Dec: 'dic' };
const DATE = /^(?:(Sun|Mon|Tue|Wed|Thu|Fri|Sat),? )?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?$/;
const MONTH_YEAR = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/;
// Confirmation numbers and email addresses stay as they are.
const CODE = /^(?:BCS-[\w-]+|[\w.+-]+@[\w.-]+\.\w+)$/;
const TIME = /^\d{1,2}(?::\d{2})? ?(?:AM|PM)$/;

function dateEs(s) {
  const m = DATE.exec(s);
  if (!m) return null;
  const [, day, mon, d, y] = m;
  return `${day ? `${DAY[day]}, ` : ''}${d} de ${MON[mon]}${y ? ` de ${y}` : ''}`;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PATTERNS = ES_PATTERNS.map(([en, es]) => {
  const names = [...en.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
  // {n…} is a number or amount; any other {name} is any text.
  const re = new RegExp(`^${escape(en).replace(/\\\{(\w+)\\\}/g, (_, name) => (name.startsWith('n') ? '([$\\d.,]+)' : '(.+?)'))}$`);
  return [re, names, es];
});

const SPANISH = new Set(Object.values(ES));
const missing = typeof window !== 'undefined' && import.meta.env?.DEV ? (window.__i18nMissing = window.__i18nMissing ?? new Set()) : null;

function lookup(s, depth = 0) {
  if (ES[s] !== undefined) return ES[s];
  if (SPANISH.has(s) || !/[A-Za-z]/.test(s) || CODE.test(s)) return s;
  const my = MONTH_YEAR.exec(s);
  if (my) return `${MON[my[1]]} de ${my[2]}`;
  // "Thank you." when only "Thank you" is listed, and the other way round
  if (s.endsWith('.') && ES[s.slice(0, -1)] !== undefined) return `${ES[s.slice(0, -1)]}.`;
  if (!s.endsWith('.') && ES[`${s}.`] !== undefined) return ES[`${s}.`].replace(/\.$/, '');
  const date = dateEs(s);
  if (date) return date;
  if (TIME.test(s)) return s;
  if (depth > 4) return null;
  for (const [re, names, es] of PATTERNS) {
    const m = re.exec(s);
    if (m) {
      return names.reduce((out, name, i) => out.replace(`{${name}}`, lookup(m[i + 1], depth + 1) ?? m[i + 1]), es);
    }
  }
  // "Fri, Nov 20 to Sun, Nov 22", "4:00 PM to 11:00 PM"
  const range = s.split(' to ');
  if (range.length === 2 && range.every((p) => DATE.test(p) || TIME.test(p))) return range.map((p) => dateEs(p) ?? p).join(' a ');
  for (const sep of [' · ', '. ', ': ', ', ']) {
    if (s.includes(sep)) {
      const parts = s.split(sep);
      const done = parts.map((p) => (p ? lookup(p.trim(), depth + 1) : p));
      if (done.every((p) => p != null)) return done.join(sep);
    }
  }
  return null;
}

/** The smallest parts of an untranslated string that are missing (for the development list). */
function leaves(s) {
  for (const sep of [' · ', '. ', ': ']) {
    if (s.includes(sep)) return s.split(sep).filter((p) => p.trim() && lookup(p.trim()) == null).flatMap((p) => leaves(p.trim()));
  }
  return [s];
}

export function translate(s, lang) {
  if (lang !== 'es' || typeof s !== 'string') return s;
  const core = s.trim();
  if (!core) return s;
  const found = lookup(core);
  // Text that is already Spanish (a component translating what a page already translated)
  if (found == null && /[áéíóú¿¡]/.test(core)) return s;
  if (found == null) {
    if (missing) leaves(core).forEach((x) => missing.add(x));
    return s;
  }
  return s.replace(core, () => found);
}
