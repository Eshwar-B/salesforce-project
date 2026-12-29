import { LightningElement } from 'lwc';

const DELAY = 300; // milliseconds

export default class JsEvents extends LightningElement {
    typedCount = 0;
    searchCount = 0;
    lastSearch = '';
    color = 'none';
    timerId;

    handleSearch(event) {
        this.typedCount += 1;
        const text = event.target.value; // read it now, before the delay

        // Debounce: cancel the old timer and start a new one
        clearTimeout(this.timerId);
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this.timerId = setTimeout(() => {
            this.searchCount += 1;
            this.lastSearch = text;
        }, DELAY);
    }

    handleColor(event) {
        // currentTarget is the element that has the onclick
        this.color = event.currentTarget.dataset.color;
    }

    disconnectedCallback() {
        clearTimeout(this.timerId);
    }
}
