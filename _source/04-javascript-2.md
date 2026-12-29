# Module 4: JavaScript for LWC, part 2

Part 1 covered values and functions. Now you learn to organize code, react to events and wait for the server.

## 4.1 Modules: import and export

::what
A **module** is a JavaScript file with its own private area. It shares something with `export`, and another file takes it with `import`. A component that has only JavaScript and no HTML is called a **service component** or an API module.

::why
Put functions that several components need in one service component. You then test and correct them in one place. This is like a utility class in Apex.

::diagram
```tree One service component, many users
c/priceUtils | addTax, sum, CURRENCY
  c-js-modules | imports addTax, sum
  c-cart | imports sum
  c-quote | imports addTax
```

::example
{{lwc priceUtils}}
{{lwc jsModules:html,js}}

::output
```out
Total: 354 INR
```

$$(100 + 200) \times 1.18 = 354$$

| Kind | Export | Import |
|---|---|---|
| Named | `export function sum() {}` | `import { sum } from 'c/priceUtils';` |
| Named with another name | | `import { sum as total } from 'c/priceUtils';` |
| Default, one per file | `export default class X` | `import X from 'c/x';` |

**Special modules in LWC**

| Import from | You get |
|---|---|
| `lwc` | `LightningElement`, `api`, `wire`, `track` |
| `c/name` | Your own component or service component |
| `lightning/...` | Salesforce modules, for example `lightning/navigation` |
| `@salesforce/apex/Class.method` | An Apex method |
| `@salesforce/schema/Account.Name` | A reference to a field. A wrong name gives an error at deploy time. |
| `@salesforce/label/c.Name` | A custom label |
| `@salesforce/resourceUrl/name` | The URL of a static resource |
| `@salesforce/user/Id` | The ID of the user |
| `@salesforce/i18n/lang` | Language and format settings |
| `@salesforce/customPermission/Name` | `true`, or `undefined` if the user does not have it |

::java
| Java or Apex | JavaScript |
|---|---|
| `public` | `export` |
| Not exported = like `private` to the file | Everything without `export` is private |
| Java `import com.x.Y` | `import Y from 'c/y'` |
| Apex needs no import | Every used item must be imported |

::vs
| Standard web | LWC |
|---|---|
| `import x from './file.js'` with a path | `c/name` without a path. `./file` works only for files in the same component folder. |
| npm packages can be imported by name | Not possible for code in an org. Load a library as a static resource (Module 12). |
| `import()` loads a module later | Allowed for dynamic components, with rules (Module 7) |

::mistakes
| Mistake | Fix |
|---|---|
| `import { MyClass }` for a default export | No curly brackets for a default export |
| `import sum from ...` for a named export | Use curly brackets: `{ sum }` |
| Import from `'../priceUtils/priceUtils'` | Use `'c/priceUtils'` |
| A service component keeps user data in a top-level variable by accident | All components on the page share it. Keep state in the component or in a state manager. |

::revise
- Named export: curly brackets. Default export: no brackets.
- `c/name` for your code, `lightning/...` and `@salesforce/...` for the platform.
- Shared functions belong in a service component.

::practice
1. Write the import of the Apex method `getOpenCases` in class `CaseController`.
2. Why is `@salesforce/schema/Account.Industry` safer than the text `'Industry'`?

## 4.2 Classes

::what
A **class** is a plan for objects. Every LWC is a class that extends `LightningElement`. A **field** is a variable of the class. A **getter** is a method that you read like a field.

::example
{{lwc jsClasses:html,js}}

::output
```out
Rectangle: 20
Rectangle: 9
```

::why
In daily LWC work you write one class per component. You need extra classes only for special helpers. Inheritance between your own components is possible, but composition (small components inside others) is easier to understand and test.

::java
| Java or Apex | JavaScript |
|---|---|
| `public Integer count = 0;` | `count = 0;` |
| Constructor has the class name | `constructor() { }`, only one per class |
| `super(...)` | The same. It must come before the first `this`. |
| `private` | `#name`, checked by the language |
| Interfaces, abstract classes | Do not exist |
| Property `{ get; set; }` | `get name() {}` and `set name(value) {}` |
| Static method | `static` |

::vs
| Standard web component | LWC |
|---|---|
| `extends HTMLElement` | `extends LightningElement` |
| `customElements.define('my-tag', MyClass)` | Not needed |
| `attributeChangedCallback` | Not needed. Use `@api` properties. |
| Lifecycle `connectedCallback` | Same name, plus `renderedCallback` and `errorCallback` |

A **decorator** starts with `@` and adds behavior to a field or method. LWC has three: `@api`, `@wire` and `@track`. They look like Apex annotations such as `@AuraEnabled`.

::mistakes
| Mistake | Fix |
|---|---|
| `let count = 0;` directly in the class body | Fields have no keyword: `count = 0;` |
| Comma between methods | No commas. Commas are used in objects, not in classes. |
| Constructor without `super()` | Call `super();` first |
| Calling a getter with brackets: `this.total()` | Read it like a field: `this.total` |
| Private *method* `#calculate() { }` in a component | The compiler gives the error "Class private methods are not enabled". Private fields (`#total`) work. For a private helper, write a function above the class. |

::revise
- Fields without `let` or `const`.
- Getter = read like a field, no brackets.
- One constructor, `super()` first.

::practice
1. What is the difference between `this.total` (getter) and `this.getTotal()` (method)?
2. What replaces `private` in JavaScript?

## 4.3 Events, dataset and debounce

::what
An **event** is a message that something happened, for example a click. The browser creates an **event object** and gives it to your handler.

| Property or method | Meaning |
|---|---|
| `event.target` | The element where the event started |
| `event.currentTarget` | The element that has your handler |
| `event.detail` | Extra data of a custom event or base component |
| `event.key` | The pressed key, for example `'Enter'` |
| `event.preventDefault()` | Stops the standard action, for example a link |
| `event.stopPropagation()` | The event does not go up to parent elements |

**dataset** gives access to `data-*` attributes. `data-record-id="5"` in HTML becomes `element.dataset.recordId` in JavaScript.

**Debounce** means: wait until the user stops typing, then act once.

::why
Without debounce, typing "router" causes six searches. With debounce it causes one. This protects the server and makes the page calm.

::diagram
```seq Debounce with a delay of 300 ms
actors: User, Handler, Server
User -> Handler: types r
Handler -> Handler: start timer 1
User -> Handler: types ro (after 100 ms)
Handler -> Handler: cancel timer 1, start timer 2
note: The user stops typing. 300 ms pass.
Handler -> Server: search for ro, only one call
```

::example
{{lwc jsEvents}}

::output
```out
Type "abc" quickly:
Typed events: 3
Searches sent: 1 (last: abc)
Click Blue:  Color: blue
```

::vs
| Same | Different in LWC |
|---|---|
| Event object, `target`, `detail`, `key` | Connect with `onclick={handler}` in the template |
| `data-*` and `dataset` | Outside a component, `event.target` is the component tag, not the inner element. This protects the inner parts. |
| `addEventListener` for `window` | Remove it again in `disconnectedCallback()` |

**`target` or `currentTarget`?** A button can contain an icon. If the user clicks the icon, `target` is the icon, but `currentTarget` is the button. For `data-*` values, use `currentTarget`.

::mistakes
| Mistake | Fix |
|---|---|
| `dataset` value is `undefined` | Read from `event.currentTarget`, and write `data-record-id` with hyphens in HTML |
| `event.currentTarget` is `null` in a `setTimeout` | Store the needed value in a variable before the timer |
| `onclick={handleDelete(row.id)}` | You cannot pass arguments. Use `data-id={row.id}`. |
| `dataset` number compared with `===` | `dataset` values are always text. Convert with `Number()`. |

::revise
- `target` = where it started. `currentTarget` = where your handler is.
- Pass data with `data-*`.
- Debounce = `clearTimeout` + `setTimeout`, about 300 ms.

::practice
1. You have a list of rows with a Delete button in each row. How does the handler know the record ID?
2. Why does `clearTimeout` come before `setTimeout`?

## 4.4 Promises and the event loop

::what
**Asynchronous** code finishes later and does not block the page. A **promise** is an object that stands for a future result. It has one of three states:

- **pending**: still working
- **fulfilled**: finished with a value
- **rejected**: finished with an error

`then` runs after success, `catch` runs after an error, and `finally` runs in both cases.

::why
Every server call from LWC returns a promise: imperative Apex, `updateRecord`, `loadScript`, modals. The browser must stay usable while it waits.

::analogy
A promise is like the token that you get at a restaurant counter. You do not stand and block the counter. When the food is ready, your number is called. If the kitchen has a problem, you are told that too.

::diagram
```flow The event loop
JavaScript has one main thread | It does one thing at a time
-> a server call starts, and the code continues
The current function runs to its end | "This line runs before the stock arrives"
-> the browser can draw the page and react to clicks
The server answers | The promise is fulfilled or rejected
-> the callback waits until the thread is free
then or catch runs
```

::example
{{lwc jsPromises}}

::output
```out
1. Request sent
2. This line runs before the stock arrives
3. Stock is 12
4. Unknown product: Toaster
5. Finished
```

Read the order carefully. Line 2 is the *last* line of `handleRun`, but it runs before `then`.

::java
| Apex | JavaScript |
|---|---|
| Synchronous by default. The next line waits for SOQL. | A server call does not wait |
| `@future`, Queueable run on the server later | A promise runs in the same page, and you get the result |
| Several transactions | One thread in the browser |

::vs
| Standard web | LWC |
|---|---|
| `fetch(url)` calls any server | For Salesforce data use LDS, GraphQL or Apex. `fetch` to other servers needs a **Trusted URL** entry in Setup, and the server must allow it (CORS). |
| `setTimeout` is used freely | The Salesforce lint rules warn about it. Use it only for real delays, and clean up. |

::mistakes
| Mistake | Fix |
|---|---|
| `const x = getStock(); show(x);` shows `[object Promise]` | Use the value inside `then`, or after `await` |
| No `catch` | Errors disappear or show as "Uncaught (in promise)". Always handle errors. |
| Missing `return` in a chain | Return the next promise, or the chain does not wait for it |

::revise
- Promise = future value: pending, fulfilled, rejected.
- `then`, `catch`, `finally`.
- Code after an async call runs first.

::practice
1. In which order are these logged? `console.log('A'); Promise.resolve().then(() => console.log('B')); console.log('C');`
2. What happens if a promise is rejected and there is no `catch`?

## 4.5 async, await and error handling

::what
`await` waits for a promise and gives its value. It is allowed only in a function with `async`. The code looks synchronous, but the browser is not blocked. Errors are handled with `try`, `catch` and `finally`, as in Java.

::why
`async` and `await` are easier to read than long `then` chains. Use them for imperative Apex and record functions.

::example
{{lwc jsAsync}}

::output
```out
[Load]  Not loaded
Click: a spinner appears for a short time
Then:  Total price: 500
```

**One after the other, or at the same time?**

```js
// One after the other: about 200 ms in total. Needed when b uses a.
const a = await loadPrice('Router');
const b = await loadPrice('Cable');

// At the same time: about 100 ms in total
const [c, d] = await Promise.all([loadPrice('Router'), loadPrice('Cable')]);

// At the same time, and you get every result even if one fails
const results = await Promise.allSettled([loadPrice('Router'), loadPrice('')]);
// results[1].status is 'rejected'
```

::java
| Apex | JavaScript |
|---|---|
| `try { } catch (DmlException e) { } finally { }` | `try { } catch (error) { } finally { }` |
| Several catch blocks by type | Only one `catch`. Check inside with `if`. |
| `throw new MyException('text')` | `throw new Error('text')` |
| `e.getMessage()` | `error.message`. For Salesforce server errors: `error.body.message` (Module 10). |

::vs
| Same | Different in LWC |
|---|---|
| Syntax and behavior | Do not make lifecycle logic depend on `await` in `connectedCallback`. LWC does not wait for it. The page renders before the data is there. |

::mistakes
| Mistake | Fix |
|---|---|
| Forgetting `await` | You get a promise, not the value |
| `items.forEach(async (i) => await save(i))` | `forEach` does not wait. Use `for...of` or `Promise.all(items.map(save))`. |
| Spinner never stops after an error | Set `isLoading = false` in `finally` |
| An empty `catch {}` | Show a message or log the error |

::revise
- `async` function always returns a promise.
- `await` in `try`, message in `catch`, spinner off in `finally`.
- Independent calls: `Promise.all`.

::practice
1. You save an account, and then a contact that needs the new account ID. Do you use `Promise.all`? Why?
2. What does an `async` function return if there is no `return` statement?

## 4.6 Dates, numbers and JSON

::what
- `Date` is the JavaScript object for a moment in time. It stores milliseconds since 1 January 1970 UTC.
- **JSON** is a text format for data. `JSON.stringify(obj)` makes text. `JSON.parse(text)` makes an object.

::why
Salesforce sends a Date field as text `'2026-12-31'` and a DateTime field as `'2026-12-31T10:15:00.000Z'`. The letter `Z` means UTC. The user must see the value in their own format and time zone.

| Need | Use |
|---|---|
| Show a DateTime | `lightning-formatted-date-time` |
| Show a Date without time | `lightning-formatted-date-time` with `time-zone="UTC"` |
| Show money or percent | `lightning-formatted-number` |
| Format in JavaScript | `Intl.DateTimeFormat` and `Intl.NumberFormat` with `@salesforce/i18n/locale` |
| Calculate with dates | Subtract two dates to get milliseconds. For business days, use Apex. |

::example
{{lwc jsDates}}

::output
```out
Due (base component): Dec 31, 2026
Amount: ₹12,34,567.50 or ₹1,234,567.50, depending on the user's locale
Days left: 30
JSON: {"due":"2026-12-31","amount":1234567.5}
```

::java
| Apex | JavaScript |
|---|---|
| `Date` and `Datetime` are two types | One `Date` type, always with time |
| Month 1 = January | `getMonth()` starts at **0**. January is 0. |
| `JSON.serialize(x)`, `JSON.deserialize(...)` | `JSON.stringify(x)`, `JSON.parse(text)` |

::vs
| Standard web | LWC |
|---|---|
| The browser setting decides the format | Use the locale of the Salesforce user: `import LOCALE from '@salesforce/i18n/locale'` |

::mistakes
| Mistake | Fix |
|---|---|
| A Date field shows one day earlier | `new Date('2026-12-31')` is midnight UTC. In America this is still 30 December. Show it with `time-zone="UTC"`. |
| Changing a date with `date.setDate(5)` does not update the page | LWC does not watch changes inside a `Date`. Create a new one: `this.date = new Date(newValue)`. |
| `console.log(record)` shows `Proxy(Object)` | The framework wraps the object. Print a copy: `console.log(JSON.stringify(record))`. |

::revise
- Date field = text `YYYY-MM-DD`. DateTime = text with `T` and `Z`.
- Prefer base components for formats.
- `getMonth()` starts at 0.

::practice
1. A user in New York sees a close date one day too early. What is the reason, and what is the fix?
2. How do you print a wire record in a readable way?

## Answers for Module 4

**4.1**
1. `import getOpenCases from '@salesforce/apex/CaseController.getOpenCases';`
2. Salesforce checks the reference at deploy time and prevents deletion of a used field. A text value can have a spelling error that you see only at run time.

**4.2**
1. A getter is read like a field, without brackets, and can be used in the template. A method is called with brackets, and only from JavaScript or as an event handler.
2. A name that starts with `#`.

**4.3**
1. Put `data-id={row.id}` on the button and read `event.currentTarget.dataset.id`.
2. It cancels the timer of the previous key. Only the last timer survives.

**4.4**
1. A, C, B. The callback of a promise runs after the current code is finished.
2. The browser logs "Uncaught (in promise)", and the user sees nothing useful.

**4.5**
1. No. The second call needs the result of the first call, so you use `await` twice.
2. A promise that is fulfilled with `undefined`.

**4.6**
1. The date is midnight UTC, and New York is behind UTC. Use `time-zone="UTC"`.
2. `console.log(JSON.stringify(record, null, 2))`

::cheat Module 4 cheat sheet

### Import
```js
import { LightningElement, api, wire } from 'lwc';
import { sum } from 'c/priceUtils';
import getX from '@salesforce/apex/Ctrl.getX';
import NAME from '@salesforce/schema/Account.Name';
import LABEL from '@salesforce/label/c.Save';
```

### Class
- Field: `count = 0;`
- Getter: `get total() { return ...; }`
- Private: `#secret`
- `super()` first in the constructor

### Events
| Need | Use |
|---|---|
| Element with handler | `event.currentTarget` |
| Pass data | `data-id={row.id}` |
| Read data | `event.currentTarget.dataset.id` |
| Custom data | `event.detail` |

### Debounce
```js
clearTimeout(this.timerId);
this.timerId = setTimeout(() => {
    this.searchKey = text;
}, 300);
```

### Async pattern
```js
async handleSave() {
    this.isLoading = true;
    try {
        await save();
    } catch (error) {
        this.message = error.body?.message ?? error.message;
    } finally {
        this.isLoading = false;
    }
}
```
- Independent calls: `Promise.all([...])`
- `forEach` does not wait for `await`

### Dates and JSON
- Date field: `'2026-12-31'`, show with `time-zone="UTC"`
- `getMonth()` starts at 0
- `JSON.stringify(obj)` / `JSON.parse(text)`
::endcheat
