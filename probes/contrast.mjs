import { chromium } from 'playwright-core';
const base = process.env.BASE || 'http://127.0.0.1:3999';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 1000 } })).newPage();
await page.goto(base + '/lab/checkout', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const data = await page.evaluate(() => {
  const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const l1 = lum(parse(a)), l2 = lum(parse(b)); const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]; return +((hi + 0.05) / (lo + 0.05)).toFixed(2); };
  const card = document.querySelector('.rx-card') || document.querySelector('.checkout-island > *');
  const label = document.querySelector('label[for="island-name"]');
  const input = document.querySelector('#island-name');
  const cs = (el) => (el ? getComputedStyle(el) : null);
  const cardCs = cs(card), labelCs = cs(label), inputCs = cs(input);
  const cardBg = cardCs.backgroundColor;
  const pageBg = getComputedStyle(document.body).backgroundColor;
  return {
    cardClass: card ? card.className : null,
    cardBg,
    cardColor: cardCs.color,
    cardSetsColor: cardCs.color !== getComputedStyle(document.body).color,
    pageBg,
    pageColor: getComputedStyle(document.body).color,
    labelColor: labelCs.color,
    labelContrastOnCard: ratio(labelColor2(labelCs.color), cardBg),
    inputColor: inputCs.color,
    inputBg: inputCs.backgroundColor,
    inputContrast: ratio(inputCs.color, inputCs.backgroundColor)
  };
  function labelColor2(c) { return c; }
});
console.log(JSON.stringify(data, null, 2));
await browser.close();
