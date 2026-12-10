import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const run = async (label, startUrl, selector) => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)))
  await page.goto(base + startUrl, { waitUntil: 'networkidle' })
  const h1Before = (await page.locator('h1').first().textContent().catch(() => '')).trim().slice(0, 24)
  await page.locator(selector).click()
  await page.waitForTimeout(1600)
  const h1After = (await page.locator('h1').first().textContent().catch(() => '')).trim().slice(0, 24)
  const cards = await page.locator('.card').count()
  const out = { shape: label, from: startUrl, h1Before, h1After, url: page.url().replace(base, ''), cards, changed: h1Before !== h1After, errors }
  await page.close()
  return out
}
const results = []
// 1 and 2: same-route query-only push on the lab copy
results.push(await run('1 same-route plain push', '/lab/push-same-route?category=ceramics', '#same-plain'))
results.push(await run('2 same-route push in a transition', '/lab/push-same-route?category=ceramics', '#same-wrapped'))
// 3: same-route link click on the same copy
results.push(await run('3 same-route link click', '/lab/push-same-route?category=ceramics', '#same-link'))
// 4: cross-route plain push (control)
results.push(await run('4 cross-route plain push', '/lab/push-vs-transition', '#plain-push'))
console.log(JSON.stringify(results, null, 2))
await browser.close()
