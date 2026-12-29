import { LightningElement, api } from 'lwc';

export default class LifecycleChild extends LightningElement {
    @api value;

    constructor() {
        super(); // always first
        // value is not set yet, so do not read it here
         
        console.log('child constructor');
    }

    connectedCallback() {
        this.report('connectedCallback');
    }

    renderedCallback() {
        this.report('renderedCallback');
    }

    disconnectedCallback() {
        this.report('disconnectedCallback');
    }

    report(hook) {
         
        console.log(`child ${hook}, value = ${this.value}`);
    }
}
