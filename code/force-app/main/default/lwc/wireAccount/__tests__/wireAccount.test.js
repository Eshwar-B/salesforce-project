import { createElement } from 'lwc';
import WireAccount from 'c/wireAccount';
import { getRecord } from 'lightning/uiRecordApi';

const ACCOUNT = {
    fields: {
        Name: { value: 'Acme' },
        AnnualRevenue: { value: 5000, displayValue: '$5,000' }
    }
};

describe('c-wire-account', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    function createComponent() {
        const element = createElement('c-wire-account', { is: WireAccount });
        element.recordId = '001000000000001';
        document.body.appendChild(element);
        return element;
    }

    it('shows the data of the wire', async () => {
        const element = createComponent();
        getRecord.emit(ACCOUNT); // the test plays the role of the server
        await Promise.resolve();
        expect(element.shadowRoot.textContent).toContain('Name: Acme');
        expect(element.shadowRoot.textContent).toContain('Revenue: $5,000');
    });

    it('shows an error panel', async () => {
        const element = createComponent();
        getRecord.error({ message: 'No access' });
        await Promise.resolve();
        expect(element.shadowRoot.querySelector('c-error-panel')).not.toBeNull();
    });
});
