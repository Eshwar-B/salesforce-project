import { LightningElement } from 'lwc';
import DiscountModal from 'c/discountModal';

export default class ModalDemo extends LightningElement {
    result = 'No discount yet';

    async handleOpen() {
        // open() waits until the user closes the window
        const discount = await DiscountModal.open({
            size: 'small', // small, medium, large, full
            description: 'Window to enter a discount', // for screen readers
            productName: 'Router', // @api properties of the modal
            startValue: 10
        });
        this.result =
            discount === undefined ? 'Cancelled' : `Discount: ${discount}%`;
    }
}
