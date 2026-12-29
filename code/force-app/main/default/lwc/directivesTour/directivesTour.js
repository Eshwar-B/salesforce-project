import { LightningElement } from 'lwc';

export default class DirectivesTour extends LightningElement {
    nextId = 3;
    tasks = [
        { id: 1, title: 'Call the customer' },
        { id: 2, title: 'Send the quote' }
    ];

    get hasTasks() {
        return this.tasks.length > 0;
    }

    handleAdd() {
        const input = this.refs.taskInput;
        const title = input.value?.trim();
        if (!title) {
            return;
        }
        // Make a new array, so that LWC notices the change
        this.tasks = [...this.tasks, { id: this.nextId, title }];
        this.nextId += 1;
        input.value = '';
    }

    handleClear() {
        this.tasks = [];
    }
}
