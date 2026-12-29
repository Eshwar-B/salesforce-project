# Module 2: HTML for LWC

HTML describes what the user sees. In LWC, the HTML file is called a **template**, because the framework fills it with your data.

## 2.1 Elements, attributes and the template tag

::what
An **element** is one part of the page, for example a paragraph. You write it with an opening tag, content and a closing tag: `<p>Text</p>`. An **attribute** gives more information to an element. It is written in the opening tag as `name="value"`: `<a href="https://example.com">`.

Every LWC template has one **root**, the outermost tag, and it is always `<template>`.

::why
You use elements in every component. Choose the element by its *meaning*, not by its look. This is called **semantic HTML**. Screen readers and keyboards understand a `<button>`, but not a clickable `<div>`. A **screen reader** is a program that reads the page aloud for blind users.

| Element | Meaning | Typical use in LWC |
|---|---|---|
| `div` | Block without meaning | Group elements for layout |
| `span` | Part of a line without meaning | Style one word |
| `p`, `h1` to `h6` | Paragraph, headings | Text. Use heading levels in order. |
| `ul`, `ol`, `li` | List without order, ordered list, item | Lists from data |
| `a` | Link | Open a URL |
| `button` | Action in the page | Often replaced by `lightning-button` |
| `img` | Image | Always add `alt` text |
| `table`, `tr`, `th`, `td` | Table, row, header cell, data cell | Small static tables. Use `lightning-datatable` for records. |
| `section`, `article`, `header`, `footer` | Page parts with a meaning | Clear structure |

::diagram
```nest Parts of an element: <a href="/home">Open home</a>
[row] Element a
  Opening tag | <a href="/home">
  Content | Open home
  Closing tag | </a>
```

::example
{{lwc htmlBasics}}

::output
```out
Visit report
The customer was happy with the demo.
  • Product shown: Sales Cloud
  • Next step: send a quote
Open the product site   (link, opens a new tab)
Status: Completed
[ Already submitted ]   (grey, cannot be clicked)
```

**Boolean attributes** such as `disabled`, `required` and `hidden` are true when they are present. To make them false, remove the attribute.

::vs
| Same | Different in LWC |
|---|---|
| Elements, attributes, nesting | The root is `<template>`. No `<html>`, `<head>` or `<body>`. |
| Comments `<!-- -->` | Comments are removed from the page, unless the root has `lwc:preserve-comments` |
| Accessibility rules | `<script>` is not allowed in a template, and `<style>` belongs in the CSS file |
| `<br>` and `<img>` have no closing tag | Component tags always need a closing tag |
| `id` attribute | LWC changes the value at run time, so do not use an `id` in CSS or in `querySelector` |

::mistakes
| Mistake | Fix |
|---|---|
| A clickable `<div onclick=...>` | Use `<button type="button">` or `lightning-button` |
| `<img>` without `alt` | Add `alt="Company logo"`, or `alt=""` for decoration |
| `disabled="false"` | The attribute is present, so the element is still disabled. Bind a Boolean: `disabled={isLocked}`. |
| Two roots in one file | Put everything inside one `<template>` |

::revise
- Element = tags + content. Attribute = extra information in the opening tag.
- One root: `<template>`.
- Choose elements by meaning.
- A Boolean attribute is true when it is present.

::practice
1. Why is `<button>` better than `<div onclick>`?
2. What does `<input required="false">` do?

## 2.2 Data binding in the template

::what
**Data binding** connects the template with the JavaScript class. You write `{propertyName}`. LWC puts the value there and updates it when the value changes.

There are three kinds:

| Kind | Example | Meaning |
|---|---|---|
| Text | `<p>{total}</p>` | Show a value |
| Attribute | `<a href={helpUrl}>` | Give a value to an attribute or property |
| Event | `onclick={handleAdd}` | Run a method when something happens |

::why
You never search for an element and change its text. You change the data, and the template follows. This gives less code and fewer errors.

::analogy
A meter that is connected to a circuit always shows the current voltage. You do not repaint the display. You change the voltage.

::diagram
```flow Binding goes in one direction
JavaScript class | quantity = 1
-> value goes down into the template
Template | Total: {total}
-> the user clicks, and an event goes back
Handler method | this.quantity += 1
-> LWC renders the template again
Template shows the new total
```

::example
{{lwc bindingDemo}}

::output
```out
Product: Router
Total: 250      [Add one]
After one click:  Total: 500
After two clicks: Total: 750 and the button is disabled
```

::vs
| Standard web | LWC |
|---|---|
| `document.querySelector('p').textContent = total` | `<p>{total}</p>` |
| `addEventListener('click', fn)` | `onclick={fn}` |
| Some frameworks have two-way binding | LWC binding is **one-way**. An input does not change your field by itself. You handle `onchange`. |

::mistakes
| Mistake | Fix |
|---|---|
| The input changes, but the field stays the same | Add an `onchange` handler that stores the value |
| `{product.price * 2}` in a component with API 65.0 or lower | Use a getter, or raise the version to 66.0 or later |
| Quotes around a simple binding: `value="{total}"` | Write `value={total}`. Below API 66.0, the quotes give the error "Ambiguous attribute value". |
| "undefined" error because the data is not there yet | Show the part only when data exists: `lwc:if={product}` |

::revise
- Text, attribute and event binding use `{ }`.
- Binding is one-way: class to template.
- Events bring information back to the class.

::practice
1. The user types in a `lightning-input`, but `this.name` does not change. Why?
2. Write a button that is disabled when the getter `isEmpty` returns true.

## 2.3 Template expressions

::what
A **template expression** is a small JavaScript expression inside `{ }`, for example `{price * quantity}`. An **expression** is code that gives one value.

> [fact]
> Complex template expressions are generally available since Winter '27. The component must have `apiVersion` 66.0 or later.

::why
Use them for simple display logic: join text, choose between two words, count items. Keep business logic in JavaScript, where you can test and reuse it.

::example
{{lwc expressionDemo:html,js}}

::output
```out
Asha Rao
Bulk order
Owner: Not assigned
[3 items]
```

New operators in this example:

| Syntax | Meaning |
|---|---|
| `a ? b : c` | If `a` is true, then `b`, else `c`. The same as in Java and Apex. |
| `account?.owner` | Read `owner` only if `account` has a value. Apex has the same safe navigation operator. |
| `value ?? 'text'` | Use `'text'` if the value is `null` or `undefined`. Apex also has `??`. |

**What is not allowed**

| Not allowed | Do this |
|---|---|
| `this`, `new`, `delete`, `await` | Use a getter or a method |
| `count++` or `count = 1` outside an arrow function | Change the field in a handler |
| Arrow functions with `{ }` around the body | Use the short form `item => item.name` |
| `lwc:if={!isOpen}` | `lwc:if` and `lwc:elseif` accept only a simple property such as `isOpen` or `item.isOpen`. Use a getter for more. |
| `{a < b}` as text | The `<` character starts a tag. Write `{b > a}`. |
| Managed packages | The guide says that complex expressions are not supported there. Use getters. |

**Quotes rule:** a simple `{property}` in an attribute has no quotes. A complex expression in an attribute must have double quotes: `label="{items.length + ' items'}"`.

::vs
| Standard web | LWC |
|---|---|
| HTML has no expressions | LWC compiles expressions to JavaScript |
| JavaScript template literals use `${ }` with backticks | Templates use `{ }` without backticks |

::mistakes
| Mistake | Fix |
|---|---|
| Compiler error about an unsupported expression | Check that `apiVersion` is 66.0 or later |
| A long expression that nobody can read | Move it to a getter with a good name |
| `{new Date()}` | Create the date in JavaScript and bind it |
| Jest test fails for a component with a complex expression | The test tool `sfdx-lwc-jest` 8.0.2, tested for these notes, does not compile complex expressions. Use a getter if the component needs a unit test. |

> [old]
> Before API 66.0, only `{property}` and `{object.property}` were allowed. Every calculation needed a getter. Getters are still correct and very common.

::revise
- API 66.0 or later. Generally available since Winter '27.
- Simple logic only. Business logic stays in JavaScript.
- `lwc:if` still needs a simple property or a getter.
- Complex expression in an attribute = double quotes.

::practice
1. Write an expression that shows "Active" when `isActive` is true and "Closed" when it is false.
2. Why does `lwc:if={items.length > 0}` fail, and what is the fix?

## 2.4 Directives

::what
A **directive** is a special attribute that LWC understands. It adds behavior to the template, for example "show this only if" or "repeat this".

::why
| Directive | Purpose | Details |
|---|---|---|
| `lwc:if`, `lwc:elseif`, `lwc:else` | Show one of several parts | Module 7 |
| `for:each`, `for:item`, `for:index` | Repeat for every item in an array | Module 7 |
| `iterator:name` | Repeat, and know the first and last item | Module 7 |
| `key` | Unique ID of a repeated element | Module 7 |
| `lwc:ref` | Give an element a name for JavaScript | Module 7 |
| `lwc:spread` | Pass many properties with one object | Module 7 |
| `lwc:on` | Add event listeners from an object | Module 7 |
| `lwc:is` | Choose a component at run time | Module 7 |
| `lwc:dom="manual"` | Let a library change this element | Module 12 |
| `lwc:external` | Use a third-party web component | Module 12 |
| `lwc:render-mode="light"` | Render without Shadow DOM | Module 7 |
| `lwc:slot-data`, `lwc:slot-bind` | Pass data from a child to slot content | Module 7 |

::example
{{lwc directivesTour}}

::output
```out
• Call the customer
• Send the quote
New task: [            ]
[Add] [Clear]
After "Clear": No tasks left.
```

::java
`for:each` is like `for (Task t : tasks)` in Apex. `lwc:if` and `lwc:else` are like `if` and `else`.

::vs
| Standard web | LWC |
|---|---|
| No conditions or loops in HTML | Directives give conditions and loops |
| `<template>` is hidden content that JavaScript copies | A nested `<template>` holds a directive and leaves no element on the page |

::mistakes
| Mistake | Fix |
|---|---|
| No `key` in a loop | Add `key={item.id}` to the first element inside the loop |
| The index as key | The compiler refuses `key={index}`. Use a record ID or another stable ID. |
| Text or another element between `lwc:if` and `lwc:else` | They must be direct neighbors |

> [old]
> `if:true={x}` and `if:false={x}` are no longer recommended and may be removed. Use `lwc:if={x}` and `lwc:else`.

::revise
- Directives = conditions, loops, references.
- `lwc:if` and `lwc:else` must be neighbors.
- Every repeated element needs a unique, stable `key`.

::practice
1. Rewrite with modern directives: `<p if:true={ok}>Yes</p><p if:false={ok}>No</p>`.
2. Why is the array index a bad key?

## 2.5 Forms and inputs

::what
A **form** collects input from the user. In LWC you mostly use base components such as `lightning-input`, `lightning-combobox` and `lightning-textarea`. A **base component** is a ready component from Salesforce with the correct style, label and validation. **Validation** checks if the input is acceptable.

::why
| Situation | Use |
|---|---|
| Edit fields of one record | `lightning-record-edit-form` (Module 9). It knows field types and labels. |
| Input that is not a record, or a special layout | `lightning-input` and similar, as in this topic |
| Native `<input>` | Only when a base component cannot do the job |

::diagram
```seq What happens when the user types
actors: User, lightning-input, Your class
User -> lightning-input: types a name and leaves the field
lightning-input -> Your class: change event
Your class -> Your class: stores the value in this.form
Your class --> lightning-input: new value through value={form.fullName}
User -> Your class: clicks Send
Your class -> lightning-input: reportValidity()
lightning-input --> Your class: true or false, and shows the message
```

::example
{{lwc feedbackForm}}

Explanation of the new parts:

- `event.target` is the input that changed. Its `name` attribute tells which one.
- `[name]: newValue` uses the text in `name` as the property name (Module 3).
- A checkbox gives its answer in `checked`, not in `value`.
- `reportValidity()` checks one input and shows its error message.

::output
```out
Send without a name:
  Full name *  [        ]
  Complete this field.
  Please fix the errors above.

After correct input: Thank you, Asha Rao.
```

**Your own validation rule** uses `setCustomValidity()`:

```js Custom validation
handleCodeChange(event) {
    const input = event.target;
    const isValid = input.value.startsWith('SF-');
    // An empty text means "no error"
    input.setCustomValidity(isValid ? '' : 'The code must start with SF-');
    input.reportValidity();
}
```

::vs
| Standard web | LWC |
|---|---|
| `<form action="/url">` sends data and reloads the page | You handle a button click and call Salesforce. The page does not reload. |
| `<label for="id">` | `label` attribute of the base component. It is required. |
| `input` and `change` events | `lightning-input` text fields send `change` on each edit. A native `<input>` sends `change` when the user leaves the field. |
| `checkValidity()`, `reportValidity()` | The same method names work on base components |

::mistakes
| Mistake | Fix |
|---|---|
| Checkbox value is always the same | Read `event.target.checked` |
| `results.every(...)` directly on `reportValidity()` stops at the first error | First call it for all inputs, then combine the results |
| Input without a label | Give a `label`. Hide it with `variant="label-hidden"` if needed. |
| Only browser validation | Also validate in Apex or with validation rules, because browser code can be bypassed |

::revise
- Read `event.target.name`, `value` and `checked`.
- `reportValidity()` = check and show. `checkValidity()` = check only.
- `setCustomValidity('text')` sets an error. An empty text removes it.

::practice
1. One handler serves five inputs. How does it know which input changed?
2. After you fix the custom error, the input still shows it. What did you forget?

## 2.6 Slots

::what
A **slot** is an empty place in a component. The parent component fills it with its own markup. **Markup** means HTML content. The **parent** is the component whose template contains the other component. The other one is the **child**.

::why
Use slots for reusable frames: cards, panels and dialogs. The frame is always the same, but the content is different each time.

::analogy
A slot is like a connector on a board. The board defines the position, and you choose what to plug in.

::diagram
```nest slotCardDemo passes content into slotCard
c-slot-card-demo (parent, owns the content)
  c-slot-card (child, owns the frame)
    slot name="heading" | Payment details
    default slot | Invoice INV-001 is due on Friday.
    slot name="actions" | Pay now button
```

::example
{{lwc slotCard}}
{{lwc slotCardDemo:html}}

::output
```out
+---------------------------------+
| Payment details                 |
| Invoice INV-001 is due on Friday|
| [Pay now]                       |
+---------------------------------+
+---------------------------------+
| Untitled                        |
| This card has no heading.       |
+---------------------------------+
```

::vs
| Same | Different |
|---|---|
| `<slot>`, `name`, `slot="..."` and fallback content | The standard web needs `attachShadow()` to create the Shadow DOM. LWC does it for you. |
| `slotchange` event | Scoped slots with data (`lwc:slot-data`) exist only in LWC light DOM |

`lightning-card` uses the same idea. It has the slots `title`, `actions` and `footer`.

::mistakes
| Mistake | Fix |
|---|---|
| `slot="actions"` content does not appear | The child has no slot with this name. Check the spelling. |
| `this.template.querySelector` in the child does not find slotted content | The content belongs to the parent. In the child, use `this.querySelector()`. |
| The slot is inside `lwc:if`, and the content is missing | The child renders the slot only when the condition is true |

::revise
- The parent owns the content. The child owns the place.
- Named slots: `<slot name="x">` and `slot="x"`.
- A slot without a name takes everything else.

::practice
1. What appears if the parent gives no content for `<slot name="heading">Untitled</slot>`?
2. Which component can style and handle events of slotted content?

## Answers for Module 2

**2.1**
1. A button can be used with the keyboard and is announced by screen readers. A `div` gives you neither.
2. The input is still required, because the attribute is present.

**2.2**
1. Binding is one-way. You need an `onchange` handler that sets `this.name`.
2. `<lightning-button label="Save" disabled={isEmpty}></lightning-button>`

**2.3**
1. `{isActive ? 'Active' : 'Closed'}`
2. `lwc:if` accepts only a simple property. Create `get hasItems() { return this.items.length > 0; }` and use `lwc:if={hasItems}`.

**2.4**
1. `<p lwc:if={ok}>Yes</p><p lwc:else>No</p>`
2. When items are added, removed or sorted, the index of an item changes. Then LWC connects old elements with wrong data.

**2.5**
1. It reads `event.target.name`.
2. Call `setCustomValidity('')` and then `reportValidity()`.

**2.6**
1. The fallback text "Untitled".
2. The parent, because it owns the content.

::cheat Module 2 cheat sheet

### Template rules
- One root `<template>`
- Component tags need a closing tag
- No `<script>`, no `id` for CSS or queries

### Binding
```html
<p>{total}</p>
<a href={url}>Help</a>
<button onclick={handleAdd}>Add</button>
```

### Expressions (API 66.0+)
```html
<p>{first + ' ' + last}</p>
<p>{account?.owner ?? 'None'}</p>
<c-tag label="{items.length + ' items'}"></c-tag>
```
- Not allowed: `this`, `new`, `await`, `=`
- `lwc:if` needs a simple property

### Condition and loop
```html
<template lwc:if={hasTasks}>...</template>
<template lwc:else>No tasks</template>

<template for:each={tasks} for:item="task">
  <li key={task.id}>{task.title}</li>
</template>
```

### Form
| Need | Use |
|---|---|
| Which input | `event.target.name` |
| Text | `event.target.value` |
| Checkbox | `event.target.checked` |
| Check and show | `input.reportValidity()` |
| Own error | `input.setCustomValidity('text')` |

### Slots
```html
<!-- child -->
<slot name="heading">Untitled</slot>
<slot></slot>
<!-- parent -->
<h2 slot="heading">Hi</h2>
```
::endcheat
