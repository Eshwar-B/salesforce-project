import { LightningElement } from 'lwc';

export default class DataListDemo extends LightningElement {
    cities = [
        { id: '1', name: 'Hyderabad', country: 'India' },
        { id: '2', name: 'Austin', country: 'USA' }
    ];
}
