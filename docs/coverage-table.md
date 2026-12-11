# Storefront coverage record

Measured 9 December 2026 against **resuxjs 1.8.0**, on the `feat/ui-round1` branch,
with a local `NITRO_PRESET=node-server` production build. Every number comes from
this repo's own probes, now committed under `probes/`, run as
`BASE=http://127.0.0.1:3999 node probes/<name>.mjs`.

The latency column is wall-clock on the development machine used tonight (Chrome
headless). It is comparative, not a lab figure, and the two machines disagree, so
each pair below names the same flow and the same event:

- checkout, empty submit to the error list: plain 407 ms here, 441 ms on the
  reviewer's machine. The island row has no counterpart figure for that event, so
  none is quoted.
- checkout, valid submit to the confirmation: plain 290 ms here; the island's
  equivalent, valid submit to the success alert, is 169 ms here and 188 ms on the
  reviewer's machine.

Treat the direction as the finding and the milliseconds as this machine's.

## The trade, per flow

Baseline: 177.6 KB of scripts on a page with no island (`/lab/checkout-plain`,
five script requests). `/shop` itself loads 217.7 KB across six requests. The
island delta is measured against the 177.6 KB baseline, per page.

| flow | components | island or Resux page | client JS | interaction latency |
| --- | --- | --- | --- | --- |
| checkout form, validation | 11 Rx components | island (lab only) | 405.5 KB, +227.9 KB | 169 ms success |
| same checkout, plain | none (native HTML) | Resux page | 177.6 KB, +0 | 407 ms error list, 290 ms confirmation |
| order confirmation | none (native HTML) | Resux page | 177.6 KB, +0 | 424 ms code check |
| filter panel | none (native HTML) | Resux page | 177.6 KB, +0 | 135 ms category, sampled after the results settle |
| order sheet (stateful components) | 13 Rx components | island (lab only) | 410.3 KB, +232.7 KB | 96 ms tab, 32 ms menu, 32 ms dialog, 32 ms popover, 101 ms code check |

Two caveats on the rows above:

- The order sheet's tabs are blocked on a framework defect, not styled wrong. RxTabs
  puts the trigger class on an inner wrapper, the same class fallthrough RxPopover
  and RxDropdown have, so an `unstyled` consumer cannot reach the buttons from the
  class it passed. The intended styling is in `assets/css/lab.css` and starts
  applying when the framework fix lands; it is not hand-patched here.
- LCP. Method, so the number can be reproduced or refuted: Chrome headless, a fresh
  browser context per sample (cold cache), viewport 1280x900, no CPU or network
  throttling, page loaded with `waitUntil: load` against a local production build
  served by node, and LCP sampled 2,500 ms after load with a buffered observer so a
  late candidate is not hidden. Machine otherwise idle.
  Two consecutive runs, medians of five: `/` 1,132 and 1,108 ms, `/shop` 880 and
  824 ms, `/shop/giza-vase` 596 and 512 ms.
  The reviewer's independent numbers are lower (492 / 504 / 372) because they sample
  at load rather than after the settle window; both sets agree that 1.8.0 is level
  with main. An earlier 1,652 ms home figure of mine was taken while builds were
  running on the same machine and is withdrawn.
- The shop grid's first image is now `loading="eager"` with a priority hint: it is
  the LCP element, and a lazy LCP image delays discovery on a slow connection. The
  unthrottled A/B on localhost is noise (lazy 832 ms against eager 1,044 ms, medians
  of five), because there is no network latency for the hint to save. Under Fast 3G
  (CDP, 1.6 Mbps down, 150 ms RTT, three samples each, same build otherwise) the
  difference is real: **lazy 2,728 ms median against eager 1,352 ms, 1,376 ms off
  `/shop`'s LCP**. The mechanism and the measurement now agree, and the fix ships.
- The image measurements (framework image path against a static file) were taken on
  resuxjs 1.7.x and have not been re-measured on 1.8.0. They are not current.
- The textarea gap is open and visible in a real flow: the plain checkout's
  confirmation URL carries the textarea's renderer markup
  (`<span data-rx-text="...">`) instead of the typed value. It is fixed by the
  framework change in #441; until a release carries it, that URL is wrong and
  nothing in the store hand-patches it.

## The structural point

The ui layer is island-bound. No Rx component renders on a server-rendered page,
so choosing a component is really choosing an island, and the cheap column can
only ever be native HTML. Every flow above that shows zero components is
server-rendered and runs no JavaScript of its own.

## What the ui module costs a page that uses no component

Enabling `resuxjs/ui` used to inject its theme stylesheet into every response:
two inline `<style data-rx-style="resux-ui-0|1">` blocks, 14,721 B raw / 3,376 B
gzip, uncacheable because they are inline. `/shop` therefore carried the ui
stylesheet whether or not it used a component.

The module has options for exactly this. `resux.config.ts` now reads:

```ts
["resuxjs/ui", { defaultStyles: false, animations: { enabled: false } }]
```

Every component in the store is `unstyled`, so the default theme styles are dead
weight, and the module's animations only run on styled components. With those
two off, the inline blocks disappear from every page.

What remains on every page is the module's runtime-config payload,
`"ui":{"tokens":{},"defaultStyles":false,"animations":{"enabled":false,...}}`,
about 100 B of JSON in the page. That is the honest per-page cost of having the
ui module enabled at all.

Measured three ways on this head. Both columns re-measured today, and the same
probe against a `main` 73fd6f1 worktree.

| build pair | `/shop` raw | `/shop` gzip | `/` raw |
| --- | --- | --- | --- |
| main 73fd6f1 (resuxjs 1.7.0) | 61,342 B | 11,141 B | 47,363 B |
| this head (resuxjs 1.8.0) | 63,152 B | 11,762 B | 49,173 B |
| main rebuilt on resuxjs 1.8.0 | 62,492 B | 11,548 B | 48,513 B |

The head-minus-main delta of +1,810 B raw is two separate costs, and neither is a
module-style cost:

- **+1,150 B: the 1.8.0 built-in loading-indicator style block.** resuxjs 1.8.0 emits
  one inline `<style>` of 9,284 B on every page; a 1.7.0 build does not. That is a
  per-page framework cost of this version, not of this branch, and it disappears when
  main is built on 1.8.0 too.
- **+98 B: the ui module's runtime-config payload**,
  `"ui":{"tokens":{},"defaultStyles":false,"animations":{"enabled":false,...}}`.
  That is what enabling the module costs even with its stylesheet off.

Against main rebuilt on 1.8.0 the remaining +660 B raw / +214 B gzip is this
branch's own additions: the island and handler entries in the page manifest
(`CheckoutForm`, `OrderSheet`, `m20`–`m26`) plus the 98 B ui payload. No page
carries the ui theme stylesheet: zero `resux-ui` style blocks on `/shop`, `/` and
every lab route.

Lab styles no longer live in `assets/css/main.css`. They are in
`assets/css/lab.css`, linked from the five lab routes with `useHead` and from
nowhere else, so a shop page neither downloads nor parses them.

## Routes

`/lab/checkout`, `/lab/checkout-plain`, `/lab/confirm-plain`, `/lab/filters-plain`
and `/lab/order` are the measurements. They ship in the build because they are the
demonstration, and each carries `robots: noindex, nofollow` so they cannot be
indexed. There is no sitemap in the store.

## Components exercised

Island-only, in the two lab flows: RxAccordion, RxAlert, RxAvatar, RxBadge,
RxButton, RxCard, RxDivider, RxDropdown, RxIcon, RxInput, RxKbd, RxModal,
RxPopover, RxSelect, RxSkeleton, RxSwitch, RxTabs, RxTextarea, RxTooltip,
RxVerificationCode.

Still unexercised: RxAutoAnimate, RxDatePicker, RxMotion, RxReveal.

## Component notes from using them

- `RxIcon` renders bracketed text, `[chevron-down]`, by design: icon.md:13 and :57
  describe the ui package's icon as a placeholder primitive, not the SVG icon
  system. The `data-icon-fallback` attribute belongs to `resuxjs/icons`. A store
  with only the ui layer enabled gets bracket text for every icon.
- `RxVerificationCode` renders one visually hidden input plus six display spans
  carrying `data-filled` and `data-active`. With `unstyled` the cells have no
  default look, so every pixel of the appearance is the app's. It defaults to
  `mode="numeric"`: typed letters are ignored, so a code containing letters never
  fills.
- With `unstyled`, `RxPopover` and `RxDropdown` copy the trigger's class onto
  their own content wrapper, so the panel is a nested element of the same class
  and inherits the trigger's positioning. Not in the docs.
- `RxSelect` is a native `<select>`. Worth stating plainly as a positive: it
  works on a server-rendered page's sibling flows, keyboard and mobile pickers
  included, without any of the ARIA rebuilding a custom select needs.

## How the probes run

`probes/run-flow.mjs` is the runner behind the flow probes. It navigates, waits for
the page to settle, runs a list of named steps, times each step, and prints page
errors whether or not the probe asked for them. The settle rule is built in because
one probe used to sample a result count immediately after a client-side route change
and printed a number that measured nothing; a rule every script has to remember is a
rule that will be forgotten again.

## Island events are a boundary, not a gap

A Vue island is a leaf. It takes props and does not emit to the page around it, and a listener on
`<VueIsland>` is now a build error rather than a binding that compiles into nothing. Measured before the
compiler change (`probes/island-events.mjs`, `/lab/island`): the island mounted, its own clicks worked
(count 0 -> 3), props arrived, and the page's handler never ran; the served container carried
`data-rx-vue-island`, `data-rx-vue-trigger` and `data-rx-vue-props` and nothing for the listener.

## i18n: two locales on a lab page, and the single-namespace catalog trap

`resuxjs/i18n` runs with `en` and `ar` on `/lab/i18n` only; the shop stays English. Measured in Chromium:
the switch goes to `/ar/lab/i18n` with `lang="ar"`, `dir="rtl"`, Arabic copy and an interpolated greeting,
a reload on that URL stays Arabic because the route is real, switching back returns to `/lab/i18n`, and the
head carries hreflang alternates for en, ar and x-default. No page errors.

A catalog file whose whole top level is one namespace (`{"lab": {"title": ...}}`) produces no messages: the
build warns "the messages are nested under locale names (lab)" and `t()` renders nothing. The same keys with
a second top-level key present load fine, so the shape is read as a locale map only when it has a single
object key. Give the file flat keys, or more than one namespace, until that is fixed.

## RTL: English strings inside the Arabic page reorder their punctuation

On `/ar/lab/i18n` the document is `dir="rtl"` and `lang="ar"`, and every English string in the layout
inherits that direction: the footer paragraphs have no `dir` or `lang` of their own, computed
`direction: rtl`, `unicode-bidi: isolate`, `text-align: start`. The result, in the browser:

- "One letter a month: what came out of the kiln." renders as ".One letter a month: what came out of the kiln"
- "A small studio in Fustat, Cairo," renders with its comma at the front
- "Stoneware, linen and brass, made in batches and shipped worldwide." ends with the period at the start
- "© NŪN Studio, Cairo 2026" renders the © at the right end

This is ordinary bidi behaviour, not a framework defect: Latin text in an RTL paragraph takes the
paragraph's direction, so trailing punctuation moves to the left. The fix is per element (`dir="ltr"` or
`lang="en"` on Latin strings), and the store does not do it anywhere. Whether the i18n module should do it
automatically, or the docs should say it is the app's job, is an open question.

## RxDatePicker: a delivery-date step in the checkout

The date field sits in step 02 of `/checkout`, server-rendered, with a hidden `deliveryDate` input that
belongs to the order form through the `form` attribute. The picker is a Vue island (`DeliveryDate`) that
writes the chosen value into that hidden field. Measured in Chromium: the picker renders as
`input type=date` with `min` tomorrow and `max` sixty days out, choosing a date writes
`2026-12-18` into the hidden field and updates the note, the order posts with
`"deliveryDate":"2026-12-18"` in the response, and the placed order page renders "You asked for ...".

Two things this flow found:

1. A Vue island only mounts inside markup the server rendered. The checkout form waits for the browser to
   read the cart (`v-if="ready"`), so an island placed inside that branch never mounts at all: no
   container, no picker, no error. The date step moved above the gate for that reason, and the island
   boundary is now a constraint the checkout design has to respect.
2. A global route middleware that reads browser-only state answers 403 to every server-rendered load of
   the route it guards, because the server has no cart to look at. The cart guard now returns early when
   `window` is undefined; without that, a reader with items in this browser could not open `/checkout` at
   all, and the failure looked like a permission error rather than a missing cart.

## Harness lessons from the delivery-date capture

A screenshot is only evidence of the state it was taken in. The first capture of the date step was taken
after the order had been submitted, when the cart is cleared and the page body is empty, so it showed a
checkout shell with nothing in it while the report claimed a picker. Capture on the load being measured,
before any submit, and print the DOM from that same load beside it.

A cleanup line can kill the measurement: `pkill -f "store/.output/server"` matches the shell's own command
line, so everything after it in that command never runs, including a copy of the screenshot. Copy first,
kill by PID or a narrower pattern, and check the file's timestamp before attaching it.
