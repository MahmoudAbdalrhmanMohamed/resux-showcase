import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1 })).newPage();
await page.goto(base + '/lab/checkout', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const info = await page.evaluate(() => {
  const label = document.querySelector('label[for="island-name"]');
  const cs = getComputedStyle(label);
  return { color: cs.color, fontSize: cs.fontSize, text: label.textContent, rect: label.getBoundingClientRect().toJSON() };
});
console.log('label computed:', JSON.stringify(info));
const buf = await page.locator('label[for="island-name"]').screenshot();
const { createCanvas, loadImage } = { createCanvas: null, loadImage: null };
// count dark vs light pixels using sharp-free approach: decode PNG via canvas is unavailable, so use raw pixel stats through CDP instead
const stats = await page.evaluate(async (b64) => {
  const img = new Image();
  img.src = 'data:image/png;base64,' + b64;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const counts = new Map();
  for (let i = 0; i < d.length; i += 4) {
    const key = [d[i], d[i + 1], d[i + 2]].join(',');
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4);
}, buf.toString('base64'));
console.log('label pixels (most common):', JSON.stringify(stats));
await browser.close();
