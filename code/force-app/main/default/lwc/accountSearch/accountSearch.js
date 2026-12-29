import { LightningElement } from 'lwc';
import searchAccounts from '@salesforce/apex/AccountController.searchAccounts';

const DELAY = 300;
const MIN_LENGTH = 2;

export default class AccountSearch extends LightningElement {
    accounts = [];
    searchKey = '';
    error;
    isLoading = false;
    hasSearched = false;
    timerId;
    requestNumber = 0;

    get isEmpty() {
        return this.hasSearched && !this.isLoading && !this.error && this.accounts.length === 0;
    }

    handleKeyChange(event) {
        this.searchKey = event.detail.value.trim();
        clearTimeout(this.timerId);
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        this.timerId = setTimeout(() => this.search(), DELAY);
    }

    async search() {
        // A number for each request. An old, slow answer is ignored.
        this.requestNumber += 1;
        const currentRequest = this.requestNumber;

        if (this.searchKey.length < MIN_LENGTH) {
            this.accounts = [];
            this.hasSearched = false;
            this.isLoading = false;
            return;
        }
        this.isLoading = true;
        this.error = undefined;
        try {
            const result = await searchAccounts({ searchKey: this.searchKey });
            if (currentRequest === this.requestNumber) {
                this.accounts = result;
                this.hasSearched = true;
            }
        } catch (error) {
            if (currentRequest === this.requestNumber) {
                this.accounts = [];
                this.error = error;
            }
        } finally {
            if (currentRequest === this.requestNumber) {
                this.isLoading = false;
            }
        }
    }

    disconnectedCallback() {
        clearTimeout(this.timerId);
    }
}
