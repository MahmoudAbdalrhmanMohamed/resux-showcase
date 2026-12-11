import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
const consoleLines = [];
page.on("console", (m) => consoleLines.push(`${m.type()}: ${m.text().slice(0, 160)}`));
await page.goto(`${BASE}/lab/error`, { waitUntil: "networkidle" });
const before = { url: page.url().replace(BASE, ""), h1: (await page.locator("h1").first().textContent()).trim() };
await page.click("#trigger-error");
await page.waitForTimeout(2000);
const after = {
  url: page.url().replace(BASE, ""),
  h1: (await page.locator("h1").first().textContent().catch(() => "")).trim().slice(0, 80),
  eyebrow: (await page.locator(".eyebrow").first().textContent().catch(() => "")).trim().slice(0, 40),
  bodyText: (await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 160),
  showsMessage: (await page.locator("body").innerText()).includes("kiln"),
  buttonStillThere: await page.locator("#trigger-error").count(),
};
await page.screenshot({ path: process.env.SHOT ?? "/tmp/showerror.png", fullPage: false });
console.log(JSON.stringify({ before, after, errors, console: consoleLines.slice(-5) }, null, 2));
await browser.close();
