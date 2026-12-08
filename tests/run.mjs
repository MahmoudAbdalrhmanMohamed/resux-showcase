// Runs the real flow suite against a build of this repo.
// Used by `npm test` locally and by CI. Everything is configurable by env:
//   PORT         port to serve on (default 3999)
//   BASE_URL     test an already running server instead of starting one
//   CHROME_PATH  browser binary for the suite
//   SKIP_BUILD=1 reuse an existing .output (local iteration only; CI never sets it)
//
// Two false greens are closed here. The build always runs unless explicitly skipped,
// so a local run cannot pass against a stale .output. And the server that answers is
// proven to be the child this script spawned: it is handed a random BUILD_ID that it
// returns from /api/status, so another process already sitting on PORT cannot stand in.
import { spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const port = Number(process.env.PORT || 3999);
const external = process.env.BASE_URL;
const base = external || `http://127.0.0.1:${port}`;
const serverEntry = '.output/server/index.mjs';

async function statusOf(url) {
  try {
    const res = await fetch(url + '/api/status', { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

let server;
let buildId;

if (!external) {
  if (process.env.SKIP_BUILD === '1') {
    console.log('[test] SKIP_BUILD=1, reusing .output');
  } else {
    console.log('[test] building with NITRO_PRESET=node-server');
    const build = spawnSync('npm', ['run', 'build'], {
      stdio: 'inherit',
      env: { ...process.env, NITRO_PRESET: 'node-server' }
    });
    if (build.status !== 0) {
      console.error('[test] build failed');
      process.exit(build.status || 1);
    }
  }

  const squatter = await statusOf(base);
  if (squatter) {
    console.error(`[test] something is already serving ${base}; refusing to test it. Stop that process or set PORT.`);
    process.exit(1);
  }

  buildId = randomUUID();
  server = spawn(process.execPath, [serverEntry], {
    stdio: 'inherit',
    env: { ...process.env, PORT: String(port), NITRO_PORT: String(port), BUILD_ID: buildId }
  });
  let exited = null;
  server.on('exit', (code, signal) => { exited = { code, signal }; });

  const deadline = Date.now() + 60000;
  let ready = false;
  while (Date.now() < deadline) {
    if (exited) {
      console.error(`[test] server exited before it was ready (code ${exited.code}, signal ${exited.signal})`);
      process.exit(1);
    }
    const status = await statusOf(base);
    if (status && status.buildId === buildId) { ready = true; break; }
    if (status && status.buildId !== buildId) {
      console.error('[test] the server answering /api/status is not the one this run started');
      process.exit(1);
    }
    await sleep(250);
  }
  if (!ready) {
    console.error(`[test] server did not answer /api/status with build ${buildId} on ${base}`);
    server.kill('SIGTERM');
    process.exit(1);
  }
}

const stop = () => {
  if (server && !server.killed) server.kill('SIGTERM');
};
process.on('SIGINT', () => { stop(); process.exit(130); });
process.on('SIGTERM', () => { stop(); process.exit(143); });

const flow = spawn(process.execPath, ['tests/flow.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, BASE_URL: base, PORT: String(port) }
});
const code = await new Promise((resolve) => flow.on('exit', resolve));
stop();
process.exit(code ?? 1);
