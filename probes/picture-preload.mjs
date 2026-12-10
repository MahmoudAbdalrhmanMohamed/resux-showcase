import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
const got = []
page.on('response', async (r) => {
  const ct = r.headers()['content-type'] || ''
  if (!ct.startsWith('image/')) return
  let bytes = 0
  try { bytes = (await r.body()).length } catch { bytes = -1 }
  got.push({ url: r.url().replace(base, ''), ct, bytes })
})
await page.goto(base + '/lab/picture', { waitUntil: 'networkidle' })
const preloads = await page.evaluate(() => [...document.querySelectorAll('link[as="image"]')].map((l) => ({ href: l.getAttribute('href'), srcset: l.getAttribute('imagesrcset'), type: l.getAttribute('type') })))
const chosen = await page.evaluate(() => [...document.querySelectorAll('picture')].map((p) => { const i = p.querySelector('img'); return { alt: i.alt, currentSrc: i.currentSrc.replace(location.origin, '') } }))
console.log(JSON.stringify({ preloads, chosen, got }, null, 2))
await browser.close()
