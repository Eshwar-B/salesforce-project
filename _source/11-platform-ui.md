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

::walk
**The class line.** `NavigationMixin(LightningElement)` is a function call. It takes the base class and returns a new class that also has the navigation functions. Your class extends this new class. If you forget the mixin, `this[NavigationMixin.Navigate]` is `undefined`, and the click gives an error.

**Why the square brackets?** `NavigationMixin.Navigate` is not a normal method name. It is a special key that is stored in a variable. `this[key]` reads the method with this key. `this.Navigate(...)` does not work.

**`openRecord`** uses the getter `recordPage`. The same object is used for the button and for the link, so it is written only once.

**`newContact`**

1. `type: 'standard__objectPage'` with `actionName: 'new'` opens the standard form for a new record.
2. `encodeDefaultFieldValues` changes an object to a text that can be a part of a URL.
3. `AccountId` connects the new contact with the current account. The user does not need to search it.

**`openList`** opens a list view. `filterName` is the API name of the list view.

**The link**

1. `GenerateUrl` returns a promise, so the code needs `await`.
2. The result goes into the field `recordUrl`. Then the component renders again and the link appears.
3. A real link has advantages over a button: right click, "open in new tab", and it works with every screen reader.

**Which one?**

| The user wants to | Use |
|---|---|
| Go to another page as a result of an action, for example after saving | `Navigate` |
| Choose a page from a list, perhaps in a new tab | Link with `GenerateUrl` |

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

::walk
**The toast** is an event. `new ShowToastEvent({...})` creates it, and `this.dispatchEvent(...)` sends it. The page receives the event and shows the message. Your component does not wait for anything.

**Alert, confirm and prompt** are functions. `open({...})` shows a window and returns a promise. `await` waits until the user closes the window.

**`handleConfirm`, step by step**

1. `LightningConfirm.open(...)` shows the window.
2. The method pauses at `await`. The browser itself is not blocked.
3. The user clicks OK. The promise gives `true`, and the method continues.
4. `confirmed ? 'Deleted' : 'Nothing changed'` chooses the text. In real code you write `if (!confirmed) { return; }` and then delete.

**`handlePrompt`.** The result can be `null` (Cancel), an empty text (OK without a text), or a text. So the code asks exactly `reason === null`. With `if (!reason)`, an empty text would also count as Cancel.

**Why not `window.confirm()`?** Browsers block or limit these functions for content that comes from another domain. They also have no Salesforce design. The LWC modules replace them with the same names.

**Which message for which situation?**

| Situation | Message |
|---|---|
| Record is saved | Toast, `success` |
| One field is wrong | Text at the field: `setCustomValidity` |
| Saving failed because of a rule | Error panel next to the button, input stays |
| The server is not available | Toast, `error`, `mode: 'sticky'` |
| The user wants to delete something | Confirm |
| One short text is needed, for example a reason | Prompt |
| More than one input is needed | Modal (topic 11.3) |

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

::walk
**The way of the values**

| Step | Code | Value |
|---|---|---|
| 1. The parent opens the window | `DiscountModal.open({ productName: 'Router', startValue: 10 })` | |
| 2. The modal receives the values in its `@api` fields | `this.productName`, `this.startValue` | `'Router'`, `10` |
| 3. The user writes 15 and clicks "Apply" | `this.close(Number(input.value))` | `15` |
| 4. The promise of `open` is finished | `const discount = await ...` | `15` |
| 5. The parent shows the result | `this.result` | `'Discount: 15%'` |

**The modal class.** It extends `LightningModal`. This class gives you the function `close()`, the background, the X button, the focus inside the window, and the Esc key. You write only the content.

**The template.** Use the three parts `lightning-modal-header`, `lightning-modal-body` and `lightning-modal-footer`. The body scrolls when the content is long. Header and footer stay visible.

**`handleApply`** checks the input first. `reportValidity()` returns `false` if the value is empty or not between 1 and 50. Then the window stays open and the message is at the field.

**`handleCancel`** calls `close()` without a value. The X button and Esc also give `undefined`. So the parent needs only one check: `discount === undefined`.

**Why not `if (!discount)`?** The number 0 also counts as false. Here 0 is not allowed, but in another window it can be a correct result.

**The parent does not contain the modal in its template.** There is no `<c-discount-modal>`. `open()` creates it above the page.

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

The test class `ContactControllerTest` is shown below, after the explanation of the code.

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

::walk
**The columns.** `COLUMNS` is outside the class because it never changes.

| Column | How it works |
|---|---|
| Name | `type: 'url'` makes a link. `fieldName` is the address. `typeAttributes.label` with `{ fieldName: 'Name' }` means: take the text from the field `Name` of the same row. |
| Email | `sortable: true` shows the arrow in the header |
| Phone | `editable: true` shows the pencil |
| Last column | `type: 'action'` shows a small menu in each row |

**The rows.** The wire data has no `recordUrl`. `map` makes a new object for each contact, with all fields and the additional address.

**Sorting**

1. The user clicks on the header. The table only sends an event. It does not sort.
2. `factor` is 1 for ascending and -1 for descending. It turns the result around.
3. `[...this.rows]` copies the array, because `sort` changes the array itself.
4. `localeCompare` compares two texts in the order of the language. `?? ''` protects against empty fields.
5. `sortedBy` and `sortedDirection` tell the table where to show the arrow.

**Inline edit**

1. The user changes two phone numbers. The table collects them as **draft values** and shows Save and Cancel.
2. After Save, `event.detail.draftValues` contains only the changed fields and the `Id`:

```js draftValues
[
    { Id: '003A', Phone: '555-0200' },
    { Id: '003B', Phone: '555-0201' }
]
```

3. This is exactly the format that Apex needs for `List<Contact>`. One call saves all rows in one transaction.
4. `this.draftValues = []` closes the edit mode.
5. `refreshApex` loads the new values.
6. If the save fails, the code does not reach step 4. The user keeps the input and can correct it.

**Row action.** `event.detail.action.name` is the name from `rowActions`. `event.detail.row` is the complete row. The code asks the user first, then deletes, then refreshes.

**The Apex test class**

{{src classes/ContactControllerTest.cls}}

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

::walk
**The record picker**

1. `object-api-name="Account"` says which object is searched.
2. `filter` limits the result. Each criterion has a field, an operator and a value. `filterLogic: '1 OR 2'` uses the numbers of the criteria. Without `filterLogic`, all criteria must be true.
3. `displayInfo` decides what the user *sees* in the result list: the name, and below it the industry.
4. `matchingInfo` decides where the text of the user is *searched*: in the name and in the phone number.
5. `handlePick` receives the ID in `event.detail.recordId`. If the user clears the field, the value is `null`.

**The file upload**

1. `lwc:if={accountId}` shows the upload only after an account was chosen. The component needs `record-id`, because it connects each file with a record.
2. `accept` limits the types that the user can choose.
3. The upload runs without your code. Salesforce stores the file as a Salesforce File and links it to the record.
4. `onuploadfinished` tells you when it is finished. `event.detail.files` is a list with the name and the ID of each file.

**Filter that depends on another field.** The filter can be a getter. For example, a contact picker shows only contacts of the chosen account:

```js Dependent filter
// Show the contact picker only with lwc:if={accountId}
get contactFilter() {
    return {
        criteria: [
            { fieldPath: 'AccountId', operator: 'eq', value: this.accountId }
        ]
    };
}
```

When `accountId` changes, the template gets a new filter object.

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

::walk
1. `import CART_TITLE from '@salesforce/label/c.Cart_Title'` gives a finished text in the language of the user. It is a constant, not an object.
2. The template can read only fields of the class. So `label = { title: CART_TITLE }` puts the text into a field. With many labels, one object keeps them together.
3. The label `Cart_Items` contains a placeholder: `{0} items in the cart`. LWC does not fill it. `replace('{0}', this.itemCount)` does it.
4. `lightning-formatted-number` knows the user. It chooses the separators and the position of the currency sign.
5. In JavaScript, `Intl.DateTimeFormat(LOCALE, ...)` does the same for dates. `Intl` is a part of every browser.

**Why a placeholder and not `count + ' items'`?** The order of the words is different in other languages. With a placeholder, the translator can put the number in the correct place.

**The same values for three users**

| Locale | Number 1250.5 | Date 15 January 2027 (short) |
|---|---|---|
| `en-US` | 1,250.5 | 1/15/27 |
| `de-DE` | 1.250,5 | 15.01.27 |
| `en-IN` | 1,250.5 | 15/01/27 |

**Language and locale are two settings.** The language decides which translation of the label is used. The locale decides the format of numbers and dates. A user can work in English and still have the locale Germany.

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

::walk
1. `USER_ID` is known when the module is loaded. So the wire needs no `$`: `recordId: USER_ID`.
2. The name of the user is a normal field of the object User. `getRecord` reads it like every other record.
3. `CAN_APPROVE` is `true` or `undefined`. It is never `false`. The getter compares with `=== true`, so the template always gets a real Boolean.
4. `lwc:if` shows the button or the text.

**How a user gets the custom permission**

1. Setup > Custom Permissions > New: create `Approve_Discount`.
2. Open a permission set and add the custom permission.
3. Assign the permission set to the user.
4. The user reloads the page.

**The check in Apex** belongs to the same feature:

```apex The second check
if (!FeatureManagement.checkPermission('Approve_Discount')) {
    throw new AuraHandledException('You cannot approve discounts.');
}
```

**Which kind of check?**

| Question | Check |
|---|---|
| May the user see or change this *field* or *object*? | Nothing to write. LDS and user mode check it. |
| May the user use this *function* of the application? | Custom permission |
| May the user see this *record*? | Sharing, with `with sharing` |

Do not check the name of a profile. Profiles are renamed and copied, and then the code is wrong.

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
