import { LightningElement } from 'lwc';

export default class BaseTour extends LightningElement {
    amount = 1520;
    isApproved = false;

    get status() {
        return this.isApproved ? 'Approved' : 'Waiting';
    }

    get statusIcon() {
        return this.isApproved ? 'utility:success' : 'utility:clock';
    }

    handleApprove() {
        this.isApproved = true;
    }
}
