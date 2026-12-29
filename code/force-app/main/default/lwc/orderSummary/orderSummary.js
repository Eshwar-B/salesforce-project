import { LightningElement } from 'lwc';
import { fromContext } from '@lwc/state';
import orderState from 'c/orderState';

export default class OrderSummary extends LightningElement {
    order = fromContext(orderState);

    get count() {
        return this.order.value?.items.length ?? 0;
    }

    get total() {
        return this.order.value?.total ?? 0;
    }
}
