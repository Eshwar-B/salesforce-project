import { LightningElement, api } from 'lwc';

export default class ContactCard extends LightningElement {
    @api contact = {};

    // Screen readers need to know which contact the button belongs to
    get editText() {
        return `Edit ${this.contact.Name}`;
    }

    get deleteText() {
        return `Delete ${this.contact.Name}`;
    }

    handleEdit() {
        this.send('editcontact');
    }

    handleDelete() {
        this.send('deletecontact');
    }

    send(eventName) {
        const { Id, Name } = this.contact;
        this.dispatchEvent(
            new CustomEvent(eventName, { detail: { contactId: Id, name: Name } })
        );
    }
}
