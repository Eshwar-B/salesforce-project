# Module 15: Aura for LWC developers

**Aura** is the older component model of Salesforce. You do not need to master it. You need to read it, connect it with LWC, and replace it step by step.

## 15.1 When you still meet Aura

::what
Aura components came in 2014. LWC came in 2019. Both run on the same page. Salesforce recommends LWC for new components.

::why
| Situation | What to do |
|---|---|
| New component | LWC |
| Old Aura component works, and nothing changes | Leave it |
| Old Aura component needs a large change | Write a new LWC |
| A feature has no LWC support | Use a small Aura **wrapper**: an Aura component that only contains the LWC |

In the past, many features needed a wrapper: quick actions, own URL, utility bar, console, message service. Today LWC supports all of these directly. Before you write a wrapper, look in the current documentation.

::diagram
```nest What can contain what
Lightning page | can contain both
  Aura component
    Aura component | allowed
    LWC | allowed
  LWC
    LWC | allowed
    [row] Not allowed
      Aura component
```

::example
A simple rule for a project: "New code in LWC. Aura only as a thin cover without logic."

::output
```out
Aura contains LWC:  works
LWC contains Aura:  does not work
```

::deep
**Four questions before you touch an old Aura component**

1. **Is it still used?** Look for it in the pages, in other components and in quick actions. Unused code should be deleted, not migrated.
2. **Is there a standard feature today?** Many old components copy something that Dynamic Forms, a screen flow or a base component can do now.
3. **How large is the change?** For one new label, change the Aura file. For a new function, write an LWC.
4. **Who else depends on it?** Events and `aura:method` can be used by other components.

**Decision examples**

| Task | Decision |
|---|---|
| Fix a wrong label in an Aura component | Change one line in Aura |
| Add a search to an Aura list | Write the list as an LWC and put it into the Aura page |
| An Aura quick action opens an LWC | Remove the wrapper, use the target `lightning__RecordAction` |

::vs
| Aura | LWC |
|---|---|
| Own model of Salesforce | Web standards |
| `$A` framework functions | JavaScript modules |

::mistakes
| Mistake | Fix |
|---|---|
| Learning Aura first | Learn LWC first. Then Aura is easy to read. |
| Rewriting everything at once | Change components when you must touch them anyway |

::revise
- Aura can contain LWC. LWC cannot contain Aura.
- New work = LWC.

::practice
1. Can you use an Aura component inside your LWC template?
2. What is a thin wrapper?

## 15.2 Read an Aura component

::what
An Aura component is a folder (**bundle**) with several files:

| File | Content | In LWC |
|---|---|---|
| `helloAura.cmp` | Markup and attributes | `.html` and `@api` fields |
| `helloAuraController.js` | Event handlers | Methods in the class |
| `helloAuraHelper.js` | Shared functions | Methods or a module |
| `helloAuraRenderer.js` | Own rendering | `renderedCallback` |
| `helloAura.css` | Styles, start with `.THIS` | `.css` |
| `helloAura.design` | Settings for App Builder | `targetConfigs` |
| `helloAura.cmp-meta.xml` | API version | `.js-meta.xml` |

::why
In older orgs you must fix or replace such components. For this you must understand what they do.

::example
{{src aura/helloAura/helloAura.cmp}}
{{src aura/helloAura/helloAuraController.js}}
{{src aura/helloAura/helloAuraHelper.js}}

::output
```out
Accounts
Acme
Globex
[Reload]
```

**The two dots that confuse everybody**

| Expression | In the `.cmp` file | In JavaScript |
|---|---|---|
| `v.` | View: attribute of the component, `{!v.title}` | `component.get('v.title')` |
| `c.` | Client-side controller, `{!c.doInit}` | **Apex** controller, `component.get('c.getAccounts')` |

**Side by side**

| Task | Aura | LWC |
|---|---|---|
| Show a value | `{!v.name}` | `{name}` |
| Read a value | `component.get('v.name')` | `this.name` |
| Change a value | `component.set('v.name', x)` | `this.name = x` |
| Condition | `<aura:if isTrue="{!v.ok}">` | `<template lwc:if={ok}>` |
| Loop | `<aura:iteration items="{!v.rows}" var="row">` | `for:each={rows} for:item="row"` + `key` |
| Start | `<aura:handler name="init" ...>` | `connectedCallback` |
| Find an element | `component.find('tile')` with `aura:id` | `this.refs.tile` with `lwc:ref` |
| Call Apex | `$A.enqueueAction(action)` with a callback | `await method({ ... })` |
| Event to the parent | `<aura:registerEvent>`, `component.getEvent('x').fire()` | `this.dispatchEvent(new CustomEvent('x'))` |
| Event to the whole page | Application event | Lightning Message Service |
| Calculate in the markup | `{!v.a + v.b}` | Getter, or an expression from API 66.0 |
| Toast | `$A.get('e.force:showToast')` | `ShowToastEvent` |
| Navigation | `lightning:navigation` | `NavigationMixin` |
| Load or save one record | `force:recordData` | `getRecord`, `updateRecord` |

::walk
**How the example runs**

1. The page creates the component. `implements="flexipage:availableForAllPageTypes"` made it visible in App Builder. In LWC this is the meta XML.
2. The event `init` calls `doInit` in the client-side controller.
3. The controller does nothing itself. It calls the helper. This is a common Aura style: the controller receives events, the helper contains the logic.
4. `component.get('c.getAccounts')` prepares the Apex call.
5. `action.setCallback(this, function (response) {...})` says what should happen with the answer.
6. `$A.enqueueAction(action)` puts the call into a queue. The code continues at once.
7. Later the answer arrives. `response.getState()` tells you if the call was successful, for example `SUCCESS` or `ERROR`.
8. `component.set('v.accounts', ...)` changes the attribute, and Aura renders the list.

**The same thing in LWC** is one line: `@wire(getAccounts) accounts;`.

**The design file** contains the settings for App Builder:

{{src aura/helloAura/helloAura.design}}

**How to read an unknown Aura component**

1. Start with the `.cmp` file. Note the attributes and the handlers.
2. Follow each `{!c.name}` to the controller, and from there to the helper.
3. Search for `component.get('c.` to find all Apex calls.
4. Search for `.fire()` to find all events that it sends.
5. Now you can write down in five sentences what the component does. This is also the start of a migration.

::vs
| Aura | LWC |
|---|---|
| **Two-way binding**: a child can change the value of the parent with `{!v.x}` | One-way: property down, event up |
| Tag names in camelCase: `<c:orderList />` | kebab-case: `<c-order-list></c-order-list>` |
| Self-closing tags are allowed | Closing tag is needed |

::mistakes
| Mistake | Fix |
|---|---|
| `c.getAccounts` is searched in the client controller | In JavaScript, `c.` means Apex |
| `component.get` in a callback after the user left the page | Old code should check `component.isValid()`. In LWC this is not needed. |
| Code after `$A.enqueueAction` expects the result | The result is only in the callback |

::revise
- `v.` = value, `c.` = controller.
- Controller = handlers, helper = logic.

::practice
1. What does `component.set('v.accounts', data)` mean in LWC?
2. In which file do you search for the logic of `{!c.handleReload}`?

## 15.3 LWC inside Aura

::what
An Aura component can use your LWC as a child: `<c:quantityPicker />`.

::why
You can replace a large Aura page step by step. First replace the small parts.

::example
{{src aura/lwcInAura/lwcInAura.cmp}}
{{src aura/lwcInAura/lwcInAuraController.js}}

::output
```out
[-] 1 [+]      Quantity in Aura: 1
After a click on +:  Quantity in Aura: 2
[Clear notes] calls clearNotes() of the LWC
```

| Direction | How |
|---|---|
| Aura to LWC, value | Attribute in camelCase: `productId="p1"` |
| Aura to LWC, action | `component.find('tile').clearNotes()`: an `@api` method |
| LWC to Aura | Custom event. Listen with `onquantitychange="{!c.handler}"`. Read with `event.getParam('quantity')`. |

::walk
1. `<c:quantityPicker>` is your LWC. In Aura markup, names are in camelCase: `productId`, not `product-id`.
2. `quantity="{!v.quantity}"` gives the value of the Aura attribute to the `@api` property.
3. The user clicks "+". The LWC sends the event `quantitychange`.
4. `onquantitychange="{!c.handleQuantityChange}"` calls the Aura controller.
5. `event.getParam('quantity')` reads one key of `detail`.
6. `component.set('v.quantity', ...)` changes the Aura attribute. The new value goes down to the LWC, and it shows 2.

The rule of topic 8.3 is the same here: the parent owns the data. The LWC does not notice that its parent is Aura.

**Calling a method**

1. `aura:id="tile"` is the Aura version of `lwc:ref`.
2. `component.find('tile')` finds the element.
3. `.clearNotes()` works, because it is an `@api` method.

The LWC must exist at this moment. In `init` it is too early, because Aura has not rendered yet. In a click handler it is safe.

**Names:** an LWC and an Aura component in the same namespace cannot have the same name.

::vs
| Parent is LWC | Parent is Aura |
|---|---|
| `<c-quantity-picker product-id={id}>` | `<c:quantityPicker productId="{!v.id}" />` |
| `event.detail.quantity` | `event.getParam('quantity')` |

::mistakes
| Mistake | Fix |
|---|---|
| `product-id` in Aura | Use `productId` |
| Calling an LWC method in the Aura `init` handler | The LWC is created only when the Aura component renders. Call the method later, for example after a click. |
| Event name with capital letters | Small letters, as in LWC |
| `aura:method` for a call from Aura to LWC | Use an `@api` method |

::revise
- camelCase attributes, `getParam`, `find('id').method()`.

::practice
1. The LWC sends `new CustomEvent('done', { detail: { total: 5 } })`. How does Aura read 5?
2. How does Aura call an action in the LWC?

## 15.4 LWC and Aura side by side

::what
If the two components are separate on the page, they communicate with the Lightning Message Service (topic 8.5). Both use the same message channel.

::why
Old application events do not reach LWC. LMS is the official bridge.

::example
{{src aura/auraLmsSubscriber/auraLmsSubscriber.cmp}}
{{src aura/auraLmsSubscriber/auraLmsSubscriberController.js}}

Publish from Aura:

```js
// markup: <lightning:messageChannel type="RecordSelected__c" aura:id="channel" />
component.find('channel').publish({ recordId: '001...', recordName: 'Acme' });
```

::output
```out
Click on "Globex" in c-lms-publisher (LWC)
Aura component: Selected: Globex
```

Logic can also be shared: put it in an LWC module (topic 4.1) and use a small LWC around it, or call `component.find('utils').myFunction()` for a service component without a template.

::walk
**The Aura subscriber**

1. `<lightning:messageChannel>` is a tag in the markup. It has no visible part.
2. `type="RecordSelected__c"` is the same channel as in the LWC of topic 8.5.
3. `scope="APPLICATION"` is the same as `APPLICATION_SCOPE` in LWC.
4. `onMessage="{!c.handleMessage}"` calls the controller for each message.
5. The handler gets the component and the message. `message.getParam('recordName')` reads one field.
6. There is no `subscribe` or `unsubscribe` call in this example. The tag does this work.

**The complete way of a message**

```seq LWC to Aura
actors: LWC publisher, Message service, Aura subscriber
LWC publisher -> Message service: publish(context, RECORD_SELECTED, data)
Message service -> Aura subscriber: onMessage
Aura subscriber -> Aura subscriber: component.set('v.recordName', ...)
```

**Three ways to connect Aura and LWC**

| Situation | Way |
|---|---|
| Aura contains LWC | Attribute, event, method (topic 15.3) |
| Both are separate on the page | Lightning Message Service |
| Both need the same function, for example a calculation | One LWC module. LWC uses `import`. Aura calls it through a small service component. |

::vs
| LWC | Aura |
|---|---|
| `subscribe(context, CHANNEL, handler)` | `<lightning:messageChannel onMessage="{!c.handleMessage}" />` |
| `message.recordName` | `message.getParam('recordName')` |

::mistakes
| Mistake | Fix |
|---|---|
| Application event for LWC | Use LMS |
| Channel name without `__c` | `type="RecordSelected__c"` |

::revise
- One channel for LWC, Aura and Visualforce.

::practice
1. How do an Aura component and an LWC communicate if they are separate on a page?
2. Which attribute gives messages from all tabs?

## 15.5 Move from Aura to LWC

::what
**Migration** means replacing old code with new code that does the same work.

::why
LWC is faster, easier to test and is where new features appear. But each change costs time and can cause errors, so choose carefully.

::diagram
```flow Order of a migration
List all Aura components | who uses them, how often do they change
-> remove
Unused components | delete them
-> replace
Components with a standard solution | record forms, dynamic pages, Flow
-> rewrite
Small components without children | leaves of the tree first
-> at the end
Containers and pages
```

::example
A part of `helloAura`, written again as LWC:

| Aura | LWC |
|---|---|
| `aura:attribute name="accounts"` | `@wire(getAccounts) accounts;` |
| `doInit` + helper + `$A.enqueueAction` | Not needed. The wire loads the data. |
| `aura:iteration` | `for:each` + `key` |
| `handleReload` | `refreshApex(this.wiredResult)` |

The complete result is `c-account-list-wired` in topic 10.2.

::output
```out
Aura: 3 files with about 60 lines.  LWC: 2 files, less code, and it can be tested with Jest.
```

::deep
**The migration in six steps, with `helloAura`**

**Step 1: write down what it does.** "Shows a card with the names of all accounts. If there are none, it shows a text. A button loads the list again. The admin can change the title."

**Step 2: move the attributes**

```xml Aura
<aura:attribute name="title" type="String" default="Accounts" />
<aura:attribute name="accounts" type="Account[]" />
```

```js LWC
@api title = 'Accounts'; // the admin sets it, so it is public
accounts;                // only for this component, so it is private
```

**Step 3: move the loading.** `init`, the controller method, the helper method, the callback and `$A.enqueueAction` become:

```js LWC
@wire(getAccounts)
wiredAccounts(result) {
    this.wiredResult = result;
    this.accounts = result.data;
    this.error = result.error;
}
```

**Step 4: move the markup**

```xml Aura
<aura:if isTrue="{!v.accounts.length > 0}">
    <aura:iteration items="{!v.accounts}" var="account">
        <p>{!account.Name}</p>
    </aura:iteration>
    <aura:set attribute="else"><p>No accounts found.</p></aura:set>
</aura:if>
```

```html LWC
<template lwc:if={hasAccounts}>
    <template for:each={accounts} for:item="account">
        <p key={account.Id}>{account.Name}</p>
    </template>
</template>
<p lwc:else>No accounts found.</p>
```

**Step 5: move the settings.** The `.design` file becomes `targetConfigs` in the meta XML.

**Step 6: test both side by side.** Put the old and the new component on a test page. Compare them with data, without data, and with a user who has fewer rights. Then exchange them on the real page, and delete the Aura component after some weeks.

**What has no direct translation**

| Aura | Think again |
|---|---|
| Application event | LMS, or a common parent |
| Two-way binding | Property down, event up |
| `$A.createComponent` | `lwc:if`, or `lwc:component` |
| `force:hasRecordId` | `@api recordId` |
| Component that extends another component | Smaller components and modules |

::vs
Do not translate line by line. Ask first: "What does the user need?" Then use the tools of LWC, for example wires and record forms.

::mistakes
| Mistake | Fix |
|---|---|
| Copying two-way binding | Property down, event up |
| Giving the new LWC the name of the old Aura component | Two components in one namespace cannot have the same name. Choose a new name. |
| No test before the change | Write down what the old component does. Check the new one against this list. |

::revise
- Remove, replace, rewrite: in this order.
- Start with small components at the end of the tree.

::practice
1. Which components do you migrate first?
2. What replaces an application event?

## Answers for Module 15

**15.1**
1. No.
2. An Aura component without own logic that only contains an LWC.

**15.2**
1. `this.accounts = data;`
2. In `helloAuraController.js`. It often calls a function in `helloAuraHelper.js`.

**15.3**
1. `event.getParam('total')`
2. `component.find('auraId').methodName()`. The method has `@api` in the LWC.

**15.4**
1. With the Lightning Message Service.
2. `scope="APPLICATION"`

**15.5**
1. Small components without children.
2. Lightning Message Service. Inside one component tree, events or a state manager.

::cheat Module 15 cheat sheet

### Read Aura
| Aura | LWC |
|---|---|
| `{!v.name}` | `{name}` |
| `component.get('v.x')` | `this.x` |
| `component.set('v.x', 1)` | `this.x = 1` |
| `aura:if` | `lwc:if` |
| `aura:iteration` | `for:each` |
| init handler | `connectedCallback` |
| `component.find('id')` | `this.refs.id` |
| `$A.enqueueAction` | `await apexMethod()` |
| Application event | LMS |

### `c.`
- In markup: client controller
- In JavaScript: Apex

### LWC in Aura
```html
<c:quantityPicker aura:id="picker"
  productId="p1"
  onquantitychange="{!c.handle}" />
```
```js
event.getParam('quantity');
component.find('picker').someApiMethod();
```

### Rules
- Aura can contain LWC, not the reverse
- New work in LWC
- Separate on the page: LMS

### Migration
1. Delete unused
2. Replace with standard features
3. Rewrite small parts first
::endcheat
