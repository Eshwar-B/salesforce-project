# Module 8: Communication between components

A real page has many components. They must share data without knowing too much about each other.

## 8.1 Choose the right way

::what
The best way depends on the relation between the components.

| Relation | Way | Topic |
|---|---|---|
| Parent to child | `@api` property | 8.2 |
| Parent starts an action in a child | `@api` method | 8.2 |
| Child to parent | Custom event | 8.3 |
| Child to a component higher up | Event with `bubbles`, or a state manager | 8.4, 8.6 |
| Brothers and sisters under one parent | Event up, then property down | 8.3 |
| Many components in one tree with the same data | State manager | 8.6 |
| Separate components on a Lightning page | Lightning Message Service (LMS) | 8.5 |
| LWC, Aura and Visualforce together | LMS | 8.5 |
| LWC and Flow | `@api` and flow events | 8.7, 8.8 |
| Through the URL | Navigation state (Module 11) | 11.1 |

::diagram
```flow Decision
Are both components in the same component tree?
-> no: they were placed separately on the page
Use LMS | publish and subscribe on a message channel
-> yes: is one the direct parent of the other?
Use property and event | the simplest solution
-> no: several levels, many readers
Use a state manager | the top component provides it
```

::why
The simplest way that works is the best way. LMS for a parent and its child makes the code hard to follow.

::example
In this module you build a cart (events), a pair of independent components (LMS), an order page (state manager) and two Flow components.

::output
```out
c-cart            property down, event up
c-lms-publisher   message channel to c-lms-subscriber
c-order-page      state manager for all its children
c-flow-rating     value goes to the flow
```

::deep
Three questions are enough to choose:

1. **Is one component inside the other?** Yes: property down, event up. This is the most frequent case.
2. **Are there several levels between them?** Then you would pass the same property through components that do not need it. This is called **prop drilling**. A state manager avoids it.
3. **Are they separate on the page?** Then no component is above both in your own code. Use LMS.

**Example.** A page shows a list of accounts and the details of one account.

| How the page is built | Way |
|---|---|
| One component `c-account-page` contains the list and the details | List sends an event `accountselect`. The page stores the ID and gives it to the details as property. |
| An admin placed the list and the details as two components in App Builder | LMS |
| List, details, map and history are deep in one tree and all use the selected account | State manager |

::vs
| Standard web | LWC |
|---|---|
| Custom events | The same |
| `window` events or global variables | LMS or state manager. Global variables are not safe. |
| Redux, React Context | State managers (`@lwc/state`) |

::mistakes
| Mistake | Fix |
|---|---|
| LMS for everything | Use property and event inside one tree |
| Passing one value through five levels | Use a state manager |

> [old]
> A `pubsub` module (copied from a Salesforce sample) was used before LMS. Replace it with LMS.

::revise
- Down: property. Up: event. Separate: LMS. Shared tree: state manager.

::practice
1. Two components are placed separately on a record page. How do they communicate?
2. A child must tell its parent that a row was selected. Which way do you use?

## 8.2 Parent to child

::what
The parent writes a value into an attribute of the child tag. The child receives it in an `@api` property. When the value in the parent changes, the child gets the new value and renders again.

::why
Use it for all data that the parent owns. The child becomes reusable, because it does not know where the data comes from.

::diagram
```flow Property down
c-product-shelf | routerPrice = 250
-> price={routerPrice}
c-product-tile | @api price
-> the parent changes routerPrice to 300
c-product-tile renders again | Price: 300
```

::example
Look at `productShelf` and `productTile` in topic 7.3. They show all parts:

```html Four kinds of values
<c-product-tile
    name="Router"
    price={routerPrice}
    featured
    lwc:ref="tile"
></c-product-tile>
```

| Line | What the child gets |
|---|---|
| `name="Router"` | Fixed text |
| `price={routerPrice}` | Value of the field, with its type |
| `featured` | Boolean `true` |
| `lwc:ref="tile"` | Nothing. The parent can now call `this.refs.tile.clearNotes()`. |

::output
```out
Router   Price: 250   Featured product
```

::walk
**What happens when the parent changes the value**

1. The handler in the parent sets `this.routerPrice = 300`.
2. The parent renders. It compares the old and the new value of each attribute.
3. `price` is different, so LWC writes 300 into the property of the child.
4. The child renders, because an `@api` field has a new value.

**Objects need one more thought.** The child gets the *reference* of the object and not a copy. The parent must create a new object, or the child does not notice the change:

```js Object to a child
customer = { name: 'Asha', city: 'Hyderabad' };

handleMove() {
    // this.customer.city = 'Pune';   the child would not change
    this.customer = { ...this.customer, city: 'Pune' };
}
```

In the child, the object is read-only. `this.customer.city = 'Pune'` throws an error there. If the child needs its own version, it makes a copy in a setter (topic 7.4).

**Property or method?**

| Question | Property | Method |
|---|---|---|
| What does it describe? | A state: "the price is 300" | An action: "set the focus now" |
| Who remembers it? | LWC. A new child gets the current value. | Nobody. The child must exist at this moment. |
| Example | `price`, `isOpen`, `items` | `focus()`, `validate()`, `clearNotes()` |

::java
A property is like a constructor argument or a setter. A public method is like a method call on an object. Prefer the property.

::vs
| Standard web component | LWC |
|---|---|
| Attributes are text | Properties keep the type |
| `element.price = 5` in JavaScript | `price={value}` in the template |

::mistakes
| Mistake | Fix |
|---|---|
| Child changes the object of the parent | It is read-only. Copy it, or send an event. |
| Parent changes one key in an object, and the child does not update | Assign a new object in the parent |
| Calling a child method in `connectedCallback` of the parent | The child does not exist yet. Call it in a handler or in `renderedCallback`. |

::revise
- `item-name={value}` sets `@api itemName`.
- Property for state, method for an action such as focus or reset.

::practice
1. The child has `@api maxRows`. Write the attribute that sends the number 10 from the field `limit`.
2. When do you call a child method instead of setting a property?

## 8.3 Child to parent with custom events

::what
A **custom event** is an event that you define. The child creates and sends it. To send an event is also called to **dispatch** it. The parent listens with `on` + the event name.

::why
The child does not need to know its parent. The same child works in many places.

::diagram
```seq The cart example
actors: User, c-quantity-picker, c-cart
User -> c-quantity-picker: clicks plus
c-quantity-picker -> c-cart: event quantitychange with productId and quantity
c-cart -> c-cart: makes a new lines array
c-cart --> c-quantity-picker: new quantity as a property
note: The child never changes its own @api property.
```

::example
{{lwc quantityPicker}}
{{lwc cart:html,js}}

::output
```out
Router   [-] 1 [+]
Cable    [-] 2 [+]
Total: 270
After one click on + for Router: Total: 520
```

**Rules for event names**

- Only small letters: `quantitychange`. No spaces and no capital letters. An underscore is allowed.
- Do not start the name with `on`. The listener adds `on`: `onquantitychange`.
- Put the data in `detail`. Send small values such as an ID, not a complete record.

::walk
**A click on "+" next to Router, from start to end**

1. `lightning-button-icon` sends `click`. LWC calls `handleMore()` in the child.
2. `this.quantity + 1` is 2. The child does not store it. It calls `sendQuantity(2)`.
3. `new CustomEvent('quantitychange', { detail: ... })` creates the event. `detail` contains `{ productId: 'p1', quantity: 2 }`. Writing only `quantity` is a short form for `quantity: quantity`.
4. `this.dispatchEvent(...)` sends it from the tag `<c-quantity-picker>`.
5. The cart listens on this tag with `onquantitychange`. LWC calls `handleQuantityChange(event)`.
6. `const { productId, quantity } = event.detail;` takes both values out.
7. `map` goes through all lines. The line with the ID `p1` is replaced by a copy with the new quantity. The other lines stay the same.
8. `lines` has a new array, so the cart renders. `total` is calculated: 250 × 2 + 10 × 2 = 520.
9. The cart gives `quantity={2}` to the first child. The child shows 2.

**Why does the child not count itself?** There would be two numbers for the same thing: one in the child and one in the cart. After a failed save, or when another component changes the cart, they would be different. With one owner, the display is always correct. This rule is called **single source of truth**.

**The getter `total`.** `reduce` starts with `sum = 0`. For each line it adds `price * quantity`. The last value of `sum` is the result.

**`disabled={isMinimum}`** stops the user at 1. The picker reads the value, but it still does not change it.

::java
Dispatching an event is like publishing a platform event for one page: the sender does not know who listens.

::vs
| Same | Different in LWC |
|---|---|
| `new CustomEvent(name, { detail })`, `dispatchEvent` | The parent uses `onname={handler}` in the template |
| `addEventListener` | Also possible, but the template way is preferred |

::mistakes
| Mistake | Fix |
|---|---|
| `new CustomEvent('quantityChange')` | The template cannot listen to names with capital letters. The compiler refuses `onquantityChange`. |
| `new CustomEvent('select', { id: 5 })` | Data must be in `detail`: `{ detail: { id: 5 } }` |
| Sending an object from `@api` or a field in `detail` | Copy it: `{ detail: { ...this.row } }`. Otherwise the receiver works with your object. |
| Event is sent, but nothing happens | Compare the name with the listener, letter by letter |

::revise
- Child: `this.dispatchEvent(new CustomEvent('name', { detail: {...} }))`
- Parent: `onname={handleName}` and `event.detail`

::practice
1. Write the code of a child that sends the event `rowselect` with the record ID.
2. Why is `onRowSelect={...}` wrong?

## 8.4 Event propagation: bubbles and composed

::what
**Propagation** is the way of an event through the DOM. **Bubbling** means that the event moves up from the element to its ancestors.

Two settings control it. The default of both is `false`.

| `bubbles` | `composed` | Who can hear it |
|---|---|---|
| false | false | Only a listener on the child tag itself |
| true | false | Also elements above the child, but only inside the template that contains the child |
| true | true | Everything above, through all component borders |

::why
Use the default first. It makes a clear contract between a child and its parent. Use `bubbles: true` if the listener is on a container element, for example one handler on a `ul` for all rows. Use `composed: true` only when you really need it, because every component above can hear the event. It becomes part of your public interface.

::diagram
```nest Where the events of c-event-inner arrive
c-event-outer | hears: global
  c-event-middle | its div hears: local, global
    div with listeners
      c-event-inner | sends: quiet, local, global
```

::example
{{lwc eventInner:html,js}}
{{lwc eventMiddle:html,js}}
{{lwc eventOuter:html,js}}

::output
```out
Middle heard: local, global
Outer heard: global
```

The event `quiet` is not heard at all, because the listener is on the `div` and not on `<c-event-inner>` itself.

**Retargeting.** When an event crosses a component border, `event.target` changes to the component tag. The inner element stays hidden. So put all necessary data in `detail`.

::walk
The button in `eventInner` sends three events. Follow each one on its way up:

| Station on the way up | `quiet` | `local` | `global` |
|---|---|---|---|
| Tag `<c-event-inner>` | arrives, but there is no listener | passes | passes |
| `div` in the template of `eventMiddle` | does not arrive | **heard** | **heard** |
| Border of `eventMiddle` | | stops here | passes |
| Tag `<c-event-middle>` in `eventOuter` | | | **heard** |
| Everything above, up to the page | | | passes |

**The handler.** `event.type` contains the name of the event. So one method can handle all three. `[...this.names, event.type]` creates a new array, and the screen changes.

**`heard` with `||`.** `[].join(', ')` gives an empty text. An empty text counts as false, so the getter returns `'nothing'`.

**Stop an event.** `event.stopPropagation()` in a handler stops the way up at this point. Use it rarely. Components above cannot know that the event existed.

**How to decide**

1. Can the parent put the listener directly on the child tag? Use the default. This is nearly always possible.
2. Is the listener on an element around many children, for example a list? Use `bubbles: true`.
3. Must a component two levels higher hear it? First think about sending the event again from the middle component, or about a state manager. `composed: true` is the last choice.

::vs
| Standard web | LWC |
|---|---|
| Capture phase (event moves down first) | LWC supports only the bubbling phase |
| `click` bubbles and is composed | The same. You hear a click on `<c-child onclick={...}>`. |

::mistakes
| Mistake | Fix |
|---|---|
| `bubbles: true, composed: true` on every event | Start with the default |
| `event.target.dataset.id` is `undefined` in the parent | The target is the child tag. Use `event.detail`. |
| Same event is handled twice | A second component above also listens. Call `event.stopPropagation()`, or use a more specific name. |

::revise
- Default: only on the child tag.
- `bubbles` = up inside the same template. `composed` = through borders.
- After a border, `target` is the component tag.

::practice
1. One listener on a `div` must hear events of ten child components in it. Which setting do you need?
2. Why should you avoid `composed: true`?

## 8.5 Lightning Message Service (LMS)

::what
**Lightning Message Service** sends messages between components that have no parent-child relation. A **message channel** is a metadata file that names the topic and its fields. One component *publishes* a message, and others *subscribe* to the channel.

::why
| Where LMS works | Where it does not |
|---|---|
| Lightning Experience, standard and console | Between two browser tabs |
| Salesforce mobile app, for LWC and Aura | Visualforce in the mobile app |
| Experience Builder sites (Aura and LWR), for LWC and Aura | Visualforce in sites |

::diagram
```flow Publish and subscribe
c-lms-publisher | publish(context, RECORD_SELECTED, { recordId, recordName })
-> message
Message channel RecordSelected__c | recordId, recordName
-> to all subscribers
c-lms-subscriber, an Aura component, a Visualforce page
```

::example
{{src messageChannels/RecordSelected.messageChannel-meta.xml}}
{{lwc lmsPublisher:html,js}}
{{lwc lmsSubscriber:html,js}}

::output
```out
Subscriber at the start:        Selected: nothing yet
Click "Globex" in the publisher: Selected: Globex
```

**Scope.** Without `APPLICATION_SCOPE`, a component receives messages only while it is in the active area, for example the active tab. With `APPLICATION_SCOPE`, it receives messages from everywhere in the application. This matters in console apps.

::walk
**The channel.** The file `RecordSelected.messageChannel-meta.xml` is only a definition. It names two fields: `recordId` and `recordName`. In JavaScript you import it with the ending `__c`: `RecordSelected__c`. `isExposed` is `false`, so only components of the same namespace can use it.

**The publisher**

1. `@wire(MessageContext)` gives an object that connects this component with the service. You only pass it on.
2. The click handler finds the account that belongs to the button.
3. `publish(context, channel, message)` sends a simple object. Its keys are the field names of the channel.

**The subscriber**

1. `connectedCallback` is the right place to subscribe. The component is on the page and can receive messages.
2. `if (this.subscription) return;` avoids a second subscription. `connectedCallback` runs again when the component is moved in the DOM. With two subscriptions, each message would be handled twice.
3. `subscribe(...)` returns an object. Keep it, because `unsubscribe` needs it.
4. `(message) => this.handleMessage(message)` is an arrow function, so `this` is the component.
5. `disconnectedCallback` ends the subscription.

**What LMS does not do**

| Expectation | Reality |
|---|---|
| A component that is opened later gets the last message | No. LMS does not store messages. Load the start value in another way, for example from the record page. |
| The publisher gets an answer | No. The other side can publish its own message. |
| Functions or elements in a message | No. Send only simple data, best an ID. |

::java
LMS is similar to platform events, but it works only inside the browser page. Nothing goes to the server.

::vs
| Standard web | LWC |
|---|---|
| `window.dispatchEvent(...)` | LMS. It is safe with the security of Lightning. |
| `BroadcastChannel` for browser tabs | No equal in LMS |

::mistakes
| Mistake | Fix |
|---|---|
| `messageContext` is `undefined` | Subscribe in `connectedCallback`, not in the constructor. The class must have `@wire(MessageContext)`. |
| Old subscribers still react | Call `unsubscribe` in `disconnectedCallback` |
| Functions or symbols in the message | Send only plain data: text, numbers, Booleans, objects, arrays |
| Forgot `__c` in the import | File: `RecordSelected.messageChannel-meta.xml`. Import: `@salesforce/messageChannel/RecordSelected__c`. |
| A new subscriber misses an older message | LMS has no memory. Store the state in a record, URL or state manager if needed. |

::revise
- Channel file + `publish` + `subscribe` + `unsubscribe`.
- `@wire(MessageContext) messageContext;`
- `APPLICATION_SCOPE` for all tabs of the app.

::practice
1. Why do you call `unsubscribe`?
2. Can LMS send a message from one browser tab to another?

## 8.6 State managers

::what
A **state manager** keeps shared data, calculated values and actions in one JavaScript module, outside of the components. **State** means the current data of the user interface.

| Word | Meaning |
|---|---|
| `atom` | One piece of state |
| `computed` | A value that is calculated from atoms |
| action | A function that changes atoms with `setAtom` |
| provider | The component that creates the state manager |
| consumer | A component below that reads it with `fromContext` |

> [fact]
> State managers (`@lwc/state`) are generally available since Summer '26. They are not available in Experience Cloud sites.

::why
| Situation | Use |
|---|---|
| Data of one component | Fields |
| Parent and direct child | Property and event |
| Several levels and several readers in one tree | State manager |
| Separate components on a page | LMS |

::diagram
```nest The order example
c-order-page (provider) | order = orderState()
  [row] Consumers: order = fromContext(orderState)
    c-order-menu | calls order.value.addItem(product)
    c-order-summary | reads order.value.items and order.value.total
```

::example
{{lwc orderState:js}}
{{lwc orderPage:html,js}}
{{lwc orderMenu:html,js}}
{{lwc orderSummary:html,js}}

::output
```out
[Router] [Cable]
Items: 0   Total: 0
After a click on Router and on Cable:
Items: 2   Total: 260
```

Rules:

- Read values with `this.order.value.total`.
- Change values only with an action.
- The provider must create the state manager as a field of the class.
- A consumer has no value in its constructor. The value is ready in `connectedCallback` and later. That is why the getters use `?.`.
- `fromContext` finds the nearest provider above.

::walk
**The state module `orderState`**

1. `defineState` receives a function. LWC calls this function with three tools: `atom`, `computed` and `setAtom`.
2. `atom([])` creates one piece of state with the start value `[]`. Inside this module you read it with `items.value`.
3. `computed([items], (list) => ...)` has two parts: the atoms that it depends on, and a function. The function runs again when one of these atoms changes. `list` is the current value of `items`.
4. `addItem` does not `push`. It gives `setAtom` a new array.
5. `return { items, total, addItem, clear }` decides what components can see.

**The provider `orderPage`.** `order = orderState()` calls the function and creates one state. Two order pages on the screen have two separate states.

**The consumers.** `fromContext(orderState)` searches up in the tree for the nearest component that created this state. `this.order.value` then contains the current data and the actions.

**A click on "Router"**

1. `handleAdd` finds the product and calls `this.order.value.addItem(product)`.
2. `setAtom` stores the new array.
3. `total` depends on `items`, so it is calculated again: 250.
4. `orderSummary` reads `items` and `total`. It renders with the new values.
5. `orderPage` did nothing. It does not even know that something was added.

Compare this with events: the menu would send an event to the page, the page would store the items, and give them to the summary as a property. With two components this is fine. With ten components on four levels, the state manager is much clearer.

::java
A state manager is similar to a service class with private data, public getters and public methods. But every reader is informed when the data changes.

::vs
| Standard web | LWC |
|---|---|
| Redux, MobX, React Context | `@lwc/state` with the same basic idea |
| Library is installed with npm | Import from `@lwc/state`. No installation in the org is needed. |

::mistakes
| Mistake | Fix |
|---|---|
| `items.value.push(item)` in an action | `setAtom(items, [...items.value, item])` |
| Wire adapter inside a state manager | Not supported. Salesforce offers ready state managers for records and layouts in the `lightning` namespace. |
| State manager for everything | Use it only if several components share the data |
| `this.order.value` is `undefined` | No provider above, or you read it in the constructor |

> [note]
> A known limitation on the LWC issue tracker (issue 706) says that Live Preview does not support `@lwc/state`. Test these components in the org.

::revise
- `defineState(({ atom, computed, setAtom }) => { ... return { ... }; })`
- Provider: `state = myState();` Consumer: `state = fromContext(myState);`
- Read `.value`, change with actions.

::practice
1. Where do you create the state manager if a header and a list below the same page component need it?
2. Why must you use `setAtom` and not `push`?

## 8.7 LWC on a Flow screen

::what
A Flow screen can show your component. The flow sends values into `@api` properties. The component sends new values back with `FlowAttributeChangeEvent`.

::why
Admins build the process in Flow, and you add only the special part, for example a rating or a map.

::diagram
```seq Data between Flow and LWC
actors: Flow, c-flow-rating
Flow -> c-flow-rating: sets @api label and @api rating
c-flow-rating -> Flow: FlowAttributeChangeEvent for rating, value 4
Flow --> c-flow-rating: updates @api rating
Flow -> c-flow-rating: Next: calls validate()
c-flow-rating --> Flow: isValid true or false
```

::example
{{lwc flowRating}}

::output
```out
Your rating:  [1] [2] [3] [4] [5]
Next without a choice: "Choose a rating." The flow stays on the screen.
Next after a choice:   the flow continues, and the variable rating has the value 4.
```

| Import from `lightning/flowSupport` | Use |
|---|---|
| `FlowAttributeChangeEvent(name, value)` | Send a new output value |
| `FlowNavigationNextEvent()`, `BackEvent`, `PauseEvent`, `FinishEvent` | Your own buttons for navigation |
| `@api availableActions = []` | Set by the flow. It tells which of NEXT, BACK, PAUSE, FINISH are possible. |

`role` in the meta XML: `inputOnly`, `outputOnly`, or empty for both.

::walk
**The component**

1. `options` is made with `map`: five objects with `label` and `value`. The radio group works with text, so `String(n)` changes the number to text.
2. `selected` changes the number of the flow into text for the radio group.
3. `handleChange` changes the text back to a number, because the flow variable has the type Integer.
4. `new FlowAttributeChangeEvent('rating', newRating)` tells the flow: "the attribute `rating` has a new value". The first parameter must be the name of the `@api` property.
5. The component does not write `this.rating = ...`. The flow stores the value and sends it back into `rating`. This is the same rule as in topic 8.3: the parent owns the data. Here the parent is the flow.
6. The flow calls `validate()` when the user clicks Next. `{ isValid: false, errorMessage: '...' }` keeps the user on the screen.

**The meta XML of the example**

- `lightning__FlowScreen` makes the component visible in the Screen element of Flow Builder.
- `label` has `role="inputOnly"`. The admin can set it, but the flow does not offer it as an output.
- `rating` has no role. It is input and output.

**What the admin does**

1. Create a screen flow and add a Screen element.
2. Drag "Flow Rating" onto the screen and enter an API name, for example `Customer_Rating`.
3. Enter the text for "Label".
4. In a later element, use the value `rating` of `Customer_Rating`.

::vs
| Component inside an LWC parent | Component in a flow |
|---|---|
| Parent listens to your custom event | The flow listens to `FlowAttributeChangeEvent` |
| Parent calls your validation | The flow calls `validate()` |

::mistakes
| Mistake | Fix |
|---|---|
| `this.rating = 4` only | The flow does not know it. Send `FlowAttributeChangeEvent`. |
| Property name in the event is different from the `@api` name | It must be exactly the same text |
| Value is lost when the user goes back | Read the start value from the `@api` property, as `selected` does |
| Component is not in Flow Builder | Target `lightning__FlowScreen`, `isExposed` true |

::revise
- Target `lightning__FlowScreen`, properties in `targetConfig`.
- Output with `FlowAttributeChangeEvent`.
- `validate()` returns `{ isValid, errorMessage }`.

::practice
1. Why is it not enough to assign the `@api` property in the component?
2. What does `validate()` return if the input is wrong?

## 8.8 LWC as a Flow local action

::what
A **local action** runs JavaScript in the browser during a screen flow. It has no visible part. The flow calls the method `invoke()`. LWC local actions exist since Winter '26.

::why
Use it for browser tasks: open a record, open a URL, show a toast, refresh the page. For work with data, use flow elements or invocable Apex.

::example
{{lwc flowOpenRecord}}

::output
```out
The flow creates a case and then runs "Open Record (Flow Action)".
The browser opens the new case.
If recordId is empty, the flow follows the fault path.
```

::walk
1. The template is empty: `<template></template>`. The component has nothing to show.
2. `NavigationMixin(LightningElement)` adds the navigation functions (topic 11.1).
3. `recordId` is `@api`. The flow writes the value here before it calls the action.
4. The flow calls `invoke()`. You never call this method yourself.
5. If `recordId` is empty, `throw new Error(...)` ends the method. The flow continues on the **fault path**, the way that the admin drew for errors.
6. `Navigate` opens the record page.

**In Flow Builder**

1. Add an Action element, and search for "Open Record (Flow Action)".
2. Set "Record ID" to a variable, for example the ID of the case that the flow created.
3. Connect the fault path with a screen that shows an error text.

**Which kind of Flow extension is right?**

| Need | Use |
|---|---|
| The user sees or enters something | Component on a Flow screen (topic 8.7) |
| An action in the browser without a screen | Local action |
| Work with data or callouts, also in flows without a screen | Apex with `@InvocableMethod` |

::vs
| Aura local action (old) | LWC local action |
|---|---|
| `lightning:availableForFlowActions` | Target `lightning__FlowAction` |
| `invoke` function in the controller | `@api invoke()` |
| Promise with `$A` calls | `async` method. A thrown error goes to the fault path. |

::mistakes
| Mistake | Fix |
|---|---|
| Use in an autolaunched flow | Local actions need a browser, so they work only in screen flows |
| The action waits forever | Return a promise that always ends. An `async` method does this. |

::revise
- Target `lightning__FlowAction` + `@api invoke()`.
- Empty template.
- Error = fault path.

::practice
1. Why can a scheduled flow not use a local action?
2. How does the flow know that your action failed?

## Answers for Module 8

**8.1**
1. With LMS.
2. A custom event.

**8.2**
1. `max-rows={limit}`
2. For an action without a lasting state, for example focus, reset or validation.

**8.3**
1. `this.dispatchEvent(new CustomEvent('rowselect', { detail: { recordId: this.recordId } }));`
2. Attribute names in a template must be small letters. The event name must also be in small letters: `onrowselect`.

**8.4**
1. `bubbles: true`
2. Every component above can hear it. Then it is difficult to change, and names can collide.

**8.5**
1. Otherwise the handler stays active after the component is gone. This wastes memory and can cause errors.
2. No. It works inside one page.

**8.6**
1. In the page component, because it is above both.
2. `setAtom` informs all readers. `push` changes the array silently.

**8.7**
1. The flow keeps its own value. Only the event updates it.
2. `{ isValid: false, errorMessage: 'text' }`

**8.8**
1. It has no browser.
2. `invoke()` throws an error or returns a rejected promise.

::cheat Module 8 cheat sheet

### Choose
| Relation | Way |
|---|---|
| Parent to child | `@api` property |
| Child to parent | Custom event |
| Tree with many readers | State manager |
| Separate on the page | LMS |

### Event
```js
// child
this.dispatchEvent(new CustomEvent(
  'rowselect', { detail: { id: this.id } }));
```
```html
<!-- parent -->
<c-row onrowselect={handleSelect}></c-row>
```
- Small letters only, no `on` in the name
- Default: not bubbling, not composed

### LMS
```js
import { publish, subscribe, unsubscribe,
  APPLICATION_SCOPE, MessageContext }
  from 'lightning/messageService';
import CH from
  '@salesforce/messageChannel/RecordSelected__c';

@wire(MessageContext) ctx;
publish(this.ctx, CH, { recordId });
this.sub = subscribe(this.ctx, CH,
  (m) => this.handle(m),
  { scope: APPLICATION_SCOPE });
unsubscribe(this.sub);
```

### State manager
```js
export default defineState(
 ({ atom, computed, setAtom }) => {
  const items = atom([]);
  const count = computed([items],
    (list) => list.length);
  const add = (x) =>
    setAtom(items, [...items.value, x]);
  return { items, count, add };
});
// provider: s = myState();
// consumer: s = fromContext(myState);
// read: this.s.value.count
```

### Flow
- Screen: `FlowAttributeChangeEvent('rating', 4)`, `@api validate()`
- Local action: `@api async invoke()`
::endcheat
