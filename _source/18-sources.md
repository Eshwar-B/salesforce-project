# Sources and verification

This page shows where the facts come from, what was tested, and what could **not** be verified. All sources were checked in December 2026.

## Release status

| Fact | Value | Source |
|---|---|---|
| Latest generally available release | Winter '27 | [Salesforce Developers Blog: Winter '27](https://developer.salesforce.com/blogs/2026/10/developers-guide-to-the-winter-27-release) |
| API version | 68.0 | [Release notes: LWC versioning](https://help.salesforce.com/s/articleView?id=release-notes.rn_lwc_versioning.htm&type=5) |
| Next release | Spring '27, sandbox preview from January 2027 | [Salesforce Admins: release countdown](https://admin.salesforce.com/blog/2026/admin-release-countdown-get-ready-for-spring-27) |

## What was tested for these notes

| Test | Result |
|---|---|
| Every LWC file was compiled with the official LWC compiler (`@lwc/compiler` 9.3, API version 68) | No errors |
| Many rules of modules 2, 5 and 7 ("the compiler refuses ...") were tested with the same compiler | Notes were corrected where needed |
| Components were rendered in Jest, and the results were compared with the outputs in the notes | They agree. Exceptions are in the next table. |
| Unit tests in the project | 27 tests, all passed |
| ESLint with the Salesforce rules | No errors |
| XML files | All are well-formed |

## What was not verified

> [unv]
> **No Salesforce org was used.** Nothing was deployed. The Apex classes and tests, GraphQL queries, Aura components, metadata files and the appearance on a real page were written from the documentation, but they were not run on Salesforce. Deploy to a practice org first.

| Item | State |
|---|---|
| Component `expressionDemo` | Compiles. It could not run in Jest, because `sfdx-lwc-jest` 8.0.2 did not support complex template expressions. |
| Output of base components | Jest uses simple replacements. The outputs show the expected values, not a screenshot. |
| GraphQL mutation example | Follows the official reference. Not run against an org. |
| LWC changes in API versions 64, 65 and 67 | No confirmed list was found, so the notes make no statement about them. |
| `lightning/modal` in LWR sites | The reference names Lightning Experience and standalone apps. Support in LWR sites could not be confirmed. |
| Quick actions in the mobile app | The LWC guide says they are not supported. Check it again if you need it. |
| Official end date for Aura | None was found. Salesforce recommends LWC for new components. |
| `role="inputOnly"` for properties of a local flow action | No complete official example was found. |
| Exact date of the Winter '27 rollout | Sources name dates from 9 to 12 October 2026. |

## Beta and Developer Preview

These features exist, but they are not generally available. They are not used in the examples.

| Feature | State |
|---|---|
| TypeScript for LWC | Developer Preview |
| Mixed shadow mode | Beta |
| Micro-frontend component `lightning-ui-embedding` | Beta |
| Component styling hooks `--slds-c-*` in SLDS 2 | Developer Preview |
| `FORMULA()` in SOQL | Beta |

## Official sources by module

| Module | Pages |
|---|---|
| 1 Setup | [Component versions](https://developer.salesforce.com/docs/platform/lwc/guide/create-version-components.html), [CLI: generate a component](https://developer.salesforce.com/docs/platform/salesforce-cli-reference/guide/cli_reference_template_generate_lightning_component.html), [Configuration file](https://developer.salesforce.com/docs/platform/lwc/guide/reference-configuration-tags.html) |
| 2 HTML | [Directives](https://developer.salesforce.com/docs/platform/lwc/guide/reference-directives.html), [Template expressions](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-html-expressions.html), [Expression rules](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-html-expressions-considerations.html) |
| 5 CSS | [CSS in LWC](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-css.html), [Light DOM](https://developer.salesforce.com/docs/platform/lwc/guide/create-light-dom.html), [LWC issue 58 about ::slotted](https://github.com/salesforce/lwc/issues/58) |
| 6 SLDS | [Global styling hooks](https://www.lightningdesignsystem.com/2e1ef8501/p/98b493), [Component hooks](https://www.lightningdesignsystem.com/2e1ef8501/p/0213f9-component-level-styling-hooks), [SLDS Linter rules](https://developer.salesforce.com/docs/platform/slds-linter/guide/reference-rules.html) |
| 7 Core | [Reactivity](https://developer.salesforce.com/docs/platform/lwc/guide/reactivity-fields.html), [Lifecycle hooks](https://developer.salesforce.com/docs/platform/lwc/guide/create-lifecycle-hooks.html), [errorCallback](https://developer.salesforce.com/docs/platform/lwc/guide/create-lifecycle-hooks-error.html) |
| 8 Communication | [Create and dispatch events](https://developer.salesforce.com/docs/platform/lwc/guide/events-create-dispatch.html), [Event propagation](https://developer.salesforce.com/docs/platform/lwc/guide/events-propagation.html), [Subscribe to a message channel](https://developer.salesforce.com/docs/platform/lwc/guide/use-message-channel-subscribe.html), [Message channel limits](https://developer.salesforce.com/docs/platform/lwc/guide/use-message-channel-considerations.html), [State management](https://developer.salesforce.com/docs/platform/lwc/guide/state-management.html), [State managers (blog)](https://developer.salesforce.com/blogs/2026/07/lwc-state-managers-share-reactive-state-across-components), [Flow action target](https://developer.salesforce.com/docs/platform/lwc/guide/targets-lightning-flow-action.html), [Flow support module](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-flow-support.html) |
| 9 LDS | [Data guidelines](https://developer.salesforce.com/docs/platform/lwc/guide/data-guidelines.html), [Wire service](https://developer.salesforce.com/docs/platform/lwc/guide/data-wire-service-about.html), [getListRecordsByName](https://developer.salesforce.com/docs/platform/lwc/guide/reference-get-list-records-by-name.html), [notifyRecordUpdateAvailable](https://developer.salesforce.com/docs/platform/lwc/guide/reference-get-record-notify.html), [getListUi (deprecated)](https://developer.salesforce.com/docs/platform/lwc/guide/reference-get-list-ui.html) |
| 10 Apex and GraphQL | [Wire Apex methods](https://developer.salesforce.com/docs/platform/lwc/guide/apex-wire-method.html), [Client-side caching](https://developer.salesforce.com/docs/platform/lwc/guide/apex-result-caching.html), [RefreshView API](https://developer.salesforce.com/docs/platform/lwc/guide/data-refreshview.html), [lightning/graphql](https://developer.salesforce.com/docs/platform/lwc/guide/reference-lightning-graphql-module.html), [executeMutation](https://developer.salesforce.com/docs/platform/lwc/guide/reference-graphql-mutation.html), [Mutations schema](https://developer.salesforce.com/docs/platform/graphql/guide/mutations-schema.html), [Refresh GraphQL results](https://developer.salesforce.com/docs/platform/graphql/guide/graphql-wire-lwc-refresh.html) |
| 11 Platform UI | [Toast notifications](https://developer.salesforce.com/docs/platform/lwc/guide/use-toast.html), [lightning/toast](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-toast.html), [Modal](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-modal.html), [Datatable](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-datatable.html), [Inline editing](https://developer.salesforce.com/docs/platform/lwc/guide/data-table-inline-edit.html), [Record picker](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-record-picker.html) |
| 12 Integration | [Form factors](https://developer.salesforce.com/docs/platform/lwc/guide/use-config-form-factors.html), [Width-aware components](https://developer.salesforce.com/docs/platform/lwc/guide/use-width-aware.html), [Screen actions](https://developer.salesforce.com/docs/platform/lwc/guide/use-quick-actions-screen.html), [Headless actions](https://developer.salesforce.com/docs/platform/lwc/guide/use-quick-actions-headless.html), [Third-party web components](https://developer.salesforce.com/docs/platform/lwc/guide/create-use-third-party-components.html), [URL-addressable](https://developer.salesforce.com/docs/platform/lwc/guide/use-navigate-url-addressable.html), [Utility bar API](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-platform-utility-bar-api.html), [Barcode scanner](https://developer.salesforce.com/docs/platform/mobile-offline/guide/use-barcodescanner-in-a-lightning-component.html), [Lightning Out 2.0](https://developer.salesforce.com/docs/platform/lwc/guide/lightning-out-intro.html), [Build a Lightning Out 2.0 app](https://help.salesforce.com/s/articleView?language=en_US&id=platform.lightning_out_build.htm&type=5) |
| 13 Quality | [Debug wire adapters](https://developer.salesforce.com/docs/platform/lwc/guide/debug-wire.html), [Debug mode](https://developer.salesforce.com/docs/platform/lwc/guide/debug-debug-mode.html), [Test components](https://developer.salesforce.com/docs/platform/lwc/guide/get-started-test-components.html), [LWS and Locker](https://developer.salesforce.com/docs/platform/lightning-components-security/guide/get-started-compare-lws-locker.html), [LWS and programmatic links](https://developer.salesforce.com/docs/platform/lightning-components-security/guide/lws-prog-click.html), [Runtime anti-patterns](https://developer.salesforce.com/blogs/2026/11/runtime-behavior-anti-patterns-in-lightning-web-components), [Data anti-patterns](https://developer.salesforce.com/blogs/2026/08/data-and-communication-anti-patterns-in-lightning-web-components), [Security anti-patterns](https://developer.salesforce.com/blogs/2026/06/security-anti-patterns-in-lightning-web-components), [Static resource limits](https://help.salesforce.com/s/articleView?language=en_US&id=platform.pages_static_resources.htm&type=5) |
| 15 Aura | [Interoperability](https://developer.salesforce.com/docs/platform/lwc/guide/interop-intro.html), [LWC in Aura](https://developer.salesforce.com/docs/platform/lwc/guide/interop-aura-composition.html), [Events to Aura](https://developer.salesforce.com/docs/platform/lwc/guide/events-sending-to-aura-components.html), [Migration](https://developer.salesforce.com/docs/platform/lwc/guide/migrate-introduction.html) |

Good places to continue: [LWC Recipes](https://github.com/trailheadapps/lwc-recipes) (many small official examples) and [Trailhead](https://trailhead.salesforce.com).

## Method and its limits

The facts were checked in three ways: with a web search that is limited to official Salesforce pages, by opening some of the pages in a browser, and with test runs of the published Salesforce packages. Some search results were summaries of the pages. If a detail is important for your project, open the linked page and read it there.
