import { LightningElement } from 'lwc';

export default class DynamicHost extends LightningElement {
    componentClass; // undefined = nothing is shown
    childProps = {};
    message = '';

    // Keys are event names. Values are handlers.
    childEvents = {
        click: () => {
            this.message = 'The child was clicked';
        }
    };

    async handleProduct() {
        const module = await import('c/productTile');
        this.childProps = { name: 'Router', price: 250 };
        this.componentClass = module.default;
    }

    async handleTemperature() {
        const module = await import('c/temperature');
        this.childProps = { celsius: 35 };
        this.componentClass = module.default;
    }
}
