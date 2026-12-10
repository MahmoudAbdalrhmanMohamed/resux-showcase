import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const run = async (id) => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)))
  await page.goto(base + '/lab/push-vs-transition', { waitUntil: 'networkidle' })
  const labHeadingBefore = (await page.locator('h1').first().textContent()).trim()
  await page.locator(id).click()
  await page.waitForTimeout(1600)
  const h1 = (await page.locator('h1').first().textContent().catch(() => '')).trim()
  const cards = await page.locator('.card').count()
  const stillLab = h1.includes('push, with and without')
  await page.close()
  return { variant: id, url: page.url().replace(base, ''), h1: h1.slice(0, 40), cards, stillOnLabPage: stillLab, labHeadingBefore: labHeadingBefore.slice(0, 20), errors }
}
const out = []
for (const id of ['#plain-push', '#wrapped-push', '#wrapped-push-void']) out.push(await run(id))
console.log(JSON.stringify(out, null, 2))
await browser.close()
