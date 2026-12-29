import { LightningElement, api } from 'lwc';

export default class BoardCard extends LightningElement {
    @api opportunity = {};
    @api stages = [];

    handleDragStart(event) {
        // The column reads this ID when the user drops the card
        event.dataTransfer.setData('text/plain', this.opportunity.id);
    }

    handleStageChange(event) {
        this.dispatchEvent(
            new CustomEvent('cardmove', {
                detail: { opportunityId: this.opportunity.id, stage: event.detail.value }
            })
        );
    }
}
