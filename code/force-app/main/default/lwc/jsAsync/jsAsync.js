import { LightningElement } from 'lwc';

// eslint-disable-next-line @lwc/lwc/no-async-operation
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function loadPrice(product) {
    await wait(100);
    if (!product) {
        throw new Error('Product is required');
    }
    return 250;
}

export default class JsAsync extends LightningElement {
    isLoading = false;
    message = 'Not loaded';

    async handleLoad() {
        this.isLoading = true;
        try {
            // Both calls run at the same time, because neither needs the other
            const [router, cable] = await Promise.all([
                loadPrice('Router'),
                loadPrice('Cable')
            ]);
            this.message = `Total price: ${router + cable}`;
        } catch (error) {
            this.message = `Could not load: ${error.message}`;
        } finally {
            this.isLoading = false; // runs after success and after an error
        }
    }
}
