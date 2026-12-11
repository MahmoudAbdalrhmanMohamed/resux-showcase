import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
await page.goto(`${BASE}/lab/theme`, { waitUntil: "networkidle" });
const read = () => page.evaluate(() => {
  const swatch = document.querySelector("#theme-swatch");
  const styleTag = document.querySelector('style[data-rx-style="resux-theme-vars"]');
  return {
    htmlClass: document.documentElement.className,
    themeAttr: document.documentElement.getAttribute("data-theme"),
    colorScheme: document.documentElement.style.colorScheme || null,
    resolved: document.querySelector("#theme-state")?.textContent?.trim() ?? null,
    swatchBg: swatch ? getComputedStyle(swatch).backgroundColor : null,
    swatchColor: swatch ? getComputedStyle(swatch).color : null,
    varsStyle: (styleTag?.textContent ?? "").trim().slice(0, 160),
    varsLength: (styleTag?.textContent ?? "").trim().length,
  };
});
const initial = await read();
await page.click("#theme-toggle");
await page.waitForTimeout(400);
const toggled = await read();
await page.screenshot({ path: process.env.SHOT ?? "/tmp/theme-lab.png", fullPage: false });
await page.reload({ waitUntil: "networkidle" });
const afterReload = await read();
console.log(JSON.stringify({ initial, toggled, afterReload, errors }, null, 2));
await browser.close();
