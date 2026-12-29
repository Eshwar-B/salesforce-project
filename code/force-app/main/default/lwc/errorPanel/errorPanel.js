import { LightningElement, api } from 'lwc';
import { reduceErrors } from 'c/ldsUtils';

export default class ErrorPanel extends LightningElement {
    @api errors; // one error or an array of errors

    get messages() {
        return reduceErrors(this.errors);
    }
}
