// Post-deploy warm-up: request every image transform the store's pages use, so the
// first real visitor does not pay the cold transform cost.
const base = process.argv[2] || 'https://nun-studio.vercel.app'
const pages = ['/', '/shop', '/collections', '/journal', '/studio', '/shop/giza-vase', '/shop/zaghloul-lamp', '/shop/lotus-mirror', '/shop/bahr-bowl']
const urls = new Set()
for (const p of pages) {
  const html = await (await fetch(base + p)).text()
  for (const m of html.matchAll(/\/__resux\/image\?[^"'\s]+/g)) urls.add(m[0].replace(/&amp;/g, '&'))
}
const list = [...urls]
let ok = 0, bytes = 0
const started = Date.now()
const queue = [...list]
async function worker() {
  while (queue.length) {
    const u = queue.shift()
    const r = await fetch(base + u)
    if (r.ok) { ok++; bytes += (await r.arrayBuffer()).byteLength }
    else console.error('fail', r.status, u)
  }
}
await Promise.all([worker(), worker(), worker(), worker()])
console.log(`warmed ${ok}/${list.length} transforms, ${Math.round(bytes / 1024)} KB, ${Date.now() - started}ms`)
