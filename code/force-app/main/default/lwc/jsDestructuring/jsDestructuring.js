import { LightningElement } from 'lwc';

export default class JsDestructuring extends LightningElement {
    lines = [];

    connectedCallback() {
        const response = {
            status: 200,
            body: { id: 'a01', owner: { name: 'Asha' } }
        };

        // Take values out of an object. Rename id to recordId.
        const {
            status,
            body: { id: recordId, owner }
        } = response;

        // Take values out of an array. The rest goes into others.
        const [first, ...others] = ['red', 'green', 'blue'];

        // Spread copies. Later values win.
        const defaults = { size: 'small', theme: 'light' };
        const settings = { ...defaults, theme: 'dark' };

        this.lines = [
            `status ${status}, record ${recordId}, owner ${owner.name}`,
            `first ${first}, others ${others.join(' and ')}`,
            `size ${settings.size}, theme ${settings.theme}`,
            `missing manager: ${response.body.manager?.name ?? 'none'}`
        ];
    }
}
