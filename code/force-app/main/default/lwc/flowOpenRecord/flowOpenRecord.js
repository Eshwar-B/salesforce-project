import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class FlowOpenRecord extends NavigationMixin(LightningElement) {
    @api recordId;

    // The flow calls invoke() when it reaches the action element.
    // An error goes to the fault path of the action.
    @api
    async invoke() {
        if (!this.recordId) {
            throw new Error('recordId is required');
        }
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: { recordId: this.recordId, actionName: 'view' }
        });
    }
}
