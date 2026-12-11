import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext();
const page = await ctx.newPage();
const logs = [];
page.on("console", (m) => logs.push(`${m.type()}: ${m.text().slice(0, 220)}`));
page.on("pageerror", (e) => logs.push(`pageerror: ${e.message.slice(0, 220)}`));
await page.addInitScript(() => localStorage.setItem("nun-cart-v1", JSON.stringify([{ slug: "giza-vase", qty: 1, finish: "Ochre" }])));
await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
await page.waitForTimeout(3000);
const info = await page.evaluate(() => ({
  islands: [...document.querySelectorAll("[data-rx-vue-island]")].map((el) => el.outerHTML.slice(0, 200)),
  hidden: document.querySelector("#delivery-date")?.outerHTML ?? null,
  dateInputs: [...document.querySelectorAll('input[type="date"]')].map((el) => el.outerHTML.slice(0, 140)),
}));
console.log(JSON.stringify({ info, logs: logs.slice(-10) }, null, 2));
await browser.close();
