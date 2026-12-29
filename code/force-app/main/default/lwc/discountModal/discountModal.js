import { api } from 'lwc';
import LightningModal from 'lightning/modal';

// A modal extends LightningModal and not LightningElement
export default class DiscountModal extends LightningModal {
    @api productName; // values from open()
    @api startValue;

    get headerText() {
        return `Discount for ${this.productName}`;
    }

    handleCancel() {
        this.close(); // result: undefined
    }

    handleApply() {
        const input = this.refs.discount;
        if (input.reportValidity()) {
            this.close(Number(input.value)); // result: the number
        }
    }
}
