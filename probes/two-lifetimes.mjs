import { spawn } from 'node:child_process'
import { chromium } from 'playwright-core'

const PORT = process.env.PORT || '3999'
const base = `http://127.0.0.1:${PORT}`

const waitForServer = async (tries = 60) => {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(`${base}/api/status`)
      if (res.ok) return true
    } catch {}
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error('server did not come up')
}

const startServer = async () => {
  const child = spawn(process.execPath, ['.output/server/index.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' })
  await waitForServer()
  return child
}

const stopServer = async (child) => {
  child.kill('SIGKILL')
  for (let i = 0; i < 40; i += 1) {
    try {
      await fetch(`${base}/api/status`)
    } catch {
      return true
    }
    await new Promise((r) => setTimeout(r, 150))
  }
  return false
}

const a = await startServer()
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
await ctx.addCookies([{ name: 'nun-session', value: 'demo@nun.studio', url: base }])
// An order created in lifetime A has a random id, so its link is genuinely stale once the in-memory
// store is replaced by lifetime B. The seeded demo orders keep their ids, which is why they survive.
const placed = await fetch(`${base}/api/checkout`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    customer: { name: 'Mahmoud Test', email: 'demo@nun.studio', phone: '+201000000000', address: '12 Sharia 26 July, Zamalek', city: 'Cairo' },
    items: [{ slug: 'giza-vase', qty: 1 }],
    shipping: 'standard'
  })
}).then((r) => r.json())
const freshId = placed?.order?.id

const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)))
// The router dispatches this on document when a client navigation cannot load its payload.
await page.addInitScript(() => {
  globalThis.__NAV_EVENTS__ = []
  document.addEventListener('resux:navigation-error', (event) => {
    globalThis.__NAV_EVENTS__.push({ path: event?.detail?.path, message: event?.detail?.message })
  })
})
await page.goto(`${base}/account`, { waitUntil: 'networkidle' })
const href = `/order/${freshId}`
const card = page.locator(`.order-card[href="${href}"]`)
const cardCount = await card.count()
const beforeH1 = (await page.locator('h1').first().textContent()).trim()
await stopServer(a)
const b = await startServer()
// the order id from lifetime A no longer exists in lifetime B's seeds
if (cardCount > 0) await card.first().click()
else await page.evaluate((h) => { const a = document.querySelector(`.order-card[href="${h}"]`); if (a) a.click() }, href)
await page.waitForTimeout(2000)
const after = {
  url: page.url().replace(base, ''),
  h1: (await page.locator('h1').first().textContent().catch(() => '')).trim().slice(0, 60),
  eyebrow: (await page.locator('.eyebrow').first().textContent().catch(() => '')).trim().slice(0, 30),
  bodyText: (await page.locator('main').innerText().catch(() => '')).slice(0, 120).replace(/\s+/g, ' ')
}
const navEvents = await page.evaluate(() => globalThis.__NAV_EVENTS__ || [])
await browser.close()
await stopServer(b)
console.log(JSON.stringify({ freshId, cardCount, staleHref: href, beforeH1, after, navEvents, errors }, null, 2))
