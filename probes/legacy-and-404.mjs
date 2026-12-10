import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
await page.goto(base + '/shop', { waitUntil: 'networkidle' })
// client-side legacy navigation: push the old URL from the browser, as an old in-app link would
await page.evaluate(() => { history.pushState({}, '', '/products/giza-vase'); window.dispatchEvent(new PopStateEvent('popstate')) })
await page.waitForTimeout(1200)
const client = { url: page.url().replace(base, ''), h1: (await page.locator('h1').first().textContent().catch(() => '')).trim().slice(0, 40) }
// direct navigation to an unknown route, client-side
await page.evaluate(() => { history.pushState({}, '', '/nope-not-a-page'); window.dispatchEvent(new PopStateEvent('popstate')) })
await page.waitForTimeout(1200)
const client404 = { url: page.url().replace(base, ''), h1: (await page.locator('h1').first().textContent().catch(() => '')).trim().slice(0, 60) }
console.log(JSON.stringify({ client, client404, errors }, null, 2))
await browser.close()
