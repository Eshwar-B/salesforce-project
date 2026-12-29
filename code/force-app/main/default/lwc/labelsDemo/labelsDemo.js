import { LightningElement } from 'lwc';
import CART_TITLE from '@salesforce/label/c.Cart_Title';
import CART_ITEMS from '@salesforce/label/c.Cart_Items';
import LOCALE from '@salesforce/i18n/locale'; // for example en-IN
import CURRENCY from '@salesforce/i18n/currency'; // for example INR

export default class LabelsDemo extends LightningElement {
    label = { title: CART_TITLE };
    currency = CURRENCY;
    itemCount = 3;
    total = 1250;
    delivery = new Date(2027, 0, 15); // month 0 = January

    get itemsText() {
        return CART_ITEMS.replace('{0}', this.itemCount);
    }

    get deliveryText() {
        return new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long' }).format(
            this.delivery
        );
    }
}
