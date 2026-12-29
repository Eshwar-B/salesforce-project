import { LightningElement, api } from 'lwc';
import FORM_FACTOR from '@salesforce/client/formFactor';

const DEVICES = { Large: 'desktop', Medium: 'tablet', Small: 'phone' };

export default class WelcomeBanner extends LightningElement {
    // The admin sets these values in Lightning App Builder
    @api title = 'Welcome';
    @api details;
    @api showDetails = false;
    @api size = 'medium';

    // Lightning App Builder pages set this: SMALL, MEDIUM or LARGE
    @api flexipageRegionWidth;

    get deviceName() {
        return DEVICES[FORM_FACTOR];
    }

    get boxClass() {
        return `slds-box slds-p-around_${this.size}`;
    }
}
