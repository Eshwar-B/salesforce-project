// Jest has no ready stub for lightning/actions, so this file replaces it in tests
export class CloseActionScreenEvent extends CustomEvent {
    constructor() {
        super('lightning__actionsclosescreen', { bubbles: true, composed: true });
    }
}
