# NŪN — a storefront built on Resux

A working store for a fictional Cairo studio, built on [Resux](https://github.com/MahmoudAbdalrhmanMohamed/resux). It exists to exercise the framework the way a real shop does: server-rendered pages, dynamic routes, several API calls per page, server-authoritative pricing, and interactive filtering that runs in the browser without a full page load.

[![Built with Resux](https://img.shields.io/badge/built%20with-Resux-3f3f46?style=flat-square&labelColor=18181b)](https://resux-docs.vercel.app/)

Live: [nun-studio.vercel.app](https://nun-studio.vercel.app) · Docs: [resux-docs.vercel.app](https://resux-docs.vercel.app/) · Measure page: [resux-js-proof.vercel.app/measure](https://resux-js-proof.vercel.app/measure)

```sh
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Pages

| Route | What it does |
| --- | --- |
| `/` | Hero, new arrivals (`/api/products`), collections (`/api/collections`), journal (`/api/journal`), catalogue counts (`/api/facets`) |
| `/shop` | Catalogue with category, price and collection filters plus five sort orders. Filters refetch `/api/products` in the browser and patch the grid without a navigation |
| `/shop/[slug]` | Dynamic product page: product, related objects and reviews from three separate endpoints |
| `/cart` | Line items repriced by the server on every change (`POST /api/cart/price`), promo codes (`POST /api/promo`) |
| `/checkout` | Shipping quotes per city (`POST /api/shipping/quote`), server-side validation and order creation (`POST /api/checkout`) |
| `/order/[id]` | Order confirmation and tracking, read back from `/api/orders/:id` |
| `/account` | Order history by email (`/api/orders?email=`) — try `demo@nun.studio` |
| `/journal`, `/journal/[slug]` | Editorial pages from the same API |
| `/collections`, `/studio` | Collection landing pages and the studio story |

## Notes on the build

- Prices, discounts, shipping and order totals are computed only on the server (`server/utils/pricing.ts`). The client displays what the server returns; it never calculates a total.
- The catalogue lives in `server/utils/catalog.ts`. Orders live in memory (`server/utils/store.ts`) with two seeded demo orders, so the account page has something to show before you place one.
- Design tokens and every component style are in `assets/css/main.css`; the type is Instrument Serif and Inter Tight, self-hosted from `public/fonts`.
- Product photography is generated for the demo and stored as WebP in `public/images`, with per-image dimensions and blur placeholders in `shared/images.ts`.

## Domain types

`types/store.d.ts` declares the store's types globally. Resux compiles each page's setup into a resumable scope and returns its imports with that scope, so a `import type` in a `.vue` file becomes an undefined binding at runtime; ambient types avoid that path entirely.

<!-- actions capacity probe 2027-01-01: no content change, used to see whether a run starts. -->
