import { LightningElement } from 'lwc';
import orderState from 'c/orderState';

export default class OrderPage extends LightningElement {
    // This component creates the state, so it is the provider
    order = orderState();
}
