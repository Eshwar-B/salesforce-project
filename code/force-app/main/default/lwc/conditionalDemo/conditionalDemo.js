import { LightningElement } from 'lwc';

const STEPS = ['loading', 'prepared', 'shipped'];

export default class ConditionalDemo extends LightningElement {
    stepIndex = 0;

    get isLoading() {
        return STEPS[this.stepIndex] === 'loading';
    }

    get isShipped() {
        return STEPS[this.stepIndex] === 'shipped';
    }

    handleNext() {
        this.stepIndex = Math.min(this.stepIndex + 1, STEPS.length - 1);
    }
}
