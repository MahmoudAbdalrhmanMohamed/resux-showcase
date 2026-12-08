# Repro: a ref assigned after an `await` in a delegated handler does not re-render

Resux 1.6.0 from npm, reproduced 2026-12-08.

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

`/other` is a second page for the client-navigation case: navigate to it from `/`, click `#inc`, and the counter stays at `0`. In the store (not in this repro) that navigation path also threw `root.elementsFromPoint is not a function` on some clicks, which is why the page is here.
