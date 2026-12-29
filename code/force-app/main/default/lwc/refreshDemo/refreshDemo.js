import { LightningElement, api } from 'lwc';
import { notifyRecordUpdateAvailable } from 'lightning/uiRecordApi';
import { RefreshEvent } from 'lightning/refresh';
import rateAccount from '@salesforce/apex/AccountController.rateAccount';
import { reduceErrors } from 'c/ldsUtils';

export default class RefreshDemo extends LightningElement {
    @api recordId;
    message = '';

    async handleRate() {
        try {
            await rateAccount({ accountId: this.recordId, rating: 'Hot' });
            // Apex changed the record. LDS does not know it, so tell LDS.
            await notifyRecordUpdateAvailable([{ recordId: this.recordId }]);
            // Ask the standard components on the page to load again
            this.dispatchEvent(new RefreshEvent());
            this.message = 'Rating saved';
        } catch (error) {
            this.message = reduceErrors(error).join(', ');
        }
    }
}
