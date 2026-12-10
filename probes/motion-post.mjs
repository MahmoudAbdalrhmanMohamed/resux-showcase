import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const slug = process.env.SLUG
const run = async (reducedMotion) => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
  await page.goto(`${base}/journal/${slug}`, { waitUntil: 'domcontentloaded' })
  const sample = () => page.evaluate(() => {
    const anims = document.getAnimations().map((a) => ({
      playState: a.playState,
      currentTime: Math.round(Number(a.currentTime) || 0),
      target: a.effect && a.effect.target ? (a.effect.target.className || a.effect.target.tagName).toString().slice(0, 24) : null
    }))
    const h1 = document.querySelector('.post-intro h1')
    return { animationCount: anims.length, anims, h1Transform: h1 ? getComputedStyle(h1).transform : null }
  })
  const frames = []
  for (const wait of [0, 80, 200, 600, 1200]) {
    if (wait) await page.waitForTimeout(wait)
    frames.push({ at: wait, ...(await sample()) })
  }
  await browser.close()
  return { reducedMotion, frames, errors }
}
console.log(JSON.stringify({ normal: await run('no-preference'), reduced: await run('reduce') }, null, 2))
