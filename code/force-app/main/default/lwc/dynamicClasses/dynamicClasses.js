import { LightningElement } from 'lwc';

export default class DynamicClasses extends LightningElement {
    cases = [
        { id: '1', name: 'Printer jam', status: 'Open' },
        { id: '2', name: 'Password reset', status: 'Closed' }
    ];

    get rows() {
        return this.cases.map((item) => ({
            ...item,
            // Object form of class: API version 62.0 or later.
            // A class is added when its value is true.
            pillClass: {
                'status-pill': true,
                'is-open': item.status === 'Open',
                'is-closed': item.status === 'Closed'
            }
        }));
    }
}
