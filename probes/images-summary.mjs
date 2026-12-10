import { chromium } from 'playwright-core'
const base = process.env.BASE || 'http://127.0.0.1:3999'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })

async function pdp(viewport, dpr) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr })
  const page = await ctx.newPage()
  const imgs = []
  page.on('response', (r) => {
    const ct = r.headers()['content-type'] || ''
    if (ct.startsWith('image/') && r.url().includes('/__resux/image')) {
      imgs.push({ url: r.url().split('&').filter((p) => /^(w=|h=|f=|fit=|src=)/.test(p)).join('&'), ct, bytes: Number(r.headers()['content-length'] || 0) })
    }
  })
  await page.goto(base + '/shop/giza-vase', { waitUntil: 'networkidle' })
  const info = await page.evaluate(() => {
    const img = document.querySelector('.pdp__media picture img')
    const b = img.getBoundingClientRect()
    return { currentSrc: img.currentSrc, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, box: [Math.round(b.width), Math.round(b.height)] }
  })
  const preload = await page.evaluate(() => {
    const l = document.querySelector('link[as="image"]')
    return l ? { href: l.getAttribute('href'), srcset: l.getAttribute('imagesrcset'), type: l.getAttribute('type') } : null
  })
  const total = imgs.reduce((n, i) => n + i.bytes, 0)
  await ctx.close()
  return { viewport, dpr, info, preload, images: imgs, total }
}

const desk = await pdp({ width: 1280, height: 900 }, 1)
const desk2 = await pdp({ width: 1280, height: 900 }, 2)
const phone = await pdp({ width: 390, height: 844 }, 2)
console.log(JSON.stringify({ desk, desk2, phone }, null, 2))
await browser.close()
