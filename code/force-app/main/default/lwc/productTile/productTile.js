import { LightningElement, api } from 'lwc';

export default class ProductTile extends LightningElement {
    // Public properties. The parent sets them.
    @api name;
    @api price = 0; // default value, used when the parent sends nothing
    @api featured = false; // a Boolean must have the default false

    notes = 'none';

    // A public method. The parent calls it.
    @api
    clearNotes() {
        this.notes = 'cleared';
    }
}
