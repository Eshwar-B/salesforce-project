# Master cheat sheet

The most important facts from all modules. Print it, or keep it open while you work. API version 68.0 (Winter '27).

::cheat 1. Component basics

### Files
```out
myCmp/
  myCmp.html
  myCmp.js
  myCmp.css
  myCmp.js-meta.xml
  __tests__/myCmp.test.js
```

### Names
| Place | Form |
|---|---|
| Folder, field | `myCmp`, `maxRows` |
| Class | `MyCmp` |
| Tag, attribute | `c-my-cmp`, `max-rows` |
| Event | `rowselect` → `onrowselect` |

### Class
```js
import { LightningElement, api, wire } from 'lwc';
export default class MyCmp
    extends LightningElement {
  @api recordId;
  rows = [];
  get hasRows() {
    return this.rows.length > 0;
  }
}
```

### Commands
```bash
sf template generate lightning component \
  --name myCmp --type lwc \
  --output-dir force-app/main/default/lwc
sf project deploy start
sf lightning dev component
npm run test:unit
```
::endcheat

::cheat 2. Template

### Directives
| Need | Write |
|---|---|
| Condition | `lwc:if={x}`, `lwc:elseif={y}`, `lwc:else` |
| Loop | `for:each={rows} for:item="row"` + `key={row.id}` |
| First, last | `iterator:it={rows}` |
| Element access | `lwc:ref="box"` → `this.refs.box` |
| Many attributes | `lwc:spread={props}` |
| Many events | `lwc:on={handlers}` |
| Library area | `lwc:dom="manual"` |
| Web component | `lwc:external` |
| Dynamic component | `<lwc:component lwc:is={ctor}>` |

### Slots
```html
<!-- child -->
<slot name="footer"></slot>
<slot></slot>
<!-- parent -->
<c-box><p slot="footer">x</p></c-box>
```

### Rules
- `{value}` without quotes
- Handler without brackets: `onclick={go}`
- Closing tag is needed
- No `id` selectors, no `<script>`, no `<style>`
::endcheat

::cheat 3. JavaScript

### Arrays
```js
rows.map((r) => ({ ...r, x: 1 }))   // change
rows.filter((r) => r.id !== id)     // remove
[...rows, newRow]                   // add
rows.find((r) => r.id === id)       // one
rows.reduce((s, r) => s + r.price, 0) // sum
[...rows].sort((a, b) => a.n - b.n) // sort
```

### Objects
```js
const { id, name } = row;
const copy = { ...row, name: 'New' };
row.owner?.name ?? 'none'
```

### Async
```js
async load() {
  try {
    const [a, b] = await Promise.all(
      [getA(), getB()]);
  } catch (e) { this.error = e; }
  finally { this.isLoading = false; }
}
```

### Different from Apex
- `===` compares type and value
- `undefined` and `null`
- `0`, `''`, `null`, `undefined`, `NaN` are falsy
- Text compare is case-sensitive
::endcheat

::cheat 4. CSS and SLDS

### CSS
```css
:host { display: block; }
.box {
  padding: 1rem;
  color: var(--slds-g-color-on-surface-1,
    #5c5c5c);
}
.row { display: flex; gap: 0.5rem; }
```
- Styles stay inside the component
- Base components: styling hooks

### SLDS
| Need | Class |
|---|---|
| Space inside | `slds-p-around_medium` |
| Space outside | `slds-m-top_small` |
| Grid | `slds-grid`, `slds-col`, `slds-size_1-of-2` |
| Box | `slds-box` |

### Base components
`lightning-card`, `lightning-button`, `lightning-input`, `lightning-combobox`, `lightning-datatable`, `lightning-record-picker`, `lightning-spinner`, `lightning-icon`
::endcheat

::cheat 5. Lifecycle and communication

### Lifecycle
| Hook | Use |
|---|---|
| `constructor` | Rarely. `super()` first. |
| `connectedCallback` | Load, subscribe |
| `renderedCallback` | DOM, with a flag |
| `disconnectedCallback` | Clean up |
| `errorCallback` | Errors of descendants |

Order: parent connected → child connected → child rendered → parent rendered

### Communication
| Relation | Way |
|---|---|
| Down | `@api` |
| Up | `CustomEvent` + `detail` |
| Tree | `defineState`, `fromContext` |
| Page | LMS |
| Flow | `FlowAttributeChangeEvent` |

```js
this.dispatchEvent(new CustomEvent(
  'rowselect', { detail: { id } }));
```
::endcheat

::cheat 6. Data

### Which tool
1. Record form
2. UI API: `getRecord`, `createRecord`
3. GraphQL: `lightning/graphql`
4. Apex

### Wire
```js
@wire(getRecord, { recordId: '$recordId',
  fields: [NAME] }) account;
get name() {
  return getFieldValue(
    this.account.data, NAME);
}
```

### Apex
```js
import find from '@salesforce/apex/Ctrl.find';
this.rows = await find({ key: this.key });
```

### Refresh
| Changed by | Call |
|---|---|
| LDS | nothing |
| Apex + LDS record | `notifyRecordUpdateAvailable` |
| Apex + wired Apex | `refreshApex(result)` |
| GraphQL | `refresh()` |
| Page | `new RefreshEvent()` |
::endcheat

::cheat 7. Platform

### User interface
```js
this[NavigationMixin.Navigate]({
  type: 'standard__recordPage',
  attributes: { recordId, actionName: 'view' } });

this.dispatchEvent(new ShowToastEvent({
  title: 'Saved', variant: 'success' }));

const ok = await LightningConfirm.open({
  label: 'Delete?', message: 'Sure?' });

const r = await MyModal.open({ size: 'small' });
```

### Imports
```js
import LABEL from '@salesforce/label/c.Name';
import URL from '@salesforce/resourceUrl/name';
import USER_ID from '@salesforce/user/Id';
import CAN from
  '@salesforce/customPermission/Name';
import FIELD from
  '@salesforce/schema/Account.Name';
```

### Targets
| Place | Target |
|---|---|
| Pages | `lightning__AppPage`, `HomePage`, `RecordPage` |
| Action | `lightning__RecordAction` |
| Flow | `lightning__FlowScreen`, `lightning__FlowAction` |
| URL | `lightning__UrlAddressable` |
| Site | `lightningCommunity__Page`, `Default` |
::endcheat

::cheat 8. Quality

### Before you deploy
- Loading, data, empty, error
- Permission check in Apex
- `with sharing`, `WITH USER_MODE`
- No `innerHTML`, no secrets
- Keyboard works, labels exist
- Lists have `LIMIT`
- ESLint and Jest are green

### First help
| Symptom | Reason |
|---|---|
| Wire is silent | `$` or undefined parameter |
| No rendering | Same object reference |
| Event not heard | Capital letters |
| Read-only error | Copy first |
| Old data | Refresh is missing |

### Old → new
| Old | New |
|---|---|
| `if:true` | `lwc:if` |
| `getRecordNotifyChange` | `notifyRecordUpdateAvailable` |
| `lightning/uiGraphQLApi` | `lightning/graphql` |
| `WITH SECURITY_ENFORCED` | `WITH USER_MODE` |
| `pubsub` | LMS |
| `alert()`, `confirm()` | `lightning/alert`, `lightning/confirm` |
| Lightning Out (beta) | Lightning Out 2.0 |
::endcheat
