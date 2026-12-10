import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
await ctx.addCookies([{ name: 'nun-session', value: 'demo@nun.studio', url: base }])
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const res = await page.goto(base + '/account', { waitUntil: 'networkidle' })
const email = await page.locator('#nun-session-email').textContent().catch(() => null)
const cards = await page.locator('.order-card').count()
const outBlock = await page.locator('#nun-session-out').count()
const firstHref = await page.locator('.order-card').first().getAttribute('href').catch(() => null)
console.log(JSON.stringify({ status: res.status(), email: (email || '').trim(), cards, loggedOutBlock: outBlock, firstHref, errors }, null, 2))
await browser.close()
