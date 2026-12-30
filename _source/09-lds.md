# Module 9: Data with Lightning Data Service

You can read and save records without Apex. This is less code, and Salesforce checks the permissions for you.

## 9.1 Choose the right data tool

::what
**Lightning Data Service (LDS)** is the data layer of Lightning in the browser. It loads records, stores them in a **cache** (a temporary memory in the browser), shares them between components and checks the access of the user.

LDS uses the **UI API**, a Salesforce API that returns records together with metadata such as labels, layouts and picklist values.

| Need | Best tool | Module |
|---|---|---|
| Show or edit one record with a form | Record form components | 9.2 |
| Read one record in JavaScript | `getRecord` | 9.4 |
| Labels, record types, picklist values | `getObjectInfo`, `getPicklistValues` | 9.5 |
| Create, update or delete one record | `createRecord`, `updateRecord`, `deleteRecord` | 9.6 |
| Related list or list view | `getRelatedListRecords`, `getListRecordsByName` | 9.7 |
| Several objects, filters, only certain fields | GraphQL | 10.6 |
| Complex logic, many records, one transaction, callouts | Apex | 10.1 |

::diagram
```flow Decision
Is it one record with a normal form?
-> yes: use lightning-record-form or lightning-record-edit-form
-> no: do you need filters, several objects or nested records?
GraphQL | read many related data in one request
-> no: do you need server logic, a transaction or a callout?
Apex | full control, but you write tests and security
-> no
UI API wire adapters and functions | getRecord, createRecord and others
```

::why
| Benefit of LDS | Result |
|---|---|
| Shared cache | Two components with the same record cause one request |
| Consistent data | If one component saves a record, all others show the new value |
| Security | Object permissions, field-level security and sharing are checked |
| No Apex | No test class, no deployment of a class |

::example
You will build the same small tasks with each tool in the next topics.

::output
```out
c-record-forms-demo   form components
c-wire-account        getRecord
c-picklist-demo       object info and picklist values
c-lds-crud            create, update, delete
c-related-contacts    related list
```

::deep
**What LDS does when two components need the same account**

1. Component A asks for `Name`. LDS finds nothing in the cache and sends a request.
2. Component B asks for `Name` and `Phone` of the same record. LDS has no phone number yet, so it sends a request. If both ask for the same fields, one request is enough.
3. Component B changes the phone number with `updateRecord`.
4. LDS writes the new value into the cache and informs all components that read this record.
5. Component A renders again, although it did nothing.

This is the main reason to prefer LDS. With Apex, each component has its own copy, and you must refresh each one yourself.

**Four questions to choose the tool**

1. Is a standard form good enough? Use a record form.
2. Is it one record, or the metadata of an object? Use the UI API adapters.
3. Is it a filtered list, or data of several objects? Use GraphQL.
4. Is there business logic, a callout, or more than one record to save together? Use Apex.

::java
| Apex | LDS |
|---|---|
| SOQL query | Wire adapter with fields |
| `insert`, `update`, `delete` | `createRecord`, `updateRecord`, `deleteRecord` |
| Many records in one transaction | One record for each call |
| You write the security check | Included |

::vs
| Standard web | LWC |
|---|---|
| `fetch('/api/accounts/1')` and your own cache | LDS does the request and the cache |

::mistakes
| Mistake | Fix |
|---|---|
| Apex class for a simple form | Use a record form component |
| 20 calls of `updateRecord` in a loop | Each call is its own transaction. Use Apex for many records. |

::revise
- Order: form component, UI API, GraphQL, Apex.
- LDS = cache + security + shared data.

::practice
1. A page must show an account name and phone and let the user edit them. What do you use?
2. Why is LDS not good for updating 200 records?

## 9.2 Record forms

::what
There are three form components:

| Component | Use it for |
|---|---|
| `lightning-record-form` | Quick form for view and edit. Least code. |
| `lightning-record-edit-form` with `lightning-input-field` | Own layout, own defaults, own logic before saving |
| `lightning-record-view-form` with `lightning-output-field` | Read only, with own layout |

::why
The form knows the field type, label, required state, picklist values and permissions. A user without access to a field does not see it.

::example
{{lwc recordFormsDemo}}

::output
```out
Card 1: Account Name, Phone and Industry with a pencil icon for editing
Card 2: two input fields and [Save]
After Save: green toast "Saved. Record ID: 001..."
```

The events of `lightning-record-edit-form`:

| Event | When | `event.detail` |
|---|---|---|
| `load` | Record and metadata are loaded | Record data |
| `submit` | User clicks the submit button | `fields` |
| `success` | Record is saved | `id` and the saved record |
| `error` | Save failed | `message`, `output` |

**Create instead of edit:** leave out `record-id`. The form is empty and creates a record.

**Default value:** `<lightning-input-field field-name="Industry" value="Energy">`.

::walk
**The imports.** `@salesforce/schema/Account.Name` is a reference to the field. Salesforce checks it at deployment. If the field does not exist, the deployment fails, and not the page of your user. Nobody can delete a custom field while a component uses it in this way.

**Form 1.** `lightning-record-form` needs only the record, the object and the fields. `mode="view"` shows the values with a pencil. After a click on the pencil, the same component is an edit form with Save and Cancel.

**Form 2, from the click to the toast**

1. The button has `type="submit"`. The form collects the values of all `lightning-input-field` components.
2. The form sends the event `submit`. `handleSubmit` runs *before* saving.
3. `event.preventDefault()` stops the automatic save.
4. `{ ...event.detail.fields }` copies the values, so that you can change them.
5. `fields.Phone?.trim()` removes spaces. The `?.` is needed, because the phone can be empty.
6. `.submit(fields)` saves with your values.
7. Salesforce checks permissions, required fields and validation rules.
8. If everything is correct, `success` arrives with the record ID. If not, `error` arrives, and `lightning-messages` shows the text.

If you do not need to change the values, leave out `onsubmit`. The form then saves by itself, and you only handle `success`.

**Which form?**

| You need | Component |
|---|---|
| A simple form in five minutes | `lightning-record-form` |
| Two columns, own texts between the fields, hidden default values | `lightning-record-edit-form` |
| Fields of two objects in one form, or a list of lines | Own inputs and one Apex method |

::vs
| Standard web | LWC |
|---|---|
| Form, labels, validation and save request are your work | All is included |
| `<button type="submit">` | `<lightning-button type="submit">` inside the form |

::mistakes
| Mistake | Fix |
|---|---|
| `submit(fields)` is called without `event.preventDefault()` | The record is saved twice |
| Save button is outside the form | Call `submit()` from JavaScript, or move the button inside |
| No `lightning-messages` | The user does not see errors of validation rules |
| `event.detail.fields` is changed directly | Copy it first: `{ ...event.detail.fields }` |

::revise
- `lightning-record-form` = fast. `lightning-record-edit-form` = flexible.
- `submit` can be stopped and changed. `success` gives the ID.
- Always add `lightning-messages`.

::practice
1. How do you make the edit form create a new record?
2. You want to set a field before saving. Which event do you use, and what are the two steps?

## 9.3 The wire service

::what
The **wire service** gives data to your component. You write `@wire` with an **adapter**, the function that knows how to get the data, and a configuration object.

```js
@wire(getRecord, { recordId: '$recordId', fields: FIELDS })
account;
```

The `$` before `recordId` makes the parameter **reactive**. It means: "use `this.recordId`, and ask again when it changes".

::why
You describe *what* you need, not *when* to load it. LWC calls the adapter at the right time and renders again when data arrives.

| Wire to a | Use it when |
|---|---|
| **Property** | You only show the data. The property is an object `{ data, error }`. |
| **Function** | You must change the data, set other fields or react to it |

::diagram
```seq Life of a wire
actors: Component, Wire service, LDS cache, Server
Component -> Wire service: recordId has a value
Wire service -> LDS cache: is the record there?
LDS cache -> Server: no: request
Server --> LDS cache: record
LDS cache --> Component: data, then the component renders
note: Later the recordId changes, or another component saves the record.
Wire service --> Component: new data, and it renders again
```

::example
```js Property and function
// Property: template uses account.data and account.error
@wire(getRecord, { recordId: '$recordId', fields: FIELDS })
account;

// Function: runs every time when a new result arrives
@wire(getRecord, { recordId: '$recordId', fields: FIELDS })
wiredAccount({ data, error }) {
    if (data) {
        this.name = data.fields.Name.value;
        this.error = undefined;
    } else if (error) {
        this.name = undefined;
        this.error = error;
    }
}
```

::output
```out
1st call: data and error are both undefined (still loading)
2nd call: data has the record, or error has the reason
```

Important rules:

1. A wire does not run while a reactive parameter is `undefined`.
2. Wire data is **read-only**. Copy it before you change it.
3. You cannot call a wire. You change its parameters.
4. A wire can deliver data several times.

::walk
**What happens over time**

| Moment | `recordId` | `account.data` | `account.error` | Screen |
|---|---|---|---|---|
| Component is created | `undefined` | `undefined` | `undefined` | Loading |
| Salesforce sets the ID | `001A` | `undefined` | `undefined` | Loading. The wire sends the request. |
| Answer arrives | `001A` | record | `undefined` | Data |
| Another component saves the record | `001A` | new version | `undefined` | New data, without your code |
| The access is missing | `001B` | `undefined` | reason | Error |

**Read the line in small pieces**

```js
@wire(getRecord, { recordId: '$recordId', fields: FIELDS })
account;
```

- `getRecord` is the adapter: *who* delivers the data.
- `recordId: '$recordId'` has two different things with the same name. On the left is the parameter of the adapter. On the right is a field of your class.
- The quotes are necessary. `'$recordId'` is a text that LWC reads. It is not JavaScript code.
- `account` receives the result. LWC writes an object with `data` and `error` into it.

**The function version.** `({ data, error })` takes both parts out of the result. The first call can come with both `undefined`. So the code asks `if (data)` and then `else if (error)`. In each branch, the other value is reset. Otherwise an old error could stay on the screen next to new data.

**Values can go deeper.** `'$account.data.fields.OwnerId.value'` is allowed. The wire waits until the complete path has a value. Topic 9.5 uses this.

::java
`@wire` has no equal in Apex. It is similar to a subscription: you register your interest one time, and you get every new version.

::vs
| Standard web | LWC |
|---|---|
| `await fetch(url)`: you ask, you get one answer | `@wire`: you subscribe, and answers come when data changes |

::mistakes
| Mistake | Fix |
|---|---|
| `recordId: 'recordId'` without `$` | This is the fixed text "recordId". Write `'$recordId'`. |
| `recordId: this.recordId` | Not reactive, and `this` is not available there. Use `'$recordId'`. |
| `$` in front of a property, but the data never arrives | The value is `undefined`. For optional parameters use `null` or an empty text. |
| `if (data) ... else showError()` | At the first call both are undefined. Use `else if (error)`. |
| Wire function changes its own reactive parameter | Endless loop |

::revise
- `'$name'` = reactive. `undefined` = the wire waits.
- Property for display, function for changes.
- Check `data` and `error` separately.

::practice
1. The wire never calls the server. Name the most probable reason.
2. When do you use a wired function?

## 9.4 Read a record with getRecord

::what
`getRecord` loads fields of one record. `getFieldValue` reads the raw value from the result. `getFieldDisplayValue` reads the text in the user's format.

::why
Use `fields` and not `layoutTypes`. With `fields` you load only what you need. Use `optionalFields` for fields that some users cannot see. With `fields`, a missing permission gives an error for the complete request. With `optionalFields`, only that field is missing.

::example
{{lwc wireAccount}}

::output
```out
Name: Acme
Owner: Asha Rao
Revenue: $1,000,000
```

`c-error-panel` is the error component of topic 10.4.

The structure of the result:

```js account.data
{
    id: '001...',
    apiName: 'Account',
    fields: {
        Name: { value: 'Acme', displayValue: null },
        AnnualRevenue: { value: 1000000, displayValue: '$1,000,000' },
        Owner: { value: { fields: { Name: { value: 'Asha Rao' } } }, displayValue: 'Asha Rao' }
    }
}
```

::walk
1. `FIELDS` and `OPTIONAL_FIELDS` are outside the class. They never change, and all components of this type can share them.
2. `Account.Owner.Name` goes through the lookup `Owner` to the user record. You do not need a second request.
3. Salesforce sets `recordId` on a record page. Then the wire starts.
4. While the data is loading, `account.data` is `undefined`. `getFieldValue(undefined, NAME_FIELD)` also returns `undefined`. It does not throw an error, so the getters are safe.
5. The template has three branches: data, error, and else for loading.

**Value or display value?**

| Field | `getFieldValue` | `getFieldDisplayValue` |
|---|---|---|
| Revenue | `1000000` (number, for calculations) | `$1,000,000` (text, for reading) |
| Close date | `2027-01-15` | `1/15/2027` |
| Name | `Acme` | `null`, because text has no other format |

So use `getFieldValue` for names and for calculations, and `getFieldDisplayValue` for numbers, dates and picklists on the screen.

**Why `optionalFields`?** Suppose the user has no access to `AnnualRevenue`. If the field is in `fields`, the complete request fails, and the user sees no name either. In `optionalFields`, only the revenue is empty.

::vs
| Apex record in LWC | UI API record |
|---|---|
| `record.Name` | `record.fields.Name.value` |
| `record.Owner.Name` | `getFieldValue(record, OWNER_NAME_FIELD)` |
| `record.Id` | `record.id` |

::mistakes
| Mistake | Fix |
|---|---|
| `account.data.Name` is `undefined` | Use `getFieldValue(account.data, NAME_FIELD)` |
| Field as text `'Account.Nme'` with a typing error | Import it from `@salesforce/schema` |
| `fields: [FIELD]` written inside `@wire` with a changing array | Define a constant above the class |

::revise
- `getRecord` + `fields` + `optionalFields`.
- `getFieldValue(data, FIELD)` also works when `data` is undefined.

::practice
1. Some users have no access to `AnnualRevenue`. How do you avoid an error for them?
2. What is the difference between `getFieldValue` and `getFieldDisplayValue`?

## 9.5 Object information and picklists

::what
- `getObjectInfo` gives metadata of an object: labels, fields, record types, and whether the user may create records.
- `getPicklistValues` gives the values of one picklist field for one record type.
- `getPicklistValuesByRecordType` gives all picklists of an object for one record type.

::why
Never write picklist values into your code. An admin can change them, and users need translated labels.

::example
{{lwc picklistDemo:html,js}}

::output
```out
Label of the field: Industry
Industry: [Choose an industry v]
           Agriculture
           Apparel
           Banking
           ...
```

This example shows a **wire chain**. The second wire uses `'$objectInfo.data.defaultRecordTypeId'`. It waits until the first wire has an answer.

::walk
**The wire chain, step by step**

1. The component starts. Both wires are ready.
2. The first wire has a fixed parameter, `ACCOUNT_OBJECT`. It loads immediately.
3. The second wire needs `$objectInfo.data.defaultRecordTypeId`. This path is still `undefined`, so the wire waits.
4. The object information arrives. The path has a value now, for example `012000000000000AAA`.
5. The second wire starts by itself and loads the values.
6. The getter `industryOptions` gives the values to the combobox.

**What one value looks like**

```js picklist.data.values[0]
{ label: 'Agriculture', value: 'Agriculture', attributes: null, validFor: [] }
```

`label` is the translated text for the user. `value` is what Salesforce stores. The combobox needs exactly these two names, so no `map` is necessary.

**`?? []`** is important. Before the data arrives, `values` is `undefined`. The combobox needs an array, so it gets an empty one.

**Which record type?**

| Situation | `recordTypeId` |
|---|---|
| Object without record types | `defaultRecordTypeId`. It is the ID of the master record type. |
| The user creates a record with a chosen record type | The chosen ID |
| The user edits a record | `RecordTypeId` of this record |

`objectInfo.data` can do more: `fields.Industry.label`, `fields.Industry.required`, `createable`, `updateable` and `recordTypeInfos`. With `createable` you can hide a "New" button for users who may not create records.

::java
In Apex you use `Schema.DescribeFieldResult` and `getPicklistValues()`. The UI API version also respects the record type.

::vs
Standard web has no equal. The nearest thing is a hand-written API that returns option lists.

::mistakes
| Mistake | Fix |
|---|---|
| Fixed ID `012...` for a record type | IDs differ between orgs. Find the ID in `objectInfo.data.recordTypeInfos` by name. |
| Object has no record types | `defaultRecordTypeId` still works. It returns the master record type. |
| Dependent picklist shows all values | Use `validFor` and `controllerValues` of the result, or use `lightning-input-field`, which does it for you |

::revise
- `getObjectInfo` first, then `getPicklistValues`.
- Values already have `label` and `value` for a combobox.

::practice
1. Why should picklist values not be fixed in JavaScript?
2. How does the second wire know when it can start?

## 9.6 Create, update and delete

::what
These are JavaScript functions, not wires. You call them when the user acts. Each one returns a promise.

| Function | Input | Result |
|---|---|---|
| `createRecord({ apiName, fields })` | Object name and fields | New record with `id` |
| `updateRecord({ fields })` | Fields with `Id` | Updated record |
| `deleteRecord(recordId)` | ID | Nothing |

::why
Use them for one record without a form. After the change, LDS updates its cache, and all components with this record show the new value.

::example
{{lwc ldsCrud}}

::output
```out
Create -> Created 001...
Update -> Updated
Delete -> Deleted
Error  -> the message of the validation rule in red
```

The method `run()` is a useful pattern. It keeps the busy state, the error and `try`/`catch` in one place.

::walk
**What the functions receive**

```js The objects behind the constants
// createRecord
{ apiName: 'Account', fields: { Name: 'Acme' } }

// updateRecord: no object name, but the Id is one of the fields
{ fields: { Id: '001...', Name: 'Acme India' } }
```

`{ [NAME_FIELD.fieldApiName]: this.name }` uses square brackets for the key. JavaScript first calculates `NAME_FIELD.fieldApiName`, which is `'Name'`, and uses the result as the key. This is called a **computed property name**.

**A click on "Create"**

1. `handleCreate` calls `this.run(...)` and gives it a function. This function contains only the special part of the action.
2. `run` sets `isBusy = true`. All buttons become disabled, so a second click is not possible.
3. `await action()` starts the special part. `createRecord` sends the request.
4. The new record arrives. The component remembers its ID. Now "Update" and "Delete" are active.
5. `finally` sets `isBusy = false`, also after an error.

**If a validation rule stops the save**, the promise is rejected. The code jumps from `await createRecord(...)` directly to `catch`. The lines after `await` do not run, so there is no wrong message "Created".

**Why `return this.run(...)`?** The handler returns the promise. A Jest test can then wait for the end of the action.

**One record or many?** Each call saves one record in its own transaction. If you must save an order together with its lines, use one Apex method. Otherwise the order could be saved and the lines not.

::java
| Apex | LDS function |
|---|---|
| `insert acc;` | `await createRecord({ apiName, fields })` |
| `update acc;` | `await updateRecord({ fields })` |
| `DmlException` | `catch (error)` with `error.body.output` |

::vs
| Standard web | LWC |
|---|---|
| `fetch(url, { method: 'POST', body })` | `createRecord(recordInput)` |

::mistakes
| Mistake | Fix |
|---|---|
| `updateRecord` without `Id` | Add `Id` to `fields` |
| `fields: { NAME_FIELD: 'x' }` | Use the computed key: `{ [NAME_FIELD.fieldApiName]: 'x' }` |
| Button can be clicked twice | Disable it while `isBusy` is true |
| Delete without a question | Ask first with `LightningConfirm` (Module 11) |

::revise
- Promise functions: use `await` with `try` and `catch`.
- `Id` goes into `fields` for an update.
- One call = one record = one transaction.

::practice
1. Write the call that changes `Phone` of the contact with ID `this.contactId`.
2. Two records must be saved together or not at all. Is `createRecord` correct?

## 9.7 Related lists and list views

::what
- `getRelatedListRecords` reads child records of a parent, for example the contacts of an account.
- `getListRecordsByName` reads the records of a list view.
- `getListInfoByName` reads the columns and filters of a list view.

::why
Use them when the standard related list or list view has the correct data, but you need another look.

::example
{{lwc relatedContacts:html,js}}
{{lwc listViewDemo:html,js}}

::output
```out
Contacts (2)
  Asha Rao, asha@example.com
  Ravi Kumar, no email

List view: All Accounts
  Acme, Burlington, Edge, Express, GenePoint      [Next page]
```

**Pages.** The result contains `nextPageToken`. When you set `this.pageToken` to this value, the wire loads the next page.

> [old]
> `getListUi` and `getRecordUi` are deprecated. Use `getListRecordsByName`, `getListInfoByName`, `getRecord`, `getObjectInfo` and `getLayout` instead.

::walk
**`relatedContacts`**

1. `relatedListId: 'Contacts'` is the **child relationship name**. For a custom lookup it ends with `__r`, for example `Orders__r`. You find it in Setup in the details of the lookup field.
2. `fields` are texts with the object name: `Contact.Email`.
3. The wire is a function, because the records have the long UI API format. `map` makes small, flat objects: `id`, `name`, `email`.
4. `?? 'no email'` replaces `null`.
5. The title is a getter. It counts the loaded contacts. With `pageSize: 10`, it can never show more than 10.

**`listViewDemo`**

1. `listViewApiName` is the API name of the list view, not its label.
2. `pageToken = null` means "start at the beginning". It must not be `undefined`. A wire does not run while one of its reactive parameters is `undefined`.
3. The first page arrives. `data.nextPageToken` marks the start of the next page.
4. A click on "Next page" copies this value into `this.pageToken`.
5. `'$pageToken'` is reactive, so the wire loads the next page by itself.
6. On the last page there is no `nextPageToken`. The getter `isLastPage` returns `true`, and the button is disabled.

The result also contains `previousPageToken`. With it you can add a button "Previous page" in the same way.

**The advantage of a list view.** The admin decides in Setup which records it contains. If the filter changes, your component does not need a new deployment.

::vs
| SOQL | UI API |
|---|---|
| `FROM Contact WHERE AccountId = :id` | `relatedListId: 'Contacts'`, the child relationship name |
| `LIMIT 10 OFFSET 10` | `pageSize` and `pageToken` |

::mistakes
| Mistake | Fix |
|---|---|
| `relatedListId: 'Contact'` | Use the relationship name. For custom objects it ends with `__r`, for example `Invoices__r`. |
| Field `'Name'` without object | `'Contact.Name'` |
| Label of a list view as name | Use the API name, for example `AllAccounts` |

::revise
- Related list: relationship name, fields with object name.
- List view: `objectApiName` + `listViewApiName`.
- Next page = new `pageToken`.

::practice
1. What is the `relatedListId` for the custom relationship `Invoices`?
2. How do you load the next page?

## Answers for Module 9

**9.1**
1. `lightning-record-form` with the two fields.
2. Each function saves one record in its own transaction. 200 calls are slow and can partly fail. Use Apex.

**9.2**
1. Leave out `record-id`.
2. `submit`. First `event.preventDefault()`, then change a copy of the fields and call `submit(fields)`.

**9.3**
1. A reactive parameter is `undefined`, for example `recordId` because the component is not on a record page.
2. When you must transform the data or set several fields.

**9.4**
1. Put the field into `optionalFields`.
2. The first gives the raw value (1000000). The second gives the formatted text ($1,000,000).

**9.5**
1. Admins can change them, record types can limit them, and labels are translated.
2. Its reactive parameter is `undefined` until the first wire has data.

**9.6**
1. `updateRecord({ fields: { Id: this.contactId, Phone: '555-0100' } })`
2. No. Use Apex, because both records need one transaction.

**9.7**
1. `Invoices__r`
2. Set `pageToken` to `data.nextPageToken`.

::cheat Module 9 cheat sheet

### Choose
1. Form component
2. UI API wire or function
3. GraphQL
4. Apex

### Wire
```js
@wire(getRecord, {
  recordId: '$recordId', fields: FIELDS })
account;           // .data .error

@wire(getX, { id: '$recordId' })
wired({ data, error }) {
  if (data) { ... }
  else if (error) { ... }
}
```
- `$` = reactive
- `undefined` parameter = no request
- Data is read-only

### Read values
```js
getFieldValue(this.account.data, NAME_FIELD)
getFieldDisplayValue(data, REVENUE_FIELD)
record.fields.Name.value
```

### Change records
```js
await createRecord({
  apiName: 'Account', fields: { Name } });
await updateRecord({ fields: { Id, Name } });
await deleteRecord(id);
```

### Edit form
```html
<lightning-record-edit-form
  record-id={recordId}
  object-api-name="Account"
  onsuccess={handleSuccess}>
  <lightning-messages></lightning-messages>
  <lightning-input-field field-name="Name">
  </lightning-input-field>
  <lightning-button type="submit" label="Save">
  </lightning-button>
</lightning-record-edit-form>
```

### Modules
| Import from | Functions |
|---|---|
| `lightning/uiRecordApi` | `getRecord`, CRUD |
| `lightning/uiObjectInfoApi` | `getObjectInfo`, `getPicklistValues` |
| `lightning/uiRelatedListApi` | `getRelatedListRecords` |
| `lightning/uiListsApi` | `getListRecordsByName` |
::endcheat
