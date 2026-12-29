import { LightningElement } from 'lwc';

export default class EventInner extends LightningElement {
    handleClick() {
        // 1. Default: only the direct parent hears it
        this.dispatchEvent(new CustomEvent('quiet'));

        // 2. Bubbles, but stays inside the template of the parent
        this.dispatchEvent(new CustomEvent('local', { bubbles: true }));

        // 3. Bubbles and crosses component borders
        this.dispatchEvent(
            new CustomEvent('global', { bubbles: true, composed: true })
        );
    }
}
