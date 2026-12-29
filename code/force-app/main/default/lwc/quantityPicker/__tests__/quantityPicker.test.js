import { createElement } from 'lwc';
import QuantityPicker from 'c/quantityPicker';

describe('c-quantity-picker', () => {
    // Remove the component after each test, so the tests are independent
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    function createComponent(quantity) {
        const element = createElement('c-quantity-picker', { is: QuantityPicker });
        element.productId = 'p1';
        element.quantity = quantity;
        document.body.appendChild(element);
        return element;
    }

    it('sends the new quantity after a click on More', () => {
        // Arrange
        const element = createComponent(2);
        const handler = jest.fn();
        element.addEventListener('quantitychange', handler);

        // Act
        const [, more] = element.shadowRoot.querySelectorAll('lightning-button-icon');
        more.click();

        // Assert
        expect(handler).toHaveBeenCalledTimes(1);
        expect(handler.mock.calls[0][0].detail).toEqual({
            productId: 'p1',
            quantity: 3
        });
    });

    it('disables Less for the quantity 1', () => {
        const element = createComponent(1);
        const [less] = element.shadowRoot.querySelectorAll('lightning-button-icon');
        expect(less.disabled).toBe(true);
    });

    it('does not change its own quantity', () => {
        const element = createComponent(2);
        element.shadowRoot.querySelectorAll('lightning-button-icon')[1].click();
        expect(element.quantity).toBe(2);
    });
});
