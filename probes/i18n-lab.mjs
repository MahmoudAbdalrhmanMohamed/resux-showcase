import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
const read = () => page.evaluate(() => ({
  url: location.pathname,
  lang: document.documentElement.getAttribute("lang"),
  dir: document.documentElement.getAttribute("dir"),
  title: document.querySelector("#i18n-title")?.textContent?.trim() ?? null,
  intro: document.querySelector("#i18n-intro")?.textContent?.trim() ?? null,
  greeting: document.querySelector("#i18n-greeting")?.textContent?.trim() ?? null,
  state: document.querySelector("#i18n-state")?.textContent?.trim() ?? null,
  titleAlign: document.querySelector("#i18n-title") ? getComputedStyle(document.querySelector("#i18n-title")).textAlign : null,
  hreflang: [...document.querySelectorAll('link[rel="alternate"]')].map((l) => `${l.getAttribute("hreflang")}=${l.getAttribute("href")}`),
}));
await page.goto(`${BASE}/lab/i18n`, { waitUntil: "networkidle" });
const en = await read();
await page.click("#i18n-switch-ar");
await page.waitForTimeout(1200);
const ar = await read();
await page.screenshot({ path: process.env.SHOT ?? "/tmp/i18n-ar.png", fullPage: false });
await page.reload({ waitUntil: "networkidle" });
const arReloaded = await read();
await page.click("#i18n-switch-en");
await page.waitForTimeout(1200);
const backToEn = await read();
console.log(JSON.stringify({ en, ar, arReloaded, backToEn, errors }, null, 2));
await browser.close();
