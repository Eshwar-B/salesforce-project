# Module 5: CSS for LWC

CSS decides how a component looks. In Salesforce you write little CSS, because SLDS (Module 6) already gives most styles. But you must understand CSS to place elements, to fix a layout and to know why a style does not work.

## 5.1 Selectors and specificity

::what
A CSS **rule** has two parts. The **selector** says *which* elements. The **declarations** say *how* they look.

```css
.important {          /* selector */
    font-weight: 700; /* declaration = property: value; */
}
```

**Specificity** is the strength of a selector. When two rules set the same property, the stronger selector wins. If both are equally strong, the later rule wins.

::why
| Selector | Example | Chooses | Strength |
|---|---|---|---|
| Element | `p` | All `p` elements | 0,0,1 |
| Class | `.important` | Elements with this class | 0,1,0 |
| Attribute | `[data-type="error"]` | Elements with this attribute value | 0,1,0 |
| State | `button:hover` | The button while the mouse is over it | 0,1,1 |
| Descendant | `.panel h2` | `h2` somewhere inside `.panel` | 0,1,1 |
| Child | `.panel > p` | `p` directly inside `.panel` | 0,1,1 |
| List | `h2, h3` | Both | Each one separately |

Read the strength from left to right: ID selectors, classes, elements. `0,1,0` is stronger than `0,0,5`. Use classes in almost all cases.

**Inheritance:** some properties, such as `color` and `font-size`, pass from an element to the elements inside it. Others, such as `border` and `padding`, do not.

::example
{{lwc cssSelectors:html,css}}

::output
```out
Selectors                 (larger heading)
Normal paragraph
Class selector            (bold)
Two classes               (bold, with a line through the text)
[Hover over me]           (underlined while the mouse is over it)
Row 2 has a light grey background
```

::vs
| Standard web | LWC |
|---|---|
| CSS file is linked with `<link>` | A file with the same name as the component is loaded automatically |
| One CSS file can style the whole page | The CSS file styles only its own component |
| `#id` selectors are common | Do not use them. LWC changes `id` values at run time. |
| `:root` for global variables | Use `:host` (topic 5.5) |

::mistakes
| Mistake | Fix |
|---|---|
| The style has no effect | Open the browser tools (F12), select the element and look at **Styles**. A crossed-out line lost against a stronger rule. |
| `!important` everywhere | Use a better selector. `!important` makes later changes difficult. |
| `.important done` instead of `.important.done` | No space = both classes on one element. A space = `done` inside `.important`. |
| Missing `.` before a class name | `.panel`, not `panel` |

::revise
- Rule = selector + declarations.
- Class selectors are the normal choice.
- Stronger selector wins. With equal strength, the later rule wins.

::practice
1. `.a p` and `p` both set the color of a paragraph inside `.a`. Which one wins?
2. What is the difference between `.card .title` and `.card.title`?

## 5.2 Box model and units

::what
Every element is a rectangle with four layers. This is the **box model**:

- **content**: text or image
- **padding**: space inside the border
- **border**: the line
- **margin**: space outside the border, to other elements

`box-sizing` decides what `width` means. With `content-box`, the default of CSS, `width` is only the content. With `border-box`, `width` includes padding and border.

::diagram
```nest The four layers
Margin: 10px | outside, transparent
  Border: 5px
    Padding: 20px
      Content: 200px wide
```

::why
You use the box model for every distance on the screen. Use *padding* for space inside a box, and *margin* for space between boxes.

$$\text{visible width} = \text{width} + 2 \times \text{padding} + 2 \times \text{border}$$

This formula is for `content-box`. With `border-box`, the visible width is equal to `width`.

::example
{{lwc cssBoxModel:html,css}}

$$200 + 2 \times 20 + 2 \times 5 = 250$$

::output
```out
First box:  250 px wide on the screen
Second box: 200 px wide on the screen
```

**Short forms**

| Code | Meaning |
|---|---|
| `margin: 10px` | All four sides |
| `margin: 10px 20px` | Top and bottom 10, left and right 20 |
| `margin: 1px 2px 3px 4px` | Top, right, bottom, left (clockwise) |

**Units**

| Unit | Meaning | Use |
|---|---|---|
| `px` | One CSS pixel | Thin borders |
| `rem` | Font size of the page root, usually 16px | Spacing and font sizes |
| `em` | Font size of this element | Space that grows with the text |
| `%` | Part of the parent | Widths |
| `vw`, `vh` | 1% of the browser window | Rare in LWC, because your component is only a part of the page |
| `fr` | Share of the free space in a grid | Grid columns |

**display**

| Value | Behavior | Example elements |
|---|---|---|
| `block` | Takes the full width, starts a new line | `div`, `p`, `h2` |
| `inline` | Stays in the line, ignores width and height | `span`, `a`, custom elements |
| `inline-block` | In the line, but width and height work | Small badges |
| `flex`, `grid` | Places the children (next topics) | Layout containers |
| `none` | Not visible, takes no space | Hidden parts |

::vs
| Standard web | LWC |
|---|---|
| Same box model | A component tag such as `<c-my-card>` is `inline` by default. Add `:host { display: block; }` if width, height or margin does not work. |
| You choose any distance | Prefer SLDS spacing classes or spacing hooks (Module 6) |

::mistakes
| Mistake | Fix |
|---|---|
| Box is wider than its parent | Use `box-sizing: border-box` |
| `width` on a `span` has no effect | `display: inline-block` or `block` |
| Space between two paragraphs is 16px and not 32px | Vertical margins of neighbors join together. The larger one counts. Use `gap` or only one margin. |

::revise
- Content, padding, border, margin.
- `border-box`: width includes padding and border.
- `rem` for spacing, `px` for thin lines.

::practice
1. An element has `width: 300px; padding: 10px; border: 1px solid; box-sizing: content-box`. How wide is it on the screen?
2. Why does `margin-top` sometimes not work on `<c-my-card>`?

## 5.3 Flexbox

::what
**Flexbox** places the children of an element in one row or one column. You write `display: flex` on the *parent*.

The **main axis** is the direction of the row or column. The **cross axis** is the other direction.

::why
Use flexbox for toolbars, button groups, a label next to an icon, and centering. Use CSS grid (next topic) when rows *and* columns matter.

| On the parent | Effect |
|---|---|
| `flex-direction: row` or `column` | Direction of the main axis. `row` is the default. |
| `justify-content` | Position on the main axis: `flex-start`, `center`, `flex-end`, `space-between` |
| `align-items` | Position on the cross axis: `stretch`, `center`, `flex-start`, `flex-end` |
| `gap: 1rem` | Space between children |
| `flex-wrap: wrap` | Allow a new line when there is no space |

| On a child | Effect |
|---|---|
| `flex: 1` | Take an equal share of the free space |
| `margin-left: auto` | Push this child to the right |

::diagram
These boxes are real flexbox, drawn by your browser.

`justify-content: flex-start`

<div class="demo" style="display:flex;gap:8px;justify-content:flex-start"><b>1</b><b>2</b><b>3</b></div>

`justify-content: center`

<div class="demo" style="display:flex;gap:8px;justify-content:center"><b>1</b><b>2</b><b>3</b></div>

`justify-content: space-between`

<div class="demo" style="display:flex;gap:8px;justify-content:space-between"><b>1</b><b>2</b><b>3</b></div>

Child 2 has `flex: 1`

<div class="demo" style="display:flex;gap:8px"><b>1</b><b style="flex:1">2</b><b>3</b></div>

::example
{{lwc cssFlex:html,css}}

::output
```out
| Cases                                   [Refresh] [New] |
On a narrow screen, the buttons move below the title.
```

::vs
Flexbox works in the same way in LWC. SLDS gives the same features as classes: `slds-grid` is a flexbox container, `slds-grid_align-spread` is `space-between`, and `slds-grid_vertical-align-center` centers from top to bottom.

::mistakes
| Mistake | Fix |
|---|---|
| `display: flex` on the child | Put it on the parent of the items |
| Long text pushes the buttons out of the box | Add `min-width: 0` to the text element and `flex-wrap: wrap` to the parent |
| `justify-content` does nothing vertically | It works on the main axis. For a row, use `align-items` for the vertical position. |

::revise
- Parent: `display: flex`, `gap`, `justify-content`, `align-items`.
- Child: `flex: 1` takes the free space.
- `justify` = main axis, `align` = cross axis.

::practice
1. Center one text exactly in the middle of a box that is 200px high. Which three declarations do you need on the box?
2. How do you put a title on the left and a button on the right?

## 5.4 CSS grid and responsive layout

::what
**CSS grid** places children in rows and columns. **Responsive** means that the layout adapts to the available width. A **media query** applies rules only when a condition is true, for example a maximum window width.

::why
Use grid for tiles, dashboards and forms with equal columns.

::diagram
`grid-template-columns: 2fr 1fr`, drawn by your browser:

<div class="demo" style="display:grid;grid-template-columns:2fr 1fr;gap:8px"><b>2fr (two shares)</b><b>1fr (one share)</b></div>

`grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr))`. Change the width of the window and watch the number of columns:

<div class="demo" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(10rem,1fr));gap:8px"><b>Leads</b><b>Accounts</b><b>Contacts</b><b>Cases</b><b>Orders</b><b>Assets</b></div>

::example
{{lwc cssGrid:html,js,css}}

How to read `repeat(auto-fit, minmax(10rem, 1fr))`: make as many columns as fit. Each column is at least 10rem wide, and all columns share the free space equally.

::output
```out
Wide area:    Leads | Accounts | Contacts | Cases | Orders | Assets
Medium area:  Leads | Accounts | Contacts
              Cases | Orders   | Assets
Narrow area:  one tile in each row
```

| Question | Flexbox | Grid |
|---|---|---|
| Direction | One | Two |
| Who decides the size? | The content | The grid definition |
| Typical use | Toolbar, buttons | Tiles, page areas |

::vs
| Standard web | LWC |
|---|---|
| Media queries look at the window, which is the whole page | Your component can be in a narrow side column of a wide window. Then a media query gives the wrong answer. |
| Container width queries: `@container` | Prefer `auto-fit`, SLDS size classes with `flexipageRegionWidth` (Module 12) or a container query |

`flexipageRegionWidth` is an `@api` property that Lightning App Builder fills with `SMALL`, `MEDIUM` or `LARGE`, the width of the page region.

::mistakes
| Mistake | Fix |
|---|---|
| Fixed widths such as `width: 900px` | Use `max-width`, `%`, `fr` or `minmax` |
| Layout is correct in full width but broken in the sidebar | Test the component in a narrow region |

::revise
- `display: grid` + `grid-template-columns` + `gap`.
- `auto-fit` with `minmax` = responsive without media queries.
- A component does not own the page width.

::practice
1. Write three equal columns with a space of 1rem.
2. Why can a media query be wrong for a component in a sidebar?

## 5.5 Shadow DOM, scoping and :host

::what
The **Shadow DOM** is a protected DOM part that belongs to one component. Its styles do not go out, and styles from outside do not come in. This protection is called **encapsulation**, the same idea as private members in Apex.

`:host` is the component tag itself, seen from its own CSS file.

::why
You can write `p { color: red; }` in one component without changing any other component. This makes components safe to reuse. But it also means that a parent cannot simply restyle a child.

::diagram
```nest Which CSS reaches what?
Page
  c-scope-parent | scopeParent.css works here
    Parent paragraph | red, from scopeParent.css
    c-scope-child | The tag belongs to the parent. The inside belongs to the child.
      Child paragraph | not red. scopeChild.css works here.
      Slotted text | belongs to the parent, shown inside the child
```

::example
{{lwc scopeChild:html,css}}
{{lwc scopeParent:html,css}}

::output
```out
Parent paragraph            (red)
+--------------------------+
| Child paragraph          |  (blue, through the CSS variable)
| Slotted text             |
+--------------------------+  (green border from :host)
+--------------------------+
|Child paragraph           |  (dark, no padding, class "compact")
+--------------------------+
```

| You want to | Do this |
|---|---|
| Style your own component tag | `:host { display: block; }` in the child |
| Change it when the parent adds a class | `:host(.compact) { ... }` in the child |
| Allow the parent to change a color | A CSS variable: `var(--my-color, black)` |
| Change a base component | Styling hooks (Module 6), not its inner classes |
| Style slotted content | In the CSS of the *parent*, which owns it |

**Synthetic and native.** Not all old browsers had a Shadow DOM, so LWC contains its own version, the **synthetic shadow**. Lightning Experience still uses it by default. Synthetic shadow makes one exception: global page styles such as SLDS classes do work inside your component. That is why you can use `slds-*` classes in a template.

> [beta]
> Mixed shadow mode lets a component use the native Shadow DOM of the browser with `static shadowSupportMode = 'native'`. It is still in Beta. Global SLDS classes do not reach into a native shadow.

::vs
| Standard web component | LWC |
|---|---|
| `this.attachShadow({ mode: 'open' })` | Automatic |
| `::slotted(em)` styles slotted elements | Not supported with synthetic shadow. It has no effect. Style the content in the parent. |
| `:host-context()`, `:root` | Not supported with synthetic shadow. The compiler gives an error. |
| `::part()` for inner parts | Not used by base components in synthetic shadow. Use styling hooks. |

::mistakes
| Mistake | Fix |
|---|---|
| Parent CSS `c-child p { }` has no effect | Give the child a CSS variable or an `@api` property for the look |
| Changing `.slds-button` of a base component in your CSS | The rule does not reach the inside, and inner classes can change in any release. Use hooks. |
| Loading global CSS from a static resource to break the protection | It affects the whole page and can break Salesforce screens. Avoid it. |

::revise
- Component CSS stays in the component.
- `:host` = own tag. `:host(.x)` = own tag with class x.
- CSS variables pass through the Shadow DOM.
- The parent styles slotted content.

::practice
1. How can a parent change a color inside its child without breaking encapsulation?
2. Why do SLDS classes work in your template although the component has a Shadow DOM?

## 5.6 Shared CSS and dynamic classes

::what
- A **CSS module** is a component folder with only a CSS file and a meta XML file. Other components import it with `@import 'c/name';`.
- A **custom property** (CSS variable) is a value with a name: `--main-color: blue;`. You read it with `var(--main-color, fallback)`.
- A **dynamic class** is a class that depends on data.

::why
Shared CSS avoids copies. Dynamic classes show a state, for example a red badge for an open case.

::example
{{lwc sharedStyles}}
{{lwc dynamicClasses}}

::output
```out
Printer jam      ( Open )      red outline
Password reset   ( Closed )    green outline
```

**Three ways to set a class**

```js Getter for a class
// 1. Text, works in every version
get boxClass() {
    return this.isOpen ? 'box is-open' : 'box';
}

// 2. Object, API 62.0 or later. A class is used when its value is truthy.
get boxClass() {
    return { box: true, 'is-open': this.isOpen };
}

// 3. Array, API 62.0 or later. Empty values are ignored.
get boxClass() {
    return ['box', this.isOpen && 'is-open'];
}
```

In the template, use `class={boxClass}`. For a dynamic size or position, use `style={barStyle}` with a getter that returns text such as `'width: 40%'`.

::vs
| Standard web | LWC |
|---|---|
| `element.classList.add('open')` | Change data, and let a getter return the class |
| `@import url('file.css')` | `@import 'c/sharedStyles';` |
| Inline `style="..."` | Avoid fixed inline styles. `style={getter}` is correct for calculated values. |

::mistakes
| Mistake | Fix |
|---|---|
| `class="box {stateClass}"` | You cannot mix text and binding in this way. Return the complete class from a getter. |
| `classList.add` on an element that also has `class={x}` | Use only one of the two. LWC can remove your change at the next render. |
| Color is the only sign of a state | Also show text or an icon. Some users cannot see the color difference. |

::revise
- `@import 'c/sharedStyles';` shares CSS.
- Class from a getter: text, object or array.
- Never use color alone to give information.

::practice
1. Write a getter for the classes `row` (always) and `selected` (only when `this.isSelected` is true).
2. Which files does a CSS module need?

## Answers for Module 5

**5.1**
1. `.a p`. Its strength is 0,1,1. The strength of `p` is 0,0,1.
2. `.card .title` is an element with `title` inside an element with `card`. `.card.title` is one element with both classes.

**5.2**
1. 300 + 20 + 2 = 322 px
2. A component tag is `inline` by default. Add `:host { display: block; }`.

**5.3**
1. `display: flex; justify-content: center; align-items: center;`
2. `display: flex` on the parent and `justify-content: space-between`, or `flex: 1` on the title.

**5.4**
1. `display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem;`
2. It measures the browser window, not the width of the sidebar.

**5.5**
1. The child reads a CSS variable, and the parent sets it on the child tag.
2. Lightning Experience uses synthetic shadow, and there global styles of the page also apply inside components.

**5.6**
1. `get rowClass() { return { row: true, selected: this.isSelected }; }`
2. The `.css` file and the `.js-meta.xml` file.

::cheat Module 5 cheat sheet

### Selectors
| Code | Chooses |
|---|---|
| `p` | Element |
| `.box` | Class |
| `.a.b` | Both classes |
| `.a .b` | b inside a |
| `.a > .b` | b directly in a |
| `:hover`, `:focus-visible` | State |

### Box model
- content, padding, border, margin
- `box-sizing: border-box`
- `margin: top right bottom left`

### Flexbox
```css
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.title { flex: 1; }
```

### Grid
```css
.tiles {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(10rem, 1fr));
  gap: 1rem;
}
```

### Scoping
- CSS stays in its component
- `:host { display: block; }`
- `:host(.compact) { ... }`
- Parent to child: `--my-color`
- Not supported: `::slotted`, `:root`, `#id`

### Shared and dynamic
```css
@import 'c/sharedStyles';
```
```js
get rowClass() {
  return { row: true, on: this.isOn };
}
```
```html
<div class={rowClass}></div>
```
::endcheat
