// LightningElement is the base class of every Lightning web component
import { LightningElement } from 'lwc';

export default class HelloWorld extends LightningElement {
    // A field. When it changes, the screen updates.
    name = 'World';

    // A getter. It calculates a value from the field.
    get greeting() {
        return `Hello, ${this.name}!`;
    }

    // An event handler. It runs when the user edits the input.
    handleNameChange(event) {
        this.name = event.detail.value;
    }
}
