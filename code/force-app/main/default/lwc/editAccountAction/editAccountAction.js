import { LightningElement, api } from 'lwc';
import { CloseActionScreenEvent } from 'lightning/actions';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class EditAccountAction extends LightningElement {
    @api recordId;

    closePanel() {
        this.dispatchEvent(new CloseActionScreenEvent());
    }

    handleSuccess() {
        this.dispatchEvent(
            new ShowToastEvent({ title: 'Phone changed', variant: 'success' })
        );
        this.closePanel();
    }
}
