import { createElement } from 'lwc';
import ContactManager from 'c/contactManager';
import ContactFormModal from 'c/contactFormModal';
import LightningConfirm from 'lightning/confirm';
import { refreshApex } from '@salesforce/apex';
import getContacts from '@salesforce/apex/ContactController.getContacts';
import deleteContact from '@salesforce/apex/ContactController.deleteContact';

jest.mock('@salesforce/apex', () => ({ refreshApex: jest.fn() }), { virtual: true });
jest.mock(
    '@salesforce/apex/ContactController.getContacts',
    () => {
        const { createApexTestWireAdapter } = require('@salesforce/sfdx-lwc-jest');
        return { default: createApexTestWireAdapter(jest.fn()) };
    },
    { virtual: true }
);
jest.mock(
    '@salesforce/apex/ContactController.deleteContact',
    () => ({ default: jest.fn() }),
    { virtual: true }
);

const CONTACTS = [
    { Id: '1', Name: 'Asha Rao', Email: 'asha@example.com' },
    { Id: '2', Name: 'Ravi Kumar', Phone: '555-0101' }
];
const flushPromises = () => new Promise((resolve) => { setTimeout(resolve, 0); });

describe('c-contact-manager', () => {
    let element;

    beforeEach(async () => {
        element = createElement('c-contact-manager', { is: ContactManager });
        element.recordId = '001000000000001';
        document.body.appendChild(element);
        getContacts.emit(CONTACTS);
        await flushPromises();
    });

    afterEach(() => {
        document.body.removeChild(element);
        jest.clearAllMocks();
    });

    const cards = () => element.shadowRoot.querySelectorAll('c-contact-card');

    it('shows one card for each contact', () => {
        expect(cards()).toHaveLength(2);
        expect(element.shadowRoot.querySelector('lightning-card').title).toBe('Contacts (2)');
    });

    it('filters the list', async () => {
        element.shadowRoot
            .querySelector('lightning-input')
            .dispatchEvent(new CustomEvent('change', { detail: { value: 'ravi' } }));
        await flushPromises();
        expect(cards()).toHaveLength(1);
        expect(cards()[0].contact.Name).toBe('Ravi Kumar');
    });

    it('refreshes after the form was saved, but not after Cancel', async () => {
        ContactFormModal.open = jest
            .fn()
            .mockResolvedValueOnce(undefined)
            .mockResolvedValueOnce('3');
        const button = element.shadowRoot.querySelector('lightning-button');
        button.click();
        await flushPromises();
        expect(refreshApex).not.toHaveBeenCalled();
        button.click();
        await flushPromises();
        expect(refreshApex).toHaveBeenCalledTimes(1);
    });

    it('deletes only after a confirmation', async () => {
        LightningConfirm.open = jest
            .fn()
            .mockResolvedValueOnce(false)
            .mockResolvedValueOnce(true);
        const event = () =>
            new CustomEvent('deletecontact', { detail: { contactId: '1', name: 'Asha Rao' } });
        cards()[0].dispatchEvent(event());
        await flushPromises();
        expect(deleteContact).not.toHaveBeenCalled();
        cards()[0].dispatchEvent(event());
        await flushPromises();
        expect(deleteContact).toHaveBeenCalledWith({ contactId: '1' });
    });
});
