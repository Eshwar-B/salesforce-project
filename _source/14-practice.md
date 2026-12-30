# Module 14: Practice

Reading is not enough. In this module you find errors, solve typical project tasks, prepare for interviews and build two complete applications.

## 14.1 Common mistakes: symptom, reason, fix

::what
This table collects the errors that developers meet most often. Start with what you see on the screen.

::example
**Template and rendering**

| You see | Reason | Fix |
|---|---|---|
| Deployment error: "Missing key" | No `key` in a loop | `key={item.id}` on the first element |
| `{item.name}` is empty | Wrong path, for example Apex data and UI API data mixed | Apex: `row.Name`. UI API: `row.fields.Name.value`. |
| Value changes in the code, but not on the screen | The object was changed inside | New object: `{ ...this.row, x: 1 }` |
| `lwc:if={count > 0}` is refused | Only simple expressions are allowed in this directive | Getter `hasItems` |
| Error LWC1055: "All attributes name should be all lowercase" | camelCase attribute in the template, `maxRows={x}` | `max-rows={x}` for the property `maxRows` |
| Text "undefined" on the page | Data is not loaded | `lwc:if={data}` around it |

**JavaScript**

| You see | Reason | Fix |
|---|---|---|
| "Cannot read properties of undefined" | The object before the dot does not exist yet | `?.` or `lwc:if` |
| `this` is undefined in a callback | `function () {}` was used | Arrow function |
| `[object Promise]` | `await` is missing | `await` |
| "Invalid mutation: ... is read-only" or "'set' on proxy" | Change of `@api` or wire data | Copy first |
| `5 + '5'` gives `55` | Value of an input is text | `Number(value)` |
| `[10, 9, 1].sort()` is wrong | It sorts as text | `.sort((a, b) => a - b)` |

**Data**

| You see | Reason | Fix |
|---|---|---|
| Wire never runs | A `$` parameter is `undefined` | Check `recordId`, use `null` for optional values |
| Old data after saving with Apex | The cache does not know the change | `refreshApex` or `notifyRecordUpdateAvailable` |
| Apex parameter is `null` | Different names | `{ accountId: this.recordId }` as in Apex |
| "Limit Exceeded" or "Too many DML statements" with `cacheable=true` | DML is not allowed there | Remove `cacheable=true`, call imperatively |
| "You do not have access to the Apex class" | Permission is missing | Permission set |

**Events and page**

| You see | Reason | Fix |
|---|---|---|
| Parent does not hear the event | Name has capital letters, or the listener has another name | `rowselect` and `onrowselect` |
| Error LWC1208: "Template expression doesn't allow CallExpression" | `onclick={handleClick()}` calls the function | Without brackets: `onclick={handleClick}`. Send values with `data-id`. |
| `event.target.dataset.id` is `undefined` | The click was on an icon inside the button | `event.currentTarget.dataset.id` |
| CSS has no effect on a base component | Shadow DOM | Styling hooks, `class` with SLDS utilities |
| Component is not in App Builder | XML | `isExposed`, target, deployment |

::deep
**How to use these tables**

1. Read the first error in the console, not the last one. Later errors are often only results of the first.
2. Compare it with the column "You see".
3. Check the reason with one small test, for example a `console.log`. Do not change three things at the same time.
4. After the fix, ask: "Where else did I write the same code?"

**The five errors that beginners make most often**

| Rank | Error | One sentence to remember |
|---|---|---|
| 1 | Object changed inside, screen does not change | New object, new screen |
| 2 | Wire without `$` or with an `undefined` parameter | `'$name'`, and give it a start value |
| 3 | `await` is forgotten | Every server call needs `await` and `try` |
| 4 | Event name with capital letters | Events are small letters only |
| 5 | Wrong path to a value | Apex: `row.Name`. UI API: `row.fields.Name.value`. |

::practice
Find the errors. Each piece of code has one or more.

**A**
```html
<template for:each={accounts} for:item="acc">
    <li onclick={handleClick(acc.Id)}>{acc.Name}</li>
</template>
```

**B**
```js
@wire(getContacts, { accountId: 'recordId' })
wiredContacts({ data, error }) {
    data.forEach((c) => { c.selected = false; });
    this.contacts = data;
}
```

**C**
```js
handleSave() {
    try {
        saveOrder({ order: this.order });
        this.showToast('Saved');
    } catch (error) {
        this.error = error;
    }
}
```

**D**
```js
this.dispatchEvent(new CustomEvent('rowSelected', { recordId: this.recordId }));
```

## 14.2 Real project scenarios

::what
These are typical tasks from projects. First think about your own solution for two minutes. Then read the suggestion.

::example
**1. "Show the open cases of the customer on the account page, and refresh when an agent closes one."**

`c-open-cases` on the Account record page. GraphQL or `getRelatedListRecords` for reading. `updateRecord` for closing, then `refresh()` from the wire. If agents work in several tabs, add a refresh handler.

**2. "Users must enter an order with 1 to 50 lines and save everything at once."**

Lines live as an array in the parent. Each line is a child component with property down and event up. Save with *one* Apex method: `saveOrder(Order__c order, List<Order_Line__c> lines)`. One transaction means that all lines are saved, or none.

**3. "The list has 40,000 records. The page is very slow."**

Never load everything. Filter on the server, load 50 rows, and load more with the last ID (topic 13.7). Fields in the filter should have an index.

**4. "Two components on the console page must show the same selected contact."**

They are separate, so use LMS. Decide if messages must reach other tabs (`APPLICATION_SCOPE`) or not.

**5. "A wizard with four steps. The user can go back without losing data."**

If admins must change the steps: Screen Flow with your LWCs. If not: a parent component keeps the data object and the step number, and shows the steps with `lwc:if` and `lwc:elseif`. The data lives in the parent, because `lwc:if` removes the hidden steps.

**6. "Show the weather at the customer's address."**

Apex callout with a Named Credential, because the API needs a key. A cacheable method allows `@wire`. Show an error text if the service is not available, and keep the rest of the page working.

**7. "The same address form is needed in Salesforce, in a flow and in the partner site."**

One presentation component without data access: properties in, events out. Three small containers use it, one for each place.

**8. "Managers may approve discounts, others may only see them."**

Custom permission. LWC imports it to show the button. Apex checks it again with `FeatureManagement.checkPermission`.

**9. "The import of 5,000 rows takes minutes. The user wants to see the progress."**

Apex starts a Batch or Queueable job and returns the job ID. The job publishes a platform event for each part. The component subscribes with `lightning/empApi` and shows a progress bar.

**10. "An old Aura page has 3,000 lines. New features are needed every month."**

Do not rewrite everything. Build each new part as LWC inside the Aura page. Replace the old parts one by one, starting with the leaves (topic 15.5).

::deep
**A method for every new task.** Take scenario 1 as an example.

1. **Repeat the task in one sentence.** "On the account page, agents see open cases and can close them."
2. **Ask about unclear points.** Which fields? How many cases are normal? May every agent close a case?
3. **Draw the parts.** One container, one card for each case, one error panel.
4. **Choose the data tool.** Read a filtered list: GraphQL. Close one record: `updateRecord`.
5. **Think about the four states.** Loading, data, "No open cases", error.
6. **Think about the refresh.** After closing: `refresh()`. Another agent closes a case: at the next refresh of the page, or with a platform event if it must be immediate.
7. **Think about security.** GraphQL checks the permissions of the user. If only some agents may close cases, add a custom permission, and check it in a validation rule or in Apex.
8. **Estimate and build in small steps.** First show the list. Then close. Then the refresh.

Use these eight points in interviews too. They show how you think, and this is more important than the perfect solution.

::practice
1. A customer wants a file upload that saves files at a new case, but the case does not exist yet. What do you suggest?
2. A list must update when *another user* changes a record. Which technology helps?

## 14.3 Interview questions

::what
The questions are ordered by level. Say your answer aloud before you open it. A good answer has three parts: definition, reason, example from your work.

::example
**Basic**

<details><summary>1. What is LWC, and why did Salesforce create it?</summary><p>LWC is a framework for user interface components, based on web standards such as custom elements, templates, shadow DOM and modules. Browsers now support these natively, so less framework code is needed than in Aura. It is faster, and general JavaScript knowledge can be used.</p></details>

<details><summary>2. Which files does a component have?</summary><p>An HTML template, a JavaScript class, an XML configuration file, and optionally CSS, SVG for the icon and a folder with tests.</p></details>

<details><summary>3. Explain @api, @wire and @track.</summary><p>@api makes a property or method public. @wire connects an adapter or an Apex method and delivers data and errors. @track observes changes inside an object or array. Normal fields are reactive without a decorator, so @track is rarely needed.</p></details>

<details><summary>4. What is reactivity?</summary><p>If a field that is used in the template gets a new value, the component renders again. For objects and arrays, a new reference is needed, or @track.</p></details>

<details><summary>5. Name the lifecycle hooks in order.</summary><p>constructor, connectedCallback, render, renderedCallback, disconnectedCallback, and errorCallback for errors of descendants. For parent and child: parent connected, child connected, child rendered, parent rendered.</p></details>

<details><summary>6. connectedCallback or renderedCallback?</summary><p>connectedCallback runs when the component is added to the page, normally once: load data, subscribe. The template does not exist yet. renderedCallback runs after every rendering: work with the DOM, always with a flag if it should happen once.</p></details>

<details><summary>7. How do components communicate?</summary><p>Parent to child: property or public method. Child to parent: custom event. Separate components: Lightning Message Service. Many readers in one tree: state manager.</p></details>

<details><summary>8. Why does a list need a key?</summary><p>LWC uses it to find out which rows are new, changed or removed. It must be unique and stable, so the index is not allowed.</p></details>

<details><summary>9. What is shadow DOM?</summary><p>The inner HTML of a component is separated from the page. CSS and querySelector from outside do not reach it. LWC uses synthetic shadow by default in Lightning Experience.</p></details>

<details><summary>10. lwc:if or if:true?</summary><p>lwc:if with lwc:elseif and lwc:else is the current way. if:true and if:false are the old directives, are no longer recommended, and may be removed in the future.</p></details>

<details><summary>11. How do you get the ID of the current record?</summary><p>With @api recordId on a record page. objectApiName works in the same way.</p></details>

<details><summary>12. let, const or var?</summary><p>const by default, let if the value is assigned again, var never, because it ignores blocks.</p></details>

<details><summary>13. == or ===?</summary><p>=== compares value and type. == changes types first, which causes surprises such as 0 == ''.</p></details>

**Intermediate**

<details><summary>14. Wire or imperative Apex?</summary><p>Wire for reading data at the start and when parameters change; the method must be cacheable. Imperative for changes, for actions of the user, and when I need control over the time.</p></details>

<details><summary>15. Why does the wire not run?</summary><p>Most often a reactive parameter is undefined. Other reasons: the $ is missing, or the Apex method is not cacheable.</p></details>

<details><summary>16. How do you refresh data?</summary><p>LDS functions update the cache automatically. For wired Apex: refreshApex with the complete wire result. If Apex changed a record that LDS shows: notifyRecordUpdateAvailable. For the standard page: RefreshEvent. For GraphQL: the refresh function of the wire result.</p></details>

<details><summary>17. What is Lightning Data Service?</summary><p>The data layer of Lightning with a shared cache. It checks permissions and keeps components consistent. Record forms, getRecord, createRecord and the GraphQL adapter use it.</p></details>

<details><summary>18. bubbles and composed?</summary><p>bubbles lets the event move up in the DOM. composed lets it cross shadow borders. Both are false by default. I start with the default, because it gives a clear contract.</p></details>

<details><summary>19. event.target or event.currentTarget?</summary><p>target is the element where the event started. currentTarget is the element with the listener. For data attributes on a button with an icon, currentTarget is safe.</p></details>

<details><summary>20. How do you call a child method?</summary><p>The child has a method with @api. The parent gets the element with lwc:ref and calls this.refs.child.method().</p></details>

<details><summary>21. Can a child change an @api property?</summary><p>It should not. Objects from the parent are read-only. The child sends an event, and the parent changes the data.</p></details>

<details><summary>22. What are slots?</summary><p>Places in the child template where the parent puts its own markup. There is one default slot and any number of named slots.</p></details>

<details><summary>23. How do you share code between components?</summary><p>With a module component that has only a JavaScript file and exports functions: import { x } from 'c/utils'.</p></details>

<details><summary>24. How do you use a third-party library?</summary><p>Upload it as a static resource, load it with loadScript in renderedCallback with a flag, and give it an element with lwc:dom="manual". It must be IIFE or UMD.</p></details>

<details><summary>25. How do you style a base component?</summary><p>With variants, SLDS utility classes on the component, and styling hooks. Normal CSS selectors do not reach its shadow DOM.</p></details>

<details><summary>26. How do you make a modal?</summary><p>A component that extends LightningModal. The parent opens it with open() and waits for the result of the promise.</p></details>

<details><summary>27. How do you validate a form?</summary><p>Collect the inputs, call reportValidity() on each one, use setCustomValidity for own rules, and check again on the server.</p></details>

<details><summary>28. What is a promise? What does async/await do?</summary><p>A promise is an object for a result that comes later. await waits for it inside an async function without blocking the browser. Errors are handled with try and catch.</p></details>

<details><summary>29. How do you load two things in parallel?</summary><p>await Promise.all([a(), b()]). It fails when one of them fails. Promise.allSettled gives all results.</p></details>

<details><summary>30. Explain the spread operator.</summary><p>It copies the content of an array or object into a new one: [...rows, newRow] or { ...row, name: 'x' }. In LWC it creates the new reference that starts a rendering. The copy is shallow.</p></details>

**Advanced**

<details><summary>31. LWS or Locker?</summary><p>Both separate namespaces. Locker wraps objects in secure versions. LWS runs each namespace in its own sandbox. It is faster, supports more libraries and allows imports from other namespaces.</p></details>

<details><summary>32. How do you secure an @AuraEnabled method?</summary><p>with sharing, user mode for SOQL and DML, a check of the parameters and of custom permissions, bind variables, and clear error texts. From API 67.0, user mode and with sharing are the default.</p></details>

<details><summary>33. How do you improve a slow page?</summary><p>I measure first. Then: fewer server calls with a shared cache, fewer fields and rows, content created only when visible, no work in renderedCallback, small libraries.</p></details>

<details><summary>34. What does errorCallback catch?</summary><p>Errors of descendants in lifecycle hooks, in rendering and in handlers of the template. It does not catch errors after an await, in timers, or in handlers added with addEventListener.</p></details>

<details><summary>35. When do you use GraphQL?</summary><p>For several objects or nested records in one request, with filters and exact fields, without Apex. Mutations are possible with executeMutation. For one record, getRecord is simpler.</p></details>

<details><summary>36. What is a state manager?</summary><p>A module made with defineState that contains atoms, computed values and actions. A provider component creates it, and components below read it with fromContext. It is generally available since Summer '26.</p></details>

<details><summary>37. Light DOM: when and why?</summary><p>When styles or libraries must reach the inside, mostly in sites. The component loses its protection, so it is not for sensitive data.</p></details>

<details><summary>38. How do you create components dynamically?</summary><p>With &lt;lwc:component lwc:is={constructor}&gt; and import(). It needs the capability lightning__dynamicComponent and LWS. It is useful if the component is known only at runtime.</p></details>

<details><summary>39. How do you test a wire?</summary><p>In Jest, the adapter is a test adapter. I emit data or an error, wait for the rendering, and check the DOM.</p></details>

<details><summary>40. How does an LWC work in a flow?</summary><p>Target lightning__FlowScreen, properties in the XML, FlowAttributeChangeEvent to send values, and validate() for errors. For actions without a screen: lightning__FlowAction with invoke().</p></details>

<details><summary>41. How do you handle an answer that arrives too late?</summary><p>I give each request a number and ignore answers that do not belong to the last one. In addition, I use a debounce.</p></details>

<details><summary>42. Can LWC contain Aura?</summary><p>No, only the reverse. Separate components communicate with LMS.</p></details>

<details><summary>43. How do you save many records from a datatable?</summary><p>I send the draft values to one Apex method that updates a list in one transaction. Then I clear the draft values and refresh. One updateRecord for each row is good only for a few rows.</p></details>

<details><summary>44. How do you make a component accessible?</summary><p>Real buttons and labels, keyboard operation, visible focus, enough contrast, aria-live for changes, and a check with the keyboard, a screen reader and automatic tests.</p></details>

<details><summary>45. What happens if two components on a page use getRecord for the same record?</summary><p>LDS joins the requests and uses one cache entry. If one component updates the record, the other one also gets the new value.</p></details>

::practice
Prepare three stories from your own projects:

1. A difficult error: how did you find it?
2. A design decision: which solutions did you compare?
3. A slow page: what did you measure and change?

## 14.4 Mini project 1: Contact Manager

::what
A component on the Account page: search, create, edit and delete contacts. It uses nearly everything from modules 7 to 11.

::diagram
```nest Components
c-contact-manager (container) | wire, search, refresh, delete
  c-error-panel
  c-contact-card (one for each contact) | events editcontact, deletecontact
  c-contact-form-modal | record edit form, returns the ID
  [row] Server
    ContactController.getContacts
    ContactController.deleteContact
```

::example
**Task list.** Try it yourself first, in this order:

1. Show the names of the contacts with `@wire`.
2. Add the states loading, error and empty.
3. Move one contact to its own component `c-contact-card`.
4. Add the search on the loaded list.
5. Add the modal for "New", then for "Edit".
6. Add "Delete" with a question.
7. Refresh after each change.
8. Write tests.

**Solution**

{{lwc contactManager}}
{{lwc contactCard:html,js}}
{{lwc contactFormModal:html,js}}

The Apex class `ContactController` is in topic 11.4.

**Tests**

{{src lwc/contactManager/__tests__/contactManager.test.js}}

::output
```out
Contacts (2)                                   [New]
Search in this list [            ]
+---------------------+  +---------------------+
| Asha Rao            |  | Ravi Kumar          |
| asha@example.com    |  | 555-0101            |
| [edit] [delete]     |  | [edit] [delete]     |
+---------------------+  +---------------------+
```

::walk
**Why these components?** `contactManager` is the only one that talks to the server for the list. `contactCard` only shows one contact and sends events. `contactFormModal` edits one record. Each one can be tested alone.

**Task 1 and 2: load and show the states**

- The wire function stores the complete result for `refreshApex`, then the data or the error.
- `isLoading` is calculated: no data and no error means loading. There is no extra field that you could forget to reset.
- `isEmpty` uses `Boolean(this.contacts)`. So the text "No contacts found" does not appear while loading.

**Task 3: the card**

- `contact` is one public object. The card needs no knowledge about the list.
- `send(eventName)` is a small helper method, because both events have the same `detail`.
- The icon buttons have texts such as "Edit Asha Rao". A screen reader user hears which contact belongs to the button.

**Task 4: the search**

1. `visibleContacts` takes the loaded contacts, or an empty array.
2. For each contact it makes a small list: name, email, phone.
3. `some(...)` is true if at least one of the three values contains the text.
4. `value?.toLowerCase()` is safe for an empty email.
5. An empty search text is contained in every text, so all contacts with a name are visible.

**Task 5: the modal**

1. "New" and "Edit" both call `openForm`. "New" gives no ID.
2. `ContactFormModal.open(...)` waits for the user.
3. In the modal, `handleSubmit` adds the `AccountId`, but only for a new contact.
4. After saving, the modal closes with the ID of the record. After Cancel it closes without a value.
5. The manager refreshes only if there is an ID.

**Task 6 and 7: delete and refresh.** `handleDelete` asks first. `finish` shows the toast and refreshes. New, edit and delete use the same method, so the behavior is always the same.

**The tests.** The `beforeEach` part creates the component and emits two contacts. Each test then checks one behavior: the number of cards, the search, the refresh after Save and not after Cancel, and the question before deleting.

::practice
Extend the project:

1. Sort the cards by name or email.
2. Show a photo or the initials with `lightning-avatar`.
3. Publish the selected contact with LMS, and show its details in a second component.

## 14.5 Mini project 2: Opportunity Board

::what
A board with one column for each stage. The user moves an opportunity by drag and drop, or with a list on the card. It works without Apex.

::diagram
```seq Moving a card
actors: Card, Column, Board, Salesforce
Card -> Column: user drops the card
Column -> Board: event cardmove with ID and stage
Board -> Board: shows the card in the new column at once
Board -> Salesforce: updateRecord
Salesforce --> Board: error: card goes back, message is shown
note: Showing the result before the server answers is called an optimistic update.
```

::example
**Task list**

1. Load the stages with `getPicklistValues`.
2. Load the open opportunities with GraphQL.
3. Build the columns in a getter.
4. Show columns and cards.
5. Add the list for the stage on the card, and the event.
6. Save with `updateRecord`, and handle the error.
7. Add drag and drop.

**Solution**

{{lwc opportunityBoard}}
{{lwc boardColumn:html,js,css}}
{{lwc boardCard:html,js,css}}

**Tests**

{{src lwc/opportunityBoard/__tests__/opportunityBoard.test.js}}

::output
```out
Prospecting (2)        Proposal (1)          Negotiation (0)
150,000                80,000                0
+------------------+   +------------------+
| Acme: 50 routers |   | Globex: network  |
| $100,000         |   | $80,000          |
| [Prospecting v]  |   | [Proposal v]     |
+------------------+   +------------------+
```

How drag and drop works: `draggable="true"` makes the card movable. `dragstart` stores the ID in `event.dataTransfer`. The column must call `preventDefault()` in `dragover`, and it reads the ID in `drop`.

When you move a card to a closed stage, it disappears after the refresh, because the query reads only open opportunities.

::walk
**The data.** The component combines three sources:

| Source | Delivers |
|---|---|
| `getObjectInfo` and `getPicklistValues` | The stages in the correct order |
| GraphQL | The open opportunities |
| `updateRecord` | Saves a new stage |

The two reading sources arrive in any order. This is not a problem, because `columns` is a getter. It gives an empty list until the stages are there, and is calculated again when something new arrives.

**The getter `columns`**

1. `map` goes through the stages. Each stage becomes one column.
2. `filter` finds the cards of this stage.
3. `reduce` adds the amounts.
4. `{ ...stage, cards, total }` puts everything into one object for the child.

**Moving a card, in the code**

1. `handleCardMove` gets the ID and the new stage. If the card is dropped in its old column, nothing happens.
2. `oldStage` is stored for the case of an error.
3. `setStage` changes the local list. The card moves at once, and the user does not wait.
4. `updateRecord` saves.
5. If it fails, `setStage` with `oldStage` moves the card back, and the error is shown.
6. If it works, `refresh()` loads the list again.

**Drag and drop is only a second input method.** The card and the column both send the same event `cardmove`. The board does not know if the user used the mouse or the list. This is good design: one way for the data, several ways for the user.

**The events go up in two steps.** `boardCard` sends `cardmove` to `boardColumn`, and the column sends its own `cardmove` to the board. The events do not bubble. Each component has a clear contract with its direct parent.

**The tests.** The third test is the most important one. It lets `updateRecord` fail with `mockRejectedValueOnce`, and checks that the card is back in the first column and that the error panel is visible. In a real org, this case is difficult to produce by hand.

::practice
Extend the project:

1. Ask for a reason with `LightningPrompt` when a card is moved to "Closed Lost".
2. Add a filter for "My opportunities".
3. Announce each move in an `aria-live` area for screen readers.

## 14.6 Three more projects

::what
Build these without a solution. The table tells you which topics you train.

::example
| Project | What it does | You train |
|---|---|---|
| **Case console helper** | One component lists cases. A second component, separate on the page, shows the details of the selected case. A utility bar item keeps notes. | LMS, console API, `getRecord`, utility bar |
| **Survey in a flow** | A screen flow asks three questions. The questions and types come from custom metadata. Answers go back to the flow. | Flow screen, `validate()`, dynamic lists, Apex |
| **Order entry** | Products are searched and put in a cart. The cart shows the sum. All lines are saved together. | Record picker, state manager, one Apex transaction, Jest |

**Definition of done** for each project:

- Four states: loading, data, empty, error
- Works with the keyboard
- No fixed texts: labels
- Apex with user mode and tests
- At least three Jest tests
- ESLint without errors

::output
```out
npm run lint        0 problems
npm run test:unit   all tests passed
```

::deep
**Project 1: Case console helper**

| Part | Task |
|---|---|
| `c-case-list` | Lists the open cases of the current user with GraphQL. Publishes the chosen case with LMS. |
| `c-case-details` | Subscribes. Reads the case with `getRecord`. Shows "Choose a case" at the start. |
| `c-case-notes` | Utility bar item. Keeps one note for each case ID in an object. |

Build order: message channel, list with fixed data, details, real data, notes. Difficult point: after opening the details later, there is no old message. Show a helpful empty state.

**Project 2: Survey in a flow**

| Part | Task |
|---|---|
| Custom metadata type `Survey_Question__mdt` | Fields: text, type (text, number, choice), required, order |
| Apex `SurveyController.getQuestions` | Cacheable. Returns the questions in order. |
| `c-survey` | Shows the correct input for each question. Collects the answers in one object. |

Build order: component with three fixed questions, the event to the flow, `validate()`, then Apex and metadata. Difficult point: `lwc:if` needs Booleans. Add `isText`, `isNumber` and `isChoice` to each question with `map`.

**Project 3: Order entry**

| Part | Task |
|---|---|
| `c-order-state` | State manager with the lines, the total, and the actions add, change and remove |
| `c-product-search` | Record picker or debounced search. Adds a product. |
| `c-order-lines` | Shows the lines with `c-quantity-picker` |
| `c-order-total` | Shows the total and the Save button |
| Apex `OrderController.saveOrder` | Saves the order and all lines in one transaction |

Build order: state manager with Jest tests, lines, total, search, Apex. Difficult point: the same product is added twice. Decide if the quantity grows or if there is a second line, and write a test for your decision.

::practice
1. Which of the three projects needs a state manager, and why?

## Answers for Module 14

**14.1**

**A.** `key` is missing. A handler cannot have parameters like this. Correct:

```html
<template for:each={accounts} for:item="acc">
    <li key={acc.Id}>
        <button data-id={acc.Id} onclick={handleClick}>{acc.Name}</button>
    </li>
</template>
```

In the handler: `event.currentTarget.dataset.id`. A `button` is also better than a `li` for the keyboard.

**B.** The `$` is missing. `data` is undefined at the first call. Wire data is read-only. `error` is ignored. Correct:

```js
@wire(getContacts, { accountId: '$recordId' })
wiredContacts({ data, error }) {
    if (data) {
        this.contacts = data.map((c) => ({ ...c, selected: false }));
        this.error = undefined;
    } else if (error) {
        this.error = error;
    }
}
```

**C.** `async` and `await` are missing. The toast appears before the order is saved, and errors are not caught.

**D.** The name has a capital letter, and the data is not in `detail`. Correct: `new CustomEvent('rowselected', { detail: { recordId: this.recordId } })`

**14.2**
1. Create the case first, for example with a status "Draft", and show the upload with its `record-id` after that. For guest users in a site, `lightning-file-upload` has the attributes `file-field-name` and `file-field-value`: they mark each file, and Apex connects the files with the record later.
2. Platform events or Change Data Capture, received with `lightning/empApi`.

**14.6**
1. Order entry. The search, the cart and the sum are in one tree and read the same data.

::cheat Module 14 cheat sheet

### First questions for every task
1. Where is the component placed?
2. Who owns the data?
3. Which data tool: form, UI API, GraphQL, Apex?
4. How do the parts communicate?
5. What happens for: loading, empty, error, no access?

### Fast diagnosis
| Symptom | Look at |
|---|---|
| Nothing visible | Console, `isExposed`, `lwc:if` |
| Wire is silent | `$`, undefined parameter |
| Old data | `refreshApex`, `notifyRecordUpdateAvailable` |
| Event not heard | Small letters, `on` + name |
| No rendering | New object or array |
| Read-only error | Copy first |

### Project structure
- Container: data and logic
- Presentation: properties and events
- Module: shared functions

### Interview answer
Definition → reason → own example
::endcheat
