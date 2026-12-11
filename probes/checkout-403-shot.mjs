import { chromium } from "playwright-core";
const BASE = process.env.BASE;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage();
const response = await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
const info = await page.evaluate(() => ({
  url: location.pathname,
  title: document.title,
  bodyText: (document.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200),
  elements: document.body.querySelectorAll("*").length,
  stylesheets: document.querySelectorAll("link[rel=stylesheet], style").length,
  header: Boolean(document.querySelector("header")),
}));
await page.screenshot({ path: process.env.SHOT ?? "/tmp/checkout403.png", fullPage: false });
console.log(JSON.stringify({ status: response?.status(), ...info }, null, 2));
await browser.close();
