export const scanner = {
    isAvailable: jest.fn(() => true),
    scan: jest.fn(),
    dismiss: jest.fn(),
    barcodeTypes: { QR: 'qr' }
};
export const getBarcodeScanner = jest.fn(() => scanner);
