import { LightningElement } from 'lwc';

export default class PickAndUpload extends LightningElement {
    accountId;
    message = '';
    acceptedFormats = ['.pdf', '.png'];

    // Only accounts of two industries. "1 OR 2" uses the order of the criteria.
    filter = {
        criteria: [
            { fieldPath: 'Industry', operator: 'eq', value: 'Energy' },
            { fieldPath: 'Industry', operator: 'eq', value: 'Banking' }
        ],
        filterLogic: '1 OR 2'
    };
    displayInfo = { primaryField: 'Name', additionalFields: ['Industry'] };
    matchingInfo = {
        primaryField: { fieldPath: 'Name' },
        additionalFields: [{ fieldPath: 'Phone' }]
    };

    handlePick(event) {
        this.accountId = event.detail.recordId; // null when the user clears it
        this.message = '';
    }

    handleUpload(event) {
        const names = event.detail.files.map((file) => file.name);
        this.message = `Uploaded: ${names.join(', ')}`;
    }
}
