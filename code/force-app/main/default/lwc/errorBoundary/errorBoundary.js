import { LightningElement } from 'lwc';

export default class ErrorBoundary extends LightningElement {
    error;
    showRisky = false;

    handleLoad() {
        this.showRisky = true;
    }

    // Runs when a component inside this template throws an error in a
    // lifecycle hook, while it renders, or in a template event handler.
    // Errors after an "await" do not arrive here.
    errorCallback(error, stack) {
        this.error = error;
         
        console.error('Component stack:', stack);
    }
}
