import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${BASE}/ar/lab/i18n`, { waitUntil: "networkidle" });
const report = await page.evaluate(() => {
  const pick = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const style = getComputedStyle(el);
    const text = (el.textContent || "").trim();
    return {
      selector,
      dirAttr: el.getAttribute("dir"),
      langAttr: el.getAttribute("lang"),
      computedDirection: style.direction,
      unicodeBidi: style.unicodeBidi,
      textAlign: style.textAlign,
      textStart: text.slice(0, 24),
      textEnd: text.slice(-16),
      endsWithPeriod: text.endsWith("."),
    };
  };
  return {
    html: { dir: document.documentElement.getAttribute("dir"), lang: document.documentElement.getAttribute("lang") },
    items: [
      pick("footer p"),
      pick("footer .eyebrow"),
      pick("#i18n-intro"),
    ].filter(Boolean),
  };
});
await page.locator("footer").first().screenshot({ path: process.env.SHOT ?? "/tmp/bidi-footer.png" });
console.log(JSON.stringify(report, null, 2));
await browser.close();
