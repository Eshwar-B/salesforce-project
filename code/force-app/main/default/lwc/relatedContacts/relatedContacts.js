import { LightningElement, api, wire } from 'lwc';
import { getRelatedListRecords } from 'lightning/uiRelatedListApi';

export default class RelatedContacts extends LightningElement {
    @api recordId;
    contacts = [];
    error;

    // A wired function: use it when you must change the data first
    @wire(getRelatedListRecords, {
        parentRecordId: '$recordId',
        relatedListId: 'Contacts', // the child relationship name
        fields: ['Contact.Name', 'Contact.Email'],
        sortBy: ['Contact.Name'],
        pageSize: 10
    })
    wiredContacts({ data, error }) {
        if (data) {
            this.contacts = data.records.map((record) => ({
                id: record.id,
                name: record.fields.Name.value,
                email: record.fields.Email.value ?? 'no email'
            }));
            this.error = undefined;
        } else if (error) {
            this.contacts = [];
            this.error = error;
        }
    }

    get title() {
        return `Contacts (${this.contacts.length})`;
    }
}
