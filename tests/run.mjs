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
import { randomBytes, randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const port = Number(process.env.PORT || 3999);
const external = process.env.BASE_URL;
const base = external || `http://127.0.0.1:${port}`;
const serverEntry = '.output/server/index.mjs';
// Fixed PATH for the child processes this script starts.
const SAFE_PATH = '/usr/local/bin:/usr/bin:/bin';
// The build signs the Halal report and the server verifies it at start, so both need the same
// secret. Without one the build signs with an ephemeral key that dies with it and the server
// refuses its own artifact. A throwaway secret per run keeps that path honest and the guard on.
const halalSecret = process.env.RESUX_HALAL_REPORT_SIGNING_SECRET || randomBytes(32).toString('hex');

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
    const build = spawnSync('npm', ['run', 'build:node'], { stdio: 'inherit', env: { PATH: SAFE_PATH, RESUX_HALAL_REPORT_SIGNING_SECRET: halalSecret } }); // NOSONAR: fixed command, fixed PATH, no user input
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
    env: { PORT: String(port), NITRO_PORT: String(port), BUILD_ID: buildId, RESUX_HALAL_REPORT_SIGNING_SECRET: halalSecret }
  });
  let exited = null;
  server.on('exit', (code, signal) => { exited = { code, signal }; });

  const attempts = 240;
  let ready = false;
  for (let i = 0; i < attempts && !ready; i += 1) {
    if (exited) {
      console.error(`[test] server exited before it was ready (code ${exited.code}, signal ${exited.signal})`);
      process.exit(1);
    }
    const status = await statusOf(base);
    if (status && status.buildId === buildId) ready = true;
    else if (status && status.buildId !== buildId) {
      console.error('[test] the server answering /api/status is not the one this run started');
      process.exit(1);
    } else {
      await sleep(250);
    }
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
  env: { BASE_URL: base, PORT: String(port) }
});
const code = await new Promise((resolve) => flow.on('exit', resolve));
stop();
process.exit(code ?? 1);
