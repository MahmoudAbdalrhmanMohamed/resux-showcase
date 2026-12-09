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
| order sheet (stateful components) | 13 Rx components | island (lab only) | 408.6 KB, +232.8 KB | 66 ms tab, 44 ms menu, 101 ms code check |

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
