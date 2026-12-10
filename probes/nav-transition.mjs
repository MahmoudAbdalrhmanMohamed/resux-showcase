import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
await page.goto(base + '/shop?category=ceramics', { waitUntil: 'networkidle' })

// 1. <Transition name="nav"> around the mobile panel: sample class names while it opens and closes.
await page.evaluate(() => { window.__navClasses = []; const el = () => document.querySelector('.mobile-nav'); const seen = new Set(); const t = setInterval(() => { const n = el(); if (!n) { window.__navClasses.push('absent'); return } const c = n.className; if (!seen.has(c)) { seen.add(c); window.__navClasses.push(c) } }, 10); setTimeout(() => clearInterval(t), 1200) })
await page.click('.menu-btn')
await page.waitForTimeout(600)
const opened = await page.evaluate(() => ({ classes: window.__navClasses, present: !!document.querySelector('.mobile-nav') }))
await page.click('.menu-btn')
await page.waitForTimeout(900)
const closed = await page.evaluate(() => ({ classes: window.__navClasses, present: !!document.querySelector('.mobile-nav') }))

// 2. useViewTransition().start around a real navigation
const before = page.url()
await page.evaluate(() => { window.__vt = 0; const orig = document.startViewTransition.bind(document); document.startViewTransition = (cb) => { window.__vt++; return orig(cb) } })
await page.click('button.chip:has-text("Clear filters")')
await page.waitForTimeout(1200)
const after = page.url()
const vtCalls = await page.evaluate(() => window.__vt)
const cards = await page.locator('.card').count()
console.log(JSON.stringify({ opened, closed, viewTransition: { before, after, vtCalls, cards } }, null, 2))
await browser.close()
