# resuxjs 1.7.0: public API inventory and NŪN coverage

Produced 2026-12-09 for the "NŪN must exercise every Resux component and API" work. Nothing in the store has been changed to produce it.

## How this was produced

- **Package:** `npm pack resuxjs@1.7.0` (the version this repo pins), then every subpath in `package.json#exports` was imported in Node and its runtime keys read, so the export list is what the package actually exposes, not what the docs claim. Type-only exports were read from the bundled `.d.ts` files.
- **Docs:** the `resux-docs` repository at the commit cloned alongside this audit (133 markdown pages). A symbol counts as documented when a page names it; the page shown is the one that names it most often, preferring a dedicated `components/<slug>` page for components.
- **Usage:** this repository's application code only (`pages/`, `components/`, `composables/`, `server/`, `plugins/`, `middleware/`, `layouts/`, `app.vue`, `error.vue`, `resux.config.ts`). The repo's own `docs/` and `repro/` folders are excluded, so "no" means the storefront does not exercise it.

Counts: 26 public subpaths, 298 runtime exports, 133 doc pages, 18 symbols used by the store (one of them, `defineEventHandler`, is imported from `h3` in `server/middleware/logger.ts`, not from `resuxjs`).

**What the store enables today:** `modules: ["resux:security", "resux:performance"]` and `router.viewTransition: true` in `resux.config.ts`. No `resuxjs/ui`, `theme`, `fonts`, `icons`, `i18n`, `aeo`, `geo` or `seo` module is enabled, so none of those entry points is exercised at all, not even their module setup.

**How modules are enabled:** the builtin names resolve through `resolveBuiltinModule`, which strips a `resux:` prefix, and the builtin table holds `security`, `performance`, `i18n`, `geo`, `aeo` and `seo` (each also spelled with the `resux:` prefix). The other entry points are modules too and are added by package name: `resuxjs/ui`, `resuxjs/theme`, `resuxjs/fonts`, `resuxjs/icons`.

## Template primitives (renderer-provided, not JS exports)

These are compiled by the Resux template compiler and are not importable symbols, so they do not appear in the export tables below.

| primitive | what it is for | documented | used in NŪN |
| --- | --- | --- | --- |
| `<ResuxPage>` | renders the page component for the current route | `guide/project-structure` | yes: `app.vue` |
| `<ResuxLayout>` | renders the layout that wraps pages | `guide/layouts` | yes: `app.vue` |
| `<ResuxLink>` | resumable client-side link | `guide/routing` | yes: `pages/index.vue`, `pages/cart.vue`, `pages/collections/index.vue`, `pages/order/[id].vue` |
| `<ResuxImg>` | responsive image with lazy/priority/placeholder behaviour | `media/images` | yes, through `components/StoreImage.vue` (used by every product, cart and order image) |
| `<ResuxPicture>` | multi-format picture with art direction | `media/responsive-images` | no |
| `<ResuxVideo>` | video with posters and loading strategies | `media/video` | no |
| `<Teleport>` | resumable teleport to a DOM target | `components/teleport` | no |
| `<Transition>` | resumable CSS enter/leave transition | `components/transition` | no |
| `<Icon>` / `<ResuxIcon>` | SVG icon by name (exported from `resuxjs/icons`) | `icons/index` | no |
| `definePageMeta` | per-page route meta (layout, middleware, head) | `guide/routing` | no |
| `NuxtImg` / `NuxtImage` / `NuxtPicture` aliases | compatibility aliases for the image primitives | `media/images` | no |

## Exports

### Root entry: reactivity and routing (18)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `abortNavigation` | function | Cancel the current navigation from middleware | `reference/composables` | no |
| `computed` | reactivity | Derived read-only ref | `reference/reactivity`, `guide/code-to-browser` | `error.vue:3`, `components/StoreImage.vue:2` |
| `isReactive` | reactivity | Type guard for reactive proxies | `reference/reactivity` | no |
| `isReadonly` | reactivity | Type guard for readonly proxies | `reference/reactivity` | no |
| `isRef` | reactivity | Type guard for refs | `reference/reactivity` | no |
| `navigateTo` | function | Programmatic navigation; returns a redirect result in handlers | `reference/composables`, `guide/view-transitions` | no |
| `nextTick` | reactivity | Resolve after the pending DOM update | `reference/reactivity` | no |
| `reactive` | reactivity | Deep reactive proxy for objects and collections | `reference/reactivity`, `guide/state` | `pages/checkout.vue:25` |
| `readonly` | reactivity | Read-only view of a reactive object | `reference/reactivity` | no |
| `ref` | reactivity | Writable ref; the basic reactive value | `reference/reactivity` | `components/SiteHeader.vue:6`, `components/AccordionItem.vue:3` |
| `toRef` | reactivity | Ref bound to one property of a reactive object | `reference/reactivity` | no |
| `toRefs` | reactivity | All properties of a reactive object as refs | `reference/reactivity`, `guide/state` | no |
| `unref` | reactivity | Unwrap a ref, or return the value as-is | `reference/reactivity` | no |
| `useRoute` | composable | Current route (path, params, query, meta) | `reference/composables`, `guide/routing` | `components/StoreImage.vue:2`, `pages/shop/[slug].vue:7` |
| `useRouter` | composable | Router handle (push, replace, back, prefetch) | `reference/composables` | `pages/checkout.vue:6` |
| `useViewTransition` | composable | Wrap a navigation in a View Transition | `guide/view-transitions`, `reference/composables` | no |
| `watch` | reactivity | Run a callback when sources change | `reference/reactivity` | `pages/cart.vue:39`, `pages/shop/index.vue:3` |
| `watchEffect` | reactivity | Run a callback and re-run on the refs it reads | `reference/reactivity` | no |

### Root entry: state, data and head (8)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `$fetch` | function | Isomorphic fetch helper that resolves relative URLs | `guide/async-data`, `reference/composables` | `components/SiteFooter.vue:11`, `pages/checkout.vue:37` |
| `apiURL` | function | Resolve a path against the configured API base | `guide/async-data`, `reference/composables` | no |
| `useAsyncData` | composable | Async data resource with data/pending/error and SSR serialization | `reference/composables`, `guide/async-data` | `pages/index.vue:7`, `pages/shop/[slug].vue:10` |
| `useFetch` | composable | useAsyncData over $fetch, with the URL as the key | `reference/composables`, `guide/async-data` | no |
| `useGlobalState` | composable | Cross-page global state by key | `guide/resumability-handlers` | `components/SiteHeader.vue:4`, `components/ProductCard.vue:9` |
| `useHead` | composable | Write head tags reactively | `guide/head-seo`, `reference/composables` | no |
| `useSeoMeta` | composable | Typed meta/OG/Twitter helpers on top of useHead | `guide/head-seo`, `reference/composables` | `pages/checkout.vue:108`, `pages/studio.vue:17` |
| `useState` | composable | Request/route-scoped shared state by key | `guide/code-to-browser` | `composables/useCounter.ts:2` |

### Root entry: app, config, plugins, errors (27)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `clearError` | function | Clear the stored error, optionally redirecting | `guide/app-shell-errors`, `reference/composables` | no |
| `createError` | factory | Build an error with a status code and payload | `examples/errors`, `reference/composables` | `pages/shop/[slug].vue:14`, `pages/order/[id].vue:14` |
| `defineClientEnhancement` | definition helper | Register a markup-activated client enhancement | `guide/integration-cookbook`, `reference/composables` | no |
| `defineClientOnlyPackage` | definition helper | Declare a browser-only package | `reference/composables`, `guide/package-integration` | no |
| `defineComponent` | definition helper | Declare a component definition object for the renderer | `components/component-anatomy`, `reference/source-map` | no |
| `defineEventHandler` | definition helper | Define a server API route handler | `guide/server-api`, `reference/composables` | `server/middleware/logger.ts:1`, `server/api/orders.get.ts:3` |
| `defineLazyPackage` | definition helper | Declare a lazily loaded package | `reference/composables` | no |
| `definePackageAdapter` | definition helper | Define an adapter that maps a package to Resux | `reference/composables`, `guide/package-integration` | no |
| `defineResuxConfig` | definition helper | Typed identity helper for resux.config.ts | `guide/integration-cookbook`, `reference/configuration` | `resux.config.ts:1` |
| `defineResuxPlugin` | definition helper | Define an app plugin (client/server variants) | `reference/composables`, `guide/plugins` | `plugins/server-only.server.ts:1`, `plugins/client-only.client.ts:1` |
| `defineResuxRouteMiddleware` | definition helper | Define a route middleware | `reference/composables`, `guide/middleware` | `middleware/log.global.ts:1`, `middleware/analytics.global.ts:1` |
| `defineServerMiddleware` | definition helper | Define a server middleware | `reference/composables`, `guide/middleware` | no |
| `disposeClientEnhancements` | function | Tear down all activated enhancements | `reference/runtime`, `guide/resumability-handlers` | no |
| `eventHandler` | function | Wrap a handler so it receives the raw event | `reference/composables` | no |
| `getClientEnhancement` | function | Read a registered enhancement by name | `reference/runtime` | no |
| `hasClientEnhancement` | function | Check whether an enhancement is registered | `reference/runtime` | no |
| `parseUserAgent` | function | Low-level user-agent parser behind useDevice | `reference/runtime`, `examples/device-detection` | no |
| `scanClientEnhancements` | function | Scan the app for enhancement files | `reference/runtime` | no |
| `showError` | function | Store and throw a fatal render error | `reference/composables` | no |
| `useClientEnhancement` | composable | Manually activate an enhancement | `reference/composables`, `guide/plugins` | no |
| `useClientPackage` | composable | Load a client-only package in the browser | `guide/integration-cookbook` | no |
| `useDevice` | composable | Parsed device info from the user agent | `examples/device-detection`, `reference/composables` | no |
| `useError` | composable | Read the current error ref | `guide/app-shell-errors`, `examples/errors` | no |
| `useLazyPackage` | composable | Load a package on demand | `reference/composables`, `guide/package-integration` | no |
| `usePackageReady` | composable | Read whether a package finished loading | `reference/composables`, `guide/package-integration` | no |
| `useResuxApp` | composable | Access the current Resux app instance | `reference/composables` | no |
| `useRuntimeConfig` | composable | Read public and server runtime config | `guide/runtime-config`, `reference/composables` | no |

### Root entry: server helpers and media (6)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `getQuery` | function | Read the parsed query string in a handler | `reference/composables`, `guide/server-api` | no |
| `getRouterParam` | function | Read a dynamic route param in a handler | **none** | no |
| `readBody` | function | Read and parse the request body in a handler | `reference/composables`, `guide/execution-contexts` | `server/api/checkout.post.ts:14`, `server/api/promo.post.ts:7` |
| `setHeader` | function | Set a response header | `reference/composables`, `guide/middleware` | `server/api/orders.get.ts:4`, `server/api/journal.get.ts:4` |
| `setResponseStatus` | function | Set the response status code | **none** | no |
| `useResuxImage` | composable | Build transformed image URLs | `media/optimization`, `reference/api-index` | no |

### Root entry: renderer internals (exported from the root) (19)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `AsyncResuxRenderer` | class | Renderer interface for advanced integrations | `reference/runtime` | no |
| `RESPONSE_STATUS_SET` | constant | Set of status codes the renderer treats as errors | **none** | no |
| `bindSlotLocals` | function | Bind slot locals for the renderer | `reference/runtime` | no |
| `createServerSetupContext` | factory | Create the setup context used while server-rendering | `reference/runtime` | no |
| `defineResuxModule` | definition helper | Typed identity helper for a Resux module | `reference/kit` | no |
| `evaluateExpression` | function | Evaluate a serialized template expression (renderer internal) | **none** | no |
| `getBuiltinFrameworkStyleSource` | function | Framework base CSS source (renderer internal) | **none** | no |
| `getClientRuntimeBootPlan` | function | Plan client runtime boot (renderer internal) | **none** | no |
| `getClientRuntimeMediaSource` | function | Client media enhancement source (renderer internal) | **none** | no |
| `getClientRuntimeSource` | function | Generate the delegated resume runtime source | `reference/runtime` | no |
| `hasFallthroughRoot` | function | Detect a pass-through root component (renderer internal) | **none** | no |
| `injectRootEventAttributes` | function | Inject delegated root event attributes (renderer internal) | **none** | no |
| `renderApp` | function | Render an app to a result object | `reference/runtime` | no |
| `renderAppAsync` | function | Async renderApp | `reference/runtime` | no |
| `renderClientPatches` | function | Render client DOM patches (renderer internal) | **none** | no |
| `renderDocument` | function | Render a full HTML document | `reference/runtime` | no |
| `renderDocumentAsync` | function | Async renderDocument | **none** | no |
| `renderTemplateNodesAsync` | function | Render template nodes asynchronously | `reference/runtime` | no |
| `shouldLoadClientRuntime` | function | Decide whether the client runtime loads for a request | **none** | no |

### `resuxjs/ui` (53)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `ResuxAccordion` | component | Alias of RxAccordion | `components/accordion` | no |
| `ResuxAlert` | component | Alias of RxAlert | `components/alert` | no |
| `ResuxAutoAnimate` | component | Alias of RxAutoAnimate | `components/auto-animate` | no |
| `ResuxAvatar` | component | Alias of RxAvatar | `components/avatar` | no |
| `ResuxBadge` | component | Alias of RxBadge | `components/badge` | no |
| `ResuxButton` | component | Alias of RxButton | `components/button` | no |
| `ResuxCard` | component | Alias of RxCard | `components/card` | no |
| `ResuxDatePicker` | component | Alias of RxDatePicker | `components/date-picker` | no |
| `ResuxDivider` | component | Alias of RxDivider | `components/divider` | no |
| `ResuxDropdown` | component | Alias of RxDropdown | `components/dropdown` | no |
| `ResuxIcon` | component | SVG icon component | `components/icon` | no |
| `ResuxInput` | component | Alias of RxInput | `components/input` | no |
| `ResuxKbd` | component | Alias of RxKbd | `components/kbd` | no |
| `ResuxModal` | component | Alias of RxModal | `components/modal` | no |
| `ResuxMotion` | component | Alias of RxMotion | `components/motion` | no |
| `ResuxPopover` | component | Alias of RxPopover | `components/popover` | no |
| `ResuxReveal` | component | Alias of RxReveal | `components/reveal` | no |
| `ResuxSelect` | component | Alias of RxSelect | `components/select` | no |
| `ResuxSkeleton` | component | Alias of RxSkeleton | `components/skeleton` | no |
| `ResuxSwitch` | component | Alias of RxSwitch | `components/switch` | no |
| `ResuxTabs` | component | Alias of RxTabs | `components/tabs` | no |
| `ResuxTextarea` | component | Alias of RxTextarea | `components/textarea` | no |
| `ResuxTooltip` | component | Alias of RxTooltip | `components/tooltip` | no |
| `ResuxVerificationCode` | component | Alias of RxVerificationCode | `components/verification-code` | no |
| `RxAccordion` | component | Collapsible sections (Vue component) | `components/accordion` | no |
| `RxAlert` | component | Inline status message | `components/alert` | no |
| `RxAutoAnimate` | component | One mount animation for a subtree | `components/auto-animate` | no |
| `RxAvatar` | component | Image/initials avatar | `components/avatar` | no |
| `RxBadge` | component | Small status label | `components/badge` | no |
| `RxButton` | component | Button with variants and sizes | `components/button` | no |
| `RxCard` | component | Content card container | `components/card` | no |
| `RxDatePicker` | component | Date input with a calendar popup | `components/date-picker` | no |
| `RxDivider` | component | Visual separator with optional label | `components/divider` | no |
| `RxDropdown` | component | Trigger + panel menu primitive | `components/dropdown` | no |
| `RxIcon` | component | Text placeholder icon primitive, not the SVG registry | `components/icon` | no |
| `RxInput` | component | Native text input with v-model | `components/input` | no |
| `RxKbd` | component | Keyboard-key chip | `components/kbd` | no |
| `RxModal` | component | Dialog with backdrop and focus handling | `components/modal` | no |
| `RxMotion` | component | Declarative animation wrapper | `components/motion` | no |
| `RxPopover` | component | Anchored floating panel | `components/popover` | no |
| `RxReveal` | component | Mount-triggered reveal animation | `components/reveal` | no |
| `RxSelect` | component | Native select with styling | `components/select` | no |
| `RxSkeleton` | component | Loading placeholder | `components/skeleton` | no |
| `RxSwitch` | component | Toggle switch | `components/switch` | no |
| `RxTabs` | component | Tab list and panels | `components/tabs` | no |
| `RxTextarea` | component | Native textarea with v-model | `components/textarea` | no |
| `RxTooltip` | component | Hover/focus hint | `components/tooltip` | no |
| `RxVerificationCode` | component | PIN/OTP code input | `components/verification-code` | no |
| `defineUiTokens` | definition helper | Typed identity helper for UI tokens | `reference/ui`, `components/index` | no |
| `isReducedMotion` | function | Check prefers-reduced-motion | `reference/ui`, `components/motion` | no |
| `useAnimate` | composable | Imperative Web Animations helper | `reference/ui`, `components/reveal` | no |
| `vAnimate` | directive | Viewport-triggered animation directive | `reference/ui`, `components/reveal` | no |
| `vAnime` | directive | Alias of vAnimate | `reference/ui`, `components/reveal` | no |

### `resuxjs/i18n` (5)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `createI18nHeadEntry` | factory | Head entry with hreflang alternates | `reference/i18n` | no |
| `defineI18nConfig` | definition helper | Typed identity helper for i18n config | `reference/i18n` | no |
| `useI18n` | composable | Locale, messages, t() and setLocale | `reference/i18n`, `guide/i18n` | no |
| `useLocalePath` | composable | Prefix a path with the active locale | `reference/i18n` | no |
| `useSwitchLocalePath` | composable | Path for the same page in another locale | `reference/i18n` | no |

### `resuxjs/theme` (6)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `createThemeColorMetas` | factory | Generate theme-color meta tags | **none** | no |
| `createThemeCss` | factory | Generate the theme CSS | **none** | no |
| `createThemeScript` | factory | Generate the pre-paint mode script | **none** | no |
| `forceTheme` | function | Force a scheme from head | `guide/theme`, `reference/coverage` | no |
| `resolveThemeConfig` | function | Resolve module options into theme config | **none** | no |
| `useTheme` | composable | Read/set the colour scheme | `guide/theme`, `reference/coverage` | no |

### `resuxjs/icons` (25)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `Icon` | value/component | SVG icon component (alias of ResuxIcon) | `icons/index` | no |
| `buildCssMaskStyle` | function | CSS mask style object for icon data | **none** | no |
| `clearLocalSvgCache` | function | Clear the local SVG cache | **none** | no |
| `clearOfflineCollectionCache` | function | Clear the offline collection cache | **none** | no |
| `createIconsVitePlugin` | factory | Vite plugin that inlines static icons | `icons/usage` | no |
| `defineIconCollections` | definition helper | Declare offline icon collections | **none** | no |
| `fetchIconifyIcon` | function | Fetch an icon from the Iconify API | `icons/runtime` | no |
| `getStaticIcon` | function | Read a statically registered icon | **none** | no |
| `iconAliases` | function | Built-in icon alias map | **none** | no |
| `iconDataToSvgString` | function | Icon data to an SVG string | **none** | no |
| `iconRegistry` | function | Built-in icon data registry | `icons/runtime` | no |
| `loadLocalSvgIcon` | function | Load a local SVG icon, async | `icons/runtime` | no |
| `loadLocalSvgIconSync` | function | Load a local SVG icon, sync | **none** | no |
| `loadOfflineIcon` | function | Load an icon from an offline collection | `icons/runtime` | no |
| `normalizeIconApiProvider` | function | Normalise the icon API provider option | **none** | no |
| `parseIconName` | function | Parse and normalise an icon name | **none** | no |
| `registerOfflineCollection` | function | Register an offline iconify collection | **none** | no |
| `registerStaticIcon` | function | Register an icon at build time | `icons/usage` | no |
| `renderCssMaskIcon` | function | Render icon data as a CSS mask | **none** | no |
| `renderSvgIcon` | function | Render icon data as SVG | **none** | no |
| `resolveIconAsync` | function | Resolve an icon name to data, async | `icons/runtime` | no |
| `resolveIconSync` | function | Resolve an icon name to data, sync | `icons/runtime` | no |
| `stripTrailingSlashes` | function | Trim trailing slashes from a URL | **none** | no |
| `svgToDataUri` | function | SVG string to a data URI | **none** | no |
| `transformStaticIcons` | function | Transform template code to inline static icons | **none** | no |

### `resuxjs/fonts` (2)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `googleFont` | function | Declare a Google Font family | `fonts/index`, `reference/api-index` | no |
| `localFont` | function | Declare a self-hosted font family | `fonts/index`, `reference/api-index` | no |

### `resuxjs/aeo`, `resuxjs/geo`, `resuxjs/seo` (9)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `AI_CRAWLERS` | constant | Built-in AI crawler list | `reference/geo` | no |
| `analyzeHtml` | function | Analyse one page's AI-delivery readiness | `reference/geo` | no |
| `formatAiDeliveryReport` | function | Format the AI-delivery report as text | `reference/geo` | no |
| `resolveAiCrawlerGroups` | function | Resolve robots.txt groups for a policy | `reference/geo` | no |
| `scanAiDelivery` | function | Scan built HTML for AI-delivery rows | `reference/geo` | no |
| `buildLlmsFullTxt` | function | Build llms-full.txt from pages | `reference/aeo` | no |
| `buildLlmsTxt` | function | Build llms.txt from entries | `reference/aeo` | no |
| `htmlToText` | function | Convert HTML to plain text | `reference/aeo` | no |
| `useAeo` | composable | Write page-level llms/JSON-LD head entries | `reference/aeo` | no |

### `resuxjs/reactivity` (4)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `isComputed` | reactivity | Type guard for computed refs | `reference/reactivity`, `guide/state` | no |
| `effect` | reactivity | Run a reactive effect; returns a runner | `reference/reactivity`, `components/auto-animate` | no |
| `stop` | reactivity | Stop a running effect | `reference/reactivity` | no |
| `toRaw` | reactivity | Read the raw object behind a proxy | `reference/reactivity`, `guide/state` | no |

### `resuxjs/compiler` (18)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `ASYNC_DATA_RESOURCE_REF_PROPERTIES` | constant | Property names the compiler treats as async-data refs | **none** | no |
| `DEPENDENCY_CHUNKS_MANIFEST` | constant | Manifest name for dependency-only chunks | **none** | no |
| `I18N_REF_PROPERTIES` | constant | Property names the compiler treats as i18n refs | **none** | no |
| `RESUMABLE_HANDLER_ALLOWED_GLOBALS` | constant | Globals a resumable handler may reference | **none** | no |
| `ResuxCompileError` | class | Error thrown by the compiler with file/line context | `reference/compiler` | no |
| `TEMPLATE_REF_FACTORY_NAMES` | constant | Ref factories the template compiler recognises | **none** | no |
| `buildProject` | function | Compile and build a whole app | `reference/compiler` | no |
| `compileVueFile` | function | Compile one .vue file | `reference/compiler` | no |
| `compileVueSource` | function | Compile SFC source text | `reference/compiler` | no |
| `createRouteManifest` | factory | Build the route manifest from page files | `reference/compiler` | no |
| `fileUrl` | function | File path to a file:// URL | `reference/compiler` | no |
| `isDependencyOnlyChunk` | function | True when a chunk only carries dependencies | **none** | no |
| `normalizeResuxDirectiveSyntax` | function | Normalise Resux directives in template source | **none** | no |
| `normalizeResuxSfcSource` | function | Normalise an SFC before compilation | **none** | no |
| `resetUnroutablePageWarnings` | function | Reset the compiler's unroutable-page warning state | **none** | no |
| `resolveClientEnhancementPackages` | function | Map enhancement entries to package chunks | **none** | no |
| `resolveFileExtension` | function | Resolve a file's extension for the compiler | `reference/compiler` | no |
| `setCompileIconsConfig` | function | Set the icon config the compiler inlines with | **none** | no |

### `resuxjs/kit` (18)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `addComponent` | function | Module hook: register a global component | `reference/kit`, `guide/modules-route-rules` | no |
| `addComponentsDir` | function | Module hook: register a components directory | `reference/kit`, `guide/modules-route-rules` | no |
| `addImports` | function | Module hook: register auto-imports | `reference/kit`, `guide/modules-route-rules` | no |
| `addImportsDir` | function | Module hook: auto-import a directory | `reference/kit`, `guide/modules-route-rules` | no |
| `addPlugin` | function | Module hook: register an app plugin | `reference/kit`, `guide/modules-route-rules` | no |
| `addPrerenderRoutes` | function | Module hook: prerender these routes | `reference/kit`, `guide/modules-route-rules` | no |
| `addRouteMiddleware` | function | Module hook: register route middleware | `reference/kit`, `guide/middleware` | no |
| `addRouteRule` | function | Module hook: set a route rule | `reference/kit`, `guide/modules-route-rules` | no |
| `addServerHandler` | function | Module hook: register a server handler | `reference/kit`, `guide/modules-route-rules` | no |
| `addServerPlugin` | function | Module hook: register a server plugin | `reference/kit`, `guide/modules-route-rules` | no |
| `addTemplate` | function | Module hook: add a virtual file | `reference/kit`, `guide/execution-contexts` | no |
| `addTypeTemplate` | function | Module hook: add a generated type file | `reference/kit`, `guide/execution-contexts` | no |
| `addVitePlugin` | function | Module hook: add a Vite plugin | `reference/kit`, `guide/modules-route-rules` | no |
| `extendNitroConfig` | function | Module hook: extend the Nitro config | `reference/kit`, `guide/modules-route-rules` | no |
| `extendPages` | function | Module hook: extend the page list | `reference/kit`, `guide/routing` | no |
| `extendRuntimeConfig` | function | Module hook: extend the runtime config | `reference/kit`, `guide/modules-route-rules` | no |
| `extendViteConfig` | function | Module hook: extend the Vite config | `reference/kit`, `guide/modules-route-rules` | no |
| `withResuxKitContext` | function | Run kit calls inside a module context | `reference/kit` | no |

### `resuxjs/core` (14)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `DEFAULT_RESUX_BUILD_DIR` | constant | Default build directory (.resux) | `reference/core` | no |
| `RESUX_CLIENT_ASSET_DIR` | constant | Client asset directory name (__resux) | `reference/core` | no |
| `RESUX_HANDLER_MODULES_PATH` | constant | URL pattern for handler chunk modules | **none** | no |
| `RESUX_RUNTIME_CLIENT_CACHE_CONTROL` | constant | Cache-Control for the runtime client | **none** | no |
| `RESUX_RUNTIME_CLIENT_PATH` | constant | URL of the runtime client module | **none** | no |
| `RESUX_VUE_ISLAND_MODULES_PATH` | constant | URL pattern for Vue island chunks | **none** | no |
| `ResuxHooks` | class | Hook registry class | `reference/core` | no |
| `ResuxModuleContainer` | class | Container that collects module contributions | `reference/core` | no |
| `createResux` | factory | Create a Resux core app from options | `reference/core` | no |
| `createResuxHooks` | factory | Create a hook registry | `reference/core` | no |
| `isOneEditApart` | function | True when two strings differ by one edit | **none** | no |
| `normalizeResuxGeneratedPath` | function | Normalise a generated file path | `reference/core` | no |
| `resolveResuxConfig` | function | Resolve and validate the app config | `reference/core` | no |
| `warnOnUnknownConfigKeys` | function | Warn about unknown config keys | **none** | no |

### `resuxjs/build`, `resuxjs/create`, `resuxjs/node` (7)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `createResuxNodeHandler` | factory | Production Node (req,res) handler for a built app | `reference/node` | no |
| `RESUX_BUILD_CONTRACT_VERSION` | constant | Version of the build contract adapters depend on | `reference/packages` | no |
| `RESUX_BUILD_MODULES` | constant | Logical module keys of the build contract | `reference/packages` | no |
| `createResuxBuildContract` | factory | Create the build contract for a build dir | `reference/packages` | no |
| `getResuxBuildArtifact` | function | Read one artifact path from the build contract | `reference/packages` | no |
| `assertSafeCreateTarget` | function | Refuse to scaffold into an unsafe directory | `reference/create` | no |
| `runCreateResux` | function | Run the project scaffolder | `reference/create` | no |

### `resuxjs/runtime/*` subpaths (21)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `scheduleBrowserEnhancement` | function | Activate a browser enhancement when an element nears the viewport | `reference/packages` | no |
| `isLocalClientNavigation` | function | True when a URL is same-origin app navigation | `reference/packages` | no |
| `navigateClient` | function | Client-side navigation without a full page load | `reference/packages` | no |
| `normalizeClientPath` | function | Normalise a path against the app base | `reference/packages` | no |
| `RESUX_PAYLOAD_DATA_ID` | constant | DOM id of the serialized payload script | **none** | no |
| `RESUX_RESUME_BOOTSTRAP_MAX_EVENT_NAMES` | constant | Limit on event names in the resume bootstrap | **none** | no |
| `RESUX_RESUME_BOOTSTRAP_MAX_EVENT_NAME_LENGTH` | constant | Limit on one resume event name's length | **none** | no |
| `RESUX_RESUME_BOOT_DATA_ID` | constant | DOM id of the resume bootstrap script | **none** | no |
| `ResuxResumeHandlerRegistry` | class | Registry that lazily loads resumable handler chunks | **none** | no |
| `ResuxResumeLoadTimeoutError` | class | Error thrown when a handler chunk load times out | **none** | no |
| `createResumeHandlerRegistry` | factory | Create a resume handler registry | **none** | no |
| `getResumeBootstrapData` | function | Build the resume bootstrap data object | **none** | no |
| `getResumeBootstrapSource` | function | Build the resume bootstrap script source | **none** | no |
| `getStaticResumeBootstrapSource` | function | Build the static (deferred) bootstrap source | **none** | no |
| `getBuiltinStyleCspHash` | function | CSP hash of the framework's inline style | `guide/security-caching`, `reference/packages` | no |
| `getInlineScriptCspHash` | function | CSP hash of an inline script's source | **none** | no |
| `getResumeBootstrapCspHashes` | function | All CSP hashes the bootstrap needs | `guide/security-caching`, `reference/packages` | no |
| `bufferResuxHtml` | function | Render a response to a complete HTML string | **none** | no |
| `createResuxHtmlReadableStream` | factory | Render a response as a ReadableStream | **none** | no |
| `shouldStreamResponse` | function | Decide whether a response should stream | **none** | no |
| `streamResuxHtml` | function | Stream a response as an async string generator | **none** | no |

### `resuxjs/halal` (38)

| export | kind | what it is for | documented | used in NŪN |
| --- | --- | --- | --- | --- |
| `HalalRuntimeBlockedError` | class | Error thrown when runtime content is blocked | `reference/halal` | no |
| `classifyRuntimeContentWithAi` | function | Second-opinion AI classification of runtime content | `reference/halal` | no |
| `createHalalResponseScanner` | factory | Create a scanner for response content | **none** | no |
| `createHalalRuntimeGuard` | factory | Create the runtime guard for one app | `reference/halal` | no |
| `createRuntimeContentFingerprint` | factory | Stable fingerprint of runtime content | `reference/halal` | no |
| `createSignedHalalRuntimeDecision` | factory | Sign a reviewed runtime decision | `reference/halal` | no |
| `defineResuxHalalPolicy` | definition helper | Typed identity helper for a halal policy | `reference/halal`, `guide/halal-core` | no |
| `enforceBuildGuard` | function | Enforce the policy during build | `reference/halal` | no |
| `enforceBuiltOutputGuard` | function | Enforce the policy on built output | **none** | no |
| `enforceDeploymentGuard` | function | Enforce the policy before deploy | `reference/halal` | no |
| `enforceDevGuard` | function | Enforce the policy in dev | `reference/halal` | no |
| `enforcePreviewGuard` | function | Enforce the policy for preview builds | `reference/halal` | no |
| `enforceProductionServerGuard` | function | Enforce the policy in a production server | `reference/halal` | no |
| `evaluateHalalRuntimeContent` | function | Evaluate runtime content against the policy | `reference/halal` | no |
| `evaluateRules` | function | Evaluate scanned data against the rule set | `reference/halal` | no |
| `findReviewedRuntimeDecision` | function | Find an existing reviewed decision for content | `reference/halal` | no |
| `formatBrowserOverlayScript` | function | Browser overlay script for a failed check | `reference/halal` | no |
| `getHalalResponseScanner` | function | Get the scanner for an app | **none** | no |
| `loadMainResuxConfig` | function | Load the app's resux config | `reference/halal` | no |
| `loadProjectDotEnv` | function | Load the project's .env files | **none** | no |
| `loadProjectPolicy` | function | Load the project's halal policy | `reference/halal` | no |
| `prepareRuntimeContent` | function | Prepare content for scanning | `reference/halal` | no |
| `printBuiltOutputHitLocations` | function | Print where built output matched | **none** | no |
| `readHalalBody` | function | Read a request body under the halal policy | **none** | no |
| `registerHalalCoreHooks` | function | Register halal hooks on the core hooks | `reference/halal` | no |
| `runHalalCheck` | function | Run the halal check (CLI entry) | `reference/halal` | no |
| `runHalalExplain` | function | Explain the policy (CLI entry) | `reference/halal` | no |
| `runHalalReport` | function | Produce the halal report (CLI entry) | `reference/halal` | no |
| `runHalalSubmitReview` | function | Submit a reviewed decision (CLI entry) | `reference/halal` | no |
| `runHalalVerifyReview` | function | Verify a submitted review (CLI entry) | `reference/halal` | no |
| `scanBuiltOutput` | function | Scan built output for policy hits | `guide/halal-core` | no |
| `scanProject` | function | Scan project sources for policy hits | `reference/halal` | no |
| `serializeRuntimeContent` | function | Serialize runtime content for scanning | `reference/halal` | no |
| `serializeRuntimeContentCanonical` | function | Canonical serialization of runtime content | `reference/halal` | no |
| `validatePolicyConfig` | function | Validate a halal policy object | `reference/halal` | no |
| `verifyCoreIntegrity` | function | Verify the halal core's integrity | `reference/halal` | no |
| `verifySignedHalalRuntimeDecision` | function | Verify a signed runtime decision | `reference/halal` | no |
| `withBuiltOutputReviewPolicy` | function | Attach the built-output review policy | **none** | no |

## Defects

### A. Exported but undocumented (71 of 298)

No page in `resux-docs` names these. Several look like renderer internals that happen to be exported from a public subpath, which is its own decision to make, but the ones marked *app-facing* are the real gaps.

- `resuxjs/compiler`: `ASYNC_DATA_RESOURCE_REF_PROPERTIES`, `DEPENDENCY_CHUNKS_MANIFEST`, `I18N_REF_PROPERTIES`, `RESUMABLE_HANDLER_ALLOWED_GLOBALS`, `TEMPLATE_REF_FACTORY_NAMES`, `isDependencyOnlyChunk`, `normalizeResuxDirectiveSyntax`, `normalizeResuxSfcSource`, `resetUnroutablePageWarnings`, `resolveClientEnhancementPackages`, `setCompileIconsConfig`
- `resuxjs/core`: `RESUX_HANDLER_MODULES_PATH`, `RESUX_RUNTIME_CLIENT_CACHE_CONTROL`, `RESUX_RUNTIME_CLIENT_PATH`, `RESUX_VUE_ISLAND_MODULES_PATH`, `isOneEditApart`, `warnOnUnknownConfigKeys`
- `resuxjs/halal`: `createHalalResponseScanner`, `enforceBuiltOutputGuard`, `getHalalResponseScanner`, `loadProjectDotEnv`, `printBuiltOutputHitLocations`, `readHalalBody`, `withBuiltOutputReviewPolicy`
- `resuxjs/icons`: `buildCssMaskStyle`, `clearLocalSvgCache`, `clearOfflineCollectionCache`, `defineIconCollections`, `getStaticIcon`, `iconAliases`, `iconDataToSvgString`, `loadLocalSvgIconSync`, `normalizeIconApiProvider`, `parseIconName`, `registerOfflineCollection`, `renderCssMaskIcon`, `renderSvgIcon`, `stripTrailingSlashes`, `svgToDataUri`, `transformStaticIcons`
- `resuxjs/runtime`: `RESPONSE_STATUS_SET`, `evaluateExpression`, `getBuiltinFrameworkStyleSource`, `getClientRuntimeBootPlan`, `getClientRuntimeMediaSource`, `getRouterParam`, `hasFallthroughRoot`, `injectRootEventAttributes`, `renderClientPatches`, `renderDocumentAsync`, `setResponseStatus`, `shouldLoadClientRuntime`
- `resuxjs/runtime/resume`: `RESUX_PAYLOAD_DATA_ID`, `RESUX_RESUME_BOOTSTRAP_MAX_EVENT_NAMES`, `RESUX_RESUME_BOOTSTRAP_MAX_EVENT_NAME_LENGTH`, `RESUX_RESUME_BOOT_DATA_ID`, `ResuxResumeHandlerRegistry`, `ResuxResumeLoadTimeoutError`, `createResumeHandlerRegistry`, `getResumeBootstrapData`, `getResumeBootstrapSource`, `getStaticResumeBootstrapSource`
- `resuxjs/runtime/resume-csp`: `getInlineScriptCspHash`
- `resuxjs/runtime/streaming`: `bufferResuxHtml`, `createResuxHtmlReadableStream`, `shouldStreamResponse`, `streamResuxHtml`
- `resuxjs/theme`: `createThemeColorMetas`, `createThemeCss`, `createThemeScript`, `resolveThemeConfig`

The app-facing ones in that list are `setResponseStatus`, `getRouterParam`, `evaluateExpression`, `hasFallthroughRoot`, `injectRootEventAttributes`, `shouldLoadClientRuntime` and `getClientRuntimeBootPlan`. Everything under `runtime/resume`, `runtime/resume-csp` and `runtime/streaming` is exported for adapters; the streaming and resume helpers are the ones a custom server or CDN integration would actually reach for, and none of them has a page.

### B. Documented but contradicted by the 1.7.0 package

1. `reference/api-index.md` states that `useState`, `useGlobalState`, `useAsyncData`, `useFetch`, `$fetch`, `apiURL`, `useHead` and `useSeoMeta` are "not root exports" and must be imported from `resuxjs/runtime`. All eight are exported from the root entry in 1.7.0, verified by importing `resuxjs`. Following that page would send a reader to the longer import path for no reason.
2. The same page says "23 public `Rx*` components plus matching `Resux*` aliases". The package exports 24 `Rx*` components and 24 `Resux*` aliases (the 24th is `VerificationCode`). `reference/ui.md` and `reference/coverage.md` both list 24, so `api-index.md` is the one that is stale.
3. `reference/coverage.md` says the docs CI checks the export map at package level only and that symbol-level coverage "still requires source-aware tests and review". That is accurate, and it is exactly why defect A exists: no check would have caught 71 undocumented exports.

Nothing documented was found missing from the package. The example helper `verifySignedSessionToken` in `examples/auth-middleware.md` is presented as the reader's own code, not a framework API, so it is not a defect.

### C. Known behavioural gaps already recorded in this repo

`docs/framework-gaps.md` (resux 1.6.0) and `docs/verify-1.7.0.md` carry the runtime defects found while building the store: a handler that takes an argument losing its patch after `await`, `onMounted` never reaching the DOM, `useFetch` dropping the request cookie during SSR, `useGlobalState` not unwrapping in interpolation and the first seed winning, `getQuery(event)` returning `{}`, `getHeader` not auto-imported, and `import type` in a `.vue` file becoming a runtime binding. Those are behaviour, not API surface, so they are not repeated here.

## Gap list, ordered by what most deserves a real flow in a storefront

The order is "how much of the shop's real work would this surface carry", not "how much API is left".

1. **`<ResuxImg>`, `<ResuxPicture>`, `useResuxImage()`** (`media/*`). A shop is images. The store renders every product and editorial image through a hand-written `components/StoreImage.vue` wrapping a plain `<img>`; the first-party primitives, responsive candidate generation, placeholders and the `/__resux/image` transform endpoint are all unused.
2. **The `resuxjs/ui` form set: `RxInput`, `RxSelect`, `RxTextarea`, `RxSwitch`, `RxButton`.** Checkout, the promo field and the newsletter form are the store's most-used interactive surfaces, and all of them are hand-written markup today. This also exercises the Vue island boundary, which is the honest way to show what these components cost.
3. **`RxAccordion`, `RxTabs`, `RxModal`, `RxPopover`, `RxDropdown`, `RxTooltip`.** Product detail pages have a natural home for every one: care and materials in tabs or an accordion, a size guide modal, an account menu dropdown, a cart drawer popover, a tooltip on the shipping note. The store already hand-builds `components/AccordionItem.vue`, which is the clearest "replace me with the real primitive" in the repo.
4. **`resuxjs/i18n`: `useI18n`, `useLocalePath`, `useSwitchLocalePath`, `createI18nHeadEntry`, `defineI18nConfig`.** The store is English-only, and bilingual Arabic/English RTL is the framework's flagship claim. A locale switch in the header, `/ar` routes and hreflang alternates is a real flow, not a demo page.
5. **`resuxjs/theme`: `useTheme`, `forceTheme`, `createThemeScript`, `createThemeCss`, `createThemeColorMetas`.** A dark/light toggle over product photography is a genuine flow, and the pre-paint script is the part worth proving.
6. **`resuxjs/icons`: `Icon`, `ResuxIcon`, `defineIconCollections`, `createIconsVitePlugin`, local SVG loading, `iconRegistry`.** Cart, search, chevrons and social links are text glyphs in the store today.
7. **`resuxjs/fonts`: `googleFont`, `localFont`.** The store self-hosts two woff2 files by hand and preloads them in `resux.config.ts`; the module is the intended path and would show the zero-CLS metric generation.
8. **`resuxjs/aeo` (`useAeo`, `buildLlmsTxt`, `buildLlmsFullTxt`) and `resuxjs/geo`.** A catalogue with product pages is the canonical answer-engine case, and the store ships no `llms.txt` today. `buildLlmsTxt` and `scanAiDelivery` are build-time, but `useAeo` is a per-page flow.
9. **`resuxjs/seo`.** Sitemap and robots generation for a 10-product catalogue with collections and journal posts is exactly the shape this module is for; the store has neither file.
10. **`RxSkeleton`, `RxAlert`, `RxBadge`, `RxCard`, `RxDivider`, `RxAvatar`, `RxKbd`.** Small but real: a skeleton while `useAsyncData` is pending, an alert for a rejected promo code, a sold-out badge, a cart line card, an avatar on the account page, a `Ctrl K` hint on search.
11. **`RxMotion`, `RxReveal`, `RxAutoAnimate`, `vAnimate`, `useAnimate`, `isReducedMotion`.** The store's motion is CSS only; a product grid that reveals on scroll and a reduced-motion path is a real check.
12. **`useFetch`.** The store uses `useAsyncData` plus `$fetch`; `useFetch` is the documented convenience and is the exact call behind the known SSR-cookie gap, so exercising it in the store either proves the fix or keeps the bug visible.
13. **`navigateTo`, `abortNavigation`, `useViewTransition`.** `router.viewTransition` is already on in `resux.config.ts` and no page uses the composable; the existing route middleware is a natural place for `abortNavigation`.
14. **`useRuntimeConfig`, `useDevice`, `useError`, `showError`, `clearError`.** The config sets `public.appName` and nothing reads it; `error.vue` only reads the error, never clears or re-raises one; device-aware image sizing is unused.
15. **Client enhancement and package helpers: `defineClientEnhancement`, `useClientEnhancement`, `defineLazyPackage`, `useClientPackage`, `useLazyPackage`, `usePackageReady`, `defineClientOnlyPackage`, `definePackageAdapter`.** The real flow is lazy-loading a heavy widget on a product page (a zoom viewer or a payment SDK) only when the shopper opens it.
16. **Server helpers: `setResponseStatus`, `getRouterParam`, `defineServerMiddleware`, `getQuery`.** The API handlers never set a status code and read query through `(event.query || {})`; a 404 path on `/api/products/[slug]` and a real server middleware are cheap and real.
17. **`RxDatePicker`, `RxVerificationCode`.** A delivery-date picker at checkout and a code entry for order lookup are plausible but heavier; `RxVerificationCode` only makes sense if the store adds a code-based account or tracking flow.
18. **`defineResuxModule` and `resuxjs/kit`.** A small local module (a route rule, a component, a server handler) is the honest way to exercise the module API, but it is module authoring rather than a shopper flow.

### Only meaningfully testable outside a shop

- `resuxjs/create`: scaffolding a project from the CLI. Nothing a storefront can show.
- `resuxjs/build`, `resuxjs/compiler`, `resuxjs/core`, `resuxjs/node`: build and adapter surface, exercised by the build itself and by unit tests, not by a shopper flow.
- `resuxjs/halal`: the policy engine, scanners and CLI review flow. The framework's build and CLI are where these guards run, so the store's build passes through them, but no shop page can demonstrate a policy decision.
- `resuxjs/runtime/*` (resume, resume-csp, streaming, router, reactivity, core): renderer and adapter internals, covered by the framework's own tests and by any custom server integration.
- The build-time half of `resuxjs/aeo` and `resuxjs/geo` (`buildLlmsTxt`, `buildLlmsFullTxt`, `scanAiDelivery`, `analyzeHtml`, `formatAiDeliveryReport`): they produce files at build time; the page-level half (`useAeo`) belongs in the shop.

## Keeping this honest for the next run

1. Re-run the export list from the pinned package, not from this file: `npm pack resuxjs@<version>`, import every `package.json#exports` subpath, and diff the keys.
2. Re-run the docs scan against the `resux-docs` commit the site actually deploys.
3. For each row marked "no" under *used in NŪN*, the builder either adds a flow or writes one line in this file saying why it stays out.
4. Defect A and B above should be re-checked before they are reported again: docs move, and a stale claim is worse than no claim.

## Corrections and current wiring (2026-12-09)

- `<ResuxLink>` and `<ResuxImg>` were marked unused in the first pass; both are in use. `ResuxImg` is reached through `components/StoreImage.vue`, `ResuxLink` directly in the header, home, cart, collections and order pages.
- `useState` is no longer exercised: `composables/useCounter.ts` was starter scaffolding nothing imported, so it was deleted rather than counted. It comes back to the table when a real flow needs shared server state.
- `npm test` now runs `tests/run.mjs`, which builds with `NITRO_PRESET=node-server` when needed, starts the server on `PORT` (default 3999), waits for `/api/status` and runs `tests/flow.mjs` against `BASE_URL`. No absolute paths; `CHROME_PATH` selects the browser.
- CI is `.github/workflows/ci.yml`: install, build, `npm test` on every push to `main` and every pull request.
