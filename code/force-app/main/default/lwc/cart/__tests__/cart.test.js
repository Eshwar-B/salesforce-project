import { createElement } from 'lwc';
import Cart from 'c/cart';

describe('c-cart', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('calculates a new total when a child sends quantitychange', async () => {
        const element = createElement('c-cart', { is: Cart });
        document.body.appendChild(element);
        const total = element.shadowRoot.querySelector('.total');
        expect(total.textContent).toBe('Total: 270');

        // Send the event of the child
        element.shadowRoot.querySelector('c-quantity-picker').dispatchEvent(
            new CustomEvent('quantitychange', {
                detail: { productId: 'p1', quantity: 2 }
            })
        );

        // LWC renders asynchronously: wait for the next microtask
        await Promise.resolve();
        expect(total.textContent).toBe('Total: 520');
    });
});
