# Module 3: JavaScript for LWC, part 1

You know Java and Apex, so you already know loops, conditions, classes and methods. This module concentrates on what is *different* in JavaScript. Every example is a real component.

> [note]
> Loops and conditions look the same as in Java: `if`, `else`, `for (let i = 0; i < 5; i++)`, `while`, `switch`. JavaScript also has `for (const item of items)`, which is like `for (Item i : items)` in Apex.

## 3.1 Variables, types and equality

::what
A **variable** is a name for a value. JavaScript has two keywords for variables:

- `const`: the name always points to the same value. Use it by default.
- `let`: the name can get a new value later.

JavaScript is **dynamically typed**. You do not write a type. The value has the type, not the variable.

::why
| Type | Example | Similar in Apex |
|---|---|---|
| `string` | `'Hello'`, `"Hello"` | String |
| `number` | `5`, `5.25` | Integer, Decimal and Double together |
| `boolean` | `true`, `false` | Boolean |
| `undefined` | A variable or property without a value | No equal. Apex uses null. |
| `null` | Empty on purpose | null |
| `object` | `{ name: 'Asha' }`, arrays, dates | sObject, Map, List, Date |
| `function` | `() => 5` | No equal. Functions are values in JavaScript. |

A **template literal** is text in backticks. `${ }` puts a value into it: `` `Total: ${total}` ``.

::example
{{lwc jsVariables}}

::output
```out
• Total with tax: 1180
• typeof price: number
• typeof 'text': string
• typeof notSet: undefined
• 5 == '5' is true
• 5 === '5' is false
• Boolean('') is false
• Boolean('0') is true
• Number('42') + 1 is 43
• '42' + 1 is 421
```

**Truthy and falsy.** In a condition, JavaScript changes any value to true or false. Only these values are **falsy**: `false`, `0`, `''`, `null`, `undefined` and `NaN` (and the rare values `-0` and `0n`). Everything else is **truthy**, also `'0'`, `[]` and `{}`.

::java
| Java or Apex | JavaScript |
|---|---|
| `Integer x = 5;` | `const x = 5;` |
| `final` | `const` (the name is fixed, but an object inside it can still change) |
| `==` compares values | Use `===`. The `==` operator changes types first and gives surprises. |
| `if (name != null && name != '')` | `if (name)` |
| `String.valueOf(5)` | `String(5)` or `` `${5}` `` |
| `Integer.valueOf('42')` | `Number('42')` or `parseInt('42', 10)` |

::vs
JavaScript syntax is the same in LWC. These points are special:

| Standard web | LWC |
|---|---|
| Variables can become global (`window.x`) | Every LWC file is a module, so a top-level `const` is private to the file |
| You may forget `let` or `const` in old scripts | LWC uses strict mode. An undeclared variable is an error. |

::mistakes
| Mistake | Fix |
|---|---|
| `if (count)` to check that a number exists, but `count` is 0 | `if (count !== undefined)` or `count ?? 10` |
| `'10' + 5` gives `'105'` | Convert first: `Number('10') + 5`. Input values are often text. |
| Empty array check `if (items)` | `[]` is truthy. Use `if (items.length > 0)`. |
| `0.1 + 0.2 === 0.3` is false | Do important money calculations in Apex with Decimal. Round only for display. |

> [old]
> `var` is the old way to declare a variable. It ignores blocks, which causes errors. Use `const` or `let`.

::revise
- `const` first, `let` if the value changes, never `var`.
- `===` and `!==` always.
- Falsy: `false`, `0`, `''`, `null`, `undefined`, `NaN`.
- `undefined` = no value was given. `null` = empty on purpose.

::practice
1. What is the result of `Boolean([])`, and why is this important for a "no records" message?
2. An input gives `'3'`. You need 3 + 2 = 5. Write the code.
3. When do you use `let`?

## 3.2 Functions and arrow functions

::what
A **function** is a named block of code that takes values (**parameters**) and can return one value. In JavaScript a function is also a *value*. You can store it in a variable or pass it to another function. A function that you pass to another function is a **callback**.

An **arrow function** is a short form: `(price) => price * 2`.

::why
| Form | Example | Use it for |
|---|---|---|
| Function declaration | `function add(a, b) { return a + b; }` | Helper functions at the top of a file |
| Method | `handleClick() { ... }` in a class | Handlers and logic of the component |
| Arrow, short body | `(a) => a * 2` | Callbacks in `map`, `filter`, `then` |
| Arrow, block body | `(a) => { const b = a * 2; return b; }` | Callbacks with several lines |

::example
{{lwc jsFunctions}}

::output
```out
Discounted price: 400
Default discount: 450
Labels: ROUTER, SWITCH
```

**Return an object from a short arrow function.** Put the object in round brackets. Without them, JavaScript reads `{` as the start of a block:

```js
const toOption = (account) => ({ label: account.Name, value: account.Id });
```

::java
| Java or Apex | JavaScript |
|---|---|
| Parameter types are required | No types |
| Overloading: same name, other parameters | Not possible. The last definition wins. Use default values: `percent = 10`. |
| Java lambda `x -> x * 2` | `(x) => x * 2` |
| Missing argument is a compile error | The parameter becomes `undefined` |
| A method must be in a class | A function can stand alone in a file |

::vs
| Standard web | LWC |
|---|---|
| `button.onclick = function () { ... }` | A class method, connected with `onclick={handleClick}` |
| Functions often in global scripts | Helpers stay above the class, or in a service component (Module 4) |

::mistakes
| Mistake | Fix |
|---|---|
| `items.map((i) => { i.name })` gives `undefined` values | With `{ }` you must write `return`, or use `(i) => i.name` |
| `onclick={this.handleClick()}` | In the template: `onclick={handleClick}` |
| Passing `doWork()` instead of `doWork` | `doWork()` runs now and passes its result. `doWork` passes the function. |

::revise
- Functions are values.
- `=>` without `{ }` returns automatically. With `{ }` you write `return`.
- No overloading. Use default parameters.

::practice
1. What is wrong here: `names.map((n) => { n.toUpperCase(); })`?
2. Write an arrow function that returns `{ id: 1, name: n }` for a parameter `n`.

## 3.3 The keyword this

::what
In a class method, `this` is the current object, in LWC the current component instance. An **instance** is one copy of a component on the page. `this.name` is a field of that instance.

In JavaScript, `this` depends on *how* a function is called. This is different from Java. An arrow function has no own `this`. It uses the `this` of the code around it.

::why
You need `this` in every component to read and change fields. Use arrow functions for callbacks inside methods, and `this` stays correct.

::diagram
```flow Which this do I get?
Is the function an arrow function?
-> yes
It uses this from the surrounding method | In LWC: your component. This is what you want.
-> if it is a normal function (x) { }
this depends on the caller | In a callback it is usually undefined
```

::example
{{lwc jsThis:html,js}}

::output
```out
Seconds: 0   [Start] [Stop]
After Start, the number grows by 1 each second.
```

What happens with a normal function:

```js Wrong and right
// Wrong: "this" is undefined inside the callback
setInterval(function () {
    this.seconds += 1; // error
}, 1000);

// Right: the arrow function keeps the component as "this"
setInterval(() => {
    this.seconds += 1;
}, 1000);
```

::java
| Java or Apex | JavaScript |
|---|---|
| `this` is optional in most cases | `this.` is required to read a field or call a method of the class |
| `this` is always the object | In normal functions, `this` depends on the call |

::vs
| Standard web | LWC |
|---|---|
| In `button.addEventListener('click', this.save)`, `this` becomes the button | With `onclick={save}` in the template, LWC keeps `this` as your component |
| `this.querySelector` searches the element | `this.template.querySelector` searches your own Shadow DOM |

If you use `addEventListener` in JavaScript, bind the handler, or write it as an arrow function field:

```js
handleMessage = (event) => {
    this.lastMessage = event.data;
};
```

::mistakes
| Mistake | Fix |
|---|---|
| `Cannot read properties of undefined (reading 'x')` in a callback | Change `function () {}` to `() => {}` |
| `name = 'Asha'` in a method instead of `this.name = 'Asha'` | Add `this.`. Without it you get an error, because the variable is not declared. |
| A timer still runs after the component is gone | Stop it in `disconnectedCallback()` |

::revise
- Always write `this.` for fields and methods.
- Callback inside a method = arrow function.
- `onclick={handler}` keeps `this` correct.

::practice
1. Why does an arrow function solve the timer problem?
2. In the template you write `{seconds}`. In JavaScript you write `this.seconds`. Why is there a difference?

## 3.4 Objects

::what
An **object** is a group of `key: value` pairs. A key is also called a **property**. It is like an Apex `Map<String, Object>` and an sObject together, but you can create it directly:

```js
const contact = { name: 'Asha', phone: '555-0100' };
```

::why
Salesforce data arrives as objects: records, wire results, errors and events. You also use objects as settings and as form data.

| Action | Code |
|---|---|
| Read | `contact.name` or `contact['name']` |
| Read with a variable key | `contact[fieldName]` |
| Change or add | `contact.city = 'Pune'` |
| Remove | `delete contact.phone` |
| Check a key | `'phone' in contact` |
| Keys, values, pairs | `Object.keys(contact)`, `Object.values(contact)`, `Object.entries(contact)` |
| Copy | `{ ...contact }` |
| Short form | `{ name, city }` is the same as `{ name: name, city: city }` |

::diagram
A variable holds a *reference* to an object, as in Java. Two names can point to the same object.

```nest const a = { city: 'Pune' }; const b = a; const c = { ...a };
[row] Memory
  Object 1 | city: 'Pune'. Used by a and b. A change through b is visible in a.
  Object 2 | city: 'Pune'. Used by c. It is a separate copy.
```

::example
{{lwc jsObjects:html,js}}

::output
```out
Asha Rao, Hyderabad
name: Asha Rao
phone: 555-0100
[Move to Pune]
After the click: Asha Rao, Pune
```

The spread copy `{ ...contact }` is a **shallow copy**. It copies only the first level. The inner `address` object is still shared, so the example copies it too. For a complete copy of plain data, use `structuredClone(contact)`. Data from `@wire` or `@api` can be wrapped by the framework, and then `structuredClone` can fail. In that case use `JSON.parse(JSON.stringify(data))`.

::java
| Java or Apex | JavaScript |
|---|---|
| `new Contact(LastName = 'Rao')` | `{ LastName: 'Rao' }` |
| `map.get('name')` | `obj.name` |
| Missing field is a compile error | Missing property is `undefined` |
| `a.equals(b)` compares content | `a === b` is true only for the same object |

::vs
| Standard web | LWC |
|---|---|
| Any object can be changed | Objects from `@api` and `@wire` are **read-only**. Copy them before you change them. |
| Changing a property does not update the page | LWC updates the page when a field gets a new object (Module 7) |

::mistakes
| Mistake | Fix |
|---|---|
| `Cannot read properties of undefined (reading 'city')` | Use `contact.address?.city` |
| `const b = a` and then changing `b` | Copy with `{ ...a }` |
| Comparing two objects with `===` | Compare one property, for example `a.id === b.id` |

::revise
- Object = keys and values. Variables hold references.
- `{ ...obj }` = shallow copy.
- `obj[key]` reads a property whose name is in a variable.
- Wire and `@api` objects are read-only.

::practice
1. `const a = { n: 1 }; const b = { ...a }; b.n = 2;` What is `a.n`?
2. How do you read a field whose API name is in the variable `field`?

## 3.5 Arrays: map, filter, find, reduce

::what
An **array** is an ordered list: `['a', 'b']`. The first index is 0. An array can grow, and it can hold mixed types.

::why
Records come as arrays. You change them for the screen with array methods instead of loops.

| Method | Question it answers | Result |
|---|---|---|
| `map(fn)` | How does each item look after a change? | New array, same length |
| `filter(fn)` | Which items do I keep? | New array, same length or shorter |
| `find(fn)` | Which is the first match? | One item, or `undefined` |
| `findIndex(fn)` | Where is it? | Index, or -1 |
| `some(fn)`, `every(fn)` | Does at least one match? Do all match? | true or false |
| `includes(value)` | Is this value in the list? | true or false |
| `reduce(fn, start)` | What is the total or the summary? | One value of any type |
| `forEach(fn)` | Do something for each item | Nothing |

**Methods that change the original array:** `push`, `pop`, `splice`, `sort`, `reverse`.
**Methods that return a new array:** `map`, `filter`, `slice`, `concat`, `toSorted`, and spread `[...items]`.

::diagram
```flow The deals example, step by step
deals | Alpha 100 Open, Beta 300 Lost, Gamma 250 Open
-> filter: stage is Open
2 items | Alpha 100, Gamma 250
-> map: add a label for the screen
2 items with label | Alpha (100), Gamma (250)
-> reduce: add the amounts, start at 0
One number | 0 + 100 = 100, then 100 + 250 = 350
```

::example
{{lwc jsArrays}}

::output
```out
Alpha (100)
Gamma (250)
Total open: 350
First big deal: Beta
Any lost? Yes
```

**How `reduce` works.** The callback gets the result so far (`sum`) and the current item (`deal`). What it returns becomes the next `sum`. The second argument, `0`, is the start value.

**Group records with `reduce`**, a frequent interview task:

```js Group by stage
const byStage = deals.reduce((groups, deal) => {
    const list = groups[deal.stage] ?? [];
    return { ...groups, [deal.stage]: [...list, deal] };
}, {});
// { Open: [Alpha, Gamma], Lost: [Beta] }
```

**Sort numbers and text**

```js
const byAmount = [...deals].sort((a, b) => a.amount - b.amount); // copy first
const byName = [...deals].sort((a, b) => a.name.localeCompare(b.name));
```

::java
| Apex | JavaScript |
|---|---|
| `list.size()` | `array.length` (no brackets) |
| `list.add(x)` | `array.push(x)`, or `[...array, x]` for a new array |
| `list.get(0)` | `array[0]` |
| Loop with `if` and `add` | `filter` |
| Index out of bounds is an exception | You get `undefined` |
| `Set<String>`, `Map<Id, X>` | `new Set()`, `new Map()` also exist |

::vs
| Standard web | LWC |
|---|---|
| The same array methods | Use new arrays: `this.items = [...this.items, item]`. Then the screen always updates. |
| Lists are drawn with `innerHTML` | Lists are drawn with `for:each` |

::mistakes
| Mistake | Fix |
|---|---|
| `[10, 9, 1].sort()` gives `[1, 10, 9]` | Without a function, `sort` compares text. Use `(a, b) => a - b`. |
| `this.wiredRecords.sort()` throws an error | Wire data is read-only. Copy first: `[...this.wiredRecords]`. |
| `forEach` with `return` to get a new array | `forEach` returns nothing. Use `map`. |
| `reduce` on an empty array without a start value | Always give a start value |

::revise
- `map` change, `filter` keep, `find` first, `reduce` summary.
- Copy before `sort`, `reverse` and `splice`.
- `length` has no brackets.

::practice
1. You have `accounts` and need options for a combobox: `[{ label, value }]`. Write it.
2. Remove the item with `id === '2'` without changing the original array.
3. Calculate the highest `amount` with `reduce`.

## 3.6 Destructuring, spread, rest and optional chaining

::what
- **Destructuring** takes values out of an object or array into variables.
- **Spread** (`...`) copies all items or properties into a new array or object.
- **Rest** (`...`) collects the remaining items into one variable.
- **Optional chaining** (`?.`) stops and gives `undefined` when the left side is `null` or `undefined`.
- **Nullish coalescing** (`??`) gives a replacement only for `null` and `undefined`.

::why
Salesforce wire functions, events and records are nested objects. This syntax keeps your code short. You will see it in almost every LWC example.

::example
{{lwc jsDestructuring}}

::output
```out
status 200, record a01, owner Asha
first red, others green and blue
size small, theme dark
missing manager: none
```

**Where you meet it in LWC**

```js Typical LWC code
// 1. Destructure the parameter of a wire function
@wire(getAccounts)
wiredAccounts({ data, error }) { /* ... */ }

// 2. Destructure event detail
handleSelect(event) {
    const { recordId, name } = event.detail;
}

// 3. Change one property and keep the others
this.form = { ...this.form, [event.target.name]: event.target.value };
```

| Code | `value` is `0` | `value` is `''` | `value` is `null` |
|---|---|---|---|
| `value \|\| 'x'` | `'x'` | `'x'` | `'x'` |
| `value ?? 'x'` | `0` | `''` | `'x'` |

::java
| Apex | JavaScript |
|---|---|
| `acc?.Owner?.Name` | `acc?.Owner?.Name` (the same) |
| `x ?? y` | `x ?? y` (the same) |
| `list1.addAll(list2)` | `[...list1, ...list2]` |
| No destructuring | `const { id, name } = record` |

::vs
The syntax is the same in LWC. In templates, `?.` and `??` work in expressions with API 66.0 or later, but not in `lwc:if`.

::mistakes
| Mistake | Fix |
|---|---|
| `const { name } = undefined` throws an error | Give a default: `const { name } = data ?? {}` |
| `{ theme: 'dark', ...defaults }` gives the default theme | Later values win. Put the new value last. |
| `amount \|\| 100` changes a real 0 to 100 | Use `amount ?? 100` |

::revise
- `const { a, b: renamed } = obj`, `const [x, ...rest] = arr`.
- Spread copies, rest collects.
- `?.` reads safely. `??` replaces only `null` and `undefined`.

::practice
1. Take `Name` from `record.fields.Owner` and call it `ownerName`.
2. A discount of 0 is valid, and the default is 10. Which operator do you use?

## Answers for Module 3

**3.1**
1. `true`. An empty array is truthy, so `if (records)` does not detect "no records". Check `records.length === 0`.
2. `Number('3') + 2`
3. When the variable gets a new value later, for example a counter.

**3.2**
1. The body has `{ }` but no `return`, so every result is `undefined`. Use `(n) => n.toUpperCase()`.
2. `(n) => ({ id: 1, name: n })`

**3.3**
1. It has no own `this`, so it uses the `this` of the method around it, which is the component.
2. The template is always connected to the component, so LWC knows the owner. In JavaScript, a name without `this.` means a local variable.

**3.4**
1. `1`. `b` is a copy.
2. `record[field]`

**3.5**
1. `accounts.map((a) => ({ label: a.Name, value: a.Id }))`
2. `items.filter((i) => i.id !== '2')`
3. `deals.reduce((max, d) => (d.amount > max ? d.amount : max), 0)`

**3.6**
1. `const { Name: ownerName } = record.fields.Owner;`
2. `??`, because `||` would replace 0.

::cheat Module 3 cheat sheet

### Variables
- `const` by default, `let` if it changes
- `===` always
- Falsy: `false 0 '' null undefined NaN`
- `[]` and `{}` are truthy

### Functions
```js
function add(a, b = 1) { return a + b; }
const twice = (n) => n * 2;
const opt = (a) => ({ label: a.Name });
```

### this
- Fields and methods: `this.x`
- Callbacks: arrow function

### Objects
```js
obj.name; obj[key]; obj?.a?.b
const copy = { ...obj, name: 'New' };
Object.entries(obj) // [[key, value]]
```

### Arrays
| Need | Method |
|---|---|
| Change each | `map` |
| Keep some | `filter` |
| First match | `find` |
| Total | `reduce((s, x) => s + x.n, 0)` |
| Any / all | `some` / `every` |
| Add | `[...arr, x]` |
| Remove | `arr.filter((i) => i.id !== id)` |
| Sort a copy | `[...arr].sort((a, b) => a.n - b.n)` |

### Destructuring
```js
const { data, error } = result;
const { id: recordId } = event.detail;
const [first, ...rest] = list;
```

### Defaults
- `x ?? 10` keeps 0 and `''`
- `x || 10` replaces 0 and `''`
::endcheat
