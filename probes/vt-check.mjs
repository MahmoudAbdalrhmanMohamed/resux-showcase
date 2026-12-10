import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push('pageerror ' + e.message))
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()) })
await page.goto(base + '/shop?category=ceramics', { waitUntil: 'networkidle' })
const before = { heading: await page.textContent('h1'), cards: await page.locator('.card').count(), url: page.url() }
await page.click('button.chip:has-text("Clear filters")')
await page.waitForTimeout(2500)
const after = { heading: await page.textContent('h1'), cards: await page.locator('.card').count(), url: page.url(), resultLine: (await page.textContent('.result-line').catch(()=>null)) }
// same navigation through a ResuxLink, for comparison
await page.goto(base + '/shop?category=ceramics', { waitUntil: 'networkidle' })
await page.click('a.chip:has-text("All")')
await page.waitForTimeout(2500)
const viaLink = { heading: await page.textContent('h1'), cards: await page.locator('.card').count(), url: page.url() }
console.log(JSON.stringify({ before, after, viaLink, errors }, null, 2))
await browser.close()
