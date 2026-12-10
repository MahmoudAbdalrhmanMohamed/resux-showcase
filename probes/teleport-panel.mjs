import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const res = await page.goto(base + '/shop', { waitUntil: 'networkidle' })
const before = await page.locator('.mobile-nav').count()
const teleportMarkup = await page.locator('#teleports').evaluate((el) => el.innerHTML.slice(0, 120))
await page.locator('.menu-btn').click()
await page.waitForTimeout(600)
const opened = await page.locator('.mobile-nav').count()
const parentId = opened ? await page.locator('.mobile-nav').evaluate((el) => { let p = el.parentElement; while (p && !p.id) p = p.parentElement; return p ? p.id : null }) : null
const box = opened ? await page.locator('.mobile-nav').boundingBox() : null
const teleportAfter = await page.locator('#teleports').evaluate((el) => el.innerHTML.slice(0, 200))
await page.locator('.menu-btn').click()
await page.waitForTimeout(600)
const closed = await page.locator('.mobile-nav').count()
console.log(JSON.stringify({ status: res.status(), before, teleportMarkup, opened, mountedInside: parentId, box: box && { w: Math.round(box.width), h: Math.round(box.height) }, teleportAfter, closed, errors }, null, 2))
await browser.close()
