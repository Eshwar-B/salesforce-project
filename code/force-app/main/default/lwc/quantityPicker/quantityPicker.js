import { LightningElement, api } from 'lwc';

export default class QuantityPicker extends LightningElement {
    @api productId;
    @api quantity = 1;

    get isMinimum() {
        return this.quantity <= 1;
    }

    handleLess() {
        this.sendQuantity(this.quantity - 1);
    }

    handleMore() {
        this.sendQuantity(this.quantity + 1);
    }

    // The child does not change its own @api property.
    // It sends an event, and the parent decides.
    sendQuantity(quantity) {
        this.dispatchEvent(
            new CustomEvent('quantitychange', {
                detail: { productId: this.productId, quantity }
            })
        );
    }
}
