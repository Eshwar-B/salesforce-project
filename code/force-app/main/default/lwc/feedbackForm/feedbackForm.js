import { LightningElement } from 'lwc';

const EMPTY_FORM = { fullName: '', email: '', topic: '', agree: false };

export default class FeedbackForm extends LightningElement {
    form = { ...EMPTY_FORM };
    message = '';

    topicOptions = [
        { label: 'Product', value: 'product' },
        { label: 'Service', value: 'service' }
    ];

    // One handler for all inputs. The name attribute says which one changed.
    handleChange(event) {
        const { name, type, checked, value } = event.target;
        const newValue = type === 'checkbox' ? checked : value;
        this.form = { ...this.form, [name]: newValue };
    }

    handleSend() {
        if (!this.isFormValid()) {
            this.message = 'Please fix the errors above.';
            return;
        }
        this.message = `Thank you, ${this.form.fullName}.`;
        this.form = { ...EMPTY_FORM };
    }

    isFormValid() {
        const inputs = [
            ...this.template.querySelectorAll(
                'lightning-input, lightning-combobox'
            )
        ];
        // Check every input, so that every error message appears
        const results = inputs.map((input) => input.reportValidity());
        return results.every((isValid) => isValid);
    }
}
