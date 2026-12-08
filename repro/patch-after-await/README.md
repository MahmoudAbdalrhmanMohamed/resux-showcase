# Repro: a ref assigned after an `await` in a delegated handler does not re-render

Reproduced 2026-12-08 on resuxjs 1.6.0 from npm **and** on resux `main` at 5523d5d (local `file:` install of the built dist).

```sh
cd repro/patch-after-await
npm install
npm run build
PORT=3998 node .output/server/index.mjs
```

`pages/index.vue` has one handler that awaits a fetch and then assigns the result to a ref:

```ts
async function pick(next: string) {
  filter.value = next                                   // patches fine
  const result = await $fetch(`/api/items?f=${next}`)
  items.value = result.items                            // does not patch
}
```

The list is rendered from that ref with a component inside `v-for`.

Steps with a browser (or the Playwright probe below):

1. Load `/`. The list shows six cards, `filter: all`.
2. Click `#pick-bowl` once. `#filter` reads `bowl`, but `#count` still reads `6`.
3. Click `#pick-all`. `#count` now reads `1` — the result of the *previous* click.

So the state written after the `await` only reaches the DOM on the next interaction. A synchronous write in a handler (`#bump`, which increments a counter) patches immediately, so it is the post-`await` assignment that is lost, not event handling in general.

Probe used (playwright-core with the system Chrome):

```js
await page.goto('http://127.0.0.1:3998/', { waitUntil: 'networkidle' });
console.log(await page.textContent('#count'));   // 6
await page.click('#pick-bowl');
await page.waitForTimeout(1500);
console.log(await page.textContent('#filter'));  // bowl
console.log(await page.textContent('#count'));   // 6  <- expected 1
await page.click('#pick-all');
await page.waitForTimeout(1500);
console.log(await page.textContent('#count'));   // 1  <- the previous click's result
```

## Verified on both builds

| build | load | after `#pick-bowl` | after `#pick-all` |
| --- | --- | --- | --- |
| resuxjs 1.6.0 (npm) | filter `all`, count `6` | filter `bowl`, count `6` | count `1` |
| resux `main` 5523d5d | filter `all`, count `6` | filter `bowl`, count `6` | count `1` |

Identical on both, so this is not fixed on `main`. On `main` the Nitro production build OOMs on this 1.9 GB box, so the `main` row was measured with `npm run dev` (port 3000) and the same probe; the npm 1.6.0 row was measured on the production build.

The same shape shows up in a real app (the store this repro was cut from, on npm 1.6.0): a shop filter chip updates its own label but the grid keeps the old items, a sort change does nothing until the next click, and the cart quantity stepper renders one behind.

`/other` is a second page for the client-navigation case: navigate to it from `/`, click `#inc`, and the counter stays at `0`. In the store (not in this repro) that navigation path also threw `root.elementsFromPoint is not a function` on some clicks, which is why the page is here.

## Narrowed further: the handler's argument is the ingredient

`pages/variants.vue` puts both shapes on one page against the same API and the same `v-for` of components:

| handler shape | after one click |
| --- | --- |
| `@click="pickB"` (no declared parameter) | count goes 6 → 1, list re-renders |
| `@click="pickE('bowl')"` (parameter) | count stays 6, `v-for` list re-renders, count text does not |
| `@click="pickF('bowl')"` with the assignment inside `queueMicrotask` | count stays 6 |
| `@click="pickG('bowl')"` with the assignment inside `setTimeout(…, 0)` | count stays 6 |
| `@click="pickH"` with the value read from `data-f` (declares `e: Event`) | count stays 6 |
| `@click="() => pickI('bowl')"` | count stays 6 |

So it is not "any assignment after an `await`": a handler that receives an argument loses the patch, and deferring the assignment to a microtask or a timer does not recover it. Note the patch is partial rather than absent: the `v-for` list under the stale count does re-render.

That matches the store: the filter chips call `pickCategory(slug)`, the sort calls `pickSort(value)`, the cart stepper passes an id. The zero-argument counter button in `pages/index.vue` patches on the first click.

Reproduced identically on resuxjs 1.6.0 (npm) and resux `main` 5523d5d.
