# Module 12: Platform integration

Here you connect components with Lightning App Builder, quick actions, libraries, consoles, sites and the mobile app.

## 12.1 Targets and design attributes

::what
The file `.js-meta.xml` tells Salesforce where a component can be used (**targets**) and which settings an admin can change (**design attributes**, the tag `property`).

::why
One component with settings replaces several similar components. Admins change the title or the size without a developer.

::diagram
```flow From XML to the component
property name="title" in js-meta.xml
-> Lightning App Builder shows an input
Admin writes "Hello team"
-> saved in the page
@api title = "Hello team" | the component renders with it
```

::example
{{lwc welcomeBanner}}

::output
```out
Property panel: Title*, Details, Show details (checkbox), Padding (small, medium, large)
Page: Hello team
      Region: MEDIUM, device: desktop
```

| Attribute of `property` | Meaning |
|---|---|
| `name` | Must be the same as the `@api` property |
| `type` | `String`, `Integer`, `Boolean`, on some targets also `Color` |
| `default`, `required`, `label`, `description` | As the name says |
| `datasource` | Fixed list `"small,medium,large"`, or an Apex class: `"apex://MyPickList"` |
| `min`, `max` | For `Integer` |

An Apex class for `datasource` extends `VisualEditor.DynamicPickList`.

**Width and device**

| Value | Source | Use |
|---|---|---|
| `flexipageRegionWidth` | Public property. App Builder pages set it to SMALL, MEDIUM or LARGE. | Layout for a narrow or wide region |
| `@salesforce/client/formFactor` | Import: Large, Medium, Small | Desktop, tablet or phone |

For a pure CSS solution, use container queries from topic 5.4.

**Frequent targets**

| Target | Place |
|---|---|
| `lightning__AppPage`, `lightning__HomePage`, `lightning__RecordPage` | Lightning pages |
| `lightning__Tab` | Custom tab |
| `lightning__RecordAction` | Quick action |
| `lightning__FlowScreen`, `lightning__FlowAction` | Flow |
| `lightning__UtilityBar` | Utility bar |
| `lightning__UrlAddressable` | Component with its own URL |
| `lightningCommunity__Page`, `lightningCommunity__Default` | Experience Builder: visible in the list, and its settings |

::walk
**The meta XML of the banner**

1. `isExposed` is `true`. Without it, no admin can see the component.
2. `targets` lists three page types.
3. `targetConfig` contains the settings for these targets. Several targets can share one block, separated by commas.
4. Each `property` belongs to one `@api` field with the same name.
5. `datasource="small,medium,large"` makes a list, so the admin cannot enter a wrong value.
6. `supportedFormFactors` allows the component on the desktop and on phones.

**From the admin to the screen**

1. The admin drags the component onto a page and writes "Hello team" in the field Title.
2. Lightning App Builder stores this value in the page, and not in your component.
3. When the page opens, Salesforce writes the value into `title`, before `connectedCallback`.
4. The component renders with the value.

If the same component is on the page twice, each one has its own values.

**`boxClass`** builds the class name from the setting: `slds-p-around_` plus `medium`.

**The default value is written twice**, in the XML and in the class. The XML value is what the admin sees first. The value in the class is used when a developer uses the component in another component.

**After the first deployment, be careful.** If you remove a property or a target that is used on a page, the deployment can fail. Add new properties, but do not rename old ones.

::vs
Standard web components have attributes for developers. LWC adds a settings panel for admins.

::mistakes
| Mistake | Fix |
|---|---|
| Component is not in the list | `isExposed` must be `true`, and the target must be there |
| `default="true"` for a Boolean | A Boolean `@api` property starts with `false`. Turn the meaning around: `hideDetails`. |
| Property was renamed, and the deployment fails | It is used on a page. Remove it from the pages first. |
| `recordId` as a design attribute | Record pages set `@api recordId` automatically |

::revise
- `isExposed` + `targets` + `targetConfigs`.
- `property name` = `@api` name.
- `objects` limits a record page component to certain objects.

::practice
1. The component must appear only on Account record pages. What do you write?
2. How does a component know that it is in a narrow region?

## 12.2 Quick actions

::what
A **quick action** is a button on a record page. There are two types:

| | Screen action | Headless action |
|---|---|---|
| `actionType` | `ScreenAction` | `Action` |
| Window | Yes | No |
| Start | The component is shown | Salesforce calls `@api invoke()` |
| Example | Change a phone number | Mark an account as hot |

::why
A quick action is a natural place for a task on one record. The user does not leave the page.

::example
{{lwc editAccountAction}}
{{lwc hotAccountAction}}

::output
```out
Change phone: window with the field Phone, [Cancel] [Save], then toast "Phone changed"
Hot account:  no window, toast "Account is hot now"
```

After the deployment: Setup > Object Manager > Account > Buttons, Links, and Actions > New Action > Action Type "Lightning Web Component". Then add the action to the page layout or to the dynamic actions of the page.

> [fact]
> In a screen action, `recordId` is not ready in `connectedCallback`. Use a wire with `'$recordId'`, or a setter `@api set recordId(value)`.

> [note]
> According to the LWC guide, LWC quick actions are not supported in the Salesforce mobile app. Check the current guide if your users work on phones.

::walk
**The screen action `editAccountAction`**

1. `lightning-quick-action-panel` gives the window its title and its design.
2. The record edit form loads and saves the phone number. No Apex is needed.
3. After saving, the form sends `success`. The handler shows a toast and closes the window.
4. `new CloseActionScreenEvent()` is an event. The page receives it and closes the window. The component cannot close itself in another way.

**The headless action `hotAccountAction`**

1. The template is empty.
2. The user clicks the button. Salesforce calls `invoke()`. This happens for every click.
3. A second click can come while the first save is still running. `isRunning` stops it.
4. `finally` resets `isRunning`. Without this line, the next click would do nothing.
5. `updateRecord` saves the rating. LDS informs the page, and the record details show the new value.

**The difference is only one line in the XML**

```xml Screen action
<targetConfig targets="lightning__RecordAction">
    <actionType>ScreenAction</actionType>
</targetConfig>
```

```xml Headless action
<targetConfig targets="lightning__RecordAction">
    <actionType>Action</actionType>
</targetConfig>
```

**Which one?** If the user must enter or confirm something, use a screen action. If one click is enough, use a headless action. For a short question you can also call `LightningConfirm.open()` inside `invoke()`.

::vs
| Aura quick action | LWC quick action |
|---|---|
| `force:lightningQuickAction` | Target `lightning__RecordAction` |
| `$A.get("e.force:closeQuickAction").fire()` | `new CloseActionScreenEvent()` |

::mistakes
| Mistake | Fix |
|---|---|
| Changing `actionType` later | Not possible. Create a new component. |
| Headless action runs twice after a double click | Use a flag such as `isRunning` |
| The window stays open after saving | Dispatch `CloseActionScreenEvent` |
| Old values on the page | LDS functions update the page. After Apex, use the methods of topic 10.5. |

::revise
- Screen: `lightning-quick-action-panel` + `CloseActionScreenEvent`.
- Headless: `@api invoke()`.

::practice
1. Which type do you choose for "Send the invoice now" without questions?
2. How do you close the window from JavaScript?

## 12.3 Static resources

::what
A **static resource** is a file that you upload to Salesforce: an image, a CSS file, a JavaScript library, or a zip file with many files.

::why
Files from other servers are blocked by the security rules of the browser, called **CSP** (Content Security Policy). It tells the browser from which servers it may load files. Static resources are always allowed.

::example
```js Import the URL
import LOGOS from '@salesforce/resourceUrl/logos'; // a zip file named logos

export default class Logo extends LightningElement {
    logoUrl = `${LOGOS}/images/main.png`; // path inside the zip file
}
```

```html
<img src={logoUrl} alt="Company logo">
```

In the project, the file is `staticresources/logos.resource-meta.xml` together with a folder `logos`. The Salesforce CLI makes the zip file.

::output
```out
The image is visible. Its URL starts with /resource/ and a number for the version.
```

| Need | Solution |
|---|---|
| Image, icon, library | Static resource |
| Image from another server | Setup > Trusted URLs, directive `img-src` |
| `fetch` to another server | Trusted URLs, directive `connect-src`. If a secret key is needed, use Apex and Named Credentials. |

::walk
1. `@salesforce/resourceUrl/logos` gives the address of the static resource `logos`. It is only a text.
2. The resource is a zip file. You add the path inside the zip: `/images/main.png`.
3. The template uses the finished address: `src={logoUrl}`.
4. `alt` describes the image for people who cannot see it.

**The files in the project**

```tree Static resource in the project
staticresources
  logos.resource-meta.xml | settings
  logos (folder)
    images
      main.png
```

```xml logos.resource-meta.xml
<?xml version="1.0" encoding="UTF-8"?>
<StaticResource xmlns="http://soap.sforce.com/2006/04/metadata">
    <cacheControl>Public</cacheControl>
    <contentType>application/zip</contentType>
</StaticResource>
```

**One file or a zip?** For one image or one library, upload the file itself. For several files that belong together, use a zip. A zip is also useful if a CSS file refers to images with relative paths.

**Why is there a number in the URL?** It changes with each new version of the resource. So the browser loads the new file and does not show the old one from its cache.

::vs
| Standard web | LWC |
|---|---|
| `<img src="images/logo.png">` | Import the URL, then `src={logoUrl}` |
| `<script src="https://cdn...">` | Not allowed. Use a static resource with `loadScript`. |

::mistakes
| Mistake | Fix |
|---|---|
| Fixed URL `/resource/123/logo` | Import it. The number changes with each version. |
| Library from a CDN | Upload it |

::revise
- `@salesforce/resourceUrl/name`
- Zip: add the path to the imported URL.

::practice
1. Why should a secret API key never be in LWC code?
2. A zip resource `docs` contains `help/start.pdf`. Build the URL.

## 12.4 Third-party JavaScript libraries

::what
A **third-party library** is JavaScript code from other developers, for example a chart library. You load it with `loadScript` and `loadStyle` from `lightning/platformResourceLoader`.

::why
Use a library for difficult tasks such as charts, maps or signatures. For dates, numbers and lists, modern JavaScript and base components are normally enough.

::diagram
```flow Loading a library
First renderedCallback
-> isInitialized = true
loadScript(this, URL) | returns a promise
-> the global object exists, for example window.MiniChart
Library draws into the div with lwc:dom="manual"
-> disconnectedCallback
Library cleans up | chart.destroy()
```

::example
The library in this example is small and was written for these notes. Real libraries, for example Chart.js, work in the same way.

{{src staticresources/miniChart.js}}
{{lwc chartDemo:html,js}}

::output
```out
North  ████████████████ 40
South  ██████████ 25
West   ████ 10
```

`lwc:dom="manual"` tells LWC: "another library changes the content of this element".

Checklist for a library:

1. It is one file in the format **IIFE** or **UMD**. These formats set a global object. ES modules (`export ...`) do not work with `loadScript`.
2. It accepts a DOM element. Libraries that search with `document.getElementById` do not find elements inside a shadow tree.
3. It works with Lightning Web Security.
4. Its license allows your use, and it is maintained.

::walk
**The library.** `(function (global) { ... })(window);` is an **IIFE**: a function that is called immediately. Everything inside is private. Only the line `global.MiniChart = ...` makes one object visible as `window.MiniChart`.

**The component, step by step**

1. `renderedCallback` runs after the first rendering. Now the `div` exists. In `connectedCallback`, `this.refs.chart` would be `undefined`.
2. `isInitialized` is set to `true` *before* the `await`. While the script is loading, another rendering can happen. The guard stops a second chart.
3. `loadScript(this, MINI_CHART)` loads the file and returns a promise.
4. After the `await`, `window.MiniChart` exists.
5. `bar(this.refs.chart, this.rows)` draws into the `div`. The library gets the element itself. It does not need to search for it.
6. The result is stored in `this.chart`, because `disconnectedCallback` must call `destroy()`.

**`lwc:dom="manual"`** is a promise from you to LWC: "I change the content of this element myself". LWC then leaves the content alone. The element must be empty in the template.

**New data.** The chart does not notice when `rows` changes. You must tell the library:

```js Update the chart
_rows = [];

@api
get rows() {
    return this._rows;
}
set rows(value) {
    this._rows = value ?? [];
    this.drawChart();
}

drawChart() {
    // The library or the element may not be ready yet
    if (window.MiniChart && this.refs?.chart) {
        this.chart = window.MiniChart.bar(this.refs.chart, this._rows);
    }
}
```

**A chart is not readable for everyone.** `role="img"` with `aria-label` gives a short description. For important numbers, show a table below the chart.

::vs
| Standard web | LWC |
|---|---|
| `npm install` + `import` | Static resource + `loadScript` |
| `<script>` tag | Not allowed in a template |

::mistakes
| Mistake | Fix |
|---|---|
| Library is loaded again at each rendering | Flag `isInitialized` |
| `this.refs.chart` is `undefined` | The element is inside `lwc:if`, or you are still in `connectedCallback` |
| Warning about manual DOM changes | Add `lwc:dom="manual"` to an empty `div` |
| Chart does not change with new data | Call the update function of the library yourself |
| Memory grows | Destroy the chart in `disconnectedCallback` |

::revise
- `renderedCallback` + flag + `loadScript` + `lwc:dom="manual"`.
- Only IIFE or UMD.

::practice
1. Why do you need a flag in `renderedCallback`?
2. What does `lwc:dom="manual"` mean?

## 12.5 Third-party web components

::what
A **web component** (custom element) is an HTML element that was defined with standard JavaScript, for example `<status-badge>`. The directive `lwc:external` allows it in an LWC template.

> [fact]
> This feature is generally available since Winter '27. It needs Lightning Web Security. It does not work in Experience Builder sites, and you cannot create such an element dynamically.

::why
Many design systems and map tools offer web components. You can use them without rebuilding them as LWC.

::example
{{src staticresources/statusBadge.js}}
{{lwc externalBadge:html,js}}

::output
```out
● Active
After a click: Clicked: Active
```

How LWC passes values: if the element has a property with this name, LWC sets the property. If not, LWC sets the attribute.

::walk
**The web component `status-badge`**

1. `class StatusBadge extends HTMLElement` is standard JavaScript, without LWC.
2. `observedAttributes` names the attributes that the browser should watch.
3. `attributeChangedCallback` runs when one of them changes. It draws the text again.
4. `customElements.define('status-badge', StatusBadge)` connects the tag name with the class. The `if` before it is needed, because a second definition of the same name throws an error.

**The LWC `externalBadge`**

1. `connectedCallback` loads the script. The template does not need to exist for this.
2. `isReady` is `false` at the start, so `<status-badge>` is not in the DOM.
3. After loading, the browser knows the tag. `isReady = true` shows it.
4. `lwc:external` tells the compiler: "this is not an LWC and not a mistake". Without it, the compiler looks for an LWC with this name.
5. `label={status}` is passed as an attribute, because the element has no property `label`.
6. `onbadgeclick={handleBadgeClick}` listens to the custom event of the element, like for your own child component.
7. Here `event.detail` is a text, because the author of the element decided it. Read the documentation of each element to know its events.

**Checklist before you use a third-party element**

- Does it work with Lightning Web Security?
- Does it load other files from the internet? Then you need Trusted URLs, or a version without them.
- Is it maintained, and does its license allow your use?
- Is there a base component that does the same? Then use the base component.

::vs
| LWC component | Third-party web component |
|---|---|
| `<c-tile>` | `<status-badge lwc:external>` |
| `@api` properties | Properties and attributes of the other developer |
| No loading needed | Load the script first |

::mistakes
| Mistake | Fix |
|---|---|
| `lwc:external` is missing | LWC treats the tag as an own component and cannot find it |
| Element is shown before the script is loaded | Use a flag with `lwc:if` |
| Event name with capital letters | Add the listener with `lwc:on` or `addEventListener` |

::revise
- Load script, then show `<x-y lwc:external>`.

::practice
1. Why does the example use `lwc:if={isReady}`?
2. Name two limits of `lwc:external`.

## 12.6 Own URL, utility bar and console

::what
| Feature | Target or module |
|---|---|
| Component with its own URL | `lightning__UrlAddressable` |
| Utility bar: a bar at the bottom of an app | `lightning__UtilityBar`, `lightning/platformUtilityBarApi` |
| Tabs in a console app | `lightning/platformWorkspaceApi` |

::why
- Own URL: open a component from a button, link or email, with parameters.
- Utility bar: tools that are always needed, for example notes or a phone.
- Workspace API: open, close and rename tabs in service consoles.

::example
{{lwc urlTarget}}
{{lwc utilityNotes:html,js}}
{{lwc consoleTab:html,js}}

::output
```out
/lightning/cmp/c__urlTarget?c__customer=Acme  ->  Customer from the URL: Acme
Utility bar: the item is highlighted while a note is written. [Hide] closes the panel.
Console: [Rename this tab] changes the tab name to "In progress".
```

::walk
**Component with its own URL**

1. The target `lightning__UrlAddressable` gives the component an address: `/lightning/cmp/c__urlTarget`.
2. `CurrentPageReference` is a wire that describes the current page. `state` contains the parameters of the URL.
3. Every parameter needs a namespace prefix and two underscores: `c__customer`. All values are text.
4. The wired function runs again when the URL changes. So the component can navigate to itself with another customer.
5. `pageReference?.state?.c__customer ?? 'none'` is safe when there is no page reference yet or no parameter.

> [warn]
> Everybody can change a URL. Treat values from `state` like user input: check them, and never use them as a proof of permission.

**Utility bar**

1. `EnclosingUtilityId` is a wire that gives the ID of the utility that contains the component.
2. On a normal page there is no utility, so the ID is empty. The code asks `if (this.utilityId)`. The component works in both places.
3. `updateUtility(id, { highlighted: true })` marks the item. The user sees that there is an open note.
4. `minimize(id)` closes the panel. The component stays in memory, so the note is not lost.

**Console**

1. `IsConsoleNavigation` is `true` in an app with console navigation.
2. `EnclosingTabId` gives the ID of the tab that contains the component.
3. `setTabLabel` and `closeTab` return promises. Errors can happen, for example when the tab is already closed. In a real project, add `try` and `catch`.
4. `isNotConsole` shows a text in all other apps. Without this check, the buttons would do nothing.

::vs
| Standard web | LWC |
|---|---|
| `new URLSearchParams(location.search)` | `@wire(CurrentPageReference)` and `state` |
| `window.close()` | `closeTab(tabId)` in a console |

> [old]
> In older orgs, an Aura component with `lightning:isUrlAddressable` was a wrapper around the LWC. It is no longer needed.

::mistakes
| Mistake | Fix |
|---|---|
| State key without prefix: `customer` | It is removed from the URL. Use `c__customer`. |
| Number in the state | All state values are text |
| Reading the URL only one time | Use the wire. The component is not always created again when the URL changes. |
| Workspace API in a standard app | Check `IsConsoleNavigation` first |

::revise
- `standard__component`, `c__name`, state keys `c__...`.
- `@wire(CurrentPageReference)`.

::practice
1. Write the URL that opens `c-order-form` with the parameter `orderId` = 7.
2. Which wire tells you the ID of the current console tab?

## 12.7 Experience Cloud sites

::what
**Experience Cloud** creates websites for customers and partners. LWC can be used in both site types: Aura sites and **LWR** sites (Lightning Web Runtime, the newer and faster type).

::why
The same component can work inside Salesforce and in a site. But a site has some differences.

| Subject | In a site |
|---|---|
| Targets | `lightningCommunity__Page` and `lightningCommunity__Default` |
| Users | Also guests. Guest users have very few rights. |
| Colors | Use `--dxp-g-*` variables of the site theme |
| Toast | In LWR sites: `lightning/toast` |
| Navigation | `comm__namedPage`, `standard__recordPage` and others |
| State managers, `lwc:external` | Not available |

::example
{{lwc siteBanner}}

::output
```out
Guest:       Welcome, please log in    Contact us (link to /partners/contactsupport)
Logged in:   Welcome back
```

Values that you can import: `@salesforce/community/basePath`, `@salesforce/community/Id`, `@salesforce/user/isGuest`.

> [warn]
> Apex methods that guests can call are public on the internet. Use `with sharing` and user mode, return only the necessary fields, and check every parameter.

::walk
1. `IS_GUEST` is known when the module is loaded. The getter `greeting` chooses the text.
2. `BASE_PATH` is the first part of the address of the site, for example `/partners`. One org can have several sites. So never write this part as a fixed text.
3. `` `${BASE_PATH}/contactsupport` `` is the address of a page in the site.
4. `linkLabel` is a setting for the person who builds the site.

**The meta XML has two targets with different tasks**

- `lightningCommunity__Page` makes the component visible in the list of Experience Builder.
- `lightningCommunity__Default` contains the settings. The `targetConfig` belongs to this target.

**One component for Salesforce and for the site.** Put the differences into a small outer component, and keep the inner component the same:

| Outer component for Salesforce | Outer component for the site |
|---|---|
| Gets `recordId` from the record page | Gets the record ID from the URL or from a setting |
| Shows errors with `ShowToastEvent` | Shows errors with `lightning/toast` |
| Navigates with `standard__recordPage` | Navigates with `comm__namedPage` |

**Checklist for a site**

1. Test with a guest user in a private browser window, not only as an admin.
2. Give the guest user profile access to exactly the Apex classes that it needs.
3. Test on a phone. Many customers use only a phone.
4. In an LWR site, publish the site again after you change a component. Visitors see the new version only after that.

::vs
Compared with Lightning Experience: some base components and modules are not available in LWR sites. The component reference lists the supported places for each one under "For Use In".

::mistakes
| Mistake | Fix |
|---|---|
| Component is not visible in Experience Builder | Add `lightningCommunity__Page`. For settings also `lightningCommunity__Default`. |
| Change is not visible on the site | Publish the site again |
| Works for admins, not for guests | Check the guest user profile and sharing rules |

::revise
- Two targets, `--dxp-g-*`, `isGuest`, `basePath`.

::practice
1. Which two targets does a site component with settings need?
2. Why are Apex methods for guests a security risk?

## 12.8 Mobile and Lightning Out

::what
- The Salesforce mobile app runs LWCs. Device functions such as camera, barcode scanner and location are in `lightning/mobileCapabilities`.
- **Lightning Out 2.0** shows LWCs in web pages outside of Salesforce.

::why
Field teams work with phones. Other company applications sometimes need a Salesforce screen without copying it.

::example
{{lwc scanDemo:html,js}}

::output
```out
Desktop:     button is disabled, "Scanning works only in the Salesforce mobile app."
Mobile app:  camera opens, then "Code: ABC-123"
```

Rules for mobile: use large touch areas, one column, few fields and little data. Test on a real phone.

**Lightning Out 2.0 in short**

1. Setup > Lightning Out 2.0 App Manager: create an app, add your LWCs and the allowed domains.
2. Copy the generated code into the other web page. It contains a script and the element `lightning-out-application`.
3. The other application logs the user in with OAuth and gets a login URL (`frontdoor-url`) from Salesforce.

It supports custom LWCs. You cannot embed base components or Aura components directly, but your LWC can use base components inside.

> [old]
> Lightning Out (beta) with an Aura dependency app (`ltng:outApp`) is the older solution. Use Lightning Out 2.0, which is generally available since Winter '26.

::walk
**The barcode example**

1. `getBarcodeScanner()` always returns an object, also on the desktop.
2. `isAvailable()` tells you if the device can scan. It is `true` only in a supported Salesforce mobile app.
3. On the desktop the button stays disabled, and the text explains why. The component does not break.
4. `scan({...})` opens the camera. The promise is finished when a code was found or when the user cancels.
5. `codes` is an array. Here only the first result is used. Its text is in `value`.
6. If the user closes the camera, the promise is rejected. `catch` shows the reason.
7. `dismiss()` in `finally` closes the camera in every case.

**Design for a small screen**

| Desktop | Phone |
|---|---|
| Table with six columns | Cards, one below the other |
| Buttons with icons only | Buttons with text, at least 44 pixels high |
| Hover text | The text must be visible. There is no mouse. |
| 50 rows | 10 rows and "Show more" |

With `@salesforce/client/formFactor` (topic 12.1), a component can choose between two layouts.

**Lightning Out 2.0: who does what**

| Place | Task |
|---|---|
| Salesforce admin | Creates the Lightning Out app, chooses the components, enters the allowed domains |
| Developer of the other application | Adds the generated script, and handles the login with OAuth |
| LWC developer | Makes sure that the component needs no record page: all values come through `@api` |

The component runs with the rights of the user who is logged in. All rules of topic 13.5 stay the same.

::vs
| Standard web | LWC in the mobile app |
|---|---|
| `navigator.geolocation`, `getUserMedia` | `getLocationService()`, `getBarcodeScanner()` |

::mistakes
| Mistake | Fix |
|---|---|
| No check of `isAvailable()` | On a desktop the function does not work. Show another way of input. |
| Hover for important information | Phones have no hover |

::revise
- `getBarcodeScanner()`, `isAvailable()`, `scan()`, `dismiss()`.
- Lightning Out 2.0 = LWC outside of Salesforce.

::practice
1. Why do you call `isAvailable()`?
2. Your company wants to show an LWC in its intranet. Which feature helps?

## Answers for Module 12

**12.1**
1. Target `lightning__RecordPage`, and in its `targetConfig`: `<objects><object>Account</object></objects>`.
2. With `@api flexipageRegionWidth`, or with a CSS container query.

**12.2**
1. A headless action with `Action`.
2. `this.dispatchEvent(new CloseActionScreenEvent())`

**12.3**
1. Every user can read the JavaScript in the browser. Use Apex with Named Credentials.
2. `` `${DOCS}/help/start.pdf` ``

**12.4**
1. It runs after each rendering. Without the flag, the library is loaded and the chart is drawn again.
2. Another library changes the content of this element. LWC leaves it alone.

**12.5**
1. The element is defined only after the script is loaded.
2. For example: it needs Lightning Web Security, it does not work in Experience Builder sites, and there is no dynamic creation.

**12.6**
1. `/lightning/cmp/c__orderForm?c__orderId=7`
2. `@wire(EnclosingTabId) tabId;`

**12.7**
1. `lightningCommunity__Page` and `lightningCommunity__Default`
2. Everybody on the internet can call them without a login.

**12.8**
1. The function exists only on supported devices in the mobile app.
2. Lightning Out 2.0.

::cheat Module 12 cheat sheet

### Meta XML
```xml
<isExposed>true</isExposed>
<targets>
  <target>lightning__RecordPage</target>
</targets>
<targetConfigs>
  <targetConfig targets="lightning__RecordPage">
    <objects><object>Account</object></objects>
    <property name="title" type="String"
      default="Hi" />
  </targetConfig>
</targetConfigs>
```

### Quick action
| Type | Code |
|---|---|
| `ScreenAction` | `new CloseActionScreenEvent()` |
| `Action` | `@api async invoke()` |

### Library
```js
import LIB from '@salesforce/resourceUrl/lib';
async renderedCallback() {
  if (this.done) return;
  this.done = true;
  await loadScript(this, LIB);
  window.Lib.draw(this.refs.box);
}
```
```html
<div lwc:ref="box" lwc:dom="manual"></div>
```

### Web component
```html
<x-badge lwc:if={isReady} lwc:external
  label={text}></x-badge>
```

### URL
- `/lightning/cmp/c__myCmp?c__id=5`
- `@wire(CurrentPageReference)` → `state.c__id`

### Sites
- `lightningCommunity__Page`, `lightningCommunity__Default`
- `lightning/toast`, `--dxp-g-*`, `isGuest`
::endcheat
