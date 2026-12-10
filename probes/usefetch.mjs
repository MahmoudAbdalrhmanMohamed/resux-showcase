import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const res = await page.goto(base + '/journal', { waitUntil: 'networkidle' })
const rows = await page.locator('.journal-row').count()
const lead = await page.locator('.split__body h2').count()
const first = await page.locator('.journal-row__title').first().textContent()
await page.locator('.journal-row').first().click()
await page.waitForTimeout(1500)
console.log(JSON.stringify({ status: res.status(), rows, lead, first, urlAfterClick: page.url(), errors }, null, 2))
await browser.close()
