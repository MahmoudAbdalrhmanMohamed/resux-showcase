import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const SHOT = process.env.SHOT ?? "/tmp/direct.png";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addCookies([{ name: "nun-session", value: "demo@nun.studio", url: BASE }]);
const page = await ctx.newPage();
const status = (await page.goto(`${BASE}/order/does-not-exist-0000`, { waitUntil: "networkidle" })).status();
const info = await page.evaluate(() => ({
  url: location.pathname,
  h1: document.querySelector("h1")?.textContent?.trim().slice(0, 60) ?? null,
  headers: document.querySelectorAll("header, .site-header, [data-rx-layout] > *").length,
  headerCount: document.querySelectorAll("header").length,
  h1Count: document.querySelectorAll("h1").length,
}));
await page.screenshot({ path: SHOT, fullPage: false });
console.log(JSON.stringify({ status, ...info }, null, 2));
await browser.close();
