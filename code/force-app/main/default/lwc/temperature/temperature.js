import { LightningElement, api } from 'lwc';

export default class Temperature extends LightningElement {
    _celsius = 0; // private field that stores the value

    // The parent reads and writes "celsius". @api is written once, on the getter.
    @api
    get celsius() {
        return this._celsius;
    }
    set celsius(value) {
        const number = Number(value);
        this._celsius = Number.isNaN(number) ? 0 : number;
    }

    // Calculated values. They are read again at each render.
    get label() {
        return `${this._celsius} °C = ${(this._celsius * 9) / 5 + 32} °F`;
    }

    get isHot() {
        return this._celsius > 30;
    }
}
