import { LightningElement, wire } from 'lwc';
import {
    IsConsoleNavigation,
    EnclosingTabId,
    setTabLabel,
    closeTab
} from 'lightning/platformWorkspaceApi';

export default class ConsoleTab extends LightningElement {
    @wire(IsConsoleNavigation) isConsole;
    @wire(EnclosingTabId) tabId;

    get isNotConsole() {
        return !this.isConsole;
    }

    async handleRename() {
        await setTabLabel(this.tabId, 'In progress');
    }

    async handleClose() {
        await closeTab(this.tabId);
    }
}
