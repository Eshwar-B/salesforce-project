import { LightningElement } from 'lwc';

export default class ListDemo extends LightningElement {
    contacts = [
        { Id: '003A', Name: 'Asha' },
        { Id: '003B', Name: 'Ravi' },
        { Id: '003C', Name: 'Meera' }
    ];

    get hasContacts() {
        return this.contacts.length > 0;
    }

    get rows() {
        return this.contacts.map((contact, index) => ({
            ...contact,
            position: index + 1
        }));
    }

    handleRemove(event) {
        const { id } = event.currentTarget.dataset;
        this.contacts = this.contacts.filter((contact) => contact.Id !== id);
    }
}
