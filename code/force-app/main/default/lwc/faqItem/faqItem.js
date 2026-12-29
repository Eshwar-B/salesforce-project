import { LightningElement, api } from 'lwc';

export default class FaqItem extends LightningElement {
    @api question;
    isOpen = false;

    get isClosed() {
        return !this.isOpen;
    }

    // ARIA attributes need the text "true" or "false"
    get expandedText() {
        return String(this.isOpen);
    }

    handleToggle() {
        this.isOpen = !this.isOpen;
    }

    // The parent can move the keyboard focus here
    @api
    focus() {
        this.refs.toggle.focus();
    }
}
