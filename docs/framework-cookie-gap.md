# Reading the request cookie in a page's server-side data

Status: **resolved in resuxjs 1.10.1.** The 1.7.0 note that used to live here is stale and is kept in
the git history of this file.

## What 1.10.1 does

A same-origin `/api` call made during SSR carries the visitor's cookie. The runtime wraps it in
`withVisitorCookie` (`node_modules/resuxjs/dist/runtime/index.js`, next to `createServerSetupContext`):
if the URL is same-origin `/api`, the request's `cookie` header is attached unless the caller already
set one, and nothing is forwarded to another origin. So `useFetch("/api/...")` in a page's setup sees
the visitor, not an anonymous request.

`useRequestHeaders(["cookie"])` is also exported from `resuxjs` in 1.10.1 and returns the incoming
request's headers with lowercase names during SSR, and `{}` on a client render. That is the second
supported route to the same cookie.

## The flow that proves it in this store

Placing an order sets `nun-session=<email>` (`server/api/checkout.post.ts`). `pages/account/index.vue`
reads the visitor's orders with `useFetch("/api/orders/mine")` during setup, and the handler behind it
(`server/api/orders/mine.get.ts`) resolves the email from the cookie only.

Served HTML, node-server build, `curl -H 'Cookie: nun-session=demo@nun.studio' /account`:

    <p class="eyebrow">Signed in as <span id="nun-session-email"><span data-rx-text="s3:b0">demo@nun.studio</span></span></p>
    ... <span class="order-card__id"><span data-rx-text="s3:b4">NUN-9B2RM</span>

Two order cards, both order ids present in the HTML before any hydration. The same request without the
cookie serves the logged-out copy and zero cards. A fresh order placed through `/api/checkout` returns
`set-cookie: nun-session=...` and the order it created appears in the next `/account` response for that
cookie. Re-run it with `probes/session-ssr.mjs`.

## What is still true, and is not a bug

- A client render has no request behind it, so first-paint state has to be read during SSR and carried
  in the payload. `useRequestHeaders` returning `{}` on the client is documented behaviour.
- Only same-origin `/api` URLs get the cookie. A fetch to another origin is not a session and does not
  get one.
- A caller that sets its own `cookie` header keeps it; the runtime does not overwrite it.
