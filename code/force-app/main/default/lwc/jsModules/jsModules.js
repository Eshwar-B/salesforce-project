import { LightningElement } from 'lwc';
import { addTax, sum, CURRENCY } from 'c/priceUtils';

export default class JsModules extends LightningElement {
    prices = [100, 200];

    get totalText() {
        return `${addTax(sum(this.prices))} ${CURRENCY}`;
    }
}
