import { LightningElement } from 'lwc';

export default class JsThis extends LightningElement {
    seconds = 0;
    timerId;

    handleStart() {
        if (this.timerId) {
            return; // already running
        }
        // The arrow function keeps "this" of handleStart, so this.seconds works
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this.timerId = setInterval(() => {
            this.seconds += 1;
        }, 1000);
    }

    handleStop() {
        clearInterval(this.timerId);
        this.timerId = undefined;
    }

    // Always stop timers when the component leaves the page
    disconnectedCallback() {
        this.handleStop();
    }
}
