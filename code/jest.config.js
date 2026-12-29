const { jestConfig } = require('@salesforce/sfdx-lwc-jest/config');

module.exports = {
    ...jestConfig,
    // Keep Jest's cache inside this project folder
    cacheDirectory: '<rootDir>/.jest-cache',
    // Keep the setup of the preset, and add the matcher toBeAccessible()
    setupFilesAfterEnv: [
        ...(jestConfig.setupFilesAfterEnv ?? []),
        '<rootDir>/jest.setup.js'
    ],
    modulePathIgnorePatterns: ['<rootDir>/.localdevserver'],
    moduleNameMapper: {
        // Jest finds c/* JavaScript modules itself, but it needs help with CSS modules
        '^c/sharedStyles$':
            '<rootDir>/force-app/main/default/lwc/sharedStyles/sharedStyles.css',
        // Own mocks for lightning modules without a ready stub
        '^lightning/(actions|platformUtilityBarApi|mobileCapabilities)$':
            '<rootDir>/test/jest-mocks/lightning/$1'
    }
};
