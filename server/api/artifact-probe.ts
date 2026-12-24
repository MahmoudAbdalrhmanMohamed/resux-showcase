import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Temporary diagnostic for the island deploy investigation. Reports what the deployed
// function can actually see, so the question "is the compiled SSR bundle in the function"
// is answered from inside the function rather than from a build log.
export default defineEventHandler(async () => {
  const cwd = process.cwd();
  const resuxDir = join(cwd, '.resux');
  const bundleIndex = join(resuxDir, 'server-bundle', 'index.mjs');
  const chunksDir = join(resuxDir, 'server-bundle', 'chunks');
  const out: Record<string, unknown> = {
    cwd,
    cwdListing: (() => { try { return readdirSync(cwd).slice(0, 40); } catch (e) { return String(e); } })(),
    resuxExists: existsSync(resuxDir),
    resuxListing: (() => { try { return readdirSync(resuxDir); } catch (e) { return String(e); } })(),
    bundleIndexExists: existsSync(bundleIndex),
    chunks: (() => { try { return readdirSync(chunksDir); } catch (e) { return String(e); } })(),
  };
  try {
    const mod: any = await import(bundleIndex);
    const manifest = mod.manifest ?? mod.default ?? mod;
    const islands = manifest?.islands ?? manifest?.vueIslands ?? null;
    out.bundleImported = true;
    out.islandKeys = islands ? Object.keys(islands) : null;
  } catch (e: any) {
    out.bundleImported = false;
    out.bundleImportError = String(e?.message ?? e);
  }
  return out;
});
