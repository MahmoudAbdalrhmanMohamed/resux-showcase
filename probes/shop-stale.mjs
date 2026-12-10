import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
const snap = async (label) => ({
  label,
  url: page.url().replace(base, ''),
  h1: (await page.locator('h1').first().textContent().catch(() => '')).trim(),
  cards: await page.locator('.card').count(),
  lede: (await page.locator('.shop-head .lede').first().textContent().catch(() => '')).trim().slice(0, 40)
})
const steps = []
// 1. hard load, unfiltered
await page.goto(base + '/shop', { waitUntil: 'networkidle' })
steps.push(await snap('hard load /shop'))
// 2. click the Ceramics chip (a ResuxLink)
await page.locator('a.chip', { hasText: 'Ceramics' }).first().click()
await page.waitForTimeout(1200)
steps.push(await snap('after clicking the Ceramics ResuxLink'))
// 3. hard load of the same filtered URL
await page.goto(base + '/shop?category=ceramics', { waitUntil: 'networkidle' })
steps.push(await snap('hard load /shop?category=ceramics'))
// 4. Clear filters button: useViewTransition().start(() => router.push('/shop'))
await page.locator('button.chip', { hasText: 'Clear filters' }).click()
await page.waitForTimeout(1500)
steps.push(await snap('after clicking the Clear filters button'))
console.log(JSON.stringify({ steps, errors }, null, 2))
await browser.close()
