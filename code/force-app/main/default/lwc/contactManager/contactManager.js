import { LightningElement, api, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import LightningConfirm from 'lightning/confirm';
import ContactFormModal from 'c/contactFormModal';
import getContacts from '@salesforce/apex/ContactController.getContacts';
import deleteContact from '@salesforce/apex/ContactController.deleteContact';

export default class ContactManager extends LightningElement {
    @api recordId; // the account
    contacts;
    error;
    searchKey = '';
    wiredResult;

    @wire(getContacts, { accountId: '$recordId' })
    wiredContacts(result) {
        this.wiredResult = result;
        const { data, error } = result;
        if (data) {
            this.contacts = data;
            this.error = undefined;
        } else if (error) {
            this.contacts = undefined;
            this.error = error;
        }
    }

    get isLoading() {
        return !this.contacts && !this.error;
    }

    get title() {
        return `Contacts (${this.contacts?.length ?? 0})`;
    }

    // The search works on the loaded list, so no server call is needed
    get visibleContacts() {
        const key = this.searchKey.toLowerCase();
        return (this.contacts ?? []).filter((contact) =>
            [contact.Name, contact.Email, contact.Phone].some((value) =>
                value?.toLowerCase().includes(key)
            )
        );
    }

    get isEmpty() {
        return Boolean(this.contacts) && this.visibleContacts.length === 0;
    }

    handleSearch(event) {
        this.searchKey = event.detail.value.trim();
    }

    handleNew() {
        return this.openForm();
    }

    handleEdit(event) {
        return this.openForm(event.detail.contactId);
    }

    async openForm(contactId) {
        const savedId = await ContactFormModal.open({
            size: 'small',
            label: 'Contact form',
            accountId: this.recordId,
            contactId
        });
        if (savedId) {
            await this.finish('Contact saved');
        }
    }

    async handleDelete(event) {
        const { contactId, name } = event.detail;
        const confirmed = await LightningConfirm.open({
            label: 'Delete contact',
            message: `Delete ${name}?`
        });
        if (!confirmed) {
            return;
        }
        try {
            await deleteContact({ contactId });
            await this.finish('Contact deleted');
        } catch (error) {
            this.error = error;
        }
    }

    // Message and fresh data after each change
    async finish(title) {
        this.dispatchEvent(new ShowToastEvent({ title, variant: 'success' }));
        await refreshApex(this.wiredResult);
    }
}
