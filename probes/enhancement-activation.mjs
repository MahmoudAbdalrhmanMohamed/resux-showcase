import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
await page.goto(`${BASE}/lab/enhancement`, { waitUntil: "networkidle" });
const read = () => page.evaluate(() => ({
  status: document.querySelector("#enh-status")?.textContent?.trim() ?? null,
  transform: document.querySelector("[data-progress-fill]")?.getAttribute("style") ?? null,
  readAttr: document.querySelector("#enh-target")?.getAttribute("data-progress-read") ?? null,
}));
const before = await read();
await page.click("#enh-start");
await page.waitForTimeout(400);
const activated = await read();
await page.evaluate(() => window.scrollTo(0, 600));
await page.waitForTimeout(400);
const afterScroll = await read();
await page.click("#enh-stop");
await page.waitForTimeout(300);
await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(400);
const afterDispose = await read();
console.log(JSON.stringify({ before, activated, afterScroll, afterDispose, errors }, null, 2));
await browser.close();
