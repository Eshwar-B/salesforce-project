import { LightningElement, api } from 'lwc';
import IS_GUEST from '@salesforce/user/isGuest';
import BASE_PATH from '@salesforce/community/basePath'; // for example /partners

export default class SiteBanner extends LightningElement {
    // Values from the property panel of Experience Builder
    @api linkLabel = 'Contact us';

    get greeting() {
        return IS_GUEST ? 'Welcome, please log in' : 'Welcome back';
    }

    get contactUrl() {
        return `${BASE_PATH}/contactsupport`;
    }
}
