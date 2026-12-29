import { LightningElement, track } from 'lwc';

export default class ReactivityLab extends LightningElement {
    // A simple value: a new value updates the screen
    count = 0;

    // An object without @track: only a new object updates the screen
    address = { city: 'Hyderabad' };

    // An array with @track: LWC also watches changes inside it
    @track tags = ['new'];

    get tagText() {
        return this.tags.join(', ');
    }

    handleAdd() {
        this.count += 1;
    }

    handleCity() {
        // this.address.city = 'Pune'; would not update the screen
        this.address = { ...this.address, city: 'Pune' };
    }

    handleTag() {
        this.tags.push(`tag${this.tags.length}`); // works because of @track
    }
}
