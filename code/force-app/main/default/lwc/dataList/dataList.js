import { LightningElement, api } from 'lwc';

export default class DataList extends LightningElement {
    // Light DOM: this component has no Shadow DOM
    static renderMode = 'light';

    @api items = [];
}
