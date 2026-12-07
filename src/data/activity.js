// Everything the member books, requests, gives and signs up for, kept in the browser so it shows
// on My Bookings, receipts and confirmations. Starts from the prototype's sample bookings.

import { createStore } from '../lib/store.js';
import { TODAY, shortDate } from '../lib/dates.js';

// toISO with month overflow rolling into the next year.
const toISO = (y, month0, d) => new Date(Date.UTC(y, month0, d)).toISOString().slice(0, 10);
import { history, requests, upcomingBookings } from './account.js';

const SEED_EXTRA = {
  Ride: { id: 'b-ride', key: 'ride-2026-11-05', change: '/rides', details: 'Daniel O. picks you up at 9:15 AM in the wheelchair van and waits for the return trip.' },
  'Home care': { id: 'b-care', key: 'care-rosa', change: '/home-care', details: 'Lucia H. visits Rosa on Mon, Wed and Fri at 9:00 AM for companionship and meal prep.' },
  Class: { id: 'b-class', key: 'class-watercolor-landscapes', change: '/classes', slug: 'watercolor-landscapes', details: 'Art Room 2. Supplies are included.' },
  Equipment: { id: 'b-equipment', key: 'equipment-2026-11-20', change: '/equipment', paid: 860 },
  'Event space': { id: 'b-room', key: 'room-main-hall-2026-11-21', change: '/events/main-hall', paid: 525, date: '2026-11-21' },
  Catering: { id: 'b-catering', key: 'catering-2026-11-21', change: '/catering/quote', quote: 2370 },
};

const seed = {
  next: 10483,
  last: 'BCS-10482',
  upcoming: upcomingBookings.map((b, i) => ({
    ...b,
    ...SEED_EXTRA[b.kind],
    confirmation: `BCS-${10476 + i}`,
    actions: b.kind === 'Catering' ? ['quote', 'cancel'] : [...new Set([...b.actions.filter((a) => a !== 'cancel'), 'cancel'])],
  })),
  history: history.map(([date, what, status]) => ({ date, what, status })),
  requests: requests.map(([date, what, status]) => ({ date, what, status })),
};

export const activity = createStore('bcs.activity', seed, 'local');

/**
 * Adds a booking (or replaces the one with the same key, so sending a form twice doesn't
 * duplicate it) and returns its confirmation number. request: also list it under Requests.
 */
export function addBooking(booking, { request } = {}) {
  let confirmation;
  activity.set((a) => {
    const existing = a.upcoming.find((b) => b.key === booking.key);
    confirmation = existing?.confirmation ?? `BCS-${a.next}`;
    const entry = { id: existing?.id ?? `b-${a.next}`, confirmation, ...booking };
    if (booking.slug) {
      classSignups.set((c) => ({
        registered: booking.waitlist ? c.registered : [...new Set([...c.registered, booking.slug])],
        waitlisted: booking.waitlist ? [...new Set([...c.waitlisted, booking.slug])] : c.waitlisted.filter((x) => x !== booking.slug),
      }));
    }
    return {
      next: existing ? a.next : a.next + 1,
      last: confirmation,
      upcoming: [entry, ...a.upcoming.filter((b) => b.key !== booking.key)],
      requests: request
        ? [{ date: shortDate(TODAY), what: request, status: booking.status[0] }, ...a.requests.filter((r) => r.what !== request)]
        : a.requests,
    };
  });
  return confirmation;
}

/** Moves a booking to history as cancelled and returns it. */
export function cancelBooking(id) {
  const booking = activity.get().upcoming.find((b) => b.id === id);
  if (!booking) return null;
  if (booking.slug) {
    classSignups.set((c) => ({
      registered: c.registered.filter((x) => x !== booking.slug),
      waitlisted: c.waitlisted.filter((x) => x !== booking.slug),
    }));
  }
  activity.set((a) => ({
    upcoming: a.upcoming.filter((b) => b.id !== id),
    history: [{ date: shortDate(TODAY), what: `${booking.title}, ${booking.kind.toLowerCase()}`, status: 'Cancelled' }, ...a.history],
  }));
  return booking;
}

/** What a pending request becomes when staff approve it. */
const APPROVED = {
  Catering: ['Quote approved', 'green'],
  Ride: ['Driver assigned', 'green'],
  'Home care': ['Caregiver matched', 'green'],
  'Care and ride': ['Scheduled', 'green'],
};

/** Pending member requests staff can approve (shown on the admin dashboard). */
export const pendingRequests = (a) => a.upcoming.filter((b) => b.status[1] === 'gold' && APPROVED[b.kind]);

/** Staff approval: the member sees the new status on My Bookings. */
export function approveBooking(id) {
  activity.set((a) => ({
    upcoming: a.upcoming.map((b) => (b.id === id ? { ...b, status: APPROVED[b.kind] ?? ['Confirmed', 'green'] } : b)),
    requests: a.requests.map((r) => {
      const b = a.upcoming.find((x) => x.id === id);
      return b && r.status === b.status[0] && r.what.includes(b.title.split(' for ')[0]) ? { ...r, status: (APPROVED[b.kind] ?? ['Confirmed'])[0] } : r;
    }),
  }));
}

/** Adds a line to Recent history (donations, gift changes). */
export function addHistory(what, status) {
  activity.set((a) => ({ history: [{ date: shortDate(TODAY), what, status }, ...a.history] }));
}

export const findBooking = (id) => activity.get().upcoming.find((b) => b.id === id);

/** A brand new account starts with nothing booked or given. */
export function startFresh() {
  activity.set({ upcoming: [], history: [], requests: [], last: null });
  giving.set({ monthly: null, gifts: [], cancelled: null });
  classSignups.set({ registered: [], waitlisted: [] });
}

/** Every saved store, for "Download my data" and "Delete account". */
export const SAVED_KEYS = ['bcs.session', 'bcs.activity', 'bcs.giving', 'bcs.volunteering', 'bcs.classSignups', 'bcs.notificationPrefs', 'bcs.profileExtras'];

/** Extra profile details: photo, people cared for and saved cards. */
export const profileExtras = createStore(
  'bcs.profileExtras',
  {
    photo: null,
    people: [{ id: 'p1', name: 'Rosa Lopez', relation: 'Mother', services: 'home care visits and rides', address: '412 Oak St' }],
    cards: [{ id: 'c1', brand: 'Visa', last4: '4242', exp: '08/28', default: true }],
  },
  'local',
);

/* ---------------- Giving ---------------- */

const SAMPLE_GIFTS = [
  { amount: 60, frequency: 'Monthly', designation: 'Where it’s needed most', date: '2026-09-28', receipt: 'BCS-D-20512', anonymous: false },
  { amount: 60, frequency: 'Monthly', designation: 'Where it’s needed most', date: '2026-10-28', receipt: 'BCS-D-20931', anonymous: false },
];

/** monthly: the active monthly gift (null once cancelled). gifts: every gift, newest last. */
export const giving = createStore(
  'bcs.giving',
  { monthly: { amount: 60, designation: 'Where it’s needed most', day: 28, since: '2026-09-28', pausedUntil: null }, gifts: SAMPLE_GIFTS, cancelled: null, wall: true, nextReceipt: 20932 },
  'local',
);

export const lastGift = (g) => g.gifts[g.gifts.length - 1];
export const yearTotal = (g) => g.gifts.filter((x) => x.date.startsWith('2026')).reduce((sum, x) => sum + x.amount, 0);

/** The next charge date of the monthly gift after TODAY, skipping a pause. */
export function nextGiftDate(monthly) {
  if (!monthly) return null;
  let [y, m] = TODAY.split('-').map(Number);
  if (Number(TODAY.slice(8)) >= monthly.day) m += 1;
  let iso = toISO(y, m - 1, monthly.day);
  while (monthly.pausedUntil && iso <= monthly.pausedUntil) {
    m += 1;
    iso = toISO(y, m - 1, monthly.day);
  }
  return iso;
}

/** Records a gift from the Donate form and returns it. */
export function recordGift({ amount, frequency, designation, anonymous, honoree }) {
  const g = giving.get();
  const gift = { amount, frequency, designation, anonymous, honoree, date: TODAY, receipt: `BCS-D-${g.nextReceipt}` };
  giving.set({
    gifts: [...g.gifts, gift],
    nextReceipt: g.nextReceipt + 1,
    ...(frequency === 'Monthly'
      ? { monthly: { amount, designation, day: Number(TODAY.slice(8)), since: TODAY, pausedUntil: null }, cancelled: null }
      : {}),
  });
  addHistory(`Donation, $${amount}${frequency === 'Monthly' ? ' monthly' : ''}`, 'Receipt sent');
  return gift;
}

/** Saves changes to the monthly gift. */
export function updateMonthlyGift(patch) {
  const { monthly } = giving.get();
  if (!monthly) return;
  giving.set({ monthly: { ...monthly, ...patch } });
}

/** Skips the next n monthly gifts. */
export function pauseMonthlyGift(months) {
  const { monthly } = giving.get();
  if (!monthly) return null;
  const next = nextGiftDate({ ...monthly, pausedUntil: null });
  const [y, m] = next.split('-').map(Number);
  const pausedUntil = toISO(y, m - 1 + months - 1, monthly.day);
  updateMonthlyGift({ pausedUntil });
  return nextGiftDate({ ...monthly, pausedUntil });
}

/** Cancels the monthly gift. */
export function cancelMonthlyGift() {
  const { monthly } = giving.get();
  if (!monthly) return;
  giving.set({ monthly: null, cancelled: { ...monthly, on: TODAY } });
  addHistory(`Monthly gift of $${monthly.amount} cancelled`, 'Confirmed');
}

/* ---------------- Volunteering (sample volunteer Daniel) ---------------- */

/** signedUp: open shift ids taken. hours: logged entries { date, role, hours }. application: rows sent. */
export const volunteering = createStore('bcs.volunteering', { signedUp: [], hours: [], application: null }, 'local');

/** "Driver, Fri Nov 13" + "8:00 AM to 11:00 AM · 2 riders" -> a My upcoming shifts row. */
export function shiftFromOpen(s) {
  const [role, day] = s.title.split(', ');
  const [time, ...rest] = s.detail.split(' · ');
  return { id: s.id, date: day.replace(' ', ', '), time, role: role === 'Spanish tutor' ? 'Tutor' : role, detail: rest.join(' · '), status: ['Confirmed', 'green'] };
}

/** Totals with this browser's logged hours added to the sample volunteer's. */
export function volunteerTotals(v) {
  const logged = v.hours.reduce((sum, h) => sum + h.hours, 0);
  const october = v.hours.filter((h) => h.iso.startsWith('2026-10')).reduce((sum, h) => sum + h.hours, 0);
  return { logged, october, shifts: v.hours.length };
}

/* ---------------- Classes ---------------- */

/** Seats taken and waitlist places added in this browser, by class slug. */
export const classSignups = createStore('bcs.classSignups', { registered: [], waitlisted: [] }, 'local');
