import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const [label, viewport, dpr] of [['desk', { width: 1280, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr })
  const page = await ctx.newPage()
  await page.goto(base + '/shop/giza-vase', { waitUntil: 'networkidle' })
  const info = await page.evaluate(() => {
    const pic = document.querySelector('.pdp__media picture')
    const img = pic.querySelector('img')
    const media = document.querySelector('.pdp__media')
    const b = img.getBoundingClientRect()
    const m = media.getBoundingClientRect()
    return { currentSrc: img.currentSrc.replace(location.origin, ''), box: [Math.round(b.width), Math.round(b.height)], frame: [Math.round(m.width), Math.round(m.height)], frameAspect: getComputedStyle(media).aspectRatio }
  })
  await page.locator('.pdp__media').screenshot({ path: `/home/sandbox/work/out/pdp-${label}.png` })
  console.log(label, JSON.stringify(info))
  await ctx.close()
}
await browser.close()
