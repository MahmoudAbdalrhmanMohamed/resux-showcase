import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

// Temporary diagnostic (preview only): ask the runtime's own manifest resolution what it
// picks and whether the island renderer map it hands the renderer actually holds a function
// for CheckoutForm. Answers "different manifest" vs "renderer present but unused".
export default defineEventHandler(async () => {
  const cwd = process.cwd();
  const outDir = join(cwd, '.resux');
  const out: Record<string, unknown> = { cwd, outDir };
  try {
    const req = createRequire(import.meta.url);
    const nodeEntry = req.resolve('resuxjs/node');
    const runtimePath = join(dirname(nodeEntry), 'server/runtime.js');
    out.runtimePath = runtimePath;
    const mod: any = await import(pathToFileURL(runtimePath).href);
    out.hasImportManifest = typeof mod.importManifest;
    const manifest: any = await mod.importManifest(outDir, false);
    out.manifestKeys = Object.keys(manifest ?? {}).slice(0, 40);
    out.features = manifest?.features ?? null;
    const renderers = manifest?.vueIslandRenderers;
    out.rendererKeys = renderers ? Object.keys(renderers) : null;
    out.checkoutRendererType = typeof renderers?.['CheckoutForm'];
    if (typeof renderers?.['CheckoutForm'] === 'function') {
      try {
        const html = await renderers['CheckoutForm']({ cities: ['Cairo'], items: [{ name: 'x', qty: 1, total: 1 }], subtotal: 1, delivery: 0, freeFrom: 0 });
        out.renderOk = true;
        out.renderHtml = String(html).slice(0, 160);
      } catch (e: any) {
        out.renderOk = false;
        out.renderError = String(e?.message ?? e);
        out.renderStack = String(e?.stack ?? '').split('\n').slice(0, 5);
      }
    }
  } catch (e: any) {
    out.error = String(e?.message ?? e);
    out.stack = String(e?.stack ?? '').split('\n').slice(0, 5);
  }
  return out;
});
