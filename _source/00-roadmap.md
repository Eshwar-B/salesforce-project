# LWC Notes: Roadmap

These notes take you from zero to the level of a Salesforce developer with about 3 years of LWC experience. You know Java and Apex, so new ideas are compared with them. HTML, CSS, JavaScript and SLDS are taught inside LWC, only as far as LWC work needs.

> [fact]
> **Release used in these notes: Winter '27, API version 68.0.** It is the latest generally available Salesforce release on 29 December 2026. Salesforce completed the main rollout in October 2026. Spring '27 is the next release. Its sandbox preview starts in January 2027, so it is not used here.

## How to study

1. Read one module at a time, in order. Later modules use only terms that earlier modules explained.
2. Type the example code yourself. Then deploy it to a practice org and change something.
3. Answer the practice questions before you look at the answers at the end of the module.
4. Use the cheat sheet at the end of each module for revision. Every cheat sheet is made to print separately.
5. The complete code of every example is in the `code` folder. It is a normal Salesforce DX project that you can deploy.
6. If you do not know a word, look it up in the glossary. To find a component, use the index in the appendix.

```flow Suggested order
Foundations: Modules 1 to 6 | Setup, HTML, JavaScript, CSS, SLDS
-> you can read and style a component
Core LWC: Modules 7 and 8 | Reactivity, lifecycle, communication
-> you can build connected components
Salesforce data: Modules 9 and 10 | LDS, UI API, Apex, GraphQL
-> you can read and save real records
Platform: Modules 11 and 12 | Navigation, modals, datatable, actions, sites
-> you can build complete features
Professional level: Modules 13 to 15 | Testing, security, practice, Aura
-> you are ready for projects and interviews
Revision | Master cheat sheet and skills checklist
```

## Module list

| Module | What you learn | Topics |
|---|---|---|
| [1. Setup and first component](01-setup.html) | Prepare tools, create and deploy | What LWC is, tools and orgs, files of a component, meta XML, deploy and preview |
| [2. HTML for LWC](02-html.html) | Write templates | Elements, data binding, template expressions, directives, forms, slots |
| [3. JavaScript for LWC, part 1](03-javascript-1.html) | Language basics | Variables, functions, `this`, objects, arrays, destructuring and spread |
| [4. JavaScript for LWC, part 2](04-javascript-2.html) | Structure and async code | Modules, classes, events, promises, async and await, dates and JSON |
| [5. CSS for LWC](05-css.html) | Style a component | Selectors, box model, flexbox, grid, Shadow DOM scoping, shared CSS |
| [6. SLDS and base components](06-slds.html) | Look like Salesforce | SLDS 1 and 2, utilities, layout, base components, styling hooks, linter |
| [7. LWC core](07-core.html) | How a component works | Fields, reactivity, `@api`, getters, lifecycle, conditions, lists, DOM, slots, dynamic components, writing a component from an empty file |
| [8. Communication between components](08-communication.html) | Connect components | Parent to child, child to parent, event propagation, LMS, state managers, Flow |
| [9. Data with Lightning Data Service](09-lds.html) | Records without Apex | Record forms, wire service, UI API, picklists, create, update, delete, related lists |
| [10. Data with Apex and GraphQL](10-apex-graphql.html) | Custom data access | Wired and imperative Apex, errors, caching, refresh, GraphQL queries and mutations |
| [11. Platform user interface](11-platform-ui.html) | Everyday UI features | Navigation, toasts, modals, datatable, record picker, files, labels, permissions |
| [12. Platform integration](12-platform-integration.html) | Put components everywhere | Lightning pages, quick actions, static resources, libraries, sites, mobile, Lightning Out |
| [13. Quality](13-quality.html) | Work like a professional | Error handling, debugging, Jest, performance, security, accessibility, limits |
| [14. Practice](14-practice.html) | Prove your skill | Common mistakes, project scenarios, interview questions, mini projects |
| [15. Aura for LWC developers](15-aura.html) | Read and wrap Aura | Bundle files, syntax map, LWC inside Aura, migration |
| [Master cheat sheet](16-master-cheat-sheet.html) | Fast revision | The most used syntax of all modules |
| [Skills checklist](17-skills-checklist.html) | Check yourself | Skills by level |
| [Sources and verification](18-sources.html) | Where facts come from | Links, release status and items that could not be verified |
| [Glossary](19-glossary.html) | Look up a term | About 100 terms with a short meaning and the topic |
| [Appendix](20-appendix.html) | Find a component | Index of all components, more unit tests, project files |

## What was added to your list

Your list was good. These topics were missing, and a developer with 3 years of experience is expected to know them.

| Added topic | Where | Why it matters |
|---|---|---|
| Template expressions in HTML | Module 2 | Generally available since Winter '27. Many simple getters are no longer needed. |
| Event object, `dataset` and debounce | Module 4 | You use them in almost every search box. |
| `lwc:ref`, `lwc:spread`, `lwc:on` and dynamic components | Module 7 | Modern replacements for older patterns |
| Writing a component from an empty file | Module 7 | A fixed order for writing, from the requirement to the finished code |
| Light DOM and scoped slots | Module 7 | Common in Experience Cloud work |
| State managers | Module 8 | Generally available since Summer '26. They share state between components. |
| Flow local actions with LWC | Module 8 | They replace Aura local actions. |
| GraphQL mutations | Module 10 | Create, update and delete without Apex |
| Record picker and file upload | Module 11 | Very common requirements |
| Third-party web components with `lwc:external` | Module 12 | Generally available since Winter '27 |
| Lightning Out 2.0 | Module 12 | The current way to use LWC outside Salesforce |
| SLDS Linter and dark mode | Module 6 | Needed for the SLDS 2 change |
| Apex user mode by default (API 67.0) | Modules 10 and 13 | Changes how Apex controllers behave |

## What changed recently

Much LWC material on the internet is old. This table shows the current way.

| Subject | Old way | Current way |
|---|---|---|
| Conditions in a template | `if:true` and `if:false` | `lwc:if`, `lwc:elseif`, `lwc:else` |
| Simple calculations in a template | A getter for everything | Template expression, for API 66.0 or later |
| GraphQL module | `lightning/uiGraphQLApi` | `lightning/graphql`. The old module is still needed for Mobile Offline. |
| Refresh GraphQL data | `refreshGraphQL(result)` | `refresh()` from the wire result |
| Tell LDS about a changed record | `getRecordNotifyChange` | `notifyRecordUpdateAvailable` |
| Style tokens | `--lwc-*` tokens and fixed colors | `--slds-g-*` global styling hooks with a fallback |
| Browser security | Lightning Locker | Lightning Web Security (LWS) |
| Preview on your computer | Local Dev (beta) | Live Preview, generally available |
| Outside Salesforce | Lightning Out (beta) | Lightning Out 2.0 |
| Apex security check in SOQL | `WITH SECURITY_ENFORCED` | `WITH USER_MODE`. The old clause does not compile in API 67.0 or later. |

## Kept separate: Beta and Developer Preview

These features are not used in the main content. Each one is mentioned only in a purple box.

| Feature | Status found | Comment |
|---|---|---|
| TypeScript for LWC | Developer Preview | The org stores JavaScript. You compile TypeScript on your computer. |
| Mixed shadow mode (`static shadowSupportMode`) | Beta | Uses the native Shadow DOM of the browser |
| Component styling hooks (`--slds-c-*`) in SLDS 2 | Developer Preview | They work in SLDS 1. Use global hooks in SLDS 2. |
| Apex integration tests | Developer Preview | Not part of these notes |
| Microfrontend embedding (`lightning-ui-embedding`) | Beta | Shows React or Angular apps inside a Lightning page |
