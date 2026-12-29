# Module 11: Platform user interface

This module covers the features that nearly every project needs: navigation, messages, windows, tables, file upload, translations and permissions.

## 11.1 Navigation

::what
`NavigationMixin` adds navigation functions to your class. A **mixin** is a function that takes a class and returns a class with more features.

A **page reference** is an object that describes a target page. It has a `type`, `attributes` and sometimes `state` (parameters in the URL).

::why
Do not write Lightning URLs by hand. URL formats can change, and they are different in the mobile app and in sites. A page reference works in all of them.

| Function | Use |
|---|---|
| `this[NavigationMixin.Navigate](pageReference)` | Open the page now |
| `this[NavigationMixin.GenerateUrl](pageReference)` | Get the URL for a link. It returns a promise. |

::diagram
```flow From click to page
Button click | openRecord()
-> page reference
NavigationMixin.Navigate | type, attributes, state
-> Lightning decides the correct URL
Record page opens
```

::example
{{lwc navDemo}}

::output
```out
[Open record]      the record page
[New contact]      new contact form with Account and Lead Source filled in
[Account list]     list view "All Accounts"
[Salesforce help]  a new browser tab
```

| `type` | Target | Important attributes |
|---|---|---|
| `standard__recordPage` | Record | `recordId`, `actionName`: view, edit, clone |
| `standard__objectPage` | List or new record | `objectApiName`, `actionName`: list, new, home |
| `standard__recordRelationshipPage` | Full related list | `recordId`, `relationshipApiName` |
| `standard__navItemPage` | Custom tab | `apiName` |
| `standard__namedPage` | Home, file preview | `pageName`: home, filePreview |
| `standard__component` | LWC with its own URL (topic 12.6) | `componentName` |
| `standard__webPage` | Any URL | `url` |
| `comm__namedPage` | Page in an Experience Cloud site | `name` |

::vs
| Standard web | LWC |
|---|---|
| `window.location.href = '...'` | `NavigationMixin.Navigate` |
| `<a href="/fixed/path">` | `href` from `GenerateUrl` |
| `window.open(url)` | Navigate to a `standard__webPage` |

> [warn]
> With Lightning Web Security, `window.open()` for a page of the same origin into a new tab will throw an error from Spring '27. Use `NavigationMixin`. Details are in topic 13.5.

::mistakes
| Mistake | Fix |
|---|---|
| `this.NavigationMixin.Navigate(...)` | Use square brackets: `this[NavigationMixin.Navigate](...)` |
| `extends LightningElement` without the mixin | `extends NavigationMixin(LightningElement)` |
| `GenerateUrl` result is shown as `[object Promise]` | Use `await` |
| Testing it in a page outside Lightning | Navigation works only in supported containers |

::revise
- Mixin + square brackets + page reference.
- `Navigate` opens, `GenerateUrl` returns a promise with the URL.

::practice
1. Write the page reference to edit the record `this.recordId`.
2. Why is a real link with `GenerateUrl` better than a button for opening a record?

## 11.2 Toasts, alerts, confirm and prompt

::what
| Message | Module | Result |
|---|---|---|
| **Toast**: short message at the top | `lightning/platformShowToastEvent` | None |
| **Alert**: the user must click OK | `lightning/alert` | Promise ends after OK |
| **Confirm**: OK or Cancel | `lightning/confirm` | `true` or `false` |
| **Prompt**: text input | `lightning/prompt` | Text, or `null` for Cancel |

::why
- Toast: "saved" and other results that need no answer.
- Confirm: before you delete something.
- An error next to the input is better than a toast, if the user must correct a field.

::example
{{lwc messagesDemo:html,js}}

::output
```out
[Toast]    green box at the top: Saved. The record is saved.
[Confirm]  window: Delete the order? You cannot undo this.
           OK: "Deleted"   Cancel: "Nothing changed"
[Prompt]   Cancel: "Cancelled"   OK: "Reason: Price"
```

Options of a toast: `variant` is info, success, warning or error. `mode` is dismissible (default), pester or sticky. An error that the user must read should be `sticky`.

**In LWR sites** (a type of Experience Cloud site) `ShowToastEvent` does nothing, and you get no error. Use the other toast module there:

```js Toast that also works in LWR sites
import Toast from 'lightning/toast';

Toast.show({ label: 'Saved', message: 'The record is saved.', variant: 'success' }, this);
```

> [fact]
> `ShowToastEvent` uses `title`. `Toast.show` uses `label`. The position and the maximum number of toasts are settings of `lightning/toastContainer`.

::vs
| Standard web | LWC |
|---|---|
| `alert('text')` | `await LightningAlert.open({...})` |
| `if (confirm('Delete?'))` | `if (await LightningConfirm.open({...}))` |

::mistakes
| Mistake | Fix |
|---|---|
| `if (LightningConfirm.open(...))` without `await` | A promise is always truthy, so the code always continues |
| Toast in a site is not visible | Use `lightning/toast` |
| Toast for every small action | Use it only for results that matter |

::revise
- Toast: event. Alert, confirm, prompt: `await X.open()`.
- LWR sites: `lightning/toast`.

::practice
1. What is wrong with `const ok = LightningConfirm.open({...}); if (ok) { delete... }`?
2. Which variant and mode do you use for a serious error?

## 11.3 Modals

::what
A **modal** is a window above the page. The rest of the page is blocked until the user closes it. In LWC, a modal is its own component that extends `LightningModal`.

::why
Use it for a short task that must be finished or cancelled: a small form, a choice, a detail view. For long work, open a page.

::diagram
```seq Open and close
actors: c-modal-demo, c-discount-modal, User
c-modal-demo -> c-discount-modal: open({ size, productName })
c-discount-modal -> User: shows the window
User --> c-discount-modal: enters 15 and clicks Apply
c-discount-modal --> c-modal-demo: close(15) ends the promise
note: The X button also closes the window. Then the result is undefined.
```

::example
{{lwc discountModal:html,js}}
{{lwc modalDemo:html,js}}

::output
```out
[Give a discount] opens: "Discount for Router"  [10]  [Cancel] [Apply]
Apply with 15:       Discount: 15%
Cancel or X button:  Cancelled
```

While you save data, set `this.disableClose = true` so that the user cannot close the window. Set it back to `false` as soon as possible.

> [old]
> Before `LightningModal`, developers built modals with SLDS classes such as `slds-modal` and `slds-backdrop`. You then had to handle focus, keyboard and screen readers yourself. Use `LightningModal`.

::vs
| Standard web | LWC |
|---|---|
| `<dialog>` with `showModal()` | `LightningModal` with `open()` |
| Result with your own events | Result of the promise |

::mistakes
| Mistake | Fix |
|---|---|
| `<c-discount-modal>` in a template | A modal is opened only with `.open()` |
| `extends LightningElement` | `extends LightningModal` |
| No `label` in the header or in `open()` | Screen readers need a name for the window |
| Result `0` is handled as "cancelled" with `if (!result)` | Compare with `undefined` |

::revise
- `extends LightningModal`, `this.close(result)`.
- `const result = await MyModal.open({ size, ...values })`.
- X = `undefined`.

::practice
1. How does the modal get the product name?
2. How does the parent know that the user cancelled?

## 11.4 Datatable

::what
`lightning-datatable` shows rows and columns. It has sorting events, inline editing, row actions, selection and loading of more rows.

::why
Use it for records in a table. If you need another layout inside the cells, use a **custom data type** first, and your own `table` only if this is not enough.

::diagram
```flow Inline edit
User changes a cell | the datatable stores it as a draft value
-> click on Save
onsave event | event.detail.draftValues = [{ Id, Phone }]
-> Apex or updateRecord
Server saves
-> success
draftValues = [] and refresh | the buttons disappear
```

::example
{{src classes/ContactController.cls}}
{{lwc contactTable}}

The test class is `ContactControllerTest` in the code folder.

::output
```out
Name (link)   Email (sort)          Phone (edit)
Ravi Kumar    ravi@example.com      555-0101      [v] Delete
Asha Rao      asha@example.com      555-0102      [v] Delete
After a change of a phone number:   [Cancel] [Save]
```

Important column types: `text`, `number`, `currency`, `percent`, `date`, `boolean`, `email`, `phone`, `url`, `button`, `button-icon`, `action`.

**Fields of a parent record.** The datatable cannot read `Owner.Name`. Make a flat row first:

```js Flat rows
this.rows = data.map((row) => ({ ...row, ownerName: row.Owner?.Name }));
// column: { label: 'Owner', fieldName: 'ownerName' }
```

**More rows with scrolling.** Give the table a parent with a fixed height:

```html Infinite loading
<div style="height: 300px">
    <lightning-datatable key-field="Id" data={rows} columns={columns}
        enable-infinite-loading onloadmore={loadMore}></lightning-datatable>
</div>
```

```js
async loadMore(event) {
    const table = event.target;      // read it before the first await
    table.isLoading = true;
    const more = await getPage({ lastId: this.rows.at(-1).Id });
    this.rows = [...this.rows, ...more];
    table.enableInfiniteLoading = more.length > 0; // stop at the end
    table.isLoading = false;
}
```

**Custom data type.** Make a class that extends the datatable and gives a name to an own cell template:

```js customTable.js
import LightningDatatable from 'lightning/datatable';
import ratingCell from './ratingCell.html';

export default class CustomTable extends LightningDatatable {
    static customTypes = {
        rating: { template: ratingCell, typeAttributes: ['max'] }
    };
}
```

::vs
| HTML `table` | `lightning-datatable` |
|---|---|
| You write each row and cell | You give `data` and `columns` |
| No sorting, no editing | Included as events. You write the logic. |

::mistakes
| Mistake | Fix |
|---|---|
| Wrong or missing `key-field` | It must be a unique field. It is case-sensitive: `Id` for Apex data. |
| Clicking on a header does nothing | You must sort in `onsort` |
| Sorting changes the old array | `this.rows = [...this.rows].sort(...)` |
| Save buttons stay after saving | Set `this.draftValues = []` |
| One `updateRecord` for each of 50 rows | Use one Apex method with a list |
| 5,000 rows at once | Load pages. Salesforce recommends the table for up to about 1,000 rows and 5 columns. |

::revise
- `key-field`, `data`, `columns`.
- `onsort`, `onsave` + `draft-values`, `onrowaction`.
- Flat rows for parent fields.

::practice
1. What does `event.detail.draftValues` contain?
2. How do you show the account name of a contact in a column?

## 11.5 Record picker and file upload

::what
- `lightning-record-picker` lets the user search and choose a record.
- `lightning-file-upload` uploads files and connects them to a record.

::why
They replace much code that developers wrote themselves in the past: a lookup component with Apex search, and file upload with Base64 text.

::example
{{lwc pickAndUpload:html,js}}

::output
```out
Account: [Search accounts]     only Energy and Banking accounts
After the choice: [Upload Files] Or drop files
After the upload: Uploaded: contract.pdf
```

| Subject | Record picker |
|---|---|
| `filter` | Operators: `eq`, `ne`, `lt`, `gt`, `lte`, `gte`, `like`, `in`, `nin`, `includes`, `excludes` |
| `display-info` | Main field and one more field in the result list |
| `matching-info` | Fields in which the user's text is searched |
| `value` | ID of the selected record |
| Limits | Encrypted fields are not supported. It needs a connection to the server. |

::vs
| Standard web | LWC |
|---|---|
| `<input type="file">` + own upload code | `lightning-file-upload` stores the file in Salesforce |
| Search field with own requests | `lightning-record-picker` |

> [old]
> Old projects have a "custom lookup" component with an Apex SOSL search. For new work, use the record picker.

::mistakes
| Mistake | Fix |
|---|---|
| Filter object is created in a template expression | Use a field, or a getter if the value changes |
| Upload before a record exists | `record-id` is needed. Create the record first. |
| Clearing is ignored | `event.detail.recordId` is `null` then. Handle it. |

::revise
- Picker: `object-api-name`, `filter`, `display-info`, `matching-info`, `onchange`.
- Upload: `record-id`, `accept`, `multiple`, `onuploadfinished`.

::practice
1. Write a filter for contacts of the account `this.accountId`.
2. What does the upload event contain?

## 11.6 Labels and internationalization

::what
A **custom label** is a text that an admin can translate. **Internationalization** (i18n) means that texts, numbers and dates follow the language and region of the user.

::why
Texts in the code cannot be translated or changed without a deployment. Numbers also differ: 1,250.50 in the USA is 1.250,50 in Germany.

::example
{{src labels/CustomLabels.labels-meta.xml}}
{{lwc labelsDemo:html,js}}

::output
```out
Your cart
3 items in the cart
₹1,250.00
15 January 2027          (user with the locale en-IN)
```

| Import | Value |
|---|---|
| `@salesforce/label/c.Cart_Title` | Custom label in the language of the user. `c` is the namespace. |
| `@salesforce/i18n/locale` | For example `en-IN` |
| `@salesforce/i18n/lang` | For example `en-US` |
| `@salesforce/i18n/currency` | For example `INR` |
| `@salesforce/i18n/timeZone` | For example `Asia/Kolkata` |

::java
In Apex you write `System.Label.Cart_Title` and `UserInfo.getLocale()`. In LWC you import them.

::vs
| Standard web | LWC |
|---|---|
| `Intl.NumberFormat('de-DE')` | The same class, with the imported locale |
| JSON files with translations | Custom labels and Translation Workbench |

::mistakes
| Mistake | Fix |
|---|---|
| Label name built at runtime | Imports are fixed. Import all labels, and choose one with an object. |
| Label directly in the template | Assign the import to a field first |
| Joining text pieces: `count + ' items'` | Use one label with a placeholder. The word order differs between languages. |

::revise
- Import label, assign it to a field, use the field.
- Base components format automatically. In JavaScript use `Intl` with the imported locale.

::practice
1. Why is one label "{0} of {1} done" better than two labels?
2. Which base component shows a date in the format of the user?

## 11.7 Permissions and the current user

::what
You can import facts about the user:

| Import | Value |
|---|---|
| `@salesforce/user/Id` | ID of the user |
| `@salesforce/user/isGuest` | `true` for a visitor of a site without login |
| `@salesforce/userPermission/ViewSetup` | `true` or `undefined` |
| `@salesforce/customPermission/Approve_Discount` | `true` or `undefined` |

A **custom permission** is a permission that you create for your own feature.

::why
Show a button only to users who may use it. This makes the page simpler for all others.

> [warn]
> Hiding a button is not security. A user can call your Apex method without the button. Always check the permission also in Apex, for example with `FeatureManagement.checkPermission('Approve_Discount')`.

::example
{{src customPermissions/Approve_Discount.customPermission-meta.xml}}
{{lwc permissionDemo:html,js}}

::output
```out
User: Asha Rao
[Approve discount]                       with the custom permission
You cannot approve discounts.            without it
```

The permission set `LWC_Notes_User` in the code folder contains the custom permission and the access to the Apex classes.

::vs
Standard web applications ask their server which rights a user has. In LWC the import gives the answer.

::mistakes
| Mistake | Fix |
|---|---|
| Check of the profile name | Use a custom permission. Profile names can change. |
| `CAN_APPROVE === false` | The value is `undefined`, not `false`. Use `!CAN_APPROVE`. |
| Check only in LWC | Check in Apex too |

::revise
- Permission import = `true` or `undefined`.
- UI check = comfort. Server check = security.

::practice
1. Why is a custom permission better than a profile name?
2. A user without the permission opens the browser tools and calls the Apex method. What must stop the user?

## Answers for Module 11

**11.1**
1. `{ type: 'standard__recordPage', attributes: { recordId: this.recordId, actionName: 'edit' } }`
2. The user can open it in a new tab, copy it and see the target. Keyboards and screen readers also support links.

**11.2**
1. `await` is missing. `ok` is a promise, and a promise is truthy, so the record is always deleted.
2. `variant: 'error'` and `mode: 'sticky'`

**11.3**
1. As an option of `open()`, which sets the `@api` property with the same name.
2. The result is `undefined`.

**11.4**
1. An array with one object for each changed row. Each object has the key field and only the changed fields.
2. Add a flat field in the row, for example `accountName: row.Account?.Name`, and use it as `fieldName`.

**11.5**
1. `{ criteria: [{ fieldPath: 'AccountId', operator: 'eq', value: this.accountId }] }`
2. `event.detail.files`, an array with `name` and `documentId` for each file.

**11.6**
1. The translator can change the word order.
2. `lightning-formatted-date-time`

**11.7**
1. It describes the feature, can be given with permission sets, and does not depend on a name.
2. The check in Apex, plus user mode for the data.

::cheat Module 11 cheat sheet

### Navigation
```js
class X extends NavigationMixin(LightningElement)
this[NavigationMixin.Navigate]({
  type: 'standard__recordPage',
  attributes: { recordId, actionName: 'view' } });
const url = await
  this[NavigationMixin.GenerateUrl](page);
```

### Messages
```js
this.dispatchEvent(new ShowToastEvent({
  title, message, variant: 'success' }));
const ok = await LightningConfirm.open({
  label, message });
```

### Modal
```js
class M extends LightningModal {
  @api name;
  save() { this.close(this.value); } }
const r = await M.open({
  size: 'small', name: 'x' });
```
- `undefined` = cancelled

### Datatable
```html
<lightning-datatable key-field="Id"
  data={rows} columns={columns}
  draft-values={draftValues}
  onsave={handleSave} onsort={handleSort}
  onrowaction={handleRowAction}>
</lightning-datatable>
```
- `event.detail.draftValues`
- `event.detail.action.name`, `event.detail.row`

### Imports
| Module | Value |
|---|---|
| `@salesforce/label/c.X` | Label |
| `@salesforce/i18n/locale` | Locale |
| `@salesforce/user/Id` | User ID |
| `@salesforce/customPermission/X` | `true` or `undefined` |
::endcheat
