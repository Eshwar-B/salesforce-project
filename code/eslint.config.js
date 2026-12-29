const lwcConfig = require('@salesforce/eslint-config-lwc');
const globals = require('globals');

module.exports = [
    // Rules for all LWC files
    ...lwcConfig.configs.recommended,
    // Test files and mocks know the functions of Jest: describe, it, expect
    {
        files: ['**/__tests__/**/*.js', 'test/**/*.js'],
        languageOptions: { globals: { ...globals.jest, ...globals.node } },
        rules: {
            // Tests may wait with setTimeout and may call emit() of a wire adapter
            '@lwc/lwc/no-async-operation': 'off',
            '@lwc/lwc/no-unexpected-wire-adapter-usages': 'off'
        }
    }
];
