const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** $1,234.00 */
export const money = (n) => (n < 0 ? `−${usd.format(-n)}` : usd.format(n));

/** $18 or $1.50: drops the cents when they are zero. */
export const shortMoney = (n) => (Number.isInteger(n) ? `$${n.toLocaleString('en-US')}` : `$${n.toFixed(2)}`);

/** Shared input rules for native form validation (pattern + title explain the format). */
export const RULES = {
  phone: { inputType: 'tel', pattern: '[\\d\\s().+\\-]{10,}', title: 'A 10 digit phone number, like (515) 555-0142', required: true },
  cardNumber: { inputMode: 'numeric', pattern: '[\\d ]{13,23}', title: '13 to 19 digits', required: true },
  cardExp: { pattern: '(0[1-9]|1[0-2]) ?/ ?\\d{2}', title: 'Month and year, like 08 / 28', required: true },
  cvc: { inputMode: 'numeric', pattern: '\\d{3,4}', title: '3 or 4 digits', required: true },
  zip: { inputMode: 'numeric', pattern: '\\d{5}', title: '5 digit ZIP code', required: true },
  routing: { inputMode: 'numeric', pattern: '\\d{9}', title: '9 digits', required: true },
  account: { inputMode: 'numeric', pattern: '\\d{4,17}', title: '4 to 17 digits', required: true },
};

/** A form's fields by name. Field names default to their label, so values['Pick up address']. */
export const formValues = (form) => Object.fromEntries(new FormData(form).entries());

/** Every value sent under one name (chip groups and checkboxes with several picks). */
export const formAll = (form, name) => new FormData(form).getAll(name);

/** ['Teaching', 'Driving', 'Caregiving'] -> "Teaching, driving and caregiving" */
export function listText(items) {
  const lower = items.map((x, i) => (i === 0 ? x : x.charAt(0).toLowerCase() + x.slice(1)));
  return lower.length < 2 ? lower.join('') : `${lower.slice(0, -1).join(', ')} and ${lower[lower.length - 1]}`;
}
