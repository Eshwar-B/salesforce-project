import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import LightningAlert from 'lightning/alert';
import LightningConfirm from 'lightning/confirm';
import LightningPrompt from 'lightning/prompt';

export default class MessagesDemo extends LightningElement {
    result = '';

    // Short information. The user can continue to work.
    handleToast() {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Saved',
                message: 'The record is saved.',
                variant: 'success' // info, success, warning, error
            })
        );
    }

    // The user must read it and click OK
    async handleAlert() {
        await LightningAlert.open({
            label: 'Please note', // title of the window
            message: 'The order is closed.',
            theme: 'warning'
        });
        this.result = 'Alert closed';
    }

    // OK = true, Cancel = false
    async handleConfirm() {
        const confirmed = await LightningConfirm.open({
            label: 'Delete the order?',
            message: 'You cannot undo this.',
            variant: 'header'
        });
        this.result = confirmed ? 'Deleted' : 'Nothing changed';
    }

    // OK = the text, Cancel = null
    async handlePrompt() {
        const reason = await LightningPrompt.open({
            label: 'Reason',
            message: 'Why do you reject the order?',
            defaultValue: 'Price'
        });
        this.result = reason === null ? 'Cancelled' : `Reason: ${reason}`;
    }
}
