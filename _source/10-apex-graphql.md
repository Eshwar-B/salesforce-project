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
