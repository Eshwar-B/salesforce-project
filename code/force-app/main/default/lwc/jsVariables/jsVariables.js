import { LightningElement } from 'lwc';

// const at the top of the file: shared by all instances, never reassigned
const TAX_RATE = 0.18;

export default class JsVariables extends LightningElement {
    lines = [];

    connectedCallback() {
        const price = 1000; // cannot be reassigned
        let total = price; // can be reassigned
        total = total + price * TAX_RATE;

        let notSet; // declared, but no value yet

        this.lines = [
            `Total with tax: ${total}`,
            `typeof price: ${typeof price}`,
            `typeof 'text': ${typeof 'text'}`,
            `typeof notSet: ${typeof notSet}`,
            `5 == '5' is ${this.looseEqual(5, '5')}`,
            `5 === '5' is ${this.strictEqual(5, '5')}`,
            `Boolean('') is ${Boolean('')}`,
            `Boolean('0') is ${Boolean('0')}`,
            `Number('42') + 1 is ${Number('42') + 1}`,
            `'42' + 1 is ${'42' + 1}`
        ];
    }

    looseEqual(a, b) {
        // eslint-disable-next-line eqeqeq
        return a == b; // shown only to compare. Do not use == in real code.
    }

    strictEqual(a, b) {
        return a === b;
    }
}
