import { LightningElement } from 'lwc';
import { getBarcodeScanner } from 'lightning/mobileCapabilities';

export default class ScanDemo extends LightningElement {
    scanner;
    isDisabled = true;
    message = 'Scanning works only in the Salesforce mobile app.';

    connectedCallback() {
        this.scanner = getBarcodeScanner();
        if (this.scanner.isAvailable()) {
            this.isDisabled = false;
            this.message = '';
        }
    }

    async handleScan() {
        try {
            const codes = await this.scanner.scan({
                barcodeTypes: [this.scanner.barcodeTypes.QR],
                instructionText: 'Scan the QR code'
            });
            this.message = `Code: ${codes[0].value}`;
        } catch (error) {
            this.message = error.message;
        } finally {
            this.scanner.dismiss(); // closes the camera
        }
    }
}
