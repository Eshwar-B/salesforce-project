import { LightningElement, api } from 'lwc';
import { FlowAttributeChangeEvent } from 'lightning/flowSupport';

export default class FlowRating extends LightningElement {
    @api label = 'Your rating';
    @api rating; // input and output of the flow

    options = [1, 2, 3, 4, 5].map((n) => ({
        label: String(n),
        value: String(n)
    }));

    get selected() {
        return this.rating ? String(this.rating) : undefined;
    }

    handleChange(event) {
        const newRating = Number(event.detail.value);
        // Tell the flow about the new value. The flow then updates "rating".
        this.dispatchEvent(new FlowAttributeChangeEvent('rating', newRating));
    }

    // The flow calls validate() when the user clicks Next or Finish
    @api
    validate() {
        return this.rating
            ? { isValid: true }
            : { isValid: false, errorMessage: 'Choose a rating.' };
    }
}
