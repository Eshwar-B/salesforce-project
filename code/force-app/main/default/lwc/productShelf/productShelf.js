import { LightningElement } from 'lwc';

export default class ProductShelf extends LightningElement {
    routerPrice = 250;

    handleRaise() {
        this.routerPrice += 50; // the child shows the new price
    }

    handleClear() {
        this.refs.tile.clearNotes(); // call a public method of the child
    }
}
