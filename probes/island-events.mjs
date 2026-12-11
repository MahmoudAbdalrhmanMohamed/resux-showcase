import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
const response = await page.goto(`${BASE}/lab/island`, { waitUntil: "networkidle" });
const before = await page.evaluate(() => ({
  status: document.readyState,
  islandMounted: Boolean(document.querySelector("#island-bump")),
  islandText: document.querySelector("#island-bump")?.textContent?.trim() ?? null,
  parentText: document.querySelector("#parent-count")?.textContent?.trim() ?? null,
}));
const clicks = [];
for (let i = 0; i < 3; i += 1) {
  await page.click("#island-bump");
  await page.waitForTimeout(250);
  clicks.push(await page.evaluate(() => ({
    islandText: document.querySelector("#island-bump")?.textContent?.trim() ?? null,
    parentText: document.querySelector("#parent-count")?.textContent?.trim() ?? null,
  })));
}
// Does the page survive a client navigation back to the island, with the island remounting?
await page.goto(`${BASE}/lab/motion`, { waitUntil: "networkidle" });
await page.evaluate(() => { const a = document.createElement("a"); a.href = "/lab/island"; a.id = "back"; a.textContent = "back"; document.querySelector("main")?.appendChild(a); });
await page.click("#back");
await page.waitForTimeout(1500);
const afterNav = await page.evaluate(() => ({
  url: location.pathname,
  islandMounted: Boolean(document.querySelector("#island-bump")),
  parentText: document.querySelector("#parent-count")?.textContent?.trim() ?? null,
}));
await page.screenshot({ path: process.env.SHOT ?? "/tmp/island.png", fullPage: false });
console.log(JSON.stringify({ httpStatus: response?.status(), before, clicks, afterNav, errors }, null, 2));
await browser.close();
