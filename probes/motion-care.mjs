import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const slug = process.env.SLUG
const run = async (reducedMotion) => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
  await page.goto(`${base}/shop/${slug}`, { waitUntil: 'networkidle' })
  // open the accordion that holds the island
  await page.locator('button, summary, [role="button"]', { hasText: 'Materials and care' }).first().click().catch(() => {})
  await page.waitForTimeout(60)
  const opacityEarly = await page.locator('.care-reveal p').first().evaluate((el) => getComputedStyle(el).opacity).catch(() => null)
  await page.waitForTimeout(900)
  const opacityLate = await page.locator('.care-reveal p').first().evaluate((el) => getComputedStyle(el).opacity).catch(() => null)
  const text = await page.locator('.care-reveal p').first().textContent().catch(() => null)
  await browser.close()
  return { reducedMotion, opacityEarly, opacityLate, text: (text || '').slice(0, 50), errors }
}
const normal = await run('no-preference')
const reduced = await run('reduce')
console.log(JSON.stringify({ normal, reduced }, null, 2))
