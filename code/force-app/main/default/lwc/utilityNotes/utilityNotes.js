import { LightningElement, wire } from 'lwc';
import {
    EnclosingUtilityId,
    minimize,
    updateUtility
} from 'lightning/platformUtilityBarApi';

export default class UtilityNotes extends LightningElement {
    note = '';

    // ID of the utility that contains this component
    @wire(EnclosingUtilityId) utilityId;

    handleChange(event) {
        this.note = event.detail.value;
        if (this.utilityId) {
            // Marks the item in the bar while there is an open note
            updateUtility(this.utilityId, { highlighted: this.note !== '' });
        }
    }

    handleHide() {
        if (this.utilityId) {
            minimize(this.utilityId);
        }
    }
}
