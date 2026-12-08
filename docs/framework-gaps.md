# resux 1.6.0 gaps found while building the store

Status checked against resux `main` at 63c0287 (after #432 and #433), 2026-12-08:

| gap | on main 63c0287 |
| --- | --- |
| 1. handler argument loses the post-await render | fixed (#433) |
| 2. `onMounted` never reaches the DOM | still present |
| 3. `useFetch` drops the request cookie during SSR | still present |
| 4. `route.query` empty during SSR | fixed (#432, same root as `getQuery`) |
| 5. smaller ones | `getHeader` still not auto-imported; the rest unchanged |

Each one is reproduced, with the exact call and what it prints. They are written here so the next person does not spend an evening on them.

## 1. A handler that takes an argument loses the render after an `await`

Fixed on `main` by #433 (63c0287): with that build, a parameterised handler, a `data-` attribute handler and a components-in-`v-for` list all patch on the first click.

```ts
async function pick(next: string) {          // handler receives a value
  const result = await $fetch(`/api/items?f=${next}`)
  items.value = result.items                 // state changes, DOM does not
}
```

Click once: the label bound to `next` updates, the list rendered from `items` does not. Click again: the list shows the *previous* click's result. The same code with a handler that declares no parameter patches on the first click. Deferring the assignment to `queueMicrotask`, `setTimeout`, a `data-` attribute read, or an inline arrow makes no difference. The patch is partial: the `v-for` list re-renders while a sibling text node stays stale.

Repro: branch `repro/await-in-handler`, `repro/patch-after-await/pages/variants.vue`, probe `probe-variants.mjs`. Same on npm 1.6.0 and on `main` 5523d5d.

## 2. `onMounted` never reaches the DOM

```ts
const value = ref("server")
onMounted(() => { value.value = "mounted" })   // DOM keeps "server"
```

Also true for `setTimeout` and `requestAnimationFrame` inside it. The runtime's own server setup context defines `onMounted() {}` as an empty function. Consequence: nothing can hydrate from the browser after a reload, so a `localStorage` cart cannot be restored.

Repro: `~/repro/pages/mounted.vue`, probe `probe-hooks.mjs`.

## 3. `useFetch` does not forward the request's cookies during server rendering

```ts
const cartRes = await useFetch<{ items: CartItem[] }>("/api/cart")
```

`/api/cart` answers correctly with `curl -H 'Cookie: nun-cart=...'`, but the page renders empty: the internal fetch sends no cookie, and there is no `useCookie` or `useRequestHeaders` to pass one. The runtime calls `fetchJson(url, init)` with only the caller's `init`. Still true on `main` at 63c0287: a page that fetches `/api/cart` with a cookie in the request renders `none`.

## 4. `route.query` is empty during server rendering

```ts
const route = useRoute()
const raw = String(route.query.c || "")   // "" on the server, filled in the browser
```

Same shape as `getQuery(event)` returning `{}` in a server handler, and fixed by the same commit (#432, 7c4ba0e): on `main` at 63c0287, `/query?c=fromurl` renders `fromurl` on the server. That brings the URL-carried cart back as an option once a release carries it.

## 5. Smaller ones

- `getHeader` is not auto-imported in server handlers (`ReferenceError: getHeader is not defined`); read `event.node.req.headers` instead. Still true on `main` at 63c0287.
- `getQuery(event)` returns `{}`; use `(event.query || {})`.
- `import type` in a `.vue` file is emitted as a runtime binding and throws `X is not defined`; keep types in ambient `types/*.d.ts`.
- The Halal scan reads the previous build output: switching Nitro presets without deleting `.output` and `.vercel` fails with `review_required` on the framework's own base64 helpers and the misleading message "Review approval verification requires the current project name".
