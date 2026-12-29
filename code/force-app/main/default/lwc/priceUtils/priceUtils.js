// A service component: only JavaScript, no HTML.
// Other components import from 'c/priceUtils'.

export const CURRENCY = 'INR';

export function addTax(amount, rate = 0.18) {
    return Math.round(amount * (1 + rate) * 100) / 100;
}

export function sum(values) {
    return values.reduce((total, value) => total + value, 0);
}
