# resux-lazy-demo

Demo pages for the lazy-image change merged in resux #330, built from resux main at commit 083f9d8e52f2ced28bc4dbd2190dae7ac63d3848 (not from npm 1.4.12).

The framework is vendored as `vendor/resuxjs-main-083f9d8.tgz`, a `npm pack` of that commit, so this builds without publishing anything.

- `/` explains the two pages.
- `/lazy`: six `ResuxImg` with `loading="lazy"` and nothing else. They carry no `data-resux-img`, and the page ships no runtime script at all.
- `/compare`: one priority image that still uses the runtime, above lazy images that do not.

`vercel.json` declares the nitro framework so Vercel builds the server output.
