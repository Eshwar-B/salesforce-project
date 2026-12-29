import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import ACCOUNT_OBJECT from '@salesforce/schema/Account';
import NAME_FIELD from '@salesforce/schema/Account.Name';
import PHONE_FIELD from '@salesforce/schema/Account.Phone';
import INDUSTRY_FIELD from '@salesforce/schema/Account.Industry';

export default class RecordFormsDemo extends LightningElement {
    @api recordId; // set by the record page

    accountObject = ACCOUNT_OBJECT;
    nameField = NAME_FIELD;
    phoneField = PHONE_FIELD;
    fields = [NAME_FIELD, PHONE_FIELD, INDUSTRY_FIELD];

    handleSubmit(event) {
        event.preventDefault(); // stop the automatic save
        const fields = { ...event.detail.fields };
        fields.Phone = fields.Phone?.trim();
        // Save with the changed values
        this.template
            .querySelector('lightning-record-edit-form')
            .submit(fields);
    }

    handleSuccess(event) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Saved',
                message: `Record ID: ${event.detail.id}`,
                variant: 'success'
            })
        );
    }

    handleError(event) {
        // lightning-messages already shows the error to the user
         
        console.error(event.detail.message);
    }
}
