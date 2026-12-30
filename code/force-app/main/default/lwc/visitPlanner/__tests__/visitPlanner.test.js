import { createElement } from 'lwc';
import VisitPlanner from 'c/visitPlanner';

describe('c-visit-planner', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-visit-planner', { is: VisitPlanner });
        document.body.appendChild(element);
    });

    afterEach(() => {
        document.body.removeChild(element);
    });

    const find = (selector) => element.shadowRoot.querySelector(selector);
    const add = async (customer) => {
        find('lightning-input').dispatchEvent(
            new CustomEvent('change', { detail: { value: customer } })
        );
        await Promise.resolve();
        find('lightning-button').click();
        await Promise.resolve();
    };

    it('starts with an empty list and a disabled button', () => {
        expect(element.shadowRoot.textContent).toContain('No visits yet.');
        expect(find('lightning-button').disabled).toBe(true);
    });

    it('adds a visit and clears the input', async () => {
        await add('  Acme ');
        expect(find('li lightning-input').label).toBe('Acme');
        expect(find('lightning-input').value).toBe('');
        expect(element.shadowRoot.textContent).toContain('Open visits: 1');
    });

    it('counts only visits that are not done', async () => {
        await add('Acme');
        await add('Globex');
        find('li lightning-input').dispatchEvent(
            new CustomEvent('change', { detail: { checked: true } })
        );
        await Promise.resolve();
        expect(element.shadowRoot.textContent).toContain('Open visits: 1');
    });
});
