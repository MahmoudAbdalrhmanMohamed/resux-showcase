import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })

async function run(viewport, label) {
  const ctx = await browser.newContext({ viewport })
  const page = await ctx.newPage()
  const images = []
  page.on('response', (r) => {
    const ct = r.headers()['content-type'] || ''
    if (ct.startsWith('image/')) images.push({ url: r.url(), ct, status: r.status() })
  })
  await page.goto(base + '/shop/giza-vase', { waitUntil: 'networkidle' })
  const info = await page.evaluate(() => {
    const pic = document.querySelector('.pdp__media picture')
    const img = pic && pic.querySelector('img')
    const sources = pic ? [...pic.querySelectorAll('source')].map((s) => ({ media: s.media, type: s.type })) : []
    const box = img ? img.getBoundingClientRect() : null
    return {
      sources,
      currentSrc: img ? img.currentSrc : null,
      naturalWidth: img ? img.naturalWidth : null,
      naturalHeight: img ? img.naturalHeight : null,
      box: box ? { w: Math.round(box.width), h: Math.round(box.height) } : null,
      aspect: img ? getComputedStyle(img).aspectRatio : null
    }
  })
  await ctx.close()
  return { label, viewport, ...info, images }
}

const desk = await run({ width: 1280, height: 900 }, 'desk')
const phone = await run({ width: 390, height: 844 }, 'phone')
console.log(JSON.stringify({ desk, phone }, null, 2))
await browser.close()
