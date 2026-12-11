import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
await page.goto(base + '/order/NUN-NOPE', { waitUntil: 'networkidle' })
const shown = {
  status: (await page.locator('.eyebrow').first().textContent()).trim(),
  message: (await page.locator('h1').first().textContent()).trim(),
  hasAgain: await page.locator('#nun-error-again').count()
}
await page.locator('#nun-error-again').click()
await page.waitForTimeout(1500)
const after = { url: page.url().replace(base, ''), h1: (await page.locator('h1').first().textContent().catch(() => '')).trim().slice(0, 40) }
console.log(JSON.stringify({ shown, after, errors }, null, 2))
await browser.close()
