import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function weigh(path, shot) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const js = [];
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('response', async (r) => {
    if (r.request().resourceType() !== 'script') return;
    const len = Number(r.headers()['content-length'] || 0);
    let size = len;
    if (!size) { try { size = (await r.body()).length; } catch {} }
    js.push({ url: r.url().replace(base, ''), size });
  });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const total = js.reduce((n, r) => n + r.size, 0);
  if (shot) await page.screenshot({ path: shot, fullPage: false });
  const body = await page.textContent('body');
  console.log(`${path}: scripts ${js.length}, ${(total / 1024).toFixed(1)} KB | island mounted: ${/Where it goes/.test(body || '')} | errors: ${errs.length ? errs.join(' | ') : 'none'}`);
  for (const r of js.sort((a, b) => b.size - a.size).slice(0, 4)) console.log('   ', (r.size / 1024).toFixed(1) + ' KB', r.url);
  await ctx.close();
  return total;
}

const withIsland = await weigh('/lab/checkout', '/downloads/lab-checkout-island.png');
const without = await weigh('/studio', null);
console.log('island delta:', ((withIsland - without) / 1024).toFixed(1), 'KB of client JS');
await browser.close();
