import { LightningElement, wire } from 'lwc';
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import ACCOUNT_OBJECT from '@salesforce/schema/Account';
import INDUSTRY_FIELD from '@salesforce/schema/Account.Industry';

export default class PicklistDemo extends LightningElement {
    industry;

    // 1. Metadata of the object: labels, record types, field properties
    @wire(getObjectInfo, { objectApiName: ACCOUNT_OBJECT })
    objectInfo;

    // 2. Values of the picklist. It waits until the record type ID is known.
    @wire(getPicklistValues, {
        recordTypeId: '$objectInfo.data.defaultRecordTypeId',
        fieldApiName: INDUSTRY_FIELD
    })
    picklist;

    get industryLabel() {
        return this.objectInfo.data?.fields.Industry.label;
    }

    get industryOptions() {
        // Each value already has label and value
        return this.picklist.data?.values ?? [];
    }

    handleChange(event) {
        this.industry = event.detail.value;
    }
}
