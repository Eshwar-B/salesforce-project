import { LightningElement } from 'lwc';

export default class Cart extends LightningElement {
    lines = [
        { id: 'p1', name: 'Router', price: 250, quantity: 1 },
        { id: 'p2', name: 'Cable', price: 10, quantity: 2 }
    ];

    get total() {
        return this.lines.reduce(
            (sum, line) => sum + line.price * line.quantity,
            0
        );
    }

    handleQuantityChange(event) {
        const { productId, quantity } = event.detail;
        this.lines = this.lines.map((line) =>
            (line.id === productId ? { ...line, quantity } : line)
        );
    }
}
