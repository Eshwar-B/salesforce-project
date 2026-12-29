import { api } from 'lwc';
import LightningModal from 'lightning/modal';

export default class ContactFormModal extends LightningModal {
    @api accountId;
    @api contactId; // empty = create a new contact
    isSaving = false;

    get title() {
        return this.contactId ? 'Edit contact' : 'New contact';
    }

    handleSubmit(event) {
        event.preventDefault();
        this.isSaving = true;
        const fields = { ...event.detail.fields };
        if (!this.contactId) {
            fields.AccountId = this.accountId;
        }
        this.template.querySelector('lightning-record-edit-form').submit(fields);
    }

    handleSuccess(event) {
        this.close(event.detail.id); // the parent gets the ID
    }

    handleError() {
        this.isSaving = false; // lightning-messages shows the text
    }

    handleCancel() {
        this.close();
    }
}
