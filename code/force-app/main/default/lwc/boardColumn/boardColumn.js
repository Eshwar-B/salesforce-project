import { LightningElement, api } from 'lwc';

export default class BoardColumn extends LightningElement {
    @api column = { label: '', value: '', cards: [], total: 0 };
    @api stages = [];

    handleDragOver(event) {
        event.preventDefault(); // without this line, a drop is not allowed
    }

    handleDrop(event) {
        event.preventDefault();
        this.sendMove(event.dataTransfer.getData('text/plain'), this.column.value);
    }

    handleCardMove(event) {
        this.sendMove(event.detail.opportunityId, event.detail.stage);
    }

    sendMove(opportunityId, stage) {
        this.dispatchEvent(
            new CustomEvent('cardmove', { detail: { opportunityId, stage } })
        );
    }
}
