// Every checkout (Figma "10.2 Checkout: ...") and every success page
// ("1.2.2 Confirmation", "4.2 Registration Successful", "8.2.1 Shift Sign Up Successful", ...)
// is one template filled from an entry here. URLs: /checkout/:id and /success/:id.

import { CLEANING_FEE, eventWhen, rooms } from './rooms.js';
import { classes } from './classes.js';
import { RENTAL, rentalLines, rentalRange, rentalSummary, rentalTotal } from './services.js';
import { addDays, formatDate } from '../lib/dates.js';
import { activity, giving, lastGift, volunteering, yearTotal } from './activity.js';
import { useMember } from './account.js';
import { eventSearch } from './rooms.js';
import { rentalDates } from './services.js';
import { money } from '../lib/format.js';

/* Entries whose details come from what the visitor picked have withState(ctx), which returns the
 * fields to override. ctx = { search, rental, member, confirmation, giving, volunteering }.
 * lead may be a function of ctx. Checkouts have booking(ctx): the entry added to My Bookings on payment. */
const rentalWhen = (rental) =>
  `${rentalRange(rental)} · ${rental.delivery === 'deliver' ? `Delivered to ${RENTAL.address.split(',')[0]}` : 'Pick up at the center'}`;

const CARD = 'Visa ending 4242';
const sentTo = ({ confirmation, member }) => `Confirmation ${confirmation} was sent to ${member.email} and by text message.`;

/** The My Bookings entry for a class registration (free classes skip checkout). */
export const classBooking = (c) => ({
  key: `class-${c.slug}`,
  kind: 'Class',
  icon: 'book',
  title: c.title,
  meta: c.when,
  status: ['Enrolled', 'green'],
  actions: ['details', 'cancel'],
  slug: c.slug,
  paid: c.price,
  change: '/classes',
  details: `${c.room}. Taught by ${c.instructor}.`,
});

/* ---------------- Checkouts ---------------- */

const roomCheckouts = rooms.map((room) => {
  const total = room.price + CLEANING_FEE;
  return {
    id: `room-${room.id}`,
    title: room.name,
    when: '',
    withState: ({ search }) => ({ when: eventWhen(search) }),
    booking: ({ search }) => ({
      key: `room-${room.id}-${search.date}`,
      kind: 'Event space',
      icon: 'building',
      title: room.name,
      meta: `${eventWhen(search)} · Paid ${money(total)}`,
      status: ['Confirmed', 'green'],
      actions: ['modify', 'cancel'],
      paid: total,
      date: search.date,
      change: `/events/${room.id}`,
      details: `${search.eventType} for ${search.guests} guests. Doors open 30 minutes before.`,
    }),
    lines: [
      ['Room fee', money(room.price)],
      ['Cleaning fee', money(CLEANING_FEE)],
    ],
    total,
    success: `room-${room.id}`,
  };
});

const classCheckouts = classes
  .filter((c) => c.price > 0)
  .map((c) => ({
    id: `class-${c.slug}`,
    title: c.title,
    when: c.when,
    lines: [['Class fee', money(c.price)]],
    total: c.price,
    success: `class-${c.slug}`,
    booking: () => classBooking(c),
  }));

export const checkouts = [
  ...roomCheckouts,
  {
    id: 'equipment-rental',
    title: 'Equipment rental',
    withState: ({ rental }) => ({ when: rentalWhen(rental), lines: rentalLines(rental, money), total: rentalTotal(rental) }),
    success: 'equipment-rental',
    booking: ({ rental }) => ({
      key: `equipment-${rental.pickUp}`,
      kind: 'Equipment',
      icon: 'box',
      title: rentalSummary(rental),
      meta: `${rentalRange(rental)} · ${rental.delivery === 'deliver' ? 'Delivery' : 'Pick up'}`,
      status: ['Confirmed', 'green'],
      actions: ['modify', 'cancel'],
      paid: rentalTotal(rental),
      date: rental.pickUp,
      change: '/equipment',
    }),
  },
  {
    id: 'event-package',
    title: 'Event package: Main Hall, equipment and catering',
    withState: ({ search }) => ({ when: `${formatDate(search.date)} · ${search.guests} guests` }),
    lines: [
      ['Main Hall and cleaning', money(525)],
      ['Equipment and Fiesta Buffet', money(2565)],
      ['Package discount', money(-309)],
    ],
    total: 2781,
    success: 'event-package',
    booking: ({ search }) => ({
      key: `package-${search.date}`,
      kind: 'Event package',
      icon: 'building',
      title: 'Main Hall, equipment and Fiesta Buffet',
      meta: `${eventWhen(search)} · ${search.guests} guests · Paid ${money(2781)}`,
      status: ['Confirmed', 'green'],
      actions: ['modify', 'cancel'],
      paid: 2781,
      date: search.date,
      change: '/bundles/event-package',
    }),
  },
  ...classCheckouts,
];

export const getCheckout = (id) => checkouts.find((c) => c.id === id);

/* ---------------- Success pages ---------------- */

const toMyBookings = { label: 'View My Bookings', to: '/my-bookings' };
const toHome = { label: 'Back to home', to: '/' };
const addOns = { label: 'Add equipment or catering', to: '/bundles/event-package' };

const roomSuccesses = rooms.map((room) => ({
  id: `room-${room.id}`,
  title: 'You’re booked!',
  lead: sentTo,
  rows: [
    ['Booking', room.name],
    ['When', ''],
    ['Total', `${money(room.price + CLEANING_FEE)} · ${CARD}`],
  ],
  // Free cancellation runs until 14 days before the event (see POLICIES in rooms.js).
  withState: ({ search }) => ({
    rows: [
      ['Booking', room.name],
      ['When', eventWhen(search)],
      ['Total', `${money(room.price + CLEANING_FEE)} · ${CARD}`],
    ],
    note: `Need to change plans? Modify or cancel for free until ${formatDate(addDays(search.date, -14), { year: false })} from My Bookings.`,
  }),
  note: '',
  noteIcon: 'calendar',
  actions: [toMyBookings, toHome],
  extra: addOns,
}));

const classSuccesses = classes
  .filter((c) => c.seatsLeft > 0)
  .map((c) => ({
    id: `class-${c.slug}`,
    title: 'You’re registered!',
    lead: sentTo,
    rows: [
      ['Booking', c.title],
      ['When', c.when],
      ['Total', c.price === 0 ? 'Free' : `${money(c.price)} · ${CARD}`],
    ],
    note: 'We’ll text you a reminder the day before each session. You can drop the class any time from My Bookings.',
    actions: [toMyBookings, toHome],
  }));

const shift = (id, role, date, time, assignment, meetAt, coordinator) => ({
  id: `shift-${id}`,
  title: 'Sign up successful!',
  lead: 'Thanks, Daniel. This shift is now on your schedule, and we emailed the details to daniel.ortiz@email.com.',
  rows: [
    ['Role', role],
    ['Date', date],
    ['Time', time],
    ['Assignment', assignment],
    ['Meet at', meetAt],
    ['Coordinator', coordinator],
  ],
  note: 'Can’t make it? Drop the shift from your schedule at least 24 hours ahead so we can find a replacement.',
  actions: [
    { label: 'Back to my schedule', to: '/volunteer/schedule' },
    toHome,
  ],
});

export const successes = [
  ...roomSuccesses,
  {
    id: 'equipment-rental',
    title: 'Your rental is confirmed!',
    lead: sentTo,
    rows: [
      ['Booking', 'Equipment rental'],
    ],
    withState: ({ rental }) => ({
      rows: [
        ['Booking', 'Equipment rental'],
        ['When', rentalWhen(rental)],
        ['Items', rentalSummary(rental)],
        ['Total', `${money(rentalTotal(rental))} · ${CARD}`],
      ],
      note: `${rental.delivery === 'deliver' ? 'We deliver' : 'Pick up at the loading dock on'} ${formatDate(rental.pickUp, { year: false })}${rental.delivery === 'deliver' ? ' between 3 and 5 PM' : ''}. Your $100 deposit is released when everything comes back on time.`,
    }),
    actions: [toMyBookings, toHome],
  },
  {
    id: 'event-package',
    title: 'Your event package is booked!',
    lead: sentTo,
    rows: [
      ['Booking', 'Event package: Main Hall, equipment and catering'],
      ['Total', `${money(2781)} · ${CARD}`],
    ],
    withState: ({ search }) => ({
      rows: [
        ['Booking', 'Event package: Main Hall, equipment and catering'],
        ['When', `${formatDate(search.date)} · ${search.guests} guests`],
        ['Total', `${money(2781)} · ${CARD}`],
      ],
      note: `Your room, equipment and catering are all confirmed for ${formatDate(search.date, { year: false })}. Change any part from My Bookings.`,
    }),
    actions: [toMyBookings, toHome],
  },
  ...classSuccesses,
  {
    id: 'fundraiser-tickets',
    title: 'Your request has been submitted',
    lead: ({ member }) => `Your tickets will be emailed to ${member.email}, the email on your profile, within one business day.`,
    rows: [
      ['Event', 'Fall Fundraiser Dinner'],
      ['Date and time', 'Sat, Nov 21, 2026 · 6:00 PM'],
      ['Location', 'Main Hall, 200 Main St'],
      ['Tickets requested', '2'],
      ['Price', '$40 per person, paid at check in'],
    ],
    note: 'Need more tickets or a table sponsorship? Reply to the ticket email or call (515) 555-0100.',
    actions: [
      { ...toHome, variant: 'secondary' },
      { ...toMyBookings, variant: 'primary' },
    ],
  },
  {
    id: 'gift-cancelled',
    title: 'You’ve successfully cancelled your monthly gift',
    lead: ({ member, giving }) =>
      `Your ${money(giving.cancelled?.amount ?? 60)} monthly gift will not renew. A confirmation email is on its way to ${member.email}.`,
    rows: [],
    withState: ({ giving }) => {
      const g = giving.cancelled ?? { amount: 60, designation: 'Where it’s needed most', on: '2026-12-01' };
      return {
        rows: [
          ['Gift', `${money(g.amount)} per month, ${g.designation.charAt(0).toLowerCase() + g.designation.slice(1)}`],
          ['Cancelled on', formatDate(g.on)],
          ['Last gift', lastGift(giving) ? formatDate(lastGift(giving).date).replace(/^\w+, /, '') : 'None yet'],
          ['Total given in 2026', money(yearTotal(giving))],
        ],
      };
    },
    note: 'Changed your mind? You can restart a monthly gift any time from the Donate page.',
    actions: [
      { label: 'Back to My Bookings', to: '/my-bookings' },
      { label: 'Make a one time gift', to: '/donate' },
    ],
  },
  shift('driver-nov-13', 'Volunteer driver', 'Fri, Nov 13, 2026', '8:00 AM to 11:00 AM', '2 riders to medical appointments · wheelchair van', 'Vehicle bay, 200 Main St', 'Jordan Reyes · (515) 555-0100'),
  shift('tutor-nov-14', 'Spanish tutor', 'Sat, Nov 14, 2026', '9:30 AM to 10:30 AM', 'Bilingual Story Hour for Kids', 'Library corner, 200 Main St', 'Ana Ruiz · (515) 555-0100'),
  shift('driver-nov-16', 'Volunteer driver', 'Mon, Nov 16, 2026', '1:00 PM to 3:00 PM', 'Grocery trip for 3 seniors · sedan', 'Vehicle bay, 200 Main St', 'Jordan Reyes · (515) 555-0100'),
  {
    id: 'volunteer-application',
    title: 'Thanks, Daniel! Your application is in.',
    lead: 'We sent a copy to daniel.ortiz@email.com. A volunteer coordinator will review it within 3 business days.',
    rows: [
      ['Roles', 'Teaching and driving'],
      ['Languages', 'English and Spanish'],
      ['Availability', 'Tue and Thu evenings, Thu and Sat mornings'],
      ['Background check', 'Link sent by email'],
    ],
    withState: ({ volunteering }) =>
      volunteering.application
        ? {
            title: `Thanks, ${volunteering.applicant.name.split(' ')[0]}! Your application is in.`,
            lead: `We sent a copy to ${volunteering.applicant.email}. A volunteer coordinator will review it within 3 business days.`,
            rows: [...volunteering.application, ['Background check', 'Link sent by email']],
          }
        : {},
    steps: [
      'Complete the background check from the link in your email.',
      'A coordinator calls to welcome you and answer questions.',
      'Once you’re approved, pick your first shifts from your volunteer dashboard.',
    ],
    actions: [
      { ...toHome, variant: 'secondary' },
      { label: 'Go to volunteer dashboard', to: '/volunteer/schedule', variant: 'primary' },
    ],
  },
];

export const getSuccess = (id) => successes.find((s) => s.id === id);

/** Everything withState, lead and booking read: the visitor's choices, the member and saved activity. */
export function useOrderContext() {
  const [search] = eventSearch.use();
  const [rental] = rentalDates.use();
  const member = useMember();
  const [a] = activity.use();
  const [g] = giving.use();
  const [v] = volunteering.use();
  return { search, rental, member, confirmation: a.last, giving: g, volunteering: v };
}

/** An entry with its withState overrides applied and its lead filled in. */
export function resolveEntry(base, ctx) {
  const entry = base.withState ? { ...base, ...base.withState(ctx) } : { ...base };
  if (typeof entry.lead === 'function') entry.lead = entry.lead(ctx);
  return entry;
}
