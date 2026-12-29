import { LightningElement } from 'lwc';

const MAX_QUANTITY = 3;

export default class BindingDemo extends LightningElement {
    product = { name: 'Router', price: 250 };
    quantity = 1;
    helpUrl = 'https://help.salesforce.com';
    helpTitle = 'Open Salesforce Help';

    get total() {
        return this.product.price * this.quantity;
    }

    get isMaxReached() {
        return this.quantity >= MAX_QUANTITY;
    }

    handleAdd() {
        this.quantity += 1;
    }
}
