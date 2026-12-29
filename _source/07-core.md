# Module 7: LWC core

This is the most important module. It explains how a component gets data, when it renders, and how you control it. To **render** means to create or update the DOM from the template and the current data.

## 7.1 The parts of a component and the data flow

::what
A component has three kinds of data:

| Kind | Written as | Who can change it |
|---|---|---|
| **Private field** | `count = 0;` | Only this component |
| **Public property** | `@api recordId;` | The parent |
| **Wired data** | `@wire(...) account;` | Salesforce data services (Module 9) |

Data flows **down** from parent to child through properties. Information goes **up** from child to parent through events. This is called one-way data flow.

::diagram
```nest One component tree
c-cart (parent) | owns the data: lines
  [row] Children in the template
    c-quantity-picker | gets quantity as a property
    c-quantity-picker | sends the event quantitychange
```

```flow What happens after a change
A field gets a new value | this.count += 1
-> LWC notices the change
LWC marks the component | Only if the template uses this field
-> a very short time later, after your current code is finished
LWC renders the template again | It compares the old and the new result
-> only the differences
The DOM is updated | then renderedCallback() runs
```

::why
When you know this cycle, you can answer most LWC questions: why the screen did not change, why a loop is endless, and why an element is not in the DOM yet.

::example
You have seen this cycle in every example of Modules 2 to 4. A small test makes it visible:

```js Render happens after your code
handleClick() {
    this.message = 'New';
    // The DOM still shows the old text on this line
    const text = this.template.querySelector('p').textContent;
    // LWC renders after this method is finished
}
```

::output
```out
text contains the OLD message. After the method, the page shows "New".
```

::java
A trigger or a controller method runs once and ends. A component lives as long as it is on the page. It keeps its state in fields, like an object in memory.

::vs
| Standard web | LWC |
|---|---|
| You update the DOM yourself | LWC updates it from your data |
| You decide when the update happens | LWC collects several changes and renders once |

::mistakes
| Mistake | Fix |
|---|---|
| Reading the DOM directly after changing a field | Read it in `renderedCallback()`, or calculate from data |
| Changing DOM text with `textContent` | Change the field that the template uses |

::revise
- Properties go down, events go up.
- Change data, not the DOM.
- Several changes in one method = one render.

::practice
1. A method changes three fields. How often does the component render?
2. Which kind of data can a child component change by itself?

## 7.2 Reactivity and @track

::what
**Reactivity** means that the screen follows the data. A field is **reactive** if a new value causes a new render.

Rules since Spring '20:

1. All fields of a component class are reactive. No decorator is needed.
2. LWC notices a **new value** in the field. For an object or array, this means a new object or array.
3. With `@track`, LWC also notices changes *inside* a plain object or array.

::why
| Situation | What to do |
|---|---|
| Text, number, Boolean | Assign the new value |
| Object or array | Create a new one with spread. This is the usual style. |
| Deep object with many small changes | `@track` can be simpler |
| `Date`, `Set`, `Map`, class instance | Always assign a new instance. `@track` does not look inside them. |

::diagram
```flow Does the screen update?
Did the field get a new value? | this.x = ...
-> no, only a part inside was changed
Is it a plain object or array with @track?
-> yes: the screen updates
-> no: the screen does not update, so make a copy
this.x = { ...this.x, city: 'Pune' }
```

::example
{{lwc reactivityLab}}

::output
```out
Count: 1
City: Pune
Tags: new, tag1
```

::vs
| Standard JavaScript class | LWC class |
|---|---|
| Changing a field has no effect on the page | Changing a field renders the component again |
| `list.push(x)` is normal | Use `this.list = [...this.list, x]`, or `@track` |

::mistakes
| Mistake | Fix |
|---|---|
| `this.address.city = 'Pune'` does nothing | `this.address = { ...this.address, city: 'Pune' }` |
| `this.rows.push(row)` does nothing | `this.rows = [...this.rows, row]` |
| `this.selected.add(id)` on a `Set` | `this.selected = new Set([...this.selected, id])` |
| Adding a new property to the component: `this.newField = 1` without a declaration | Declare the field in the class. Undeclared fields are not reactive. |
| `@track` on every field | Not needed. Use it only for changes inside an object or array. |

> [old]
> Code from before Spring '20 has `@track` on simple fields such as `@track name;`. You can remove it there.

::revise
- New value = new render.
- Objects and arrays: make a new one.
- `@track` = also changes inside plain objects and arrays.
- `Date`, `Set`, `Map`: always a new instance.

::practice
1. `this.items[0].done = true;` does not update the screen. Give two solutions.
2. Do you need `@track` for `isLoading = false;`?

## 7.3 Public properties and methods with @api

::what
`@api` makes a field or method **public**. A parent component, a Lightning page or a Flow can set the field or call the method.

::why
| Use | Example |
|---|---|
| Input from the parent | `@api price;` |
| Record page data, set by Salesforce | `@api recordId;` and `@api objectApiName;` |
| Setting in App Builder | `@api title;` + `<property>` in the meta XML |
| Action that the parent starts | `@api focusInput() { }` |

::example
{{lwc productTile}}
{{lwc productShelf:html,js}}

::output
```out
Router   Price: 250   Featured product   Notes: none
Cable    Price: 0                        Notes: none
"Raise price" -> Router price 300
"Clear notes" -> Router notes: cleared
```

Rules:

- `itemName` in JavaScript is `item-name` in the parent template.
- A child must not change its own `@api` property after it was set. It sends an event, and the parent changes the value.
- Objects and arrays that come through `@api` are read-only in the child.
- A Boolean public property has the default `false`. In HTML, the attribute is present for true, and missing for false.
- Use one decorator for each field. `@api` and `@track` together are not allowed.

::java
`@api` is like `public` in Java or Apex, and it also makes the member available in the template of the parent. Fields without `@api` are like `private`.

::vs
| Standard web component | LWC |
|---|---|
| `static observedAttributes` and `attributeChangedCallback` | `@api` |
| Attributes are always text | Properties can be objects, arrays, numbers and functions, with `{ }` |

::mistakes
| Mistake | Fix |
|---|---|
| Error "Invalid mutation: Cannot set ... of ... object. ... is read-only" | Copy the object: `this.local = { ...this.record }` |
| `price="250"` gives the text `'250'` | Use a binding `price={routerPrice}` for a number |
| `is-active="false"` | It is the text `'false'`, which is truthy. Use `is-active={isActive}`. |
| `@api get data` and `@api set data` | Write `@api` only once, on one of them |

::revise
- `@api` = public. Parent sets it, child reads it.
- Child wants a change: send an event.
- Public methods: call them with `this.refs.name.method()`.

::practice
1. A child has `@api record`. It must allow the user to edit a copy. What do you write?
2. Why is a Boolean with the default `true` a bad idea for `@api`?

## 7.4 Getters and setters

::what
A **getter** calculates a value when it is read. A **setter** runs when a value is assigned. Together with `@api`, a setter lets the child react to a new value from the parent.

::why
| Use a | For |
|---|---|
| Getter | Values that follow other fields: full name, `hasRows`, CSS class, labels |
| Setter with `@api` | Check, convert or copy the input, or start an action when the parent sends a new value |
| Template expression | Very short display logic (Module 2) |

::example
{{lwc temperature}}

::output
```out
Parent sends celsius={35}:   35 °C = 95 °F    Turn on the fan.
Parent sends celsius="abc":  0 °C = 32 °F
```

A typical pattern on record pages is a setter that starts work when a value arrives:

```js Copy incoming data
_items = [];

@api
get items() {
    return this._items;
}
set items(value) {
    // Make a copy that this component may change
    this._items = (value ?? []).map((item) => ({ ...item, isSelected: false }));
}
```

::java
Apex has properties with `get` and `set` blocks. The idea is the same. In JavaScript the stored value needs its own field, usually with an underscore: `_celsius`.

::vs
The syntax is standard JavaScript. Only `@api` and the use in the template are special to LWC.

::mistakes
| Mistake | Fix |
|---|---|
| Endless loop: `set name(v) { this.name = v; }` | Store in another field: `this._name = v` |
| Getter changes a field | A getter must only calculate. Changing a field in a getter causes extra renders or errors. |
| Heavy work in a getter | It runs at each render. Calculate once and store the result. |
| Using two `@api` values in one setter | The order in which they arrive is not guaranteed. Combine them in a getter or in `connectedCallback`. |

::revise
- Getter for calculated values, no side effects.
- `@api` setter to check or copy input.
- Store the value in `_name`.

::practice
1. Write a getter `isSaveDisabled` that is true when `name` is empty or `isLoading` is true.
2. Why does the setter store the value in `_celsius` and not in `celsius`?

## 7.5 Lifecycle hooks

::what
A **lifecycle hook** is a method that LWC calls at a certain moment in the life of a component. A **callback** in the name means "LWC calls it, not you".

| Hook | When | Use it for | Do not |
|---|---|---|---|
| `constructor()` | Object is created | Rarely needed. Call `super()` first. | Read `@api` values or the DOM |
| `connectedCallback()` | Component enters the page | Read `@api` values, start loading, subscribe, add listeners | Expect child elements to exist |
| `render()` | Before the template is chosen | Return another template, rare | Call it yourself |
| `renderedCallback()` | After *every* render | Work that needs the DOM: focus, chart library | Change reactive fields without a guard |
| `disconnectedCallback()` | Component leaves the page | Clean up timers, listeners, subscriptions | Forget it |
| `errorCallback(error, stack)` | A descendant component throws an error | Show a fallback message | Use it for your own errors |

::diagram
```seq First display of a parent with one child
actors: Parent, Child
Parent -> Parent: 1. constructor
Parent -> Parent: 2. connectedCallback
Parent -> Child: creates the child in its template
Child -> Child: 3. constructor
Child -> Child: 4. connectedCallback
Child -> Child: 5. renderedCallback
Child --> Parent: the child is ready
Parent -> Parent: 6. renderedCallback
note: Creation goes from the parent to the child. Rendered goes from the child to the parent.
```

::example
{{lwc lifecycleParent}}
{{lwc lifecycleChild}}

::output
```out
Page opens:
  parent constructor
  parent connectedCallback
  child constructor
  child connectedCallback, value = 1
  child renderedCallback, value = 1
  parent renderedCallback
Click "Change value":
  child renderedCallback, value = 2
  parent renderedCallback
Click "Show or hide":
  child disconnectedCallback, value = 2
  parent renderedCallback
```

**Error boundary.** A component with `errorCallback` protects the rest of the page from errors in its child components. It catches errors in lifecycle hooks, in rendering, and in event handlers that are written in the template of a child (`onclick={...}`). It does **not** catch errors after an `await`, in `setTimeout`, or in handlers that were added with `addEventListener`. Use `try` and `catch` there.

{{lwc errorBoundary:html,js}}

```out
Before: [Load risky part]
After:  This part of the page could not be shown: Settings are missing
```

::vs
| Standard web component | LWC |
|---|---|
| `connectedCallback`, `disconnectedCallback` | The same names and the same meaning |
| No hook after rendering | `renderedCallback` |
| `attributeChangedCallback` | Use an `@api` setter |
| `window.onerror` | `errorCallback` for descendant components |

::mistakes
| Mistake | Fix |
|---|---|
| Endless loop: a field changes in `renderedCallback` | Use a guard: `if (this.isReady) return; this.isReady = true;` |
| `this.template.querySelector` in `connectedCallback` gives `null` | The DOM is not ready. Use `renderedCallback`. |
| `recordId` is `undefined` in the constructor | Read it in `connectedCallback` or in a setter. In debug mode, LWC also logs an error when you read an `@api` value in the constructor. |
| Listener on `window` is never removed | Remove it in `disconnectedCallback` with the same function |
| `connectedCallback` runs twice | This happens when the component is moved in the DOM. Write the code so that a second run does no harm. |

::revise
- constructor, connected, rendered, disconnected.
- Connected: parent first. Rendered: child first.
- `renderedCallback` runs many times. Guard it.
- What you start in `connectedCallback`, you stop in `disconnectedCallback`.

::practice
1. In which hook do you load a chart library that draws into a `div`, and why?
2. Write the order of hooks for a parent with one child.
3. An `async` button handler of a child fails after `await saveOrder()`. Does `errorCallback` of the parent run?

## 7.6 Conditional rendering

::what
**Conditional rendering** shows a part of the template only when a condition is true. Use `lwc:if`, `lwc:elseif` and `lwc:else`. A part with a false condition is not hidden. It does not exist in the DOM.

::why
| Method | Element in the DOM? | Use it for |
|---|---|---|
| `lwc:if` | No, when false | Loading, error, data, empty states |
| CSS class `slds-hide` | Yes, but not visible | Keep user input in a hidden part, for example in tabs |

::example
{{lwc conditionalDemo:html,js}}

::output
```out
Loading...          -> Next step ->
Your order is being prepared.   -> Next step ->
Your order is on its way.
```

**The four states of a data component.** Use this pattern in all components that load data:

```html Loading, error, empty, data
<template lwc:if={isLoading}>
    <lightning-spinner alternative-text="Loading"></lightning-spinner>
</template>
<template lwc:elseif={error}>
    <c-error-panel errors={error}></c-error-panel>
</template>
<template lwc:elseif={hasRows}>
    <!-- show the rows -->
</template>
<template lwc:else>
    <p>No records found.</p>
</template>
```

::vs
| Standard web | LWC |
|---|---|
| `if` in JavaScript plus `element.hidden = true` | `lwc:if` in the template |
| Hidden elements stay in the DOM | The element and its child components are destroyed and created again |

::mistakes
| Mistake | Fix |
|---|---|
| `lwc:if={!isOpen}` or `lwc:if={count > 0}` | Use a getter |
| `lwc:elseif` after another element | It must follow directly after `lwc:if` or `lwc:elseif` |
| User input disappears after hide and show | The element was destroyed. Store the value in a field, or hide with CSS. |
| `this.refs.x` is `undefined` | The element is in a false branch. Check before use. |

> [old]
> `if:true={x}` and `if:false={x}` are no longer recommended. They may be removed in the future, and they are slower when you use several of them.

::revise
- `lwc:if` needs a simple property or getter.
- False branch = not in the DOM.
- Always plan four states: loading, error, empty, data.

::practice
1. When is `slds-hide` better than `lwc:if`?
2. Name the four states of a data component.

## 7.7 Lists: for:each, iterator and key

::what
`for:each` repeats a part of the template for each item in an array. `iterator` does the same and also tells you if the item is the first or last. **key** is a unique value for each repeated element. LWC uses it to find out which row changed.

::why
| Directive | Use it when |
|---|---|
| `for:each={items} for:item="item"` | Normal lists |
| `for:index="index"` | You need the position |
| `iterator:it={items}` | The first or last row is special. Use `it.value`, `it.index`, `it.first`, `it.last`. |

::diagram
```flow Why the key matters
Old list | A (key 1), B (key 2), C (key 3)
-> A is removed
With record IDs as keys | LWC removes only row 1. Rows B and C stay as they are.
-> with the index as key instead
Keys change from 0, 1, 2 to 0, 1 | LWC thinks that the last row is gone, and rewrites A to B and B to C. Input text and focus can end in the wrong row.
```

::example
{{lwc listDemo}}

::output
```out
1. Asha   [Remove Asha]
2. Ravi   [Remove Ravi]
3. Meera  [Remove Meera]
Asha, Ravi, Meera.
```

::java
`<template for:each={contacts} for:item="c">` = `for (Contact c : contacts)`

::vs
| Standard web | LWC |
|---|---|
| `list.innerHTML = items.map(...).join('')` | `for:each` |
| No key | `key` is required, and it must be text or a number |

::mistakes
| Mistake | Fix |
|---|---|
| Error "Missing key for element inside of iterator" | Add `key={item.Id}` to the first element inside the `template`. It is not placed on the `template` tag. |
| Key is an object or the index | The compiler refuses `key={index}`. Use the record ID or another stable, unique value. |
| `{contacts[0].Name}` in a component below API 66.0 | Use a getter |
| `for:each` over `undefined` | Give the field the default `[]` |
| Calculation for each row in the template | Prepare the rows in a getter with `map` |

::revise
- `for:each`, `for:item`, `key`.
- Key = stable and unique, usually `Id`.
- Prepare row data in JavaScript.

::practice
1. Write a loop over `cases` that shows `Subject` in a list.
2. When do you use `iterator` instead of `for:each`?

## 7.8 DOM access: refs and querySelector

::what
Sometimes you need the element itself, for example to set the focus. LWC gives two ways:

- `lwc:ref="name"` in the template and `this.refs.name` in JavaScript. This is the recommended way for one element.
- `this.template.querySelector('selector')` and `querySelectorAll` for several elements.

::why
Use DOM access for focus, validation of all inputs, calling a public method of a child, and libraries. Do not use it to read or write text that data binding can handle.

::example
{{lwc domRefs}}

::output
```out
[Focus email]  -> the cursor is in the Email input
[Count chips]  -> 3 chips, first is red
```

| You want | Use |
|---|---|
| One element of your template | `this.refs.email` |
| All inputs | `this.template.querySelectorAll('lightning-input')` |
| Content in your slot | `this.querySelector('p')`, without `template` |
| Your own component tag | `this.template.host` |
| An element of light DOM | `this.querySelector(...)` |

`querySelectorAll` returns a **NodeList**. It has `forEach`, but not `map`. Convert it: `[...this.template.querySelectorAll('lightning-input')]`.

::vs
| Standard web | LWC |
|---|---|
| `document.querySelector('.x')` finds everything | It does not find elements inside your component. Use `this.template`. |
| `document.getElementById('x')` | Do not use IDs. Use `lwc:ref` or a class. |
| `innerHTML = '...'` | Not allowed for normal elements. Use the template, or `lwc:dom="manual"` for a library (Module 12). |

::mistakes
| Mistake | Fix |
|---|---|
| `lwc:ref` inside `for:each` | Not supported. Use a class or `data-*` attribute with `querySelector`. |
| `this.refs` in the constructor or in `connectedCallback` | The template is not rendered yet. Use it in handlers or `renderedCallback`. |
| Reaching into a child: `this.template.querySelector('c-child p')` | Not possible. Call a public method of the child. |

::revise
- One element: `lwc:ref`. Many: `querySelectorAll`.
- `this.template` = my Shadow DOM. `this` = content that the parent passed in.
- Never use `document.querySelector` for your own elements.

::practice
1. Check all `lightning-input` elements and return true if all are valid.
2. Why is `this.refs.save` empty in `connectedCallback`?

## 7.9 Composition, light DOM and scoped slots

::what
- **Composition** means to build a big component from small ones.
- **Light DOM** means that a component renders without a Shadow DOM. Its elements are normal parts of the page.
- A **scoped slot** lets a child send data to the content that the parent wrote.

::why
| | Shadow DOM (default) | Light DOM |
|---|---|---|
| CSS from outside | Blocked | Works |
| Query from outside | Blocked | Works |
| Use | Almost all components | Experience Cloud themes, tools that need access to the elements (analytics, search engines), scoped slots |
| Security | Protected | Less protected. Do not show sensitive data. |

::example
{{lwc dataList:html,js}}
{{lwc dataListDemo}}

::output
```out
• Hyderabad (India)
• Austin (USA)
```

How to read it: `dataList` makes the loop and gives each item with `lwc:slot-bind`. `dataListDemo` receives it under the name `city` with `lwc:slot-data` and decides the look.

To make a light DOM component, you need both parts:

1. `static renderMode = 'light';` in JavaScript
2. `<template lwc:render-mode="light">` as the root in HTML

::vs
| Standard web | LWC light DOM |
|---|---|
| Normal page elements | The same, but LWC still controls and updates them |
| `this.shadowRoot.querySelector` | `this.querySelector`, because there is no `this.template` content |

CSS of a light DOM component goes to the whole page. Name the file `name.scoped.css` to keep the styles inside the component.

::mistakes
| Mistake | Fix |
|---|---|
| `this.template.querySelector` in light DOM returns `null` | Use `this.querySelector` or `this.refs` |
| Scoped slot in a Shadow DOM component | The child must use light DOM |
| One component with 1,000 lines | Split it into parts with one task each |

::revise
- Default is Shadow DOM. Choose light DOM only for a reason.
- Light DOM needs `renderMode` and `lwc:render-mode`.
- `lwc:slot-bind` in the child, `lwc:slot-data` in the parent.

::practice
1. Name one good reason for light DOM.
2. Which file name keeps the CSS of a light DOM component inside?

## 7.10 Dynamic components, lwc:spread and lwc:on

::what
- A **dynamic component** is chosen while the page runs: `<lwc:component lwc:is={componentClass}>`.
- `lwc:spread={object}` passes many properties at once.
- `lwc:on={object}` adds event listeners from an object. The key is the event name, and the value is the handler.

::why
Use a dynamic component when the type depends on data, for example a dashboard where each user chooses the tiles, or to load a heavy component only when it is needed. If you know the two or three possible components, use `lwc:if`. It is simpler and faster.

::example
{{lwc dynamicHost}}

::output
```out
Click "Show product":      Router, Price: 250, Notes: none
Click "Show temperature":  35 °C = 95 °F, Turn on the fan.
Click on the child:        The child was clicked
```

Rules:

- The meta XML needs the capability `lightning__dynamicComponent`.
- Lightning Web Security must be active in the org.
- `import('c/name')` with fixed text is best. Then Salesforce knows the dependency. `import(variable)` also works, but Salesforce cannot check it, and loading is slower.

::vs
| Standard web | LWC |
|---|---|
| `document.createElement('my-tag')` | `lwc:component` with `lwc:is` |
| `Object.assign(element, props)` | `lwc:spread={props}` |
| `addEventListener` in a loop | `lwc:on={handlers}` |

::mistakes
| Mistake | Fix |
|---|---|
| `lwc:is={'c-product-tile'}` | It needs the class (`module.default`), not text |
| Handler in `lwc:on` without arrow function | `this` can be wrong. Use an arrow function field. |
| Changing one key inside the `childProps` object | Create a new object |

::revise
- `await import('c/x')`, then `module.default`, then `lwc:is`.
- Capability in the meta XML.
- Prefer `lwc:if` for a few known components.

::practice
1. Which value does `lwc:is` need?
2. When is `lwc:if` better than a dynamic component?

## Answers for Module 7

**7.1**
1. Once. LWC collects the changes and renders after the method is finished.
2. Its private fields.

**7.2**
1. Use `@track items`, or make a new array: `this.items = this.items.map((item, i) => (i === 0 ? { ...item, done: true } : item));`
2. No. It is a simple value.

**7.3**
1. A setter or `connectedCallback` that stores a copy: `this.draft = { ...this.record };`
2. In HTML, a parent can only write the attribute (true) or leave it out. With the default `true`, it cannot be switched off without a binding.

**7.4**
1. `get isSaveDisabled() { return !this.name || this.isLoading; }`
2. Assigning to `celsius` inside its own setter would call the setter again without end.

**7.5**
1. In `renderedCallback` with a guard, because the `div` exists only after the first render.
2. Parent constructor, parent connected, child constructor, child connected, child rendered, parent rendered.
3. No. The error happens later, inside a promise. `errorCallback` gets only errors of lifecycle hooks, rendering and direct (synchronous) code of template handlers. Use `try` and `catch`.

**7.6**
1. When the hidden part must keep its state, for example text in inputs.
2. Loading, error, empty, data.

**7.7**
1. `<template for:each={cases} for:item="c"><li key={c.Id}>{c.Subject}</li></template>`
2. When the first or last item needs special treatment.

**7.8**
1. `return [...this.template.querySelectorAll('lightning-input')].map((i) => i.reportValidity()).every(Boolean);`
2. The template was not rendered yet.

**7.9**
1. A site theme must style the content of the component, or an external tool must read the elements.
2. `name.scoped.css`

**7.10**
1. A component class, usually `module.default` from `import()`.
2. When you know the few possible components in advance.

::cheat Module 7 cheat sheet

### Data
| Code | Meaning |
|---|---|
| `count = 0` | Private, reactive |
| `@api name` | Public, parent sets it |
| `@track list` | Also watches inside |

### New value, not change
```js
this.obj = { ...this.obj, city: 'Pune' };
this.list = [...this.list, item];
this.set = new Set([...this.set, id]);
```

### Setter pattern
```js
_v;
@api get value() { return this._v; }
set value(x) { this._v = x; }
```

### Lifecycle
| Hook | Use |
|---|---|
| `constructor` | `super()` first |
| `connectedCallback` | Load, subscribe |
| `renderedCallback` | DOM work with guard |
| `disconnectedCallback` | Clean up |
| `errorCallback` | Errors of descendants |

Order: P-constructor, P-connected, C-constructor, C-connected, C-rendered, P-rendered

### Template
```html
<p lwc:if={a}>A</p>
<p lwc:elseif={b}>B</p>
<p lwc:else>C</p>

<template for:each={rows} for:item="row">
  <li key={row.Id}>{row.Name}</li>
</template>
```

### DOM
- `lwc:ref="x"` and `this.refs.x`
- `this.template.querySelectorAll('...')`
- Not in `connectedCallback`

### Light DOM
- `static renderMode = 'light'`
- `<template lwc:render-mode="light">`

### Dynamic
```html
<lwc:component lwc:is={cls}
  lwc:spread={props} lwc:on={events}>
</lwc:component>
```
::endcheat
