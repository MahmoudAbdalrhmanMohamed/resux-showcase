// Runs the real flow suite against a freshly built server.
// Used by `npm test` locally and by CI. Everything is configurable by env:
//   PORT       port to serve on (default 3999)
//   BASE_URL   skip starting a server and test an already running one
//   CHROME_PATH  browser binary for the suite
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const port = Number(process.env.PORT || 3999);
const external = process.env.BASE_URL;
const base = external || `http://127.0.0.1:${port}`;
const serverEntry = '.output/server/index.mjs';

if (!external) {
  if (!existsSync(serverEntry)) {
    console.log(`[test] ${serverEntry} missing, building with NITRO_PRESET=node-server`);
    const build = spawnSync('npm', ['run', 'build'], {
      stdio: 'inherit',
      env: { ...process.env, NITRO_PRESET: 'node-server' }
    });
    if (build.status !== 0) {
      console.error('[test] build failed');
      process.exit(build.status || 1);
    }
  }
}

let server;
async function waitForServer(timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(base + '/api/status');
      if (res.ok) return true;
    } catch {}
    await sleep(250);
  }
  return false;
}

if (!external) {
  server = spawn(process.execPath, [serverEntry], {
    stdio: 'inherit',
    env: { ...process.env, PORT: String(port), NITRO_PORT: String(port) }
  });
  server.on('exit', (code) => {
    if (code && code !== 0) console.error(`[test] server exited with ${code}`);
  });
}

const stop = () => {
  if (server && !server.killed) server.kill('SIGTERM');
};
process.on('SIGINT', () => { stop(); process.exit(130); });
process.on('SIGTERM', () => { stop(); process.exit(143); });

const up = await waitForServer();
if (!up) {
  console.error(`[test] server did not answer /api/status on ${base}`);
  stop();
  process.exit(1);
}

const flow = spawn(process.execPath, ['tests/flow.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, BASE_URL: base, PORT: String(port) }
});
const code = await new Promise((resolve) => flow.on('exit', resolve));
stop();
process.exit(code ?? 1);
