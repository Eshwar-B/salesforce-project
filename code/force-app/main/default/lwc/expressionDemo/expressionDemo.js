import { LightningElement } from 'lwc';

export default class ExpressionDemo extends LightningElement {
    firstName = 'Asha';
    lastName = 'Rao';
    items = ['Router', 'Switch', 'Cable'];
    account; // undefined on purpose
}
