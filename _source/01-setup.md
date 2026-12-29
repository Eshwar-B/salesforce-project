# Module 1: Setup and first component

In this module you prepare your computer, create one component, and see it in Salesforce. You also learn the job of every file in a component.

## 1.1 What LWC is and how a web page works

::what
A **web page** is a document that a **browser** (Chrome, Edge, Safari) shows on the screen. Three languages work together:

- **HTML** gives the structure: headings, text, inputs, buttons.
- **CSS** gives the style: colors, sizes, positions.
- **JavaScript** gives the behavior: what happens on a click.

A **component** is a small, reusable part of a page, for example a search box. **Lightning Web Components (LWC)** is the Salesforce framework to build components with standard HTML, CSS and JavaScript. A **framework** is ready-made code that calls your code at the right time, as Salesforce calls your trigger.

The browser keeps the page in memory as a tree of objects. This tree is the **DOM** (Document Object Model). When the DOM changes, the screen changes. In LWC you change data, and the framework changes the DOM for you.

::why
Use LWC when standard pages, Flow and Lightning App Builder cannot give the required screen or behavior. Do not build a component if a standard feature is enough, because custom code needs testing and maintenance.

::analogy
Think of an electronic device. HTML is the board with its parts, CSS is the case, and JavaScript is the firmware. A component is a module with defined input and output pins that you can plug into many boards.

::diagram
```seq Where your code runs
actors: User, Browser (LWC), Salesforce server
User -> Browser (LWC): opens a record page
Browser (LWC) -> Salesforce server: asks for components and data
Salesforce server --> Browser (LWC): sends HTML, CSS, JavaScript and records
Browser (LWC) -> Browser (LWC): builds the DOM
User -> Browser (LWC): clicks a button
note: This click runs JavaScript in the browser. Apex runs only if your code calls the server.
```

::java
| Question | Apex | LWC JavaScript |
|---|---|---|
| Where does it run? | On the Salesforce server | In the browser of the user |
| Can the user read the code? | No | Yes, so never put secrets in it |
| Limits | Governor limits | Speed and memory of the user's device |
| Reach data | SOQL and DML | Lightning Data Service, GraphQL or a call to Apex |

::example
You build your first complete component in topic 1.4. This is the smallest valid template:

```html smallest.html
<template>
    <p>Hello</p>
</template>
```

::output
```out
Hello
```

::vs
| Same as the standard web | Different in LWC |
|---|---|
| HTML, CSS and JavaScript syntax | HTML is inside a `<template>` tag |
| Events and the DOM | Each component has its own protected DOM part (Shadow DOM, Module 5) |
| JavaScript modules and classes | Special modules such as `@salesforce/apex` connect to Salesforce |
| Runs in the browser | Salesforce compiles and delivers the code. You do not publish an `index.html`. |

::mistakes
| Mistake | Fix |
|---|---|
| To think that LWC runs on the server like Apex | LWC runs in the browser. Only Apex and Salesforce APIs run on the server. |
| To hide a field in JavaScript for security | The user can still read it. Enforce security on the server. |

::revise
- HTML = structure, CSS = style, JavaScript = behavior.
- DOM = the page as a tree of objects in browser memory.
- LWC changes the DOM when your data changes.
- LWC runs in the browser. Apex runs on the server.

::practice
1. Which part of an LWC solution must check that a user may see the salary field, and why?
2. What is the DOM?

## 1.2 Tools and org types

::what
- **Visual Studio Code (VS Code)** is the code editor.
- **Salesforce Extension Pack** adds Salesforce features to VS Code.
- **Salesforce CLI** is a command line tool. Its command is `sf`. It creates files, deploys them and opens orgs.
- **Node.js** runs JavaScript on your computer. You need it for tests.
- An **org** is one Salesforce environment with its own data and settings.

::why
You cannot create an LWC in the Developer Console of an org. You need a code editor and the CLI, or a browser-based editor from Salesforce, such as Agentforce Vibes IDE.

| Org type | Use it for | Source tracking |
|---|---|---|
| Developer Edition | Free learning org | No |
| Scratch org | Short-lived org for one feature. It lives 1 to 30 days, and 7 days by default. | Yes |
| Developer or Developer Pro sandbox | Daily project work | Yes, when it is enabled in production |
| Partial Copy or Full sandbox | Testing with real data | No |
| Production | Real users | No. Do not develop here. |

**Source tracking** means that Salesforce remembers which files changed. Then a deploy without file names sends only the changes.

::example
Install the tools:

1. Install VS Code, then search for "Salesforce Extension Pack" in its Extensions view and install it.
2. Install the Salesforce CLI from the Salesforce Developers site.
3. Install Node.js. Choose the LTS version.
4. Open a terminal in VS Code and run these commands.

```bash Terminal
sf --version
sf org login web --alias practice --set-default
sf org display
```

`sf org login web` opens the browser. You log in there, and the CLI remembers the org as `practice`.

To use a scratch org, you need a **Dev Hub**. This is an org that is allowed to create scratch orgs. Turn on Dev Hub in Setup, then run:

```bash Terminal
sf org login web --alias devhub --set-default-dev-hub
sf org create scratch --definition-file config/project-scratch-def.json --alias lwcnotes --set-default --duration-days 14
sf org open
```

::output
```out
Successfully authorized you@example.com with org ID 00D...
```

::vs
| Standard web project | LWC project |
|---|---|
| You run a local web server | Code must be deployed to an org, or shown with Live Preview |
| You install a framework with npm | The framework is already part of Salesforce |

::mistakes
| Mistake | Fix |
|---|---|
| "No default org" error | Add `--target-org practice`, or log in with `--set-default` |
| Using old `sfdx force:...` commands from a blog | Use the `sf` command style |
| Sandbox login fails | Add `--instance-url https://test.salesforce.com` to the login command |

> [old]
> Commands such as `sfdx force:source:push` and `sfdx force:source:deploy` are the old style. Use `sf project deploy start`.

::revise
- VS Code + Extension Pack + `sf` CLI + Node.js.
- Learn in a Developer Edition org. Work in a scratch org or sandbox.
- Scratch orgs always support source tracking.

::practice
1. Which org type would you use to build one feature and then delete the org?
2. Why does a deploy without file names not work well in a Developer Edition org?

## 1.3 Project structure and files of a component

::what
A **Salesforce DX project** is a folder with a fixed structure. Your components are in `force-app/main/default/lwc`. Each component has its own folder, called a **bundle**. The folder name and the file names must be the same.

::diagram
```tree Project structure
my-project
  sfdx-project.json | project settings
  force-app/main/default
    lwc
      helloWorld
        helloWorld.html | what the user sees
        helloWorld.js | behavior
        helloWorld.css | style, optional
        helloWorld .js-meta.xml | where it can be used
    classes | Apex
```

::why
| File | Required? | Purpose |
|---|---|---|
| `name.js` | Yes | JavaScript class of the component |
| `name.js-meta.xml` | Yes | Version, targets and settings |
| `name.html` | For a component with UI | The template |
| `name.css` | No | Style for this component only |
| `name.svg` | No | Custom icon for the builder |
| `__tests__/name.test.js` | No, but recommended | Jest tests. They are not deployed. |

::example Naming rules
Naming causes many errors, so learn this table well.

| Place | Style | Example |
|---|---|---|
| Folder and files | camelCase, starts with a small letter | `helloWorld` |
| JavaScript class | PascalCase | `HelloWorld` |
| Tag in another component | kebab-case with namespace `c-` | `<c-hello-world>` |
| JavaScript property | camelCase | `itemName` |
| Same property as an HTML attribute | kebab-case | `item-name` |

A **namespace** is a prefix that avoids name conflicts. `c` is the default namespace for your own code. `lightning` is the namespace of Salesforce base components.

::output
A correct bundle in the VS Code explorer:

```out
lwc
  helloWorld
    helloWorld.css
    helloWorld.html
    helloWorld.js
    helloWorld.js-meta.xml
```

::vs
| Standard web component | LWC |
|---|---|
| You register the tag with `customElements.define()` | Salesforce registers it from the folder name |
| You choose any tag name with a hyphen | The tag is always `namespace-component-name` |
| File names are free | File names must match the folder name |

::mistakes
| Mistake | Fix |
|---|---|
| Folder `HelloWorld` with a capital first letter | Use `helloWorld` |
| `<c-helloWorld>` in HTML | Use `<c-hello-world>` |
| `<c-hello-world />` | Self-closing tags are not allowed for components. Write `<c-hello-world></c-hello-world>`. |
| Folder and file names differ after a rename | Rename the folder and all files together |

::revise
- One folder = one component bundle.
- camelCase folder, PascalCase class, kebab-case tag.
- `.js` and `.js-meta.xml` are always required.

::practice
1. A folder is named `orderLineItem`. Write its tag for use in another component.
2. Which two files are always required?

## 1.4 First component and the meta XML file

::what
The **meta XML file** (`name.js-meta.xml`) tells Salesforce which API version the component uses and where it may be placed. A **target** is one such place, for example a record page.

::why
Without a target and `isExposed` set to `true`, the component works inside other components, but nobody can find it in Lightning App Builder. **Lightning App Builder** is the drag-and-drop tool that admins use to build pages.

::example
{{lwc helloWorld}}

How the parts work together:

1. `import { LightningElement } from 'lwc'` gets the base class.
2. `export default class HelloWorld extends LightningElement` creates your component.
3. `{greeting}` in the HTML reads the getter `greeting` from the class.
4. `onchange={handleNameChange}` calls the method when the input changes.

| Element in meta XML | Meaning |
|---|---|
| `apiVersion` | The LWC behavior version. Required for all components since Spring '25. |
| `isExposed` | `true` = visible in the builders |
| `masterLabel` | Name in the builder |
| `description` | Short help text in the builder |
| `targets` | Places where the component can be used |
| `targetConfigs` | Settings for one target, for example properties an admin can edit (Module 12) |

| Common target | Place |
|---|---|
| `lightning__AppPage`, `lightning__RecordPage`, `lightning__HomePage` | Lightning pages |
| `lightning__Tab` | Custom tab |
| `lightning__RecordAction` | Quick action on a record |
| `lightning__FlowScreen`, `lightning__FlowAction` | Flow screen, Flow local action |
| `lightning__UtilityBar` | Utility bar at the bottom of the app |
| `lightning__UrlAddressable` | Open the component with a URL |
| `lightningCommunity__Page`, `lightningCommunity__Default` | Experience Cloud sites |

::output
```out
+--------------------------------+
| Hello World                    |
| Hello, World!                  |
| Your name: [ World           ] |
+--------------------------------+
Type "Asha" and the text becomes: Hello, Asha!
```

::java
An Apex class has a similar file, `Name.cls-meta.xml`, with an API version. `extends LightningElement` works like `extends` in Java and Apex: your class gets the abilities of the base class.

::vs
| Standard web | LWC |
|---|---|
| `class X extends HTMLElement` | `class X extends LightningElement` |
| No XML file | `js-meta.xml` controls version and placement |
| You update the text yourself with `element.textContent = ...` | You change the field, and LWC updates the text |

::mistakes
| Mistake | Fix |
|---|---|
| Component is not in App Builder | Set `isExposed` to `true`, add the correct target and deploy again |
| `{this.name}` in HTML | Write `{name}`. `this` is not used in a template. |
| `onclick={handleClick()}` | Remove the brackets: `onclick={handleClick}` |
| Quotes around a simple binding: `value="{name}"` | Write `value={name}`. With quotes, the compiler gives an error below API 66.0. |

::revise
- `isExposed` + target = visible in the builder.
- `apiVersion` 68.0 = Winter '27.
- The template reads fields and getters without `this`.

::practice
1. A component works inside a parent, but an admin cannot find it in App Builder. Name two things to check.
2. What does `apiVersion` control?

## 1.5 Create, deploy, preview and version

::what
To **deploy** is to copy files from your computer to an org. To **retrieve** is to copy files from the org to your computer. **Live Preview** shows your local component in the browser and updates it when you save, without a deploy.

::why
Deploy when you want to use the component on a real page. Use Live Preview while you design, because each deploy takes time.

::diagram
```flow Daily work cycle
Write code in VS Code
-> save, and Live Preview updates
Check it in the browser
-> run tests
Deploy to the org | sf project deploy start
-> place it on a page once
Test on the real page as a real user
```

::example
```bash Terminal
# 1. Create a project and a component
sf template generate project --name my-project
cd my-project
sf template generate lightning component --name helloWorld --type lwc --output-dir force-app/main/default/lwc

# 2. Preview one component on your computer, with data of the org
sf lightning dev component --name helloWorld --target-org practice

# 3. Deploy one component, or the complete folder
sf project deploy start --source-dir force-app/main/default/lwc/helloWorld
sf project deploy start --source-dir force-app

# 4. Get changes that an admin made in the org
sf project retrieve start --metadata LightningComponentBundle:helloWorld

# 5. Check a production deployment without saving it, and run Apex tests
sf project deploy validate --source-dir force-app --test-level RunLocalTests --target-org production
```

Add the component to a page:

1. Open a record or an app page in Salesforce.
2. Click the gear icon, then **Edit Page**.
3. Drag your component from the **Custom** list to the page.
4. Click **Save**, then **Activation**.

::output
```out
Status: Succeeded
Deployed Source
  Created  helloWorld  LightningComponentBundle
```

**Version rules**

- `apiVersion` controls how the LWC framework treats your component.
- Base components and Lightning Data Service always use the latest version, whatever your `apiVersion` is.
- Components with different versions can work together on one page.
- When you change a component, raise its version and test it again.

::vs
| Standard web | LWC |
|---|---|
| Upload files to a web server | Deploy metadata to an org |
| New version is visible at once | The browser may use cached files. Refresh the page. |

::mistakes
| Mistake or message | Cause and fix |
|---|---|
| A parser error with a line number | JavaScript syntax error. Read the line, and look for a missing bracket or comma. |
| `Unable to find Apex action class referenced as ...` | Deploy the Apex class first, and check the class and method name |
| Component does not change after the deploy | Refresh the page. In a practice org you can turn off "Enable secure and persistent browser caching to improve performance" in Session Settings. Keep it on in production. |
| `sf template generate lightning component` made an Aura bundle | Add `--type lwc` |
| Cannot delete or rename a component | It is still used on a page or in another component. Remove the use first. |

> [old]
> `sf lightning generate component` is another name for the same command. **Local Dev** is the old name of Live Preview.

> [beta]
> TypeScript for LWC is in Developer Preview. You compile `.ts` files on your computer and deploy the `.js` result.

::revise
- Create: `sf template generate lightning component --type lwc`.
- Preview: `sf lightning dev component`.
- Deploy: `sf project deploy start --source-dir ...`.
- Base components are always the latest version.

::practice
1. What is the difference between deploy and retrieve?
2. You raise `apiVersion` from 60.0 to 68.0. What must you do before you release?

## Answers for Module 1

**1.1**
1. The server part: Apex or Lightning Data Service with field-level security. The browser code can be read and changed by the user.
2. The page as a tree of objects in the memory of the browser. A change in the DOM changes the screen.

**1.2**
1. A scratch org.
2. A Developer Edition org has no source tracking. The CLI does not know what changed, so you name the files or the folder.

**1.3**
1. `<c-order-line-item></c-order-line-item>`
2. The `.js` file and the `.js-meta.xml` file.

**1.4**
1. `isExposed` is `true`, and the target of that page type is listed.
2. The version of LWC framework behavior for this component.

**1.5**
1. Deploy copies from your computer to the org. Retrieve copies from the org to your computer.
2. Run the Jest tests and test the component again, because framework behavior can differ between versions.

::cheat Module 1 cheat sheet

### Words
- **DOM**: page as an object tree
- **Bundle**: folder with all files of one component
- **Target**: place where a component can be used
- **Namespace**: `c` for your code, `lightning` for base components

### Names
| Place | Style |
|---|---|
| Folder, files | `orderList` |
| Class | `OrderList` |
| Tag | `<c-order-list>` |
| Property / attribute | `itemName` / `item-name` |

### Smallest component
```js
import { LightningElement } from 'lwc';
export default class OrderList
    extends LightningElement {}
```

### Commands
```bash
sf org login web --alias practice --set-default
sf template generate lightning component --name x --type lwc --output-dir force-app/main/default/lwc
sf lightning dev component --name x
sf project deploy start --source-dir force-app
sf project retrieve start
sf org open
```

### Meta XML
- `apiVersion` 68.0 (Winter '27), always required
- `isExposed` true + target = visible in App Builder

### Rules
- No `this` in templates
- No brackets after a handler name
- No self-closing component tags
- Never put secrets in JavaScript
::endcheat
