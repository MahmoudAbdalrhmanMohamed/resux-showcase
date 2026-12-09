# Storefront coverage record

Measured 9 December 2026 against **resuxjs 1.8.0**, on the `feat/ui-round1` branch,
with a local `NITRO_PRESET=node-server` production build. Every number comes from
this repo's own probes, now committed under `probes/`, run as
`BASE=http://127.0.0.1:3999 node probes/<name>.mjs`.

The latency column is wall-clock on the development machine used tonight (Chrome
headless, one run each). It is comparative, not a lab figure: an independent
measurement of the same two flows on another machine gave 188 ms for the island
error path and 441 ms for the plain form, against 407 ms and 290 ms here. Treat
the direction as the finding and the milliseconds as this machine's.

## The trade, per flow

Baseline: 177.6 KB of scripts on a page with no island (`/lab/checkout-plain`,
five script requests). `/shop` itself loads 217.7 KB across six requests. The
island delta is measured against the 177.6 KB baseline, per page.

| flow | components | island or Resux page | client JS | interaction latency |
| --- | --- | --- | --- | --- |
| checkout form, validation | 11 Rx components | island (lab only) | 405.5 KB, +227.9 KB | 169 ms success |
| same checkout, plain | none (native HTML) | Resux page | 177.6 KB, +0 | 407 ms error list, 290 ms confirmation |
| order confirmation | none (native HTML) | Resux page | 177.6 KB, +0 | 424 ms code check |
| filter panel | none (native HTML) | Resux page | 177.6 KB, +0 | 107 ms category, 303 ms price form |
| order sheet (stateful components) | 13 Rx components | island (lab only) | 410.3 KB, +232.7 KB | 76 ms tab, 30 ms menu, 47 ms dialog, 29 ms popover, 45 ms code check |

Two caveats on the rows above:

- The order sheet's tabs are blocked on a framework defect, not styled wrong. RxTabs
  puts the trigger class on an inner wrapper, the same class fallthrough RxPopover
  and RxDropdown have, so an `unstyled` consumer cannot reach the buttons from the
  class it passed. The intended styling is in `assets/css/lab.css` and starts
  applying when the framework fix lands; it is not hand-patched here.
- LCP and the image measurements were taken on resuxjs 1.7.x. They have not been
  re-measured on 1.8.0 and should not be read as current until they are.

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

Measured on two builds of the same app, `main` 73fd6f1 against this branch:

| page | main 73fd6f1 | this branch | change |
| --- | --- | --- | --- |
| `/shop` HTML raw | 61,342 B | 61,900 B | +558 B |
| `/shop` HTML gzip | 11,141 B | 11,316 B | +175 B |
| `/shop` inline ui style blocks | 0 | 0 | none |
| `/shop` lab CSS rules | 0 | 0 | none |
| `/` HTML raw | 47,363 B | 47,921 B | +558 B |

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
