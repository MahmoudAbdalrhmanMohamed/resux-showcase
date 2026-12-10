import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 })
await ctx.addInitScript(() => {
  localStorage.setItem('nun-cart-v1', JSON.stringify([{ slug: 'giza-vase', qty: 2, finish: 'Ink' }, { slug: 'zaghloul-lamp', qty: 1, finish: 'Natural' }]))
  localStorage.setItem('nun-cart-count-v1', JSON.stringify({ count: 3 }))
})
const page = await ctx.newPage()
let got = []
page.on('response', async (r) => {
  const ct = r.headers()['content-type'] || ''
  if (!ct.startsWith('image/')) return
  let bytes = 0
  try { bytes = (await r.body()).length } catch { bytes = -1 }
  got.push({ url: r.url().replace(base, ''), ct, bytes })
})
async function measure(path) {
  got = []
  await page.goto(base + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  const total = got.reduce((n, g) => n + Math.max(0, g.bytes), 0)
  const byType = got.reduce((m, g) => { m[g.ct] = (m[g.ct] || 0) + Math.max(0, g.bytes); return m }, {})
  return { path, requests: got.length, total, byType, images: got }
}
const pdp = await measure('/shop/giza-vase')
const cart = await measure('/cart')
console.log(JSON.stringify({ base, pdp: { requests: pdp.requests, total: pdp.total, byType: pdp.byType, images: pdp.images }, cart: { requests: cart.requests, total: cart.total, byType: cart.byType, images: cart.images } }, null, 2))
await browser.close()
