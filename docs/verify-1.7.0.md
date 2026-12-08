# Re-verify checklist for resuxjs 1.7.0

Run this the moment 1.7.0 is on npm. It should take about fifteen minutes; every step is a command that either prints a result or fails loudly.

## 1. Swap the package

```sh
cd ~/showcase
sed -i 's/"resuxjs": "1.6.0"/"resuxjs": "1.7.0"/' package.json
rm -rf node_modules package-lock.json .output .vercel
npm install
node -e "console.log(require('resuxjs/package.json').version)"   # must print 1.7.0
```

Always delete `.output` and `.vercel` before a build. The Halal scan reads the previous build output, and a stale directory from the other preset makes it fail with `review_required` on the framework's own base64 helpers.

## 2. Build and run the suite

```sh
NITRO_PRESET=node-server npm run build
PORT=3999 node .output/server/index.mjs &
node tests/flow.mjs
```

Expected on 1.6.0 as the baseline: 2 failures, both framework defects, listed below. On 1.7.0 they should pass; if either still fails, the fix did not land and the store stays on the workaround.

## 3. The five defects, one by one

1. **Patch lost in a handler that takes an argument.** Open `/shop`, click a category chip once, then a price band once: the grid must change on the first click. Repro page: `repro/patch-after-await/pages/variants.vue` on branch `repro/await-in-handler`; `probe-variants.mjs` prints the table.
2. **Cart quantity stepper one behind.** On `/cart`, press `+` once: the line and the total must reprice without a second click. Flow test check: `qty 2 reprices total to 3,700`.
3. **`onMounted` never updates the DOM.** In 1.6.0 a ref assigned inside `onMounted` keeps its server value forever, which is why the cart cannot hydrate from `localStorage` after a reload. Check: add an object to the cart on a product page, reload, and the header count must still show it. Flow test check: `cart survives a reload`. If it still fails on 1.7.0, the cart moves to a cookie so it renders on the server (see below).
4. **`import type` in a `.vue` file** is emitted as a runtime binding and throws `X is not defined`. The store avoids it with ambient types in `types/store.d.ts`; a quick check is to add `import type { Product } from "~/types/store"` to a scratch page and build.
5. **`getQuery(event)` returns `{}` in server handlers.** Every handler in `server/api` uses `(event.query || {})`; try the plain call in a scratch handler and confirm it parses `?a=1`.

## 4. Rebuild for Vercel and deploy a preview

```sh
rm -rf .output .vercel
NITRO_PRESET=vercel npm run build
vercel deploy --token "$TOKEN"            # preview first, never straight to production
```

Smoke test on the preview URL: `/`, `/shop` (chips, sort, price bands), `/shop/<slug>`, add to cart, reload, `/cart`, `/checkout`, place an order, `/account` with `demo@nun.studio`, `/journal`, `/collections`, `/studio`, and a 404. Then promote the same build to production.

## 5. Record the result

Write what passed and what did not into the todo and tell the parent in one line. If a defect is still present, note the store workaround that covers it (filter links, and the cookie cart if it lands) so nobody re-learns it during the fair.
