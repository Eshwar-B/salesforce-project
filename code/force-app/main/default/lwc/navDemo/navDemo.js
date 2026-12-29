import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { encodeDefaultFieldValues } from 'lightning/pageReferenceUtils';

export default class NavDemo extends NavigationMixin(LightningElement) {
    @api recordId;
    recordUrl;

    // The page reference is a normal object that describes the target page
    get recordPage() {
        return {
            type: 'standard__recordPage',
            attributes: { recordId: this.recordId, actionName: 'view' }
        };
    }

    // GenerateUrl gives a URL for a real link (right click, new tab)
    async connectedCallback() {
        if (this.recordId) {
            this.recordUrl = await this[NavigationMixin.GenerateUrl](this.recordPage);
        }
    }

    openRecord() {
        this[NavigationMixin.Navigate](this.recordPage);
    }

    newContact() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: { objectApiName: 'Contact', actionName: 'new' },
            state: {
                // Fields that are already filled in the new form
                defaultFieldValues: encodeDefaultFieldValues({
                    AccountId: this.recordId,
                    LeadSource: 'Web'
                })
            }
        });
    }

    openList() {
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: { objectApiName: 'Account', actionName: 'list' },
            state: { filterName: 'AllAccounts' } // API name of the list view
        });
    }

    openWebPage() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: { url: 'https://help.salesforce.com' }
        });
    }
}
