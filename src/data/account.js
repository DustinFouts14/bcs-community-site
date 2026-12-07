// Sample signed-in member (Maria Lopez), volunteer (Daniel Ortiz) and staff data.
import { createStore } from '../lib/store.js';

export const member = {
  name: 'Maria Lopez',
  initials: 'ML',
  email: 'maria.lopez@email.com',
  phone: '(515) 555-0142',
  language: 'Español',
  address: '1820 Lincoln Way, Ames, IA 50014',
};

/** "Maria Lopez" -> "ML" */
export const initialsOf = (name = '') =>
  name.split(/s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

/** Who is signed in, kept in the browser. Starts signed in as the sample member, like the prototype. */
export const session = createStore('bcs.session', { signedIn: true, ...member }, 'local');

/** The signed in member's details (the sample member's when signed out, so forms still prefill). */
export function useMember() {
  const [s] = session.use();
  return { ...s, initials: initialsOf(s.name) };
}

export function signIn(details = {}) {
  session.set({ ...details, signedIn: true });
}
export function signOut() {
  session.set({ signedIn: false });
}

export const upcomingBookings = [
  { kind: 'Ride', icon: 'car', title: 'Round trip to Mary Greeley Medical Center', meta: 'Thu, Nov 5 · 9:15 AM pick up · Driver Daniel O.', status: ['Driver assigned', 'green'], actions: ['details'] },
  { kind: 'Home care', icon: 'home', title: 'Companion visits for Rosa Lopez', meta: 'Mon, Wed, Fri · 9:00 AM · Caregiver Lucia H.', status: ['Caregiver matched', 'green'], actions: ['details'] },
  { kind: 'Class', icon: 'book', title: 'Watercolor Landscapes', meta: 'Saturdays, 10:00 AM · Starts Nov 7', status: ['Enrolled', 'green'], actions: ['details'] },
  { kind: 'Equipment', icon: 'box', title: '15 tables, 120 chairs, 15 tablecloths', meta: 'Fri, Nov 20 to Sun, Nov 22 · Delivery', status: ['Confirmed', 'green'], actions: ['modify', 'cancel'] },
  { kind: 'Event space', icon: 'building', title: 'Main Hall', meta: 'Sat, Nov 21 · 4:00 PM to 11:00 PM · Paid $525', status: ['Confirmed', 'green'], actions: ['modify', 'cancel'] },
  { kind: 'Catering', icon: 'utensils', title: 'Fiesta Buffet for 120', meta: 'Sat, Nov 21 · Quote $2,370', status: ['Awaiting staff approval', 'gold'], actions: ['quote'] },
];

export const history = [
  ['Oct 28', 'Donation, $60 monthly', 'Receipt sent'],
  ['Oct 10', 'Ride to Hy-Vee and back', 'Completed'],
  ['Sep 12', 'Conversational Spanish, Fall session', 'Completed'],
];

export const requests = [
  ['Oct 30', 'Catering quote, Fiesta Buffet for 120', 'Awaiting staff approval'],
  ['Oct 26', 'Home care for Rosa Lopez', 'Caregiver matched'],
];

/** Kinds of notification a member can turn off one by one. */
export const NOTIFICATION_TYPES = [
  { id: 'bookings', label: 'Booking updates', hint: 'Event space and equipment confirmations and changes.' },
  { id: 'rides', label: 'Ride updates', hint: 'Driver assigned and on the way.' },
  { id: 'classes', label: 'Class reminders', hint: 'Start dates and the day before each session.' },
  { id: 'catering', label: 'Catering updates', hint: 'Quote reviews and approvals.' },
];

export const notifications = [
  { id: 'n1', type: 'bookings', icon: 'building', title: 'Your Main Hall booking is confirmed', meta: 'Sat, Nov 21 · 4:00 PM', channels: ['email', 'sms'], unread: true },
  { id: 'n2', type: 'rides', icon: 'car', title: 'Driver assigned for Thu, Nov 5', meta: 'Daniel O. · wheelchair van · 9:15 AM', channels: ['sms'], unread: true },
  { id: 'n3', type: 'classes', icon: 'book', title: 'Watercolor Landscapes starts Saturday', meta: '10:00 AM · Art Room 2', channels: ['email'] },
  { id: 'n4', type: 'catering', icon: 'utensils', title: 'Your catering quote is being reviewed', meta: 'Staff reply within 1 business day', channels: ['email'] },
];

/** Notification settings, kept in the browser. muted = turned off types, read = ids marked read. */
export const notificationPrefs = createStore('bcs.notificationPrefs', { email: true, sms: true, muted: [], read: [] }, 'local');

/** Notifications still turned on, with how each one reaches the member under the current settings. */
export function visibleNotifications(prefs) {
  return notifications
    .filter((n) => !prefs.muted.includes(n.type))
    .map((n) => ({
      ...n,
      unread: n.unread && !prefs.read.includes(n.id),
      delivered: n.channels.filter((c) => prefs[c]),
    }));
}

export const unreadCount = (prefs) => visibleNotifications(prefs).filter((n) => n.unread).length;

/** "Sent by Email and SMS", "Sent by Email", or "Only shown here, SMS is off". */
export function deliveryLabel(n) {
  const names = { email: 'Email', sms: 'SMS' };
  if (n.delivered.length) return `Sent by ${n.delivered.map((c) => names[c]).join(' and ')}`;
  return `Only shown here, ${n.channels.map((c) => names[c]).join(' and ')} ${n.channels.length > 1 ? 'are' : 'is'} off`;
}

/** One line for My Bookings: "Email and SMS reminders on", "Email reminders on, SMS off", ... */
export function reminderSummary(prefs) {
  if (prefs.email && prefs.sms) return 'Email and SMS reminders on';
  if (prefs.email) return 'Email reminders on, SMS off';
  if (prefs.sms) return 'SMS reminders on, email off';
  return 'Email and SMS reminders off';
}

export const volunteer = {
  name: 'Daniel',
  stats: [
    ['14.5', 'Hours this month'],
    ['96', 'Hours this year'],
    ['31', 'Shifts completed'],
    ['4', 'Neighbors driven this week'],
  ],
  upcoming: [
    { date: 'Thu, Nov 5', time: '9:00 AM to 12:00 PM', role: 'Driver', detail: '3 riders · wheelchair van', status: ['Confirmed', 'green'] },
    { date: 'Thu, Nov 5', time: '6:30 PM to 8:00 PM', role: 'Teacher', detail: 'Spanish for Health Care Workers', status: ['Confirmed', 'green'] },
    { date: 'Sat, Nov 7', time: '8:00 AM to 10:00 AM', role: 'Event setup', detail: 'Main Hall wedding reception', status: ['Pending', 'gold'] },
  ],
  open: [
    { id: 'driver-nov-13', title: 'Driver, Fri Nov 13', detail: '8:00 AM to 11:00 AM · 2 riders' },
    { id: 'tutor-nov-14', title: 'Spanish tutor, Sat Nov 14', detail: '9:30 AM · Bilingual Story Hour' },
    { id: 'driver-nov-16', title: 'Driver, Mon Nov 16', detail: '1:00 PM to 3:00 PM · grocery trip' },
  ],
  hours: [
    ['Oct 29', 'Driver', '3.0 hrs'],
    ['Oct 29', 'Teacher', '1.5 hrs'],
    ['Oct 22', 'Driver', '3.0 hrs'],
    ['Oct 22', 'Teacher', '1.5 hrs'],
    ['Oct 17', 'Event setup', '2.0 hrs'],
  ],
};

export const admin = {
  name: 'Jordan Reyes',
  initials: 'JR',
  stats: [
    { label: 'Bookings this week', value: '48', badge: ['+12% vs last week', 'green'] },
    { label: 'Income this month', value: '$18,420', badge: ['On track', 'green'] },
    { label: 'Volunteer hours', value: '412', badge: ['This month', 'teal'] },
    { label: 'Pending approvals', value: '7', badge: ['Needs review', 'gold'] },
  ],
  income: [
    ['Event space', 8100],
    ['Catering', 5200],
    ['Equipment', 2350],
    ['Donations', 2130],
    ['Classes', 640],
  ],
  reviews: [
    { icon: 'users', title: 'Volunteer application', meta: 'Priya Shah · Driving, caregiving' },
    { icon: 'utensils', title: 'Catering quote', meta: 'Maria Lopez · Fiesta Buffet · $2,370' },
    { icon: 'box', title: 'Late return flagged', meta: '2 tables · due Oct 26' },
    { icon: 'home', title: 'New care request', meta: 'Rosa Lopez · M, W, F mornings' },
  ],
  inventory: [
    ['Round table, 60 in', 50, 15, ['Available', 'green']],
    ['Folding chair', 300, 120, ['Available', 'green']],
    ['Portable PA system', 2, 1, ['Low', 'gold']],
    ['Dance floor, 12 x 12', 1, 1, ['Booked', 'coral']],
  ],
  staff: [
    ['Lucia H.', [1, 1, 1, 0, 1]],
    ['Ben K.', [1, 0, 1, 1, 1]],
    ['Jordan R.', [1, 1, 1, 1, 1]],
    ['Sam P.', [0, 1, 0, 1, 0]],
  ],
  caregivers: [
    { initials: 'LH', name: 'Lucia Hernandez', role: 'Employee', meta: 'Speaks Spanish · free M, W, F mornings · 2 mi away', match: 96 },
    { initials: 'GM', name: 'Grace Miller', role: 'Volunteer', meta: 'Free M and W only · 4 mi away', match: 81 },
    { initials: 'BK', name: 'Ben Kowalski', role: 'Employee', meta: 'English only · free all week', match: 64 },
  ],
  visits: [
    ['Oct 28', 'Ana B. with Lucia H.', ['Checked in', 'teal']],
    ['Oct 28', 'Earl T. with Grace M.', ['Completed', 'green']],
    ['Oct 27', 'Ana B. with Lucia H.', ['Completed', 'green']],
    ['Oct 26', 'Earl T. with Ben K.', ['Rescheduled', 'gold']],
  ],
  rides: [
    { time: '9:15 AM', trip: 'Rosa Lopez · Oak St to Mary Greeley, round trip', needs: 'Wheelchair van', access: true, driver: 'Daniel O. · Van 2', status: ['Confirmed', 'green'] },
    { time: '10:00 AM', trip: 'Earl Thompson · to Hy-Vee, round trip', needs: 'Sedan', access: false, driver: 'Sam P. · Sedan 1', status: ['Driver en route', 'teal'] },
    { time: '1:30 PM', trip: 'Ana Bauer · to McFarland Clinic', needs: 'Wheelchair van', access: true, driver: 'Unassigned', status: ['Needs driver', 'gold'] },
    { time: '4:00 PM', trip: 'Group ride · 4 riders to Senior Center', needs: 'Wheelchair van', access: true, driver: 'Daniel O. · Van 2', status: ['Confirmed', 'green'] },
  ],
};

/** Staff side state (admin dashboard and coordination), kept in the browser. */
export const staffState = createStore(
  'bcs.staff',
  {
    reviewed: [],
    inventory: admin.inventory,
    staff: admin.staff,
    announcement: 'Fall Fundraiser Dinner is Saturday, Nov 21 at 6 PM.',
    published: null,
    assignedCaregiver: null,
    rides: admin.rides,
  },
  'local',
);
