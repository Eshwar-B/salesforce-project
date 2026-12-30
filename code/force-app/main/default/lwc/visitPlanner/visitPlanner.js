import { LightningElement } from 'lwc';

export default class VisitPlanner extends LightningElement {
    // 1. State: what the component must remember
    customer = '';
    visits = [];
    nextId = 1;

    // 2. Values that are calculated from the state
    get hasVisits() {
        return this.visits.length > 0;
    }

    get openCount() {
        return this.visits.filter((visit) => !visit.isDone).length;
    }

    get isAddDisabled() {
        return this.customer.trim() === '';
    }

    // 3. Handlers: what the user can do
    handleCustomerChange(event) {
        this.customer = event.detail.value;
    }

    handleAdd() {
        const visit = { id: this.nextId, customer: this.customer.trim(), isDone: false };
        this.visits = [...this.visits, visit]; // new array, so the screen changes
        this.nextId += 1;
        this.customer = '';
    }

    handleDoneChange(event) {
        const id = Number(event.currentTarget.dataset.id); // dataset values are text
        const isDone = event.detail.checked;
        this.visits = this.visits.map((visit) =>
            (visit.id === id ? { ...visit, isDone } : visit)
        );
    }
}
