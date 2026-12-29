import { LightningElement } from 'lwc';

export default class DomRefs extends LightningElement {
    colors = ['red', 'green', 'blue'];
    message = '';

    handleFocus() {
        this.refs.email.focus(); // one element with lwc:ref
    }

    handleCount() {
        // lwc:ref does not work inside a loop, so query by class
        const chips = this.template.querySelectorAll('.chip');
        this.message = `${chips.length} chips, first is ${chips[0].dataset.color}`;
    }
}
