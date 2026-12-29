import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_BASE = 'https://nun-studio.vercel.app';
const DEPLOYMENT_HOST = /^nun-studio-[a-z0-9]+(?:-[a-z0-9]+)*-deloyvercel-2719s-projects\.vercel\.app$/;

export function normalizeBase(input = DEFAULT_BASE) {
  let url;
  try {
    url = new URL(input);
  } catch {
    throw new Error('warm-images: base must be an approved NŪN HTTPS origin');
  }

  const isApprovedHost = url.hostname === 'nun-studio.vercel.app' || DEPLOYMENT_HOST.test(url.hostname);
  if (
    url.protocol !== 'https:' ||
    !isApprovedHost ||
    url.username ||
    url.password ||
    url.port ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('warm-images: base must be an approved NŪN HTTPS origin');
  }

  return url.origin;
}

/**
 * Warming a target named on the command line was the silent-failure path: a mistyped or
 * preview URL warmed production while the run looked like it had warmed that URL. Preview
 * deployments also sit behind Vercel authentication, so there is nothing to warm there.
 * The script warms production only and refuses an argument instead of ignoring it.
 */
export function assertNoWarmArgument(argv = process.argv) {
  if (argv[2]) {
    throw new Error('warm-images: warms the production origin only; it takes no argument');
  }
}

export function isWarmImagesEntrypoint(moduleUrl, invokedPath) {
  if (!invokedPath) return false;
  try {
    return fileURLToPath(moduleUrl) === realpathSync(resolve(invokedPath));
  } catch {
    return false;
  }
}

async function warmImages(base) {
  const pages = ['/', '/shop', '/collections', '/journal', '/studio', '/shop/giza-vase', '/shop/zaghloul-lamp', '/shop/lotus-mirror', '/shop/bahr-bowl'];
  const urls = new Set();
  for (const page of pages) {
    const response = await fetch(base + page, { redirect: 'error' });
    const html = await response.text();
    for (const match of html.matchAll(/\/__resux\/image\?[^"'\s]+/g)) {
      urls.add(match[0].replace(/&amp;/g, '&'));
    }
  }

  const list = [...urls];
  let ok = 0;
  let bytes = 0;
  const started = Date.now();
  const queue = [...list];
  async function worker() {
    while (queue.length) {
      const url = queue.shift();
      const response = await fetch(base + url, { redirect: 'error' });
      if (response.ok) {
        ok += 1;
        bytes += (await response.arrayBuffer()).byteLength;
      } else {
        console.error('fail', response.status, url);
      }
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`warmed ${ok}/${list.length} transforms, ${Math.round(bytes / 1024)} KB, ${Date.now() - started}ms`);
}

if (isWarmImagesEntrypoint(import.meta.url, process.argv[1])) {
  assertNoWarmArgument();
  await warmImages(normalizeBase(DEFAULT_BASE));
}
