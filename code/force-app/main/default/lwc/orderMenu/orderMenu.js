import { LightningElement } from 'lwc';
import { fromContext } from '@lwc/state';
import orderState from 'c/orderState';

export default class OrderMenu extends LightningElement {
    // Gets the state of the nearest parent that created orderState
    order = fromContext(orderState);

    products = [
        { id: 'p1', name: 'Router', price: 250 },
        { id: 'p2', name: 'Cable', price: 10 }
    ];

    handleAdd(event) {
        const { id } = event.currentTarget.dataset;
        const product = this.products.find((item) => item.id === id);
        this.order.value.addItem(product);
    }
}
