# Appendix: component index and remaining code

The chapters show nearly all code of the project. This appendix helps you to find a component, and it shows the files that no chapter prints.

## A. Component index

All Lightning web components of the `code` folder in alphabetical order. A component in the folder `contactTable` has the tag `<c-contact-table>`.

{{index}}

These components have a class without own code, so the chapters show only their template or CSS: `cssBoxModel`, `cssFlex`, `cssSelectors`, `hooksCard`, `scopeChild`, `scopeParent`, `sldsLayout`, `slotCardDemo`. Such a class looks like this:

```js A class without own code
import { LightningElement } from 'lwc';

export default class HooksCard extends LightningElement {}
```

## B. More unit tests

Topic 13.3 explains how a test works, and topics 14.4 and 14.5 show the tests of the two mini projects. These are the other tests.

**A module without a template** is the easiest thing to test. You call the function and compare the result.

{{src lwc/ldsUtils/__tests__/ldsUtils.test.js}}

**Getter and setter:** the test sets one public property and reads the other one.

{{src lwc/temperature/__tests__/temperature.test.js}}

**A form with a list:** the test does the same steps as a user.

{{src lwc/visitPlanner/__tests__/visitPlanner.test.js}}

## C. Project files

**Permission set** for the examples. Assign it to your user after the deployment.

{{src permissionsets/LWC_Notes_User.permissionset-meta.xml}}

**Salesforce DX project:** the folder with the source, and the API version.

{{src /sfdx-project.json}}

**Scratch org definition**

{{src /config/project-scratch-def.json}}

**npm:** the commands for tests and code checks, and the packages that they need.

{{src /package.json}}

**ESLint** with the Salesforce rules for LWC

{{src /eslint.config.js}}

**Jest:** the first file connects some module names with small replacements. The second file runs before each test file.

{{src /jest.config.js}}

{{src /jest.setup.js}}

**The replacements** are needed because `sfdx-lwc-jest` does not know these three modules.

{{src /test/jest-mocks/lightning/actions.js}}

{{src /test/jest-mocks/lightning/mobileCapabilities.js}}

{{src /test/jest-mocks/lightning/platformUtilityBarApi.js}}
