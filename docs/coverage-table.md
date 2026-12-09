# Storefront coverage record

Measured 9 December 2026 against resuxjs 1.7.0, on the `feat/ui-round1` branch.
Numbers are from this repo's own probes (`node .probe/*.mjs` against a local
`NITRO_PRESET=node-server` build), not from the framework's claims.

## The trade, per flow

| flow | components | island or Resux page | client JS | interaction latency |
| --- | --- | --- | --- | --- |
| checkout form, validation | 12 Rx components | island (lab only) | 403.6 KB, +187.7 KB | 88 ms error, 101 ms success |
| same checkout, plain | none (native HTML) | Resux page | 175.8 KB, +0 | 290 ms error, 225 ms confirmation |
| order confirmation | none (native HTML) | Resux page | 175.8 KB, +0 | 314 ms code check |
| filter panel | none (native HTML) | Resux page | 175.8 KB, +0 | 76 ms category, 241 ms price form |
| order sheet (stateful components) | 13 Rx components | island (lab only) | 408.6 KB, +232.8 KB | 36 ms tab, 20 ms menu, 31 ms dialog, 28 ms popover, 52 ms code check |

Baseline for every row is the site's own 175.8 KB of scripts. The island delta is
what the flow adds on top: the Vue runtime plus the island chunk.

## The structural point

The ui layer is island-bound. No Rx component renders on a server-rendered page,
so choosing a component is really choosing an island, and the cheap column can
only ever be native HTML. Every flow above that shows zero components is
server-rendered and runs no JavaScript of its own.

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
  carrying `data-filled` and `data-active`. With `unstyled` the input is the only
  thing styled by default and the cells are bare, so every pixel of the look is
  the app's. It also defaults to `mode="numeric"`, so typed letters are ignored
  and a code with letters never fills.
- With `unstyled`, `RxPopover` and `RxDropdown` copy the trigger's class onto
  their own content wrapper, so the panel is a nested element of the same class
  and inherits the trigger's positioning. Not in the docs.
