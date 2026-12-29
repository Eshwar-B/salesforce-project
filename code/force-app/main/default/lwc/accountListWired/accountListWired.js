import { LightningElement, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import getAccounts from '@salesforce/apex/AccountController.getAccounts';
import rateAccount from '@salesforce/apex/AccountController.rateAccount';

export default class AccountListWired extends LightningElement {
    accounts;
    error;
    wiredResult; // refreshApex needs the complete result object

    @wire(getAccounts)
    wiredAccounts(result) {
        this.wiredResult = result;
        const { data, error } = result;
        if (data) {
            this.accounts = data;
            this.error = undefined;
        } else if (error) {
            this.accounts = undefined;
            this.error = error;
        }
    }

    get hasAccounts() {
        return this.accounts?.length > 0;
    }

    get isEmpty() {
        return this.accounts?.length === 0;
    }

    handleRefresh() {
        return refreshApex(this.wiredResult);
    }

    // Imperative call: change data, then refresh the wired list
    async handleHot(event) {
        const { id } = event.currentTarget.dataset;
        try {
            await rateAccount({ accountId: id, rating: 'Hot' });
            await refreshApex(this.wiredResult);
        } catch (error) {
            this.error = error;
        }
    }
}
