# A page cannot read the request cookie in its server-side data

resuxjs 1.7.0 (npm), Nitro node-server preset, Node 22.

## The documented behaviour

resux-docs docs/guide/resumability-handlers.md:129:

> State the first paint depends on has to come from the server: render it during SSR, or read it from a cookie in the page's server-side data.

That is the only sanctioned way to keep state such as a cart across a hard refresh, because the same page says at line 133:

> A global is created once ... a value the server rendered wins over any factory.

So a useGlobalState factory that reads localStorage can never seed a fresh load.

## What 1.7.0 actually offers

- No header or cookie composable is exported: node_modules/resuxjs/dist/index.d.ts exports no useRequestHeaders, useRequestEvent or getRequestEvent.
- No request-header reading anywhere in the package JS: grep -rli cookie node_modules/resuxjs/dist --include=*.js matches only the halal keyword rules and runtime/streaming.js, which carries a setsCookies?: boolean route-rule flag, not a reader.
- getHeader is explicitly unavailable inside a Resux server handler; 1.7.0's own build warning says so and lists what handlers do provide.
- The only documented header access is event.node.req.headers inside a server handler (docs/guide/server-api.md:42-46). A page's setup has no event.

## The repro

server/api/cart.get.ts reads the nun-cart cookie from event.node.req.headers.cookie and returns it.

pages/query.vue renders during SSR:

    const route = useRoute()
    const q = String(route.query.c || "none")
    const cookieRes = await useFetch<{ cart: string }>("/api/cart")
    const fromCookie = cookieRes.data.value?.cart || "none"

Request:

    curl -s "http://localhost:3000/query?c=fromurl" -H 'Cookie: nun-cart=abc123'

## Expected

    <p>route query c: <span id="q">fromurl</span></p>
    <p>cookie via useFetch: <span id="k">abc123</span></p>

## Actual

    <p>route query c: <span id="q"></span></p>
    <p>cookie via useFetch: <span id="k"></span></p>

Both spans are empty, not "none". The template prints "none" for a falsy value, so an empty span means the interpolation never received a value during SSR at all.

The handler itself is fine and proves the cookie arrives:

    curl -s -H 'Cookie: nun-cart=abc123' http://localhost:3000/api/cart
    {"cart":"abc123","query":{},"ok":true}

## What would count as fixed

Any supported way for a page's server-side data to read the request cookie (a useRequestHeaders-style composable, or documented event access in page setup), so the first SSR paint can render visitor-specific state. Failing that, the docs line above should be removed or qualified, because there is no path to follow it.
