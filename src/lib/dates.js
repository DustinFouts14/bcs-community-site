// Date helpers. Dates are stored as ISO day strings ("2026-11-21") and handled in UTC,
// so a date never shifts a day because of the visitor's time zone.

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ES_MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const ES_MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ES_DAY = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export const isISODate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parseISO(s).getTime());

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** month is 0-based, like Date. */
export const toISO = (y, month, d) => `${y}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

const fromDate = (dt) => toISO(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());

export const addDays = (iso, n) => {
  const dt = parseISO(iso);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fromDate(dt);
};

export const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);

/** "Sat, Nov 21, 2026" · with year: false "Sat, Nov 21" · Spanish "sáb, 21 de nov de 2026". */
export function formatDate(iso, { lang = 'en', year = true } = {}) {
  if (!isISODate(iso)) return '';
  const dt = parseISO(iso);
  const w = dt.getUTCDay(), m = dt.getUTCMonth(), d = dt.getUTCDate(), y = dt.getUTCFullYear();
  if (lang === 'es') return `${ES_DAY[w]}, ${d} de ${ES_MON[m]}${year ? ` de ${y}` : ''}`;
  return `${DAY[w]}, ${MON[m]} ${d}${year ? `, ${y}` : ''}`;
}

/** "Saturday, November 21, 2026", for screen reader labels. */
export function longDate(iso) {
  const dt = parseISO(iso);
  return `${DAYS[dt.getUTCDay()]}, ${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
}

export const monthName = (month, lang = 'en') => (lang === 'es' ? ES_MONTHS[month] : MONTHS[month]);

/** { year, month } of an ISO date. */
export const monthOf = (iso) => {
  const dt = parseISO(iso);
  return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
};

/** First weekday (0 = Sunday) and number of days of a month. */
export function monthGrid(year, month) {
  return {
    firstWeekday: new Date(Date.UTC(year, month, 1)).getUTCDay(),
    days: new Date(Date.UTC(year, month + 1, 0)).getUTCDate(),
  };
}

/** The prototype's "today". Sample bookings and history are set around it, so new entries use it too. */
export const TODAY = '2026-10-30';

/** "Oct 30" */
export function shortDate(iso, { lang = 'en' } = {}) {
  if (!isISODate(iso)) return '';
  const dt = parseISO(iso);
  return lang === 'es' ? `${dt.getUTCDate()} de ${ES_MON[dt.getUTCMonth()]}` : `${MON[dt.getUTCMonth()]} ${dt.getUTCDate()}`;
}
