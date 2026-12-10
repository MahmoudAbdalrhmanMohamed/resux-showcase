import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const run = async (reducedMotion) => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
  const count = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
  await page.goto(base + '/lab/motion', { waitUntil: 'domcontentloaded' })
  const onMount = []
  for (const w of [0, 100, 250]) { if (w) await page.waitForTimeout(w); onMount.push(await count()) }
  await page.waitForTimeout(700)
  const beforeAdd = await count()
  await page.locator('#motion-add').click()
  const afterAdd = await count()
  const listLen = await page.locator('#motion-list li').count()
  await page.waitForTimeout(600)
  await page.locator('#motion-remove').click()
  const afterRemove = await count()
  const listLen2 = await page.locator('#motion-list li').count()
  await browser.close()
  return { reducedMotion, onMount, beforeAdd, afterAdd, afterRemove, listLen, listLen2, errors }
}
console.log(JSON.stringify({ normal: await run('no-preference'), reduced: await run('reduce') }, null, 2))
