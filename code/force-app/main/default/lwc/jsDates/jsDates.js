import { LightningElement } from 'lwc';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export default class JsDates extends LightningElement {
    startDate = '2026-12-01'; // the text format that Salesforce uses for a Date
    dueDate = '2026-12-31';
    amount = 1234567.5;

    get daysLeft() {
        // Subtracting two dates gives milliseconds
        return (new Date(this.dueDate) - new Date(this.startDate)) / MS_PER_DAY;
    }

    get asJson() {
        return JSON.stringify({ due: this.dueDate, amount: this.amount });
    }
}
