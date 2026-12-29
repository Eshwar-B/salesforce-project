import { createElement } from 'lwc';
import AccountSearch from 'c/accountSearch';
import searchAccounts from '@salesforce/apex/AccountController.searchAccounts';

// Replace the Apex method with a mock function
jest.mock(
    '@salesforce/apex/AccountController.searchAccounts',
    () => ({ default: jest.fn() }),
    { virtual: true }
);

describe('c-account-search', () => {
    beforeEach(() => {
        jest.useFakeTimers(); // the test controls the time
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.clearAllMocks();
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    function createComponent() {
        const element = createElement('c-account-search', { is: AccountSearch });
        document.body.appendChild(element);
        return element;
    }

    function type(element, value) {
        element.shadowRoot
            .querySelector('lightning-input')
            .dispatchEvent(new CustomEvent('change', { detail: { value } }));
    }

    it('calls Apex one time after fast typing', async () => {
        searchAccounts.mockResolvedValue([{ Id: '1', Name: 'Acme' }]);
        const element = createComponent();

        type(element, 'ac');
        type(element, 'acm');
        type(element, 'acme');
        expect(searchAccounts).not.toHaveBeenCalled();

        await jest.advanceTimersByTimeAsync(300);

        expect(searchAccounts).toHaveBeenCalledTimes(1);
        expect(searchAccounts).toHaveBeenCalledWith({ searchKey: 'acme' });
        expect(element.shadowRoot.querySelector('li').textContent).toBe('Acme');
    });

    it('ignores an old, slow answer', async () => {
        let finishFirst;
        searchAccounts
            .mockReturnValueOnce(new Promise((resolve) => { finishFirst = resolve; }))
            .mockResolvedValueOnce([{ Id: '2', Name: 'New answer' }]);
        const element = createComponent();

        type(element, 'old');
        await jest.advanceTimersByTimeAsync(300);
        type(element, 'new');
        await jest.advanceTimersByTimeAsync(300);
        finishFirst([{ Id: '1', Name: 'Old answer' }]);
        await jest.advanceTimersByTimeAsync(0);

        expect(element.shadowRoot.querySelector('li').textContent).toBe('New answer');
    });

    it('shows an error', async () => {
        searchAccounts.mockRejectedValue({ body: { message: 'Server is down' } });
        const element = createComponent();
        type(element, 'acme');
        await jest.advanceTimersByTimeAsync(300);
        expect(element.shadowRoot.querySelector('c-error-panel')).not.toBeNull();
    });
});
