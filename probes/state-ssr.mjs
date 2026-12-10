import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
await page.goto(base + '/studio', { waitUntil: 'domcontentloaded' })
const atLoad = await page.locator('#nun-studio-status').textContent()
await page.waitForTimeout(1200)
const settled = await page.locator('#nun-studio-status').textContent()
const footer = await page.locator('#nun-footer-status').textContent()
console.log(JSON.stringify({ atLoad, settled, footer, errors }, null, 2))
await browser.close()
