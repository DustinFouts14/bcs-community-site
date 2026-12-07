// Sample data for Equipment (2.1, 2.2), Catering (3.1, 3.2) and the Event Package Builder (9.1).

import { createStore } from '../lib/store.js';
import { daysBetween, formatDate } from '../lib/dates.js';

export const RENTAL = {
  deliveryFee: 40,
  deposit: 100,
  address: '1820 Lincoln Way, Ames, IA 50014',
};

/** "Fri, Nov 20 to Sun, Nov 22" */
export const rentalRange = ({ pickUp, returnDate }) =>
  `${formatDate(pickUp, { year: false })} to ${formatDate(returnDate, { year: false })}`;

/** Number of rental days; 0 when the return date is not after the pick up date. */
export const rentalDays = ({ pickUp, returnDate }) => Math.max(0, daysBetween(pickUp, returnDate));

export const EQUIPMENT_CATEGORIES = ['All', 'Tables and chairs', 'Linens', 'Sound and AV', 'Tents and canopies', 'Kitchen'];

export const equipment = [
  { id: 'round-table', name: 'Round table, 60 in', short: 'tables', price: 8, available: 42, total: 50, qty: 15, category: 'Tables and chairs', tone: 'teal' },
  { id: 'folding-chair', name: 'Folding chair', short: 'chairs', price: 1.5, available: 260, total: 300, qty: 120, category: 'Tables and chairs', tone: 'gold' },
  { id: 'tablecloth', name: 'White tablecloth', short: 'tablecloths', price: 4, available: 38, total: 40, qty: 15, category: 'Linens', tone: 'coral' },
  { id: 'pa-system', name: 'Portable PA system', short: 'PA systems', price: 45, available: 1, total: 2, qty: 0, category: 'Sound and AV', tone: 'teal', low: true },
  { id: 'canopy', name: 'Canopy, 10 x 10 ft', short: 'canopies', price: 35, available: 6, total: 6, qty: 0, category: 'Tents and canopies', tone: 'gold' },
  { id: 'dance-floor', name: 'Dance floor, 12 x 12 ft', short: 'dance floors', price: 90, available: 0, total: 1, qty: 0, category: 'Tents and canopies', tone: 'coral' },
];

export const menus = [
  {
    id: 'fiesta-buffet',
    name: 'Fiesta Buffet',
    price: 18,
    blurb: 'Our most popular menu for receptions and quinceañeras.',
    items: 'Rice, refried beans, carnitas or veggie fajitas, salad, tortillas',
    short: 'Rice, beans, carnitas, salad',
    tags: ['Vegetarian option', 'Gluten free option'],
    diets: ['Vegetarian', 'Gluten free'],
    tone: 'gold',
  },
  {
    id: 'classic-plated',
    name: 'Classic Plated',
    price: 26,
    blurb: 'A seated dinner served by our volunteer wait staff.',
    items: 'Herb chicken or stuffed peppers, roasted vegetables, rolls, dessert',
    short: 'Chicken or vegetarian entrée',
    tags: ['Vegetarian option', 'Dairy free option'],
    diets: ['Vegetarian', 'Dairy free'],
    tone: 'teal',
  },
  {
    id: 'light-bites',
    name: 'Light Bites',
    price: 12,
    blurb: 'Grazing tables for meetings, open houses and memorials.',
    items: 'Fruit, cheese and veggie trays, mini sandwiches, cookies',
    short: 'Appetizers and dessert table',
    tags: ['Vegetarian'],
    diets: ['Vegetarian'],
    tone: 'coral',
  },
  {
    id: 'breakfast-spread',
    name: 'Breakfast Spread',
    price: 10,
    blurb: 'Morning meetings, workshops and volunteer days.',
    items: 'Pastries, fruit, yogurt parfaits, coffee and tea',
    short: 'Pastries, fruit and coffee',
    tags: ['Vegetarian', 'Halal'],
    diets: ['Vegetarian', 'Halal'],
    tone: 'gold',
  },
];

export const DIETARY_FILTERS = ['All menus', 'Vegetarian', 'Vegan', 'Gluten free', 'Dairy free', 'Halal'];

export const DESIGNATIONS = ['Where it’s needed most', 'Rides', 'Home care', 'Classes', 'Event space upkeep'];

export const FEE_SCHEDULE = [
  ['Classes', 'Free to $15'],
  ['Home care', 'Sliding scale'],
  ['Rides', 'Free for ages 65+'],
  ['Event space', 'From $300 / day'],
];

/** The rental in progress: dates, quantities (item id -> count) and pickup or delivery. Shared by the
 * catalog, booking, checkout, confirmation and My Bookings. Starts as the prototype's sample order. */
export const rentalDates = createStore('bcs.rental', {
  pickUp: '2026-11-20',
  returnDate: '2026-11-22',
  qty: Object.fromEntries(equipment.map((e) => [e.id, e.qty])),
  delivery: 'deliver',
});

/** Items with a quantity, as { ...item, count }. */
export const rentalItems = (rental) => equipment.filter((e) => rental.qty?.[e.id] > 0).map((e) => ({ ...e, count: rental.qty[e.id] }));
export const rentalPerDay = (rental) => rentalItems(rental).reduce((sum, e) => sum + e.price * e.count, 0);
/** "15 tables, 120 chairs, 15 tablecloths" */
// '1 PA system', '15 tables': short names are plural, so drop the s (or 'es' for canopies) for one.
const one = (short) => (short.endsWith('ies') ? short.replace(/ies$/, 'y') : short.replace(/s$/, ''));
export const rentalSummary = (rental) =>
  rentalItems(rental).map((e) => `${e.count} ${e.count === 1 ? one(e.short) : e.short}`).join(', ');
export const rentalDeliveryFee = (rental) => (rental.delivery === 'deliver' ? RENTAL.deliveryFee : 0);
export const rentalTotal = (rental) => rentalPerDay(rental) * rentalDays(rental) + rentalDeliveryFee(rental) + RENTAL.deposit;
/** Summary lines for the booking page and checkout. */
export const rentalLines = (rental, money) => {
  const days = rentalDays(rental);
  return [
    ...rentalItems(rental).map((e) => [`${e.name} x ${e.count}`, money(e.price * e.count * days)]),
    ...(rental.delivery === 'deliver' ? [['Delivery and setup', money(RENTAL.deliveryFee)]] : []),
    ['Refundable deposit', money(RENTAL.deposit)],
  ];
};

/** The catering quote in progress, shared by the quote form and My Bookings. */
export const cateringQuote = createStore('bcs.cateringQuote', { menu: 'Fiesta Buffet', guests: 120, style: 'buffet', time: '6:00 PM' });
export const CATERING_FEES = { servers: 150, tableware: 60 };
export function quoteTotal(q) {
  const menu = menus.find((m) => m.name === q.menu) ?? menus[0];
  return menu.price * q.guests + (q.style === 'buffet' ? CATERING_FEES.servers : 0) + CATERING_FEES.tableware;
}
