import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
const errors = [], consoleErrors = [], requests = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)) })
page.on('request', (r) => { if (/iconify|api\.iconify/i.test(r.url())) requests.push(r.url()) })
const res = await page.goto(base + '/', { waitUntil: 'networkidle' })
const svg = await page.locator('.cart-link svg').count()
const box = await page.locator('.cart-link svg').boundingBox().catch(() => null)
console.log(JSON.stringify({ status: res.status(), svgInCartLink: svg, box: box && { w: Math.round(box.width), h: Math.round(box.height) }, externalIconRequests: requests, errors, consoleErrors: consoleErrors.slice(0, 3) }, null, 2))
await browser.close()
