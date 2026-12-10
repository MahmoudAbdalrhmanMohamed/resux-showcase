import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const slug = process.env.SLUG
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const res = await page.goto(`${base}/journal/${slug}`, { waitUntil: 'networkidle' })
const before = await page.locator('#nun-post').getAttribute('data-progress-read')
const fillBefore = await page.locator('[data-progress-fill]').evaluate((el) => getComputedStyle(el).transform)
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
await page.waitForTimeout(400)
const mid = await page.locator('#nun-post').getAttribute('data-progress-read')
const fillMid = await page.locator('[data-progress-fill]').evaluate((el) => getComputedStyle(el).transform)
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
await page.waitForTimeout(400)
const end = await page.locator('#nun-post').getAttribute('data-progress-read')
// navigate away: cleanup must remove the listeners without an error
await page.click('a[href="/journal"]')
await page.waitForTimeout(800)
console.log(JSON.stringify({ status: res.status(), before, mid, end, fillBefore, fillMid, urlAfter: page.url(), errors }, null, 2))
await browser.close()
