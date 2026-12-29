import { LightningElement } from 'lwc';

export default class RiskyChild extends LightningElement {
    connectedCallback() {
        throw new Error('Settings are missing');
    }
}
