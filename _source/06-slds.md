# Module 6: SLDS and base components

Salesforce screens should look the same everywhere. This module shows how to get the Salesforce look with little or no CSS of your own.

## 6.1 What SLDS is, and SLDS 1 compared with SLDS 2

::what
**SLDS** (Salesforce Lightning Design System) is the design system of Salesforce. It contains CSS classes, icons, design rules and component blueprints. A **blueprint** is a pattern of HTML and classes for a UI element.

There are two versions in use:

| | SLDS 1 | SLDS 2 |
|---|---|---|
| Theme in Lightning Experience | Lightning Blue and other classic themes | Salesforce Cosmos |
| Technical base | Classes and design tokens | Classes and **styling hooks** (CSS variables) |
| Dark mode | No | Yes, for SLDS 2 themes |
| Change the look | Difficult | Change the theme. Components with hooks follow. |

An admin chooses the theme in **Setup > Themes and Branding**. Your component must look correct in both versions.

::why
| Order | Choose | Reason |
|---|---|---|
| 1 | Base component, for example `lightning-button` | Style, accessibility and updates come from Salesforce |
| 2 | SLDS utility class, for example `slds-p-around_medium` | Correct distances without CSS |
| 3 | SLDS blueprint | For an element without a base component |
| 4 | Your own CSS with styling hooks | Only for a special look |

::diagram
```flow From the easiest to the most work
1. Is there a base component? | lightning-card, lightning-button, lightning-datatable
-> no
2. Do SLDS classes solve it? | slds-grid, slds-box, slds-text-heading_small
-> no
3. Is there a blueprint on the SLDS site? | copy the HTML pattern, and add the behavior
-> no
4. Own CSS with global styling hooks | var(--slds-g-color-surface-container-1, #ffffff)
```

::example
You will use all four levels in the next topics. This is the difference between the levels:

```html Same button, two levels
<!-- Level 1: base component. Use this. -->
<lightning-button variant="brand" label="Save" onclick={handleSave}></lightning-button>

<!-- Level 3: blueprint. You are responsible for everything. -->
<button type="button" class="slds-button slds-button_brand" onclick={handleSave}>Save</button>
```

::output
```out
Both show a filled button in the brand color of the active theme.
```

::vs
| Standard web | LWC |
|---|---|
| You load Bootstrap, Tailwind or another CSS library | SLDS is already loaded in Lightning pages. Do not load it again. |
| You choose the colors | Use the colors of the theme |

::mistakes
| Mistake | Fix |
|---|---|
| Loading Bootstrap as a static resource | It fights with SLDS. Use SLDS. |
| Fixed colors such as `#0070d2` | They are wrong in another theme or in dark mode. Use hooks. |
| Copying a blueprint although a base component exists | Use the base component |

::revise
- Base component, then utility class, then blueprint, then own CSS.
- SLDS 2 = Cosmos theme + global styling hooks + dark mode.

::practice
1. Why should you prefer `lightning-button` to a `<button>` with SLDS classes?
2. What happens to a fixed white background in dark mode?

## 6.2 Utility classes and the SLDS grid

::what
A **utility class** does one small thing, for example add space. You combine several classes on one element. The names follow a pattern:

`slds-` + `p` (padding) or `m` (margin) + `-side` + `_size`

| Part | Values |
|---|---|
| Side | `around`, `horizontal`, `vertical`, `top`, `right`, `bottom`, `left` |
| Size | `xxx-small` 2px, `xx-small` 4px, `x-small` 8px, `small` 12px, `medium` 16px, `large` 24px, `x-large` 32px, `xx-large` 48px |

::why
| Need | Classes |
|---|---|
| Space inside | `slds-p-around_medium`, `slds-p-horizontal_small` |
| Space outside | `slds-m-top_small`, `slds-m-bottom_medium` |
| Headings | `slds-text-heading_large`, `slds-text-heading_medium`, `slds-text-heading_small` |
| Text | `slds-text-body_small`, `slds-text-color_weak`, `slds-text-color_error`, `slds-text-align_center` |
| Shorten long text | `slds-truncate` with a `title` attribute |
| Box | `slds-box`, `slds-theme_shade` |
| Only for screen readers | `slds-assistive-text` |
| Show or hide by width | `slds-show_medium`, `slds-hide_medium` |

**The grid.** A row has 12 parts in most layouts. `slds-size_4-of-12` means 4 parts.

$$\text{column width} = \frac{\text{parts}}{12} \times 100\%$$

$$\frac{4}{12} \times 100\% \approx 33.3\%$$

SLDS sizes are **mobile first**. A class without a device name works for all widths. A class with a device name replaces it from that width up.

| Class starts with | Works from |
|---|---|
| `slds-size_` | All widths |
| `slds-small-size_` | 480px |
| `slds-medium-size_` | 768px |
| `slds-large-size_` | 1024px |

These widths are window widths, not the width of your component.

::example
{{lwc sldsLayout:html}}

::output
```out
Desktop:  | Column 1 | Column 2 | Column 3 |
Tablet:   | Column 1 | Column 2 |
          | Column 3            |
Phone:    one column in each row
```

::vs
| Standard web | LWC |
|---|---|
| `display: flex; flex-wrap: wrap` | `slds-grid slds-wrap` |
| Media query | `slds-medium-size_1-of-2` |
| `overflow: hidden; text-overflow: ellipsis` | `slds-truncate` |

::mistakes
| Mistake | Fix |
|---|---|
| Columns do not go to the next line | Add `slds-wrap` to the grid |
| `slds-p-around-medium` | Correct pattern: `slds-p-around_medium` with an underscore before the size |
| Own CSS for each distance | Use the utility classes |

> [old]
> Double hyphens, such as `slds-p-around--medium`, are the old class style. Use one underscore.

::revise
- `slds-m-` margin, `slds-p-` padding, then side, then `_size`.
- `slds-grid slds-wrap` + `slds-size_x-of-y`.
- Mobile first: start with the narrow layout.

::practice
1. Which class gives 16px space above an element?
2. Write the classes of a column with full width on a phone and one quarter from 1024px.

## 6.3 Base components

::what
**Base components** are ready Lightning web components with the prefix `lightning-`. They include style, keyboard support, screen reader support and translation of standard texts.

::why
| Need | Component |
|---|---|
| Frame with title | `lightning-card` |
| Buttons | `lightning-button`, `lightning-button-icon`, `lightning-button-menu`, `lightning-button-group` |
| Input | `lightning-input`, `lightning-textarea`, `lightning-combobox`, `lightning-radio-group`, `lightning-checkbox-group`, `lightning-dual-listbox`, `lightning-input-rich-text` |
| Choose a record | `lightning-record-picker` |
| Record forms | `lightning-record-form`, `lightning-record-edit-form`, `lightning-record-view-form` |
| Show values | `lightning-formatted-number`, `lightning-formatted-date-time`, `lightning-formatted-text`, `lightning-formatted-url`, `lightning-formatted-email`, `lightning-formatted-phone`, `lightning-relative-date-time` |
| Table | `lightning-datatable`, `lightning-tree-grid` |
| Layout | `lightning-layout`, `lightning-layout-item`, `lightning-tabset`, `lightning-accordion` |
| Status | `lightning-badge`, `lightning-icon`, `lightning-spinner`, `lightning-progress-bar`, `lightning-progress-indicator` |
| Files | `lightning-file-upload` |

The **Component Reference** of Salesforce lists every attribute, event and example. Keep it open while you work.

::example
{{lwc baseTour:html,js}}

::output
```out
+-----------------------------------------------+
| Order summary                       [Approve] |
|  Amount            Status                     |
|  $1,520.00         ( Waiting ) (clock icon)   |
|  [Notes] [History]                            |
|  Deliver before noon.                         |
+-----------------------------------------------+
After Approve: status "Approved", check icon, button disabled
```

**How to read the reference**

| Part | Meaning | Example |
|---|---|---|
| Attribute | Input value | `label`, `variant`, `disabled` |
| Event | Message from the component | `onchange`, `onclick` |
| Method | Function you can call | `reportValidity()`, `focus()` |
| Slot | Place for your content | `slot="actions"` in a card |
| Styling hook | Allowed style change | CSS variable |

::vs
| Standard HTML | Base component |
|---|---|
| `<input value="x">` | `<lightning-input label="Name" value={x}></lightning-input>`. The label is required. |
| `event.target.value` | `event.detail.value` or `event.target.value` |
| `<select><option>` | `<lightning-combobox options={options}>` with an array of `{ label, value }` |
| `<button disabled>` | `disabled={isDisabled}` with a Boolean |

::mistakes
| Mistake | Fix |
|---|---|
| Combobox shows nothing | `options` must be an array of objects with `label` and `value` |
| Formatted component is empty | Check that `value` has the correct type, for example a number |
| Icon without text for screen readers | Add `alternative-text`. For decoration, leave it out. |
| Icon name `success` | Use set and name: `utility:success`, `standard:account`, `custom:custom1`, `action:new_task`, `doctype:pdf` |

::revise
- Read the Component Reference before you build your own.
- Labels are required for inputs.
- Icon name = `set:name`.

::practice
1. Which component shows a currency value in the user's format?
2. Write a combobox for the values New and Closed.

## 6.4 Global styling hooks

::what
A **styling hook** is a CSS variable from Salesforce. Global hooks start with `--slds-g-`. The letter g means global. You use them with `var(--hook, fallback)`. The **fallback** is the value for the case that the hook does not exist, for example in an SLDS 1 theme.

::why
| Group | Hook pattern | Example use |
|---|---|---|
| Page and card background | `--slds-g-color-surface-1`, `--slds-g-color-surface-container-1` to `-3` | Background of a tile |
| Text on it | `--slds-g-color-on-surface-1` to `-3` | 1 is weak, 3 is strong |
| Border | `--slds-g-color-border-1`, `-2` | Lines |
| Accent | `--slds-g-color-accent-1` to `-3`, `--slds-g-color-accent-container-1` | Selected or important parts |
| Status | `--slds-g-color-error-1`, `-warning-1`, `-success-1`, `-info-1`, each with `-container-1` | Messages |
| Distance | `--slds-g-spacing-1` (4px) to `--slds-g-spacing-12` (80px) | Padding, margin, gap |
| Corner | `--slds-g-radius-border-1` to `-4`, `-circle`, `-pill` | Rounded corners |
| Shadow | `--slds-g-shadow-1` to `-4` | Raised cards |
| Text size and weight | `--slds-g-font-scale-1` to `-8`, `--slds-g-font-weight-4` | Headings |

**Pairs belong together.** Text on `surface` uses `on-surface`. Text on `accent-container` uses `on-accent`. Then the contrast is correct in light and dark mode.

::example
{{lwc hooksCard:html,css}}

::output
```out
SLDS 2 theme:  tile with the colors, corners and shadow of the theme
SLDS 1 theme:  the fallback values are used where a hook is missing
Dark mode:     dark tile and light text, without a change in your code
```

::vs
| Standard web | LWC |
|---|---|
| You define your own CSS variables in `:root` | Salesforce defines the global hooks. You read them. |
| You can overwrite any variable | Never assign a new value to a `--slds-g-*` hook. Use it only inside `var()`. |

::mistakes
| Mistake | Fix |
|---|---|
| `--slds-g-color-surface-1: red;` | Do not change global hooks. Create your own variable instead. |
| `var(--slds-g-spacing-4)` without fallback | Add one: `var(--slds-g-spacing-4, 1rem)` |
| Dark text hook on a dark accent background | Use the matching `on-...` hook |

> [beta]
> Component hooks such as `--slds-c-button-brand-color-background` change one base component. They work in SLDS 1 themes. For SLDS 2, their status is Developer Preview, so do not depend on them there.

> [old]
> `--lwc-colorBackground` and `t(colorBackground)` (Aura) are old design tokens. Replace them with `--slds-g-*` hooks. The SLDS Linter helps with this.

::revise
- `var(--slds-g-..., fallback)`.
- Surface with on-surface, accent with on-accent.
- Read global hooks, never set them.

::practice
1. Write CSS for a box with container background, matching text color and 16px padding.
2. Why is a fallback necessary?

## 6.5 Icons, SLDS Linter and dark mode

::what
- **SLDS Linter** is a command line tool that checks HTML and CSS for old classes, old tokens and fixed values. A **linter** is a program that reads your code and reports problems.
- **Dark mode** shows light text on dark surfaces. It is available for SLDS 2 themes.

::why
Run the linter before you move a component to SLDS 2, and in each code review.

::example
```bash Terminal
# Report problems
npx @salesforce-ux/slds-linter@latest lint force-app/main/default/lwc

# Repair what can be repaired automatically
npx @salesforce-ux/slds-linter@latest lint --fix force-app/main/default/lwc
```

::output
```out
hooksOld.css
  4:23  warning  Replace the #ffffff static value with an SLDS 2 styling hook
                 slds/no-hardcoded-values-slds2
```

The exact text depends on the linter version.

**Check list for SLDS 2 and dark mode**

1. No fixed colors for text, background and border.
2. No `--lwc-*` tokens.
3. No CSS that targets inner classes of base components.
4. Images and logos are visible on a dark background.
5. The component was tested in Cosmos, in the classic theme and in dark mode.

**Icon sets**

| Set | Use |
|---|---|
| `standard` | Objects, for example `standard:account` |
| `custom` | Custom objects |
| `utility` | Small one-color icons in buttons and inputs |
| `action` | Quick actions |
| `doctype` | File types |

::vs
| Standard web | LWC |
|---|---|
| `<i class="fa fa-user">` with an icon font | `<lightning-icon icon-name="utility:user">` |
| `@media (prefers-color-scheme: dark)` | The Salesforce theme decides. Use hooks, not this media query. |

::mistakes
| Mistake | Fix |
|---|---|
| Accepting every automatic fix without a look | Check the result on the screen. Some values need a decision by you. |
| `prefers-color-scheme` in component CSS | The user can have a dark computer and a light Salesforce theme. Use hooks. |

::revise
- `slds-linter lint` checks, `lint --fix` repairs.
- Test light, dark and classic theme.
- Icons: `standard`, `custom`, `utility`, `action`, `doctype`.

::practice
1. Name two problems that the SLDS Linter finds.
2. Why is `prefers-color-scheme` not correct in Salesforce?

## Answers for Module 6

**6.1**
1. It includes accessibility, follows the theme, and gets updates from Salesforce.
2. It stays white. Light text on it cannot be read, and the box looks wrong.

**6.2**
1. `slds-m-top_medium`
2. `slds-size_1-of-1 slds-large-size_1-of-4`

**6.3**
1. `lightning-formatted-number` with `format-style="currency"`
2. `<lightning-combobox label="Status" options={options} value={status} onchange={handleChange}></lightning-combobox>` with `options = [{ label: 'New', value: 'New' }, { label: 'Closed', value: 'Closed' }]`

**6.4**
1. `background-color: var(--slds-g-color-surface-container-1, #fff); color: var(--slds-g-color-on-surface-2, #2e2e2e); padding: var(--slds-g-spacing-4, 1rem);`
2. The hook may not exist in the active theme. Without a fallback, the declaration has no useful value.

**6.5**
1. Fixed values, old `--lwc-*` tokens and old class names (any two)
2. It reads the setting of the computer. The Salesforce theme can be different.

::cheat Module 6 cheat sheet

### Order of choice
1. Base component
2. SLDS utility class
3. SLDS blueprint
4. Own CSS with `--slds-g-*` hooks

### Spacing
`slds-(m or p)-(side)_(size)`

| Size | px |
|---|---|
| x-small | 8 |
| small | 12 |
| medium | 16 |
| large | 24 |

### Grid
```html
<div class="slds-grid slds-wrap">
  <div class="slds-size_1-of-1
    slds-medium-size_1-of-2">A</div>
</div>
```
- small 480px, medium 768px, large 1024px

### Text
- `slds-text-heading_medium`
- `slds-text-color_error`
- `slds-truncate`
- `slds-assistive-text`

### Hooks
```css
.tile {
  background: var(
    --slds-g-color-surface-container-1, #fff);
  color: var(
    --slds-g-color-on-surface-2, #2e2e2e);
  padding: var(--slds-g-spacing-4, 1rem);
}
```
- Always a fallback
- Never set a `--slds-g-*` value

### Linter
```bash
npx @salesforce-ux/slds-linter@latest lint --fix
```

### Icons
`standard:account`, `utility:edit`, `custom:custom1`, `action:new_task`, `doctype:pdf`
::endcheat
