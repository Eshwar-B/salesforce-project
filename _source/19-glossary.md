# Glossary

All important terms in alphabetical order, each in one or two sentences. The last column names the topic with the full explanation.

## A to C

| Term | Meaning | Topic |
|---|---|---|
| Accessibility (a11y) | Everybody can use the page, also with a keyboard only or with a screen reader | 13.6 |
| Adapter | See wire adapter | 9.3 |
| API version | The version of the Salesforce rules that a component uses. These notes use 68.0. | 1.5 |
| ARIA | HTML attributes that give information to screen readers, for example `aria-label` | 13.6 |
| Arrow function | Short function `(a) => a + 1`. It keeps `this` from the place where it was written. | 3.2 |
| Asynchronous | The result comes later. The browser continues in the meantime. | 4.4 |
| Atom | One piece of state in a state manager | 8.6 |
| Attribute | Additional information in an HTML tag: `label="Name"` | 2.1 |
| Aura | The older component model of Salesforce | 15.1 |
| Base component | Ready component from Salesforce, for example `lightning-button` | 6.3 |
| Bind variable | A variable in SOQL with a colon, `:name`. Its content is always data and never code. | 10.1 |
| Boolean | A value that is `true` or `false` | 3.1 |
| Box model | Content, padding, border and margin of an element | 5.2 |
| Bubbling | An event moves up from the element to its ancestors | 8.4 |
| Bundle | The folder with all files of one component | 1.3 |
| Cache | Temporary memory for data that was already loaded | 9.1 |
| Callback | A function that you give to other code, and that is called later | 3.2 |
| Class | A plan for objects with fields and methods. Every LWC is a class. | 4.2 |
| Composition | Building a large component from small ones | 7.9 |
| Container component | Loads data and knows the server | 13.8 |
| CSP | Content Security Policy: rules that say from which servers the browser may load files | 12.3 |
| Custom element | An own HTML tag that is defined with JavaScript | 1.1 |
| Custom event | An event that you define yourself, with data in `detail` | 8.3 |
| Custom label | A text that an admin can change and translate | 11.6 |
| Custom permission | A permission that you create for your own feature | 11.7 |

## D to K

| Term | Meaning | Topic |
|---|---|---|
| Data binding | `{name}` in the template shows the field `name` | 2.2 |
| Dataset | The `data-...` attributes of an element, read with `event.currentTarget.dataset` | 4.3 |
| Debounce | Wait until the user stops typing, then do the work once | 4.3 |
| Decorator | A word with `@` before a field or method: `@api`, `@wire`, `@track` | 7.2, 7.3 |
| Design attribute | A setting of a component that an admin can change in App Builder | 12.1 |
| Destructuring | Taking values out of an object or array: `const { id } = row;` | 3.6 |
| Directive | A special attribute that LWC understands, for example `lwc:if` | 2.4 |
| Dispatch | Send an event | 8.3 |
| DOM | The tree of elements that the browser builds from HTML | 1.1 |
| Draft values | Changes in a datatable that are not saved yet | 11.4 |
| Error boundary | A component with `errorCallback` that catches errors of its descendants | 7.5 |
| Event | A message that something happened, for example a click | 4.3 |
| Event loop | The mechanism of the browser that decides which code runs next | 4.4 |
| Falsy | A value that counts as false: `0`, `''`, `null`, `undefined`, `NaN`, `false` | 3.1 |
| Flexbox | CSS layout in one direction: a row or a column | 5.3 |
| Getter | A method that is read like a field and calculates its value | 7.4 |
| GraphQL | A query language: you name exactly the fields that you want | 10.6 |
| Guard | A condition at the start of a method that stops unnecessary work | 7.5 |
| Handler | A method that runs when an event arrives | 4.3 |
| Headless action | A quick action without a window | 12.2 |
| Host | The tag of the component itself. In CSS: `:host`. | 5.5 |
| IIFE | A function that is called immediately. Many libraries use it to set one global object. | 12.4 |
| Imperative | You call the function yourself, at the moment that you choose | 10.3 |
| Jest | The program that runs JavaScript unit tests | 13.3 |
| JSON | A text format for data | 4.6 |
| Key | The unique value of each repeated element in a loop | 7.7 |

## L to R

| Term | Meaning | Topic |
|---|---|---|
| Lifecycle hook | A method that LWC calls at a certain moment, for example `connectedCallback` | 7.5 |
| Light DOM | The component renders without a shadow border | 7.9 |
| Lightning Data Service (LDS) | The data layer in the browser with a shared cache | 9.1 |
| Lightning Message Service (LMS) | Messages between components that are separate on the page | 8.5 |
| Lightning Web Security (LWS) | Separates the components of different namespaces in the browser | 13.5 |
| Locale | The region of the user. It decides the format of numbers and dates. | 11.6 |
| LWR | Lightning Web Runtime, the newer type of Experience Cloud sites | 12.7 |
| Message channel | The metadata file that names an LMS topic and its fields | 8.5 |
| Meta XML | The file `.js-meta.xml` with targets, settings and API version | 1.4 |
| Mixin | A function that takes a class and returns a class with more features | 11.1 |
| Mock | A replacement for something real in a test | 13.3 |
| Modal | A window above the page that must be closed first | 11.3 |
| Module | A JavaScript file with imports and exports | 4.1 |
| Mutation | A GraphQL operation that changes data | 10.7 |
| Namespace | The prefix of a component: `c` for your own, `lightning` for Salesforce | 1.4 |
| Optimistic update | The screen shows the result before the server has answered | 14.5 |
| Page reference | An object that describes a target page for navigation | 11.1 |
| Presentation component | Shows data from properties and sends events. It does not load data. | 13.8 |
| Promise | An object for a result that comes later | 4.4 |
| Property | A value of an object or element. A public property has `@api`. | 7.3 |
| Provider, consumer | The component that creates a state manager, and the components that read it | 8.6 |
| Proxy | An object in front of another object that notices each access | 7.2 |
| Race condition | The result depends on which answer arrives first | 10.3 |
| Reactivity | The screen follows the data | 7.2 |
| Reference | The address of an object in memory. A new object has a new reference. | 3.4, 7.2 |
| Render | Create or update the DOM from the template and the data | 7.1 |
| Retargeting | `event.target` becomes the component tag when an event leaves a component | 8.4 |

## S to Z

| Term | Meaning | Topic |
|---|---|---|
| Sandbox | A test copy of an org. In LWS: the protected area of a namespace. | 1.2, 13.5 |
| Scoped CSS | CSS that works only inside its own component | 5.5 |
| Scratch org | A temporary org for development | 1.2 |
| Selector | The part of a CSS rule that says which elements are meant | 5.1 |
| Setter | A method that runs when a value is assigned | 7.4 |
| Shadow DOM | The protected inner DOM of a component | 5.5 |
| Single source of truth | Each piece of data has exactly one owner | 8.3 |
| SLDS | Salesforce Lightning Design System: classes, icons and design rules | 6.1 |
| Slot | A place in a component where the parent puts its own content | 2.6 |
| Specificity | The rule that decides which CSS rule wins | 5.1 |
| Spread | `...` copies the content of an array or object | 3.6 |
| State | The current data of the user interface | 8.6 |
| State manager | A module that keeps shared state for several components | 8.6 |
| Static resource | A file that you upload to Salesforce, for example a library | 12.3 |
| Styling hook | A CSS variable that changes the look of SLDS and base components | 6.4 |
| Synchronous | The next line waits until this line is finished | 4.4 |
| Target | A place where a component can be used, written in the meta XML | 12.1 |
| Template | The HTML file of a component with the root tag `template` | 2.1 |
| Template literal | Text in backticks with values: `` `Hello ${name}` `` | 3.1 |
| Toast | A short message at the top of the page | 11.2 |
| Truthy | A value that counts as true | 3.1 |
| UI API | The Salesforce API behind LDS. It returns records with labels and formats. | 9.1 |
| Unit test | A test for one small part of the code | 13.3 |
| User mode | SOQL and DML check the permissions of the current user | 10.1 |
| Utility bar | The bar at the bottom of a Lightning app | 12.6 |
| Wire adapter | The function that delivers data to `@wire`, for example `getRecord` | 9.3 |
| Wrapper | An Aura component that contains only an LWC. In Apex: a class that groups data. | 15.1 |
| XSS | Cross-site scripting: an attacker brings a script into your page | 13.5 |
