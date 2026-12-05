const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** $1,234.00 */
export const money = (n) => (n < 0 ? `−${usd.format(-n)}` : usd.format(n));

/** $18 or $1.50: drops the cents when they are zero. */
export const shortMoney = (n) => (Number.isInteger(n) ? `$${n.toLocaleString('en-US')}` : `$${n.toFixed(2)}`);
