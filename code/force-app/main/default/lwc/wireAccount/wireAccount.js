import { LightningElement, api, wire } from 'lwc';
import {
    getRecord,
    getFieldValue,
    getFieldDisplayValue
} from 'lightning/uiRecordApi';
import NAME_FIELD from '@salesforce/schema/Account.Name';
import REVENUE_FIELD from '@salesforce/schema/Account.AnnualRevenue';
import OWNER_NAME_FIELD from '@salesforce/schema/Account.Owner.Name';

// Defined once, outside the class
const FIELDS = [NAME_FIELD];
const OPTIONAL_FIELDS = [REVENUE_FIELD, OWNER_NAME_FIELD];

export default class WireAccount extends LightningElement {
    @api recordId;

    // '$recordId' = run again when this.recordId changes
    @wire(getRecord, {
        recordId: '$recordId',
        fields: FIELDS,
        optionalFields: OPTIONAL_FIELDS
    })
    account; // { data, error }

    get name() {
        return getFieldValue(this.account.data, NAME_FIELD);
    }

    get ownerName() {
        return getFieldValue(this.account.data, OWNER_NAME_FIELD);
    }

    // The display value has the format of the user, for example $1,000,000
    get revenue() {
        return getFieldDisplayValue(this.account.data, REVENUE_FIELD);
    }
}
