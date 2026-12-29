import { LightningElement } from 'lwc';

// 1. Function declaration, with a default value for the second parameter
function applyDiscount(price, percent = 10) {
    return price - (price * percent) / 100;
}

// 2. Arrow function with a short body. The result is returned automatically.
const toLabel = (name) => name.toUpperCase();

export default class JsFunctions extends LightningElement {
    names = ['router', 'switch'];

    get discounted() {
        return applyDiscount(500, 20);
    }

    get defaultDiscounted() {
        return applyDiscount(500); // percent becomes 10
    }

    get labels() {
        // 3. A function passed to another function is called a callback
        return this.names.map(toLabel).join(', ');
    }
}
