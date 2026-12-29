import { LightningElement } from 'lwc';

// Returns a promise that finishes later, like a server call
function loadStock(product) {
    return new Promise((resolve, reject) => {
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            if (product === 'Router') {
                resolve(12);
            } else {
                reject(new Error(`Unknown product: ${product}`));
            }
        }, 100);
    });
}

export default class JsPromises extends LightningElement {
    log = [];

    add(text) {
        this.log = [...this.log, `${this.log.length + 1}. ${text}`];
    }

    handleRun() {
        this.log = [];
        this.add('Request sent');

        loadStock('Router')
            .then((quantity) => {
                this.add(`Stock is ${quantity}`);
                return loadStock('Toaster'); // chain a second call
            })
            .then(() => this.add('This line never runs'))
            .catch((error) => this.add(error.message))
            .finally(() => this.add('Finished'));

        this.add('This line runs before the stock arrives');
    }
}
