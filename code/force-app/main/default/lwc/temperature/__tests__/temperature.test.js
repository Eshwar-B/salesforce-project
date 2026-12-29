import { createElement } from 'lwc';
import Temperature from 'c/temperature';

describe('c-temperature', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    // One test for several inputs
    it.each([
        [0, '0 °C = 32 °F'],
        ['100', '100 °C = 212 °F'],
        ['abc', '0 °C = 32 °F']
    ])('shows the value %s as "%s"', (celsius, expected) => {
        const element = createElement('c-temperature', { is: Temperature });
        element.celsius = celsius;
        document.body.appendChild(element);
        expect(element.shadowRoot.querySelector('p').textContent).toBe(expected);
    });
});
