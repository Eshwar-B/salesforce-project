import { LightningElement, wire } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';
import RECORD_SELECTED from '@salesforce/messageChannel/RecordSelected__c';

export default class LmsPublisher extends LightningElement {
    accounts = [
        { id: '001A', name: 'Acme' },
        { id: '001B', name: 'Globex' }
    ];

    // The context connects this component with the message service
    @wire(MessageContext)
    messageContext;

    handleSelect(event) {
        const account = this.accounts.find(
            (item) => item.id === event.currentTarget.dataset.id
        );
        publish(this.messageContext, RECORD_SELECTED, {
            recordId: account.id,
            recordName: account.name
        });
    }
}
