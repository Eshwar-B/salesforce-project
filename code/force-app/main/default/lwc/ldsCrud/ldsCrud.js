import { LightningElement } from 'lwc';
import { createRecord, updateRecord, deleteRecord } from 'lightning/uiRecordApi';
import ACCOUNT_OBJECT from '@salesforce/schema/Account';
import ID_FIELD from '@salesforce/schema/Account.Id';
import NAME_FIELD from '@salesforce/schema/Account.Name';

export default class LdsCrud extends LightningElement {
    name = '';
    accountId;
    isBusy = false;
    message = '';
    error;

    get isCreateDisabled() {
        return this.isBusy || !this.name;
    }

    get isChangeDisabled() {
        return this.isBusy || !this.accountId;
    }

    handleNameChange(event) {
        this.name = event.detail.value;
    }

    handleCreate() {
        return this.run(async () => {
            const record = await createRecord({
                apiName: ACCOUNT_OBJECT.objectApiName,
                fields: { [NAME_FIELD.fieldApiName]: this.name }
            });
            this.accountId = record.id;
            this.message = `Created ${record.id}`;
        });
    }

    handleUpdate() {
        return this.run(async () => {
            await updateRecord({
                fields: {
                    [ID_FIELD.fieldApiName]: this.accountId,
                    [NAME_FIELD.fieldApiName]: this.name
                }
            });
            this.message = 'Updated';
        });
    }

    handleDelete() {
        return this.run(async () => {
            await deleteRecord(this.accountId);
            this.accountId = undefined;
            this.message = 'Deleted';
        });
    }

    // One place for the busy state and the errors
    async run(action) {
        this.isBusy = true;
        this.error = undefined;
        this.message = '';
        try {
            await action();
        } catch (error) {
            this.error = error;
        } finally {
            this.isBusy = false;
        }
    }
}
