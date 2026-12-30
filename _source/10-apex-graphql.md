# Module 10: Data with Apex and GraphQL

You know Apex well, so this module concentrates on the connection between Apex and LWC, on errors, and on fresh data.

## 10.1 Apex methods for LWC

::what
An Apex method is available to LWC when it is `public static` (or `global static`) and has the annotation `@AuraEnabled`. LWC imports it as a JavaScript function that returns a promise.

::why
Use Apex for complex queries, several records in one transaction, callouts and logic that must not run in the browser.

| Annotation | Use | Rules |
|---|---|---|
| `@AuraEnabled(cacheable=true)` | Reading, for `@wire` or imperative | No DML. Results are cached in the browser. |
| `@AuraEnabled` | Changing data | Only imperative |
| `@AuraEnabled(continuation=true)` | Long callouts | Returns a `Continuation`. Import from `@salesforce/apexContinuation`. |

::diagram
```seq From a click to Apex and back
actors: LWC, Apex, Database
LWC -> Apex: rateAccount({ accountId, rating })
Apex -> Database: update as user
Database --> Apex: ok, or a DmlException
Apex --> LWC: record as JSON, or an error
note: Names of the parameters in JavaScript and Apex must be the same.
```

::example
{{src classes/AccountController.cls}}
{{src classes/AccountControllerTest.cls}}

::output
```out
getAccounts()                                -> list of accounts, or an empty list
searchAccounts({ searchKey: 'glob' })        -> [ Globex ]
rateAccount({ accountId: '001...', rating: 'Hot' }) -> updated account
```

**What changed in API 67.0.** For Apex classes with API version 67.0 or later:

| Subject | Before 67.0 | 67.0 or later |
|---|---|---|
| Class without a sharing keyword | Without sharing in many cases | `with sharing` |
| SOQL and DML without an access mode | System mode | **User mode**: object and field permissions are checked |
| `WITH SECURITY_ENFORCED` | Works | Does not compile. Use `WITH USER_MODE`. |

Still write `with sharing`, `WITH USER_MODE` and `as user`. Then every reader can see your intention.

**Data types**

| Apex | JavaScript |
|---|---|
| `Integer`, `Decimal` | number |
| `Date`, `Datetime` | text |
| `List<T>` | array |
| `Map<String, T>` | object |
| sObject | object with the field names, for example `account.Name` |
| Own class (wrapper) | object. Each field needs `@AuraEnabled`. |

::walk
**The way of one call**

1. JavaScript calls `searchAccounts({ searchKey: 'glob' })`.
2. The browser sends a request with the class, the method and the parameters.
3. Salesforce finds the Apex parameter with the *same name*: `String searchKey`. If the name is different, the parameter is `null`, and there is no error.
4. The method runs. Its result is changed to JSON, a text format for data.
5. In the browser, the promise gives you normal JavaScript objects.

**`getAccounts`**

- `cacheable=true` allows `@wire`, and the browser may use a stored answer.
- `LIMIT :MAX_ROWS` protects the page. An org can have a million accounts.
- `WITH USER_MODE` checks object permissions, field permissions and sharing for the current user.

**`searchAccounts`**

- `String.isBlank` finds `null`, an empty text and spaces. An empty search returns an empty list and not all accounts.
- `:pattern` is a bind variable. The text of the user is only data. It can never become a part of the query.

**`rateAccount`**

- First it checks the input. `AuraHandledException` sends a readable text to the browser.
- `new Account(Id = accountId, Rating = rating)` contains only the changed field. No query is needed.
- `update as user record` saves with the rights of the user.
- `e.getDmlMessage(0)` is the message of the first failed record, for example the text of a validation rule.

**The test class**

- `@TestSetup` creates two accounts. Every test method starts with the same data.
- `searchesByPartOfTheName` checks two cases: one match, and an empty search text.
- `refusesMissingInput` expects an exception. If no exception comes, `Assert.fail` makes the test fail.
- In an Apex test, `getMessage()` of an `AuraHandledException` gives only "Script-thrown exception", unless the code also calls `setMessage`. So the test checks only that the exception exists.

::vs
| Standard web | LWC |
|---|---|
| REST endpoint + `fetch` | `import method from '@salesforce/apex/Class.method'` |
| You handle login and tokens | Salesforce uses the session of the user |

::mistakes
| Mistake | Fix |
|---|---|
| Parameter arrives as `null` | Names must match exactly: Apex `searchKey`, JavaScript `{ searchKey: value }` |
| Method cannot be found | It must be `static`, `public` and `@AuraEnabled` |
| Two methods with the same name | Do not overload `@AuraEnabled` methods |
| Empty wrapper object in JavaScript | Add `@AuraEnabled` to its fields |
| User gets "no access" to the class | Give access to the Apex class with a permission set |

::revise
- `@AuraEnabled(cacheable=true)` to read, `@AuraEnabled` to change.
- Parameters by name.
- API 67.0: user mode and `with sharing` by default.

::practice
1. Why can a method with `insert` not be `cacheable=true`?
2. The Apex parameter is `accId`. How do you call the method from LWC?

## 10.2 Wired Apex

::what
You use an Apex method like a wire adapter: `@wire(getAccounts) accounts;`. The method must be `cacheable=true`.

::why
Use it for data that should load automatically and again when a parameter changes.

::example
{{lwc accountListWired}}

::output
```out
Acme     [Mark as hot]
Globex   [Mark as hot]
[Refresh]
Empty org: No accounts found.
```

With parameters:

```js
@wire(searchAccounts, { searchKey: '$searchKey' })
accounts;
```

::walk
**Why does the wired function store the complete result?**

```js Two ways to receive the result
wiredAccounts({ data, error }) { ... }   // short, but refreshApex is not possible
wiredAccounts(result) { ... }            // result can be stored for refreshApex
```

`refreshApex` needs the object that the wire delivered. If you take only `data` out of it, the connection to the wire is lost.

**Three getters for three states**

| State | `accounts` | `hasAccounts` | `isEmpty` |
|---|---|---|---|
| Loading | `undefined` | `false` | `false` |
| Empty list | `[]` | `false` | `true` |
| Data | `[...]` | `true` | `false` |

`this.accounts?.length > 0` is safe while loading. `undefined > 0` is `false`.

**A click on "Mark as hot"**

1. `event.currentTarget.dataset.id` gives the ID of the account in this row.
2. `await rateAccount(...)` changes the record on the server. The names `accountId` and `rating` are the names of the Apex parameters.
3. The list in the browser does not know about the change. The answer of `getAccounts` is still in the cache.
4. `await refreshApex(this.wiredResult)` asks the server again.
5. The new data arrives through the wire, and the list renders.
6. If step 2 fails, the code jumps to `catch`. The list is not refreshed, and the user sees the reason.

**Try it:** this list shows only the name, so you see no difference after the click. Add `Rating` to the query in `getAccounts`, and show `{account.Rating}` in the template. Then remove the line with `refreshApex` and compare.

::vs
| Wire with UI API | Wire with Apex |
|---|---|
| `account.data.fields.Name.value` | `accounts.data[0].Name` |
| Cache is updated after `updateRecord` | Apex results are not updated automatically. Use `refreshApex`. |

::mistakes
| Mistake | Fix |
|---|---|
| Wire to a method without `cacheable=true` | Add it, or call the method imperatively |
| `refreshApex(this.accounts)` with only the data | Give the *complete* wire result: `refreshApex(this.wiredResult)` |
| Old data after a change | Call `refreshApex` after the save |

::revise
- Wired Apex needs `cacheable=true`.
- Store the complete result for `refreshApex`.

::practice
1. What do you store in the wired function to refresh later?
2. When does a wired Apex method run again by itself?

## 10.3 Imperative Apex

::what
**Imperative** means that you call the method yourself, at the moment you choose: `await searchAccounts({ searchKey })`.

::why
| Use wire | Use imperative |
|---|---|
| Load at the start | After a click or typing |
| Reactive parameters | Change data (DML) |
| Only reading | You need control over order and time |

::example
{{lwc accountSearch}}

This search has three details that you find in professional code:

1. **Debounce**: the server is called 300 ms after the last key.
2. **Request number**: if a slow, old answer arrives late, it is ignored.
3. **finally**: the spinner always stops.

::output
```out
Type "ac":   Acme, Aethna Home Products ...
Type "zzz":  No match for "zzz".
Server error: the text of the error in red
```

::walk
**What happens when the user types "acme" quickly**

| Time | Event | Server call |
|---|---|---|
| 0 ms | "a": timer 1 starts | |
| 90 ms | "ac": timer 1 is deleted, timer 2 starts | |
| 180 ms | "acm": timer 2 is deleted, timer 3 starts | |
| 270 ms | "acme": timer 3 is deleted, timer 4 starts | |
| 570 ms | Timer 4 ends, `search()` runs | One call for "acme" |

Without the debounce, there would be three calls: for "ac", "acm" and "acme".

**Why the request number is needed.** Answers do not always arrive in the order of the requests:

1. The user searches "old". `requestNumber` is 1. The server is slow.
2. The user searches "new". `requestNumber` is 2. The answer comes quickly and is shown.
3. Now the answer for "old" arrives. In this call, `currentRequest` is 1, but `requestNumber` is 2.
4. The numbers are different, so the old answer is ignored.

Without this check, the screen would show the results of "old" while the input contains "new". This error is called a **race condition**.

**The states**

- `isLoading` controls the spinner.
- `hasSearched` avoids the text "No match" before the first search.
- `isEmpty` combines four conditions: searched, not loading, no error, and no rows.

**`disconnectedCallback`** deletes the timer. If the user leaves the page during the 300 ms, no search starts.

**The comment `eslint-disable-next-line`** turns off one rule for one line. The rule forbids `setTimeout`, because it is often used to hide timing problems. For a debounce it is correct.

::vs
| Standard web | LWC |
|---|---|
| `const r = await fetch(url); const d = await r.json();` | `const d = await searchAccounts({ searchKey });` |

::mistakes
| Mistake | Fix |
|---|---|
| `searchAccounts(this.searchKey)` | Always one object: `{ searchKey: this.searchKey }` |
| Call in a getter or in `renderedCallback` | It runs again and again. Call it in a handler or in `connectedCallback`. |
| No error handling | `try`, `catch`, `finally` |

::revise
- One object as argument.
- `await` + `try` + `catch` + `finally`.
- Protect against old answers.

::practice
1. Why does the search use a request number?
2. Load data imperatively at the start. Which hook do you use?

## 10.4 Error handling

::what
Errors arrive in different formats. A helper function changes all of them to a list of texts. Its usual name is `reduceErrors`.

| Source | Where the text is |
|---|---|
| Apex `AuraHandledException` | `error.body.message` |
| Reading with UI API | `error.body` can be an array or an object with `message` |
| Saving with UI API | `error.body.output.errors` and `error.body.output.fieldErrors` |
| GraphQL | `errors` in the result, each with `message` |
| JavaScript | `error.message` |

::why
The user must read a useful sentence, not `[object Object]`. With one helper and one error component, every screen behaves in the same way.

::example
{{lwc ldsUtils:js}}
{{lwc errorPanel:html,js}}

Use:

```html
<c-error-panel lwc:if={error} errors={error}></c-error-panel>
```

::output
```out
Account and rating are required.
```

**In Apex**

```apex Good and bad
// Bad: the user sees "Script-thrown exception" or a technical text
throw new IllegalArgumentException('x');

// Good: the text arrives in error.body.message
throw new AuraHandledException('Account and rating are required.');
```

::walk
**`reduceErrors`, step by step**

1. `Array.isArray(errors) ? errors : [errors]` makes an array in every case. GraphQL sends an array, Apex sends one object.
2. `.filter(Boolean)` removes `undefined` and `null`.
3. `.flatMap(...)` returns a list of texts for each error and joins all lists to one.
4. Inside, the function looks at the format of the error. The first format that fits is used.
5. `new Set(messages)` removes texts that appear twice. `[...set]` makes an array again.

**What goes in, what comes out**

| Error | Result |
|---|---|
| `{ body: { message: 'Account is locked' } }` from Apex | `['Account is locked']` |
| `{ body: { output: { errors: [], fieldErrors: { Phone: [{ message: 'Wrong format' }] } } } }` from `updateRecord` | `['Wrong format']` |
| `[{ message: 'Unknown field' }]` from GraphQL | `['Unknown field']` |
| `new TypeError('x is not a function')` from JavaScript | `['x is not a function']` |
| `undefined` | `[]` |

**`Object.values(fieldErrors).flat()`** needs an explanation. `fieldErrors` is an object: each field has its own list of errors. `Object.values` takes the lists without the field names. `flat` joins them to one list.

**`errorPanel`** has one public property and one getter. It accepts every error format, because `reduceErrors` does the work. `role="alert"` tells a screen reader to read the text at once.

Use both in every component that talks to the server. Then you never write this logic again.

::java
`reduceErrors` does the same job as a utility class that changes a `DmlException` into a readable text.

::vs
| Standard web | LWC |
|---|---|
| `fetch` does not fail for status 500 | Apex and LDS promises are rejected, so `catch` runs |

::mistakes
| Mistake | Fix |
|---|---|
| `error.message` for an Apex error | It is `error.body.message` |
| Showing a technical exception with class names | Catch it in Apex, log it, and send a clear text |
| Only `console.error` | The user sees nothing. Show the error on the screen. |

::revise
- One helper `reduceErrors`, one component `c-error-panel`.
- `AuraHandledException` for texts to the user.

::practice
1. Where do you find the error text of a validation rule after `updateRecord`?
2. Why is `AuraHandledException` better than other exceptions here?

## 10.5 Caching and refreshing

::what
The browser keeps data in a cache. This is fast, but data can be old. To **refresh** means to load it again.

::why
| Situation | Do this |
|---|---|
| You changed a record with `updateRecord` or a record form | Nothing. LDS updates its cache. |
| Apex changed a record, and LDS shows it | `await notifyRecordUpdateAvailable([{ recordId }])` |
| Apex changed data of a wired Apex method | `await refreshApex(this.wiredResult)` |
| GraphQL data is old | `await this.refresh()` with the function from the wire result |
| Standard components on the page are old | `this.dispatchEvent(new RefreshEvent())` |
| Your component must react when the page refreshes | `registerRefreshHandler` from `lightning/refresh` |

::diagram
```flow After a save
Who saved the data?
-> LDS function or record form
LDS cache is correct | all LDS components are updated automatically
-> Apex
LDS does not know about it | notifyRecordUpdateAvailable for records
-> and for Apex lists
refreshApex | loads the wired Apex list again
```

::example
{{lwc refreshDemo}}

::output
```out
Click: "Rating saved", and the standard record details show Rating = Hot
```

To take part in a page refresh, register a handler:

```js Refresh handler
import { registerRefreshHandler, unregisterRefreshHandler } from 'lightning/refresh';

connectedCallback() {
    this.refreshHandlerId = registerRefreshHandler(this, this.handleRefresh);
}
disconnectedCallback() {
    unregisterRefreshHandler(this.refreshHandlerId);
}
// Must return a promise that ends with true or false
async handleRefresh() {
    await refreshApex(this.wiredResult);
    return true;
}
```

> [old]
> `getRecordNotifyChange` is replaced by `notifyRecordUpdateAvailable`. In Aura, `force:refreshView` is replaced by the RefreshView API. `refreshApex` is only for Apex wires, not for other adapters.

::walk
**What "Set rating to Hot" does**

1. `rateAccount` changes the record in the database. The browser knows nothing about it.
2. `notifyRecordUpdateAvailable([{ recordId }])` tells LDS: "your copy of this record is old". LDS loads it again and informs all components that read it with `getRecord` or a record form.
3. `RefreshEvent` asks the page to refresh. Standard components that take part in this refresh, such as the record details, load their data again.
4. Only then the message "Rating saved" appears.

**Why `await` in front of step 2?** Without it, the message could appear while the page still shows the old value.

**Choose by the question "who does not know it?"**

| Changed by | Shown by | Who must be informed |
|---|---|---|
| `updateRecord` | `getRecord` | Nobody |
| Apex | `getRecord`, record form | LDS: `notifyRecordUpdateAvailable` |
| Apex | Wired Apex | This wire: `refreshApex` |
| `updateRecord` | Wired Apex | This wire: `refreshApex`. LDS does not know which records your Apex query contains. |
| Everything | Standard components | The page: `RefreshEvent` |
| Another user | Your component | Nobody tells the browser. Use platform events or Change Data Capture (topic 14.2). |

**The refresh handler.** `registerRefreshHandler(this, this.handleRefresh)` connects your component with the refresh of the page. When the page refreshes, Salesforce calls your method. The page waits for its promise, so return `true` when your data is loaded.

::vs
| Standard web | LWC |
|---|---|
| Reload the page with `location.reload()` | Refresh only the data that changed |

::mistakes
| Mistake | Fix |
|---|---|
| `window.location.reload()` | Slow, and the user loses input. Use the table above. |
| `refreshApex` for an imperative call | It works only for wired results. Call the method again. |
| `cacheable=true` for data that must be always new | Call a method without `cacheable` imperatively |

::revise
- LDS save: automatic.
- Apex save: `notifyRecordUpdateAvailable` + `refreshApex`.
- Page: `RefreshEvent`.

::practice
1. Apex updates a contact that a `getRecord` wire shows. What do you call?
2. Why is reloading the page a bad solution?

## 10.6 GraphQL: read data

::what
**GraphQL** is a query language. You write exactly which fields you want, and you can read several objects in one request. In LWC you use the module `lightning/graphql`.

- `gql` marks the query text.
- `graphql` is the wire adapter.

::why
| Compare | GraphQL | Apex with SOQL | UI API adapters |
|---|---|---|---|
| Filters | Yes | Yes | Limited |
| Parent and child records | Yes | Yes | Limited |
| Apex and test class needed | No | Yes | No |
| Security | Automatic | You write it (automatic from API 67.0) | Automatic |
| Shared LDS cache | Yes | No | Yes |

::diagram
```nest How to read a GraphQL result
data
  uiapi
    query
      Account
        [row] edges (list)
          node | Id, Name { value }
          node | Id, Name { value }
        pageInfo | hasNextPage, endCursor
```

::example
{{lwc graphqlAccounts}}

::output
```out
Acme, $1,000,000, contacts: Asha Rao, Ravi Kumar
Globex, $750,000, contacts: none
[Next page] [Refresh]
```

| SOQL | GraphQL |
|---|---|
| `SELECT Id, Name FROM Account` | `Account { edges { node { Id Name { value } } } }` |
| `WHERE AnnualRevenue >= 5` | `where: { AnnualRevenue: { gte: 5 } }` |
| `WHERE Name LIKE 'A%'` | `where: { Name: { like: "A%" } }` |
| `WHERE A AND B` | `where: { and: [{ ... }, { ... }] }` |
| `ORDER BY Name` | `orderBy: { Name: { order: ASC } }` |
| `LIMIT 5` | `first: 5` |
| `(SELECT Name FROM Contacts)` | `Contacts { edges { node { Name { value } } } }` |
| `Owner.Name` | `Owner { Name { value } }` |

**Pages.** Without `first`, you get 10 records. `endCursor` marks the end of the page. Send it as `after` to get the next page. There is no way back with a cursor. If you need "Previous", store the old cursors in an array.

> [old]
> The older module is `lightning/uiGraphQLApi` with `refreshGraphQL(result)`. Use it only for Mobile Offline. In `lightning/graphql`, the wire result contains the function `refresh`.

::walk
**Read the query from the outside to the inside**

1. `query bigAccounts($minRevenue: Currency, $after: String)` gives the query a name and declares two variables with their types.
2. `uiapi { query { ... } }` is always the same. It says: read records with the UI API.
3. `Account(first: 5, after: $after, where: ..., orderBy: ...)` is the object with its filters.
4. `edges { node { ... } }` contains the records. `edges` is the list, and each `node` is one record.
5. In the `node` you write the fields. A field has `value` and `displayValue`. `Id` is a simple value without `{ value }`.
6. `Contacts(first: 3) { edges { node { ... } } }` reads the child records in the same request.
7. `pageInfo` tells you if there is another page, and where it starts.

**The JavaScript class**

1. `variables` is a getter that returns a new object. `'$variables'` is reactive. When `minRevenue` or `after` changes, the wire runs again.
2. `after = null` means: no start position, so begin with the first row.
3. The wire function gets three things: `data`, `errors` and the function `refresh`. Note the plural `errors`.
4. `connection.edges.map(({ node }) => ...)` takes each record out of its cover and makes a flat object.
5. `node.Contacts.edges.map(...).join(', ') || 'none'` makes one text from the names of the contacts.

**A new filter starts at page 1.** `handleRevenueChange` sets `after` back to `null`. The old cursor belongs to the old filter and would give wrong rows.

**A wrong field name** gives an entry in `errors`, and no data at all. So always show the errors, also while you develop.

::vs
| Standard GraphQL | LWC |
|---|---|
| Libraries such as Apollo | `lightning/graphql` with the LDS cache |
| `${value}` in the query text | Use `variables`. They are safe and reactive. |

::mistakes
| Mistake | Fix |
|---|---|
| `node.Name` shows `[object Object]` | `node.Name.value` |
| Only `error` is checked, as in other wires | The GraphQL wire returns `errors` (an array) |
| Query does not run again | `variables` must be a new object. Use a getter with `'$variables'`. |
| Only 10 records | Set `first` |

::revise
- `gql` + `@wire(graphql, { query, variables: '$variables' })`.
- `edges`, `node`, `.value`.
- `first`, `after`, `pageInfo`.

::practice
1. Write the GraphQL filter for `Industry = 'Energy'`. The operator is `eq`.
2. Why do you use variables and not text joining in the query?

## 10.7 GraphQL: create, update and delete

::what
A **mutation** is a GraphQL operation that changes data. You call it with `executeMutation`. It is always imperative.

::why
Use it when your component already works with GraphQL, or when you want the created fields back in one request. For one simple record, `createRecord` is shorter.

::example
{{lwc graphqlCreate}}

::output
```out
Created Acme (001...)
```

The names follow a pattern:

| Action | Field in the mutation |
|---|---|
| Create | `AccountCreate(input: { Account: { ... } })` |
| Update | `AccountUpdate(input: { Id: ..., Account: { ... } })` |
| Delete | `AccountDelete(input: { Id: ... })` |

> [unv]
> The create example follows the official pattern and compiles, but it was not run against a real org for these notes. Test your mutation in your org, for example with a GraphQL client, before you use it.

::walk
**The mutation text**

1. `mutation createAccount($name: String!)` declares one variable. The `!` means "required".
2. `AccountCreate(input: { Account: { Name: $name } })` is the action. The name is the object name plus `Create`.
3. `Record { Id Name { value } }` says which fields should come back after saving.

**The handler**

1. `this.refs.name` is the input element.
2. `input.reportValidity()` checks `required` and shows the message at the field. If the input is empty, the method stops.
3. `await executeMutation({ query, variables })` sends the request.
4. There are **two** places for errors:

| Kind of error | Where it arrives |
|---|---|
| The server answered, but the record was refused (validation rule, permission) | `errors` in the result. The promise is *not* rejected. |
| The request failed (no network) | `catch` |

5. `errors?.length` is true when there is at least one error. Then the method ends with `return`.
6. `data.uiapi.AccountCreate.Record` is the new record in the UI API format.

**Forgetting the check of `errors` is the most frequent mistake.** The user would see "Created undefined", or a JavaScript error, although the real reason is a validation rule.

::vs
| `createRecord` | `executeMutation` |
|---|---|
| Error: the promise is rejected | Errors can also be in `errors` of a successful answer. Check both. |

::mistakes
| Mistake | Fix |
|---|---|
| `@wire` for a mutation | Mutations are imperative only |
| Only `catch` | Also check `errors` in the result |
| The list on the page is old after a mutation | Call `refresh()` of the list query |

::revise
- `await executeMutation({ query, variables })`
- Check `errors` and `catch`.

::practice
1. Why do you check two places for errors?
2. When is `createRecord` the better choice?

## Answers for Module 10

**10.1**
1. Cacheable methods are read-only. Their results can come from the cache, so a change would not be reliable. DML throws an error.
2. `method({ accId: this.recordId })`

**10.2**
1. The complete result object, not only `data`.
2. When a reactive parameter changes.

**10.3**
1. Answers can arrive in another order than the requests. An old answer must not replace the new one.
2. `connectedCallback`

**10.4**
1. In `error.body.output.errors` or `error.body.output.fieldErrors`.
2. Its text is sent to the browser. Texts of other exceptions can be hidden or technical.

**10.5**
1. `notifyRecordUpdateAvailable([{ recordId: contactId }])`
2. It is slow and removes the unsaved input of the user.

**10.6**
1. `where: { Industry: { eq: "Energy" } }`
2. Variables are safe against wrong or dangerous input, and the wire reacts when they change.

**10.7**
1. A request can succeed technically and still return errors in the result.
2. For one record of one object without other GraphQL use.

::cheat Module 10 cheat sheet

### Apex
```apex
public with sharing class Ctrl {
  @AuraEnabled(cacheable=true)
  public static List<Account> find(String key) {
    return [SELECT Id, Name FROM Account
            WHERE Name = :key WITH USER_MODE];
  }
  @AuraEnabled
  public static void save(Account acc) {
    update as user acc;
  }
}
```

### Wire
```js
import find from '@salesforce/apex/Ctrl.find';
wiredResult;
@wire(find, { key: '$key' })
wired(result) {
  this.wiredResult = result;
  const { data, error } = result;
}
```

### Imperative
```js
try {
  this.rows = await find({ key: this.key });
} catch (e) {
  this.error = e;
} finally {
  this.isLoading = false;
}
```

### Refresh
| Changed by | Call |
|---|---|
| LDS | nothing |
| Apex, record shown by LDS | `notifyRecordUpdateAvailable` |
| Apex, wired Apex list | `refreshApex(result)` |
| GraphQL | `refresh()` |
| Standard page | `new RefreshEvent()` |

### Error text
- Apex: `error.body.message`
- Save: `error.body.output.fieldErrors`
- GraphQL: `errors[0].message`

### GraphQL
```js
import { gql, graphql } from 'lightning/graphql';
@wire(graphql, { query: Q,
  variables: '$variables' })
wired({ data, errors, refresh }) {}
// data.uiapi.query.Account.edges
//   .map(({ node }) => node.Name.value)
```
::endcheat
