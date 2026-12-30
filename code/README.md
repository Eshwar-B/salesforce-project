# Code for the LWC notes

A Salesforce DX project with every example from the notes. API version 68.0 (Winter '27).

> The code was compiled, linted and unit tested on a computer. It was **not** deployed to a Salesforce org yet. Deploy to a practice org first.

## Requirements

- Node.js 22 or later
- Salesforce CLI (`sf`)
- An org for practice: Developer Edition, a sandbox or a scratch org

## Deploy

Run these commands in this folder.

```bash
sf org login web --alias practice
sf project deploy start --target-org practice
sf org assign permset --name LWC_Notes_User --target-org practice
sf apex run test --target-org practice --class-names AccountControllerTest,ContactControllerTest --result-format human --wait 10
```

After the deployment, open Lightning App Builder and drag a component to a page.

## Tests and lint

```bash
npm install
npm run test:unit
npm run lint
```

## Folders

| Folder | Content |
|---|---|
| `force-app/main/default/lwc` | Lightning web components, some with a `__tests__` folder |
| `force-app/main/default/aura` | Three small Aura components for module 15 |
| `force-app/main/default/classes` | Apex controllers and test classes |
| `force-app/main/default/messageChannels` | Channel for the Lightning Message Service |
| `force-app/main/default/staticresources` | Two small libraries, written for these notes |
| `force-app/main/default/labels`, `customPermissions`, `permissionsets` | Metadata for the examples |
| `test/jest-mocks` | Replacements for modules that Jest does not know |

## Where to find a component

The notes show the component name at each example. The appendix of the notes has an index of all components. The component `c-contact-table` is in the folder `lwc/contactTable`.

Two components behave in a special way:

- `riskyChild` throws an error on purpose. It is the example for the error boundary.
- `expressionDemo` uses complex template expressions. They need API version 66.0 or later, and `sfdx-lwc-jest` 8.0.2 cannot test them.
