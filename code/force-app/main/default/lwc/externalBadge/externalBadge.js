import { LightningElement } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import STATUS_BADGE from '@salesforce/resourceUrl/statusBadge';

export default class ExternalBadge extends LightningElement {
    isReady = false;
    status = 'Active';
    message = '';

    async connectedCallback() {
        try {
            await loadScript(this, STATUS_BADGE); // defines <status-badge>
            this.isReady = true;
        } catch {
            this.message = 'The badge could not be loaded.';
        }
    }

    handleBadgeClick(event) {
        this.message = `Clicked: ${event.detail}`;
    }
}
