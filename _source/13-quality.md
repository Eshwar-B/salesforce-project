# Module 13: Quality

Code that works on your screen is only the first half. This module shows how to make it safe, fast, tested and usable for everybody.

## 13.1 Error handling strategy

::what
An **error strategy** is a plan: where errors are caught, what the user sees, and what the developer can find later.

::why
Without a plan, the page is empty or a spinner turns forever, and nobody knows why.

::diagram
```flow Where to catch which error
Input of the user is wrong
-> before the server call
reportValidity() | message at the field
-> server call
try / catch | c-error-panel with reduceErrors
-> wire
data / error | c-error-panel in the template
-> unexpected error in a child component
errorCallback | fallback text, the rest of the page works
```

::example
You already have all parts:

| Part | Topic |
|---|---|
| Field validation | 2.5 |
| `reduceErrors` and `c-error-panel` | 10.4 |
| `c-error-boundary` with `errorCallback` | 7.5 |
| `AuraHandledException` in Apex | 10.1 |

```js The standard pattern for every server call
async handleSave() {
    this.isSaving = true;
    this.error = undefined;
    try {
        await saveOrder({ order: this.order });
        this.showSuccess();
    } catch (error) {
        this.error = error;       // the user sees it
    } finally {
        this.isSaving = false;    // the button works again
    }
}
```

::output
```out
Success: toast "Saved"
Error:   red text with the reason, input is still there, button is active again
```

**Which errors reach `errorCallback`?**

| Error | Reaches `errorCallback` of a parent |
|---|---|
| In `connectedCallback`, `renderedCallback` or rendering of a child | Yes |
| In a template handler of a child, `onclick={...}`, before any `await` | Yes |
| After `await`, in `setTimeout`, in `.then()` | No |
| In a handler from `addEventListener` | No |

For logs on the server, there is the module `lightning/logger`. It writes to Event Monitoring, which is a paid add-on. Many projects use an own Apex method that saves an error record or publishes a platform event.

::vs
| Standard web | LWC |
|---|---|
| `window.onerror` for everything | `errorCallback` for a part of the component tree |

::mistakes
| Mistake | Fix |
|---|---|
| `catch (e) {}` with nothing inside | Show the error, or explain in a comment why it is not important |
| "An error occurred" | Say what happened and what the user can do |
| Spinner stays | Use `finally` |

::revise
- Validate, catch, show, log.
- `errorCallback` does not see errors after `await`.

::practice
1. Where do you put `this.isLoading = false`, and why?
2. An `async` handler fails after `await`. Who catches the error?

## 13.2 Debugging

::what
**Debugging** means finding the reason for wrong behavior. The main tool is the **browser DevTools** (key F12).

::why
Guessing costs time. With DevTools you see the real values, the real requests and the real HTML.

| Tab in DevTools | Question that it answers |
|---|---|
| Console | Is there an error message? |
| Sources | Which line runs, and which values do the variables have? |
| Network | Which request was sent, and what is the answer? |
| Elements | Which HTML and CSS does the page really have? |
| Performance | What takes the time? |

::example
**Step by step**

1. Turn on **Debug Mode** for your user: Setup > Debug Mode Users. Then the code is readable. It makes Salesforce slower, so turn it off later.
2. DevTools > Settings > turn on **Custom formatters**. Then data shows its real value and not `Proxy(Object)`.
3. In Sources, press Ctrl+P and write the name of the file.
4. Click on a line number to set a **breakpoint**. The code stops there.
5. Look at the values in "Scope", and go on with F10 (next line) or F8 (continue).

```js Helpers in the code
console.log('rows', JSON.stringify(this.rows)); // shows the content of a proxy
console.table(this.rows);                       // shows an array as a table
debugger;                                       // stops here if DevTools is open
```

Remove these lines before you deploy.

::output
```out
rows [{"Id":"003...","Name":"Asha Rao"}]
```

**Search plan: "the component shows nothing"**

```flow Search plan
Is there a red error in the console?
-> yes: read the first error, not the last
Go to the line | fix it
-> no: is the component in the Elements tab?
Not there | isExposed, target, page activation, lwc:if of the parent
-> it is there: check the data
Console | wire error? data undefined?
-> data is there
Template | field names, Name instead of fields.Name.value
```

For Apex, use the debug log in the Developer Console or in VS Code. The Network tab shows the request with the name of the Apex method and its answer.

::vs
Same tools as for every website. Different: Debug Mode, proxies, and code in minified form without Debug Mode.

::mistakes
| Mistake | Fix |
|---|---|
| `console.log(this.data)` shows a proxy | `JSON.stringify` or custom formatters |
| Old version of the code is running | Reload with Ctrl+Shift+R. Without Debug Mode, the browser may use a cached version. |
| Error in a base component | Mostly the reason is wrong data from your code. Look at what you pass. |

::revise
- Debug Mode, custom formatters, breakpoints.
- First error first.

::practice
1. How do you find out which value Apex returned?
2. Why do you see `Proxy(Object)` in the console?

## 13.3 Unit tests with Jest

::what
**Jest** is a test program for JavaScript. A **unit test** checks one small part of the code without an org. `sfdx-lwc-jest` is the Jest package for LWC. It runs on your computer with Node.js.

A **mock** is a replacement for something real, for example for an Apex method.

::why
Salesforce does not require JavaScript tests for a deployment, and they do not count for the 75 % of Apex. But they find errors in seconds, and they allow you to change code without fear.

::diagram
```flow Parts of a test
Arrange | create the component, set properties, prepare mocks
-> add it to the page
Act | click, send an event, emit wire data
-> wait: await Promise.resolve()
Assert | expect(...) compares the result
-> after each test
Clean up | remove the component
```

::example
**1. Setup.** The code folder is ready. Open a terminal in the folder `code`:

```bash
npm install
npm run test:unit
```

**2. A first test**

{{src lwc/quantityPicker/__tests__/quantityPicker.test.js}}

**3. Parent with a child event**

{{src lwc/cart/__tests__/cart.test.js}}

**4. Wire data.** The test sends the data with `emit` and an error with `error`:

{{src lwc/wireAccount/__tests__/wireAccount.test.js}}

**5. Imperative Apex with a mock and controlled time**

{{src lwc/accountSearch/__tests__/accountSearch.test.js}}

::output
```out
PASS  force-app/main/default/lwc/quantityPicker/__tests__/quantityPicker.test.js
PASS  force-app/main/default/lwc/cart/__tests__/cart.test.js
...
Tests:  24 passed, 24 total
```

| You want | Write |
|---|---|
| Find an element | `element.shadowRoot.querySelector('lightning-button')` |
| Click | `button.click()` |
| Send a change | `input.dispatchEvent(new CustomEvent('change', { detail: { value: 'x' } }))` |
| Wait for rendering | `await Promise.resolve()` |
| Mock a function | `jest.fn()`, `mockResolvedValue(x)`, `mockRejectedValue(e)` |
| Wire of UI API | `getRecord.emit(data)`, `getRecord.error(error)` |
| Wire of Apex | `jest.mock(..., () => ({ default: createApexTestWireAdapter(jest.fn()) }))` |
| Wire of GraphQL | `graphql.emit(data)`, `graphql.emitErrors(errors)` |
| Check navigation or toast | Add a listener for the event, or use a mock |

::java
| Apex test | Jest |
|---|---|
| `@IsTest static void x()` | `it('does x', () => { ... })` |
| `Assert.areEqual(a, b)` | `expect(b).toBe(a)`, for objects `toEqual` |
| `@TestSetup` | `beforeEach` |
| `HttpCalloutMock` | `jest.mock` |
| `Test.stopTest()` for async | `await` |

::vs
| Test of a web page | Test of LWC |
|---|---|
| Real base components | **Stubs**: simple replacements without HTML inside. `lightning-button` has the property `label`, but no real button. |

::mistakes
| Mistake | Fix |
|---|---|
| Check directly after the change | `await Promise.resolve()` first |
| Second test sees the component of the first | Clean up in `afterEach` |
| `document.querySelector` finds nothing | Use `element.shadowRoot` |
| Test of private fields | Test what the user sees and which events are sent |
| "Unknown module" for `@salesforce/apex/...` | `jest.mock(path, factory, { virtual: true })` |

> [note]
> `sfdx-lwc-jest` 8.0.2 could not compile complex template expressions such as `{price * quantity}` when these notes were checked. In a component with tests, use getters.

::revise
- Arrange, act, assert, clean up.
- `emit` for wires, `mockResolvedValue` for Apex.
- `await` before checking the DOM.

::practice
1. Write a test line that checks that the event handler was called one time.
2. Why does the test for `c-account-search` use fake timers?
3. Do Jest tests count for the Apex code coverage?

## 13.4 Performance

::what
**Performance** means how fast the page appears and reacts.

::why
Most time is lost in three places: too many server calls, too much data, and too much rendering.

::diagram
```flow Order of improvement
Fewer server calls | wires with cache, one call instead of five
-> then
Less data | only needed fields, pages of rows
-> then
Less rendering | lwc:if for hidden parts, 50 rows and not 2,000
-> then
Less JavaScript | small libraries, loaded only when needed
```

::example
{{lwc pagedList:html,js}}

::output
```out
(the first 10 of 50 rows)
[Previous]  Page 1 of 5  [Next]
```

| Problem | Solution |
|---|---|
| Server call for each key | Debounce of 300 ms (topic 10.3) |
| Five components load the same record | `getRecord`: LDS makes one request |
| Independent calls one after the other | `await Promise.all([a(), b()])` |
| Invisible tab is rendered | `lwc:if`, so that the content is created only when it is open |
| Long list | Pages, or infinite loading in the datatable |
| Expensive getter | Calculate once when the data changes, and store the result |
| Large library | Load it with `loadScript` only when the user opens the part |
| All fields of a layout | `fields` instead of `layoutTypes` |

::vs
| Standard web | LWC |
|---|---|
| Bundlers, lazy routes | The platform loads components. You decide with `lwc:if` and dynamic components. |

::mistakes
| Mistake | Fix |
|---|---|
| Changing a reactive field in `renderedCallback` | It can cause an endless loop. Use a flag, or do the work elsewhere. |
| `JSON.parse(JSON.stringify(data))` of large data at each rendering | Copy only what you change |
| Measuring with Debug Mode | Debug Mode is slow. Turn it off for measuring. |

::revise
- Calls, data, rendering, JavaScript: in this order.
- Cache with wires, pages for lists, `lwc:if` for hidden parts.

::practice
1. A page has five tabs, and each one loads data at the start. What do you change?
2. Two Apex calls do not depend on each other. How do you call them?

## 13.5 Security

::what
**Lightning Web Security (LWS)** separates the components of different namespaces in the browser. Each namespace has its own protected area, called a **sandbox**. LWS is the standard in new orgs. The older technology is **Lightning Locker**.

::why
Many components from different companies can run on the same page. No component should read the data of another one.

::diagram
```nest Layers of security
Browser: CSP and Trusted URLs | which servers are allowed
  LWS sandbox for each namespace | your code cannot touch other namespaces
    Shadow DOM | hides the inner HTML of a component
      [row] Server: the real protection
        Apex user mode | object and field permissions
        with sharing | record access
```

::example
**1. Never build HTML from user text.** If an attacker can add a script to your page, this is called **XSS** (cross-site scripting).

```js Bad and good
// Bad: text from a user becomes HTML
this.refs.box.innerHTML = `<b>${this.comment}</b>`;

// Good: the template shows it as text, never as HTML
// <b>{comment}</b>
```

For formatted text from a rich text field, use `lightning-formatted-rich-text`. It removes dangerous tags.

**2. Never trust the browser.** Everybody can call an `@AuraEnabled` method with own values.

```apex Check on the server
@AuraEnabled
public static void approveDiscount(Id orderId, Decimal percent) {
    if (!FeatureManagement.checkPermission('Approve_Discount')) {
        throw new AuraHandledException('You cannot approve discounts.');
    }
    if (percent == null || percent < 0 || percent > 50) {
        throw new AuraHandledException('Use a value from 0 to 50.');
    }
    update as user new Order__c(Id = orderId, Discount__c = percent);
}
```

**3. Bind variables in SOQL.** `WHERE Name = :name` is safe. If you must build a query text, use `Database.queryWithBinds`.

**4. No secrets in JavaScript.** Use Named Credentials in Apex.

::output
```out
User without permission calls the method: "You cannot approve discounts."
```

| | Locker (old) | LWS |
|---|---|---|
| Method | Wraps objects | Own sandbox for each namespace |
| Import of components from other namespaces | No | Yes |
| Third-party libraries | Many problems | Fewer problems |
| Speed | Slower | Faster |

> [warn]
> **Change in Spring '27.** With LWS, `window.open()` for a page of the same origin in a new tab throws an error. Use `NavigationMixin`, or a normal link `<a href={url} target="_blank">`. Links with `data:` URLs are blocked too. For a download, use a `blob:` URL.

::vs
| Standard web | LWC |
|---|---|
| CORS, CSP and cookies are your work | Salesforce sets strict rules. You add Trusted URLs. |
| `document.querySelector` reaches everything | Only your own template |

::mistakes
| Mistake | Fix |
|---|---|
| `lwc:if={canEdit}` as the only protection | Check in Apex |
| `without sharing` "because of an error" | Find the reason. Give the correct access. |
| `eval()` or text as code | Not allowed. Find another solution. |
| Checking only the input field | Check the parameters in Apex again |

::revise
- Server = security, browser = comfort.
- No `innerHTML` with user data.
- User mode, `with sharing`, bind variables.

::practice
1. An admin hides a button. Is the action now secure?
2. What is XSS, and how does the LWC template protect you?

## 13.6 Accessibility

::what
**Accessibility** (short: a11y) means that everybody can use the page: also people who use only a keyboard, a screen reader or a strong zoom. The common standard is **WCAG**.

A **screen reader** is a program that reads the page aloud.

::why
In many countries it is required by law. It also makes the page better for all users and easier to test.

::example
{{lwc faqItem:html,js,css}}

{{src lwc/faqItem/__tests__/faqItem.test.js}}

`toBeAccessible()` comes from the package `@sa11y/jest`, which was made by Salesforce. It is set up in `jest.setup.js`.

::output
```out
Keyboard:       Tab reaches the question, Enter opens the answer, the focus is visible
Screen reader:  "How can I pay? button, collapsed"  ->  "expanded"
```

**Checklist**

| Check | How |
|---|---|
| Works without a mouse | Use Tab, Shift+Tab, Enter, Space, Esc |
| Real elements | `button` for actions, `a` for links, `h2` for titles |
| Every input has a label | `label` in base components. If it should not be visible: `variant="label-hidden"`. |
| Icons with a meaning | `alternative-text` |
| Color is not the only sign | Red text *and* a word such as "Error" |
| Contrast | At least 4.5 to 1 for normal text |
| Changes are announced | `role="alert"` or `aria-live="polite"` |
| Focus after an action | Move it to a useful place, for example to the first wrong field |

::vs
| Standard web | LWC |
|---|---|
| `aria-controls="id"` works in the page | The ID must be in the same template. LWC changes IDs so that they are unique. |

::mistakes
| Mistake | Fix |
|---|---|
| `<div onclick={...}>` | `<button>` |
| `outline: none` | Keep the outline, or design a better one |
| Drag and drop only | Offer a second way, as in the board of topic 14.5 |

::revise
- Keyboard, label, contrast, announcement.
- Base components already do much of this work.

::practice
1. Why is a `div` with `onclick` a problem?
2. A search shows "5 results". How does a user with a screen reader hear it?

## 13.7 Limits

::what
Limits protect the shared platform. Some are fixed limits, others are recommendations.

| Area | Limit or recommendation |
|---|---|
| Apex method called from LWC | Each call has its own governor limits |
| SOQL (synchronous) | 100 queries, 50,000 rows |
| DML | 150 statements, 10,000 rows |
| CPU time (synchronous) | 10 seconds |
| Heap | 10 MB synchronous, 25 MB asynchronous (since Winter '27) |
| GraphQL page | 10 records by default, up to 2,000 |
| `updateRecord` | One record for each call |
| `lightning-datatable` | Recommended up to about 1,000 rows and 5 columns |
| `lightning/toastContainer` | One for each page |
| LMS message | Only data. No functions. |
| Static resource | 5 MB for each file, 250 MB for each org |

::why
Know the limits before you choose a design. A page that works with 20 test records can fail with 20,000.

::example
```apex Safe reading of a large table
@AuraEnabled(cacheable=true)
public static List<Contact> getPage(Id lastId) {
    return [
        SELECT Id, Name FROM Contact
        WHERE Id > :lastId           // continue after the last row
        WITH USER_MODE
        ORDER BY Id
        LIMIT 50
    ];
}
```

This is better than `OFFSET`, because `OFFSET` has a maximum of 2,000 rows. For the first page, send the smallest possible ID: `000000000000000AAA`.

::output
```out
Page 1: 50 rows after the start. Page 2: 50 rows after the last ID.
```

::vs
On your own server, you can buy more memory. On Salesforce, you must design within the limits.

::mistakes
| Mistake | Fix |
|---|---|
| Test only with 10 records | Test with a realistic number |
| Apex call in a loop in JavaScript | One call with a list |

::revise
- Each Apex call: own limits.
- Lists: always `LIMIT` and pages.

::practice
1. A component calls three Apex methods. Do they share the 100 SOQL queries?
2. Why is `OFFSET` not good for large tables?

## 13.8 Best practices

::what
These rules come from the topics of all modules. Use them as a review list for your own code.

::why
Other developers will read and change your code. Clear rules make this easy.

::example
| Area | Rule |
|---|---|
| Structure | One component = one task. If a file has more than about 300 lines, split it. |
| Structure | A **container** component loads data. **Presentation** components only show data and send events. |
| Names | camelCase for folders and fields, `handle...` for handlers, `is...` or `has...` for Booleans |
| Data | Form component, then UI API, then GraphQL, then Apex |
| Data | Import fields from `@salesforce/schema` |
| Communication | Property down, event up. LMS only for separate components. |
| State | Do not store what you can calculate. Use a getter. |
| State | New object or array instead of a change |
| User interface | Always four states: loading, data, empty, error |
| User interface | Base components and SLDS hooks. No own copy of `lightning-button`. |
| Texts | Custom labels |
| Security | User mode, `with sharing`, permission check in Apex |
| Quality | ESLint, Jest for logic, test with keyboard |

**Anti-patterns** (solutions that look good but cause problems)

| Anti-pattern | Better |
|---|---|
| `setTimeout` to wait for rendering | `renderedCallback`, or `await Promise.resolve()` |
| `document.querySelector` | `this.refs` |
| `eval`, `innerHTML` | Template |
| `location.reload()` | Refresh functions (topic 10.5) |
| `composed: true` everywhere | Default event, or a state manager |
| One large component | Several small components |
| Query without `LIMIT` | `LIMIT` and pages |

::output
```out
npm run lint        finds many of these mistakes automatically
npm run test:unit   checks the logic
```

::vs
Most rules are the same for every web project. Special for LWC: LDS, governor limits, and the security model of Salesforce.

::mistakes
| Mistake | Fix |
|---|---|
| Rules only on paper | Run ESLint and tests before each deployment, best in a pipeline |

::revise
- Container and presentation components.
- Loading, data, empty, error.
- Lint and test before you deploy.

::practice
1. What is the difference between a container and a presentation component?
2. Which four states should each data component have?

## Answers for Module 13

**13.1**
1. In `finally`, because it runs after success and after an error.
2. Only your own `try` and `catch`. `errorCallback` does not get it.

**13.2**
1. In the Network tab, open the request and look at the response. Or set a breakpoint after the `await`.
2. LWC protects data with a proxy, a kind of cover around the object. Use `JSON.stringify` or custom formatters.

**13.3**
1. `expect(handler).toHaveBeenCalledTimes(1);`
2. The component waits 300 ms. With fake timers, the test does not really wait and is always exact.
3. No.

**13.4**
1. Put the content of each tab into its own component, and create it with `lwc:if` when the tab is opened. `lightning-tab` also renders its content only when the tab is active.
2. `const [a, b] = await Promise.all([getA(), getB()]);`

**13.5**
1. No. The Apex method can still be called. It needs its own check.
2. An attacker brings own script code into the page. The template shows values as text, so tags are not executed.

**13.6**
1. The keyboard cannot reach it, and a screen reader does not say that it is a button.
2. Put the text into an element with `aria-live="polite"` or `role="status"`.

**13.7**
1. No. Each call has its own limits.
2. It has a maximum of 2,000, and it becomes slower with larger numbers.

**13.8**
1. The container loads data and knows the server. The presentation component gets data by properties and sends events.
2. Loading, data, empty, error.

::cheat Module 13 cheat sheet

### Server call
```js
this.isLoading = true;
try { this.rows = await load(); }
catch (e) { this.error = e; }
finally { this.isLoading = false; }
```

### Debug
- Debug Mode for your user
- DevTools: custom formatters, breakpoints
- `JSON.stringify(data)` for proxies

### Jest
```js
import { createElement } from 'lwc';
import Cmp from 'c/cmp';

afterEach(() => {
  while (document.body.firstChild)
    document.body.removeChild(
      document.body.firstChild);
});

it('works', async () => {
  const el = createElement('c-cmp', { is: Cmp });
  document.body.appendChild(el);
  getRecord.emit(DATA);
  await Promise.resolve();
  expect(el.shadowRoot
    .querySelector('p').textContent).toBe('x');
});
```

### Performance
1. Fewer calls
2. Less data
3. Less rendering
4. Less JavaScript

### Security
- Check permissions in Apex
- `with sharing`, `WITH USER_MODE`, `as user`
- No `innerHTML` with user text
- No secrets in JavaScript

### Accessibility
- Keyboard, labels, contrast 4.5:1
- `alternative-text`, `role="alert"`
- `button` and not `div`
::endcheat
