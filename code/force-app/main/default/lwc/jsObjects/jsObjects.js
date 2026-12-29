import { LightningElement } from 'lwc';

export default class JsObjects extends LightningElement {
    contact = {
        name: 'Asha Rao',
        phone: '555-0100',
        address: { city: 'Hyderabad' }
    };

    // Object.entries gives an array of [key, value] pairs
    get rows() {
        return Object.entries(this.contact)
            .filter(([, value]) => typeof value === 'string')
            .map(([key, value]) => ({ key, value }));
    }

    handleMove() {
        // Copy the outer object and the inner object, then change the city
        this.contact = {
            ...this.contact,
            address: { ...this.contact.address, city: 'Pune' }
        };
    }
}
