import { LightningElement } from 'lwc';

export default class EventOuter extends LightningElement {
    names = [];

    get heard() {
        return this.names.join(', ') || 'nothing';
    }

    handleEvent(event) {
        this.names = [...this.names, event.type];
    }
}
