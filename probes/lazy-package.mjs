import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
const scripts = [];
page.on("request", (r) => { if (r.resourceType() === "script") scripts.push(r.url().replace(/^https?:\/\/[^/]+/, "")); });
await page.goto(`${BASE}/lab/lazy-package`, { waitUntil: "networkidle" });
const read = () => page.evaluate(() => ({
  status: document.querySelector("#lazy-status")?.textContent?.trim() ?? null,
  ready: document.querySelector("#lazy-ready")?.textContent?.trim() ?? null,
  qr: Boolean(document.querySelector("#lazy-qr")),
  qrSrcStart: (document.querySelector("#lazy-qr")?.getAttribute("src") ?? "").slice(0, 30),
}));
const before = await read();
const scriptsBefore = scripts.length;
await page.click("#lazy-share");
await page.waitForTimeout(2500);
const after = await read();
await page.click("#lazy-client-share");
await page.waitForTimeout(1500);
const clientOnly = await page.evaluate(() => document.querySelector("#lazy-client")?.textContent?.trim() ?? null);
console.log(JSON.stringify({ before, after, clientOnly, scriptsBefore, scriptsAfter: scripts.length, newScripts: scripts.slice(scriptsBefore), errors }, null, 2));
await browser.close();
