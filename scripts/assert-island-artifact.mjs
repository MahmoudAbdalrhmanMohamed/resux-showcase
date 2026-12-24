// Post-build assertion for a deploy artifact: an app with Vue islands must ship a compiled
// server bundle that actually carries a renderer for each island.
//
// Written because a Vercel build of this app answered 200 on every route with the island
// element present and empty, and nothing anywhere said so. Run after `resux build` for a
// deploy target; exits non-zero when the artifact cannot render the islands it declares.
//
// Usage: node scripts/assert-island-artifact.mjs [buildOutputDir=.vercel/output]
import { existsSync, readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';

const out = process.argv[2] || '.vercel/output';
const findings = { out, appIslands: [], functions: [], ok: true, problems: [] };

const fail = (msg) => { findings.ok = false; findings.problems.push(msg); };

const islandsDir = 'islands/vue';
findings.appIslands = existsSync(islandsDir)
  ? readdirSync(islandsDir).filter((f) => f.endsWith('.vue')).map((f) => basename(f, '.vue')).sort()
  : [];

const functionsDir = join(out, 'functions');
const fnDirs = existsSync(functionsDir)
  ? readdirSync(functionsDir, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name.endsWith('.func')).map((d) => d.name)
  : [];
if (fnDirs.length === 0) fail(`no *.func directory under ${functionsDir}`);

for (const fn of fnDirs) {
  const root = join(functionsDir, fn);
  const entry = {
    function: fn,
    bundleIndex: existsSync(join(root, '.resux/server-bundle/index.mjs')),
    chunks: [],
    missingChunks: [],
    manifestVueIslands: null,
    manifestPresent: existsSync(join(root, '.resux/manifest.json')),
  };

  const chunksDir = join(root, '.resux/server-bundle/chunks');
  entry.chunks = existsSync(chunksDir) ? readdirSync(chunksDir).filter((f) => f.endsWith('.mjs')).sort() : [];

  for (const island of findings.appIslands) {
    const has = entry.chunks.some((c) => c === `${island}.mjs` || c.startsWith(`${island}-`));
    if (!has) entry.missingChunks.push(island);
  }

  if (entry.manifestPresent) {
    try {
      const manifest = JSON.parse(readFileSync(join(root, '.resux/manifest.json'), 'utf8'));
      entry.manifestVueIslands = Array.isArray(manifest.vueIslands) ? manifest.vueIslands.length : manifest.vueIslands ?? null;
    } catch (e) {
      fail(`${fn}: manifest.json is not readable JSON (${e.message})`);
    }
  }

  if (!entry.bundleIndex) fail(`${fn}: .resux/server-bundle/index.mjs is missing`);
  if (entry.missingChunks.length) fail(`${fn}: no server-bundle chunk for island(s) ${entry.missingChunks.join(', ')}`);
  if (!entry.manifestPresent) fail(`${fn}: .resux/manifest.json is missing`);
  if (findings.appIslands.length > 0 && !(entry.manifestVueIslands > 0)) {
    fail(`${fn}: the app defines ${findings.appIslands.length} island(s) but the manifest lists ${entry.manifestVueIslands}`);
  }
  findings.functions.push(entry);
}

const text = JSON.stringify(findings, null, 2);
console.log('[assert-island-artifact] ' + text);

// Leave the findings inside the deployed output as well, so a passing build can be inspected
// from the deployment itself rather than from a log panel.
try {
  const staticDir = join(out, 'static');
  mkdirSync(staticDir, { recursive: true });
  writeFileSync(join(staticDir, '__artifact-check.json'), text + '\n');
} catch (e) {
  console.log('[assert-island-artifact] could not write the findings into static/: ' + e.message);
}

if (!findings.ok) {
  console.error('[assert-island-artifact] FAIL: ' + findings.problems.join(' | '));
  process.exit(1);
}
console.log('[assert-island-artifact] PASS');
