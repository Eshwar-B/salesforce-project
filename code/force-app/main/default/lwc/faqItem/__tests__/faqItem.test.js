import { createElement } from 'lwc';
import FaqItem from 'c/faqItem';

describe('c-faq-item', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    function createComponent() {
        const element = createElement('c-faq-item', { is: FaqItem });
        element.question = 'How can I pay?';
        document.body.appendChild(element);
        return element;
    }

    it('opens the answer and tells screen readers', async () => {
        const element = createComponent();
        const button = element.shadowRoot.querySelector('button');
        expect(button.getAttribute('aria-expanded')).toBe('false');

        button.click();
        await Promise.resolve();

        expect(button.getAttribute('aria-expanded')).toBe('true');
        expect(element.shadowRoot.querySelector('div').hidden).toBe(false);
    });

    it('is accessible', async () => {
        const element = createComponent();
        await expect(element).toBeAccessible();
    });
});
