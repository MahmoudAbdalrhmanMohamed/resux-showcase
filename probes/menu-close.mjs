import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)))
await page.goto(base + '/shop', { waitUntil: 'networkidle' })
await page.locator('.menu-btn').click()
await page.waitForTimeout(500)
const openBefore = await page.locator('.mobile-nav').count()
await page.locator('.mobile-nav a[href="/journal"]').click()
await page.waitForTimeout(1200)
console.log(JSON.stringify({ openBefore, url: page.url().replace(base, ''), panelAfterNavigation: await page.locator('.mobile-nav').count(), errors }, null, 2))
await browser.close()
