import { LightningElement, wire } from 'lwc';
import USER_ID from '@salesforce/user/Id';
import CAN_APPROVE from '@salesforce/customPermission/Approve_Discount';
import USER_NAME_FIELD from '@salesforce/schema/User.Name';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';

export default class PermissionDemo extends LightningElement {
    @wire(getRecord, { recordId: USER_ID, fields: [USER_NAME_FIELD] })
    user;

    get userName() {
        return getFieldValue(this.user.data, USER_NAME_FIELD);
    }

    // The import is true, or undefined if the user does not have it
    get canApprove() {
        return CAN_APPROVE === true;
    }
}
