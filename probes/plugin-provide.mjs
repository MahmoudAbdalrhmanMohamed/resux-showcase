import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext()).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
await page.goto(base + '/cart', { waitUntil: 'networkidle' })
const text = await page.locator('#nun-delivery-promise').textContent()
const provides = await page.evaluate(() => {
  const app = globalThis.__RESUX__
  return app && app.provides ? Object.keys(app.provides) : null
})
console.log(JSON.stringify({ text: (text || '').trim(), providesKeys: provides, errors }, null, 2))
await browser.close()
