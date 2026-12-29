import { LightningElement, wire } from 'lwc';
import { NavigationMixin, CurrentPageReference } from 'lightning/navigation';

export default class UrlTarget extends NavigationMixin(LightningElement) {
    customer = 'none';

    // Runs at the start and again when the URL changes
    @wire(CurrentPageReference)
    readPage(pageReference) {
        this.customer = pageReference?.state?.c__customer ?? 'none';
    }

    handleShow() {
        this[NavigationMixin.Navigate]({
            type: 'standard__component',
            attributes: { componentName: 'c__urlTarget' },
            state: { c__customer: 'Globex' } // keys need the prefix c__
        });
    }
}
