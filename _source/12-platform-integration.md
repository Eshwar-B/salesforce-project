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
