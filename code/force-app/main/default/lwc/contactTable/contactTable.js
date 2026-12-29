import { LightningElement, api, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import LightningConfirm from 'lightning/confirm';
import getContacts from '@salesforce/apex/ContactController.getContacts';
import updateContacts from '@salesforce/apex/ContactController.updateContacts';
import deleteContact from '@salesforce/apex/ContactController.deleteContact';

const COLUMNS = [
    {
        label: 'Name',
        fieldName: 'recordUrl',
        type: 'url',
        typeAttributes: { label: { fieldName: 'Name' } } // show Name, open recordUrl
    },
    { label: 'Email', fieldName: 'Email', type: 'email', sortable: true },
    { label: 'Phone', fieldName: 'Phone', type: 'phone', editable: true },
    {
        type: 'action',
        typeAttributes: { rowActions: [{ label: 'Delete', name: 'delete' }] }
    }
];

export default class ContactTable extends LightningElement {
    @api recordId;
    columns = COLUMNS;
    rows = [];
    draftValues = [];
    sortedBy;
    sortedDirection = 'asc';
    error;
    wiredResult;

    @wire(getContacts, { accountId: '$recordId' })
    wiredContacts(result) {
        this.wiredResult = result;
        if (result.data) {
            // Wire data is read-only, so make new row objects
            this.rows = result.data.map((contact) => ({
                ...contact,
                recordUrl: `/${contact.Id}`
            }));
            this.error = undefined;
        } else if (result.error) {
            this.rows = [];
            this.error = result.error;
        }
    }

    handleSort(event) {
        const { fieldName, sortDirection } = event.detail;
        const factor = sortDirection === 'asc' ? 1 : -1;
        this.rows = [...this.rows].sort(
            (a, b) =>
                factor * (a[fieldName] ?? '').localeCompare(b[fieldName] ?? '')
        );
        this.sortedBy = fieldName;
        this.sortedDirection = sortDirection;
    }

    async handleSave(event) {
        // draftValues = [{ Id: '003...', Phone: '555-0100' }], only the changes
        this.draftValues = event.detail.draftValues;
        try {
            await updateContacts({ contacts: this.draftValues });
            this.draftValues = []; // hides the Save and Cancel buttons
            this.showSuccess('Contacts saved');
            await refreshApex(this.wiredResult);
        } catch (error) {
            this.error = error; // the draft values stay, so no input is lost
        }
    }

    async handleRowAction(event) {
        const { action, row } = event.detail;
        if (action.name !== 'delete') {
            return;
        }
        const confirmed = await LightningConfirm.open({
            label: 'Delete contact',
            message: `Delete ${row.Name}?`
        });
        if (!confirmed) {
            return;
        }
        try {
            await deleteContact({ contactId: row.Id });
            this.showSuccess('Contact deleted');
            await refreshApex(this.wiredResult);
        } catch (error) {
            this.error = error;
        }
    }

    showSuccess(title) {
        this.dispatchEvent(new ShowToastEvent({ title, variant: 'success' }));
    }
}
