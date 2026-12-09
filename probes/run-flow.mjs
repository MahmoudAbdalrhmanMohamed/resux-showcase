// One runner for the flow probes. The point is not tidiness: every probe used to
// repeat the same settle rule by hand, and one of them sampled before the page
// settled and printed a number that measured nothing. Here the rule is built in, so
// a probe cannot forget it: navigate, settle, run named steps, time each one, and
// report page errors at the end whether the probe asked or not.
//
// A step is { label, run } for a timed step, or { label, run, timed: false } for a
// print. `run` receives { page, base, trackScripts } and returns a string that is
// printed after the timing, or "" for nothing.
import { launch, context, baseUrl, trackScripts } from './lib.mjs';

export async function runFlow({ name, path, steps, width = 1280, height = 1000, settle = 300, throttle }) {
  const base = baseUrl('http://127.0.0.1:3999');
  const browser = await launch();
  const ctx = await context(browser, { width, height });
  const page = await ctx.newPage();
  if (throttle === '3g') {
    const client = await ctx.newCDPSession(page);
    await client.send('Network.enable');
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8),
      uploadThroughput: Math.round((750 * 1024) / 8)
    });
  }
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const scripts = trackScripts(page);

  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(settle);

  for (const step of steps) {
    if (step.timed === false) {
      const detail = await step.run({ page, base, scripts });
      console.log(`${name} | ${step.label}${detail ? ': ' + detail : ''}`);
      continue;
    }
    const started = Date.now();
    const detail = await step.run({ page, base, scripts });
    console.log(`${name} | ${step.label}: ${Date.now() - started} ms${detail ? ' | ' + detail : ''}`);
  }

  console.log(`${name} | page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await browser.close();
  return { errors };
}
