import { LightningElement, api } from 'lwc';
import { updateRecord } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { reduceErrors } from 'c/ldsUtils';

export default class HotAccountAction extends LightningElement {
    @api recordId;
    isRunning = false;

    // Salesforce calls invoke() when the user clicks the button
    @api
    async invoke() {
        if (this.isRunning) {
            return; // protects against a double click
        }
        this.isRunning = true;
        try {
            await updateRecord({ fields: { Id: this.recordId, Rating: 'Hot' } });
            this.showToast('Account is hot now', '', 'success');
        } catch (error) {
            this.showToast('Not saved', reduceErrors(error).join(', '), 'error');
        } finally {
            this.isRunning = false;
        }
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
