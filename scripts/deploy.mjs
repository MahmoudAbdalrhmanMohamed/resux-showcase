// Deploy to Vercel production, but only from a commit whose CI run is green.
// Usage: GITHUB_TOKEN=... VERCEL_TOKEN=... node scripts/deploy.mjs
//
// The gate is the point: no completed successful CI run on main for this exact
// commit, no deploy. The install is clean (npm ci, not whatever node_modules has
// drifted into), the vercel CLI is the pinned devDependency rather than whatever
// npx would download at deploy time, and the linked project is checked by name.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = 'MahmoudAbdalrhmanMohamed/resux-showcase';
const projectName = 'nun-studio';

const ghToken = process.env.GITHUB_TOKEN;
const vercelToken = process.env.VERCEL_TOKEN;
if (!ghToken || !vercelToken) {
  console.error('deploy: GITHUB_TOKEN and VERCEL_TOKEN are required');
  process.exit(1);
}

// Absolute binaries: nothing here is resolved through PATH.
const NPM = '/usr/bin/npm';
const NODE = '/usr/bin/node';
const GIT = '/usr/bin/git';
const vercelBin = resolve(root, 'node_modules/.bin/vercel');

const run = (file, args) => execFileSync(file, args, { stdio: 'inherit', cwd: root });

const sha = execFileSync(GIT, ['rev-parse', 'HEAD'], { cwd: root }).toString().trim();
if (!/^[0-9a-f]{40}$/.test(sha)) {
  console.error('deploy: unexpected commit id, refusing');
  process.exit(1);
}
const dirty = execFileSync(GIT, ['status', '--porcelain'], { cwd: root }).toString().trim();
if (dirty) {
  console.error('deploy: working tree is not clean, refusing');
  process.exit(1);
}

const linkFile = resolve(root, '.vercel/project.json');
if (!existsSync(linkFile)) {
  console.error('deploy: .vercel/project.json is missing, refusing');
  process.exit(1);
}
const linked = JSON.parse(readFileSync(linkFile, 'utf8'));
if (linked.projectName !== projectName) {
  console.error(`deploy: linked project is ${linked.projectName}, expected ${projectName}, refusing`);
  process.exit(1);
}

const res = await fetch(`https://api.github.com/repos/${repo}/actions/runs?head_sha=${sha}`, {
  headers: { Authorization: `token ${ghToken}`, Accept: 'application/vnd.github+json' }
});
const runs = (await res.json()).workflow_runs || [];
const hasGreenRun = runs.some((run_) =>
  run_.name === 'CI' &&
  run_.head_branch === 'main' &&
  run_.event === 'push' &&
  run_.status === 'completed' &&
  run_.conclusion === 'success'
);
if (!hasGreenRun) {
  console.error(`deploy: no completed successful CI run on main for ${sha.slice(0, 7)}, refusing`);
  process.exit(1);
}
console.log('deploy: CI green for commit ' + sha.slice(0, 7));

console.log('deploy: clean install');
run(NPM, ['ci', '--ignore-scripts']);
run(NPM, ['run', 'prepare']);

run(NODE, ['-e', "require('node:fs').rmSync('.output',{recursive:true,force:true});require('node:fs').rmSync('.vercel/output',{recursive:true,force:true})"]);
run(NPM, ['run', 'build:vercel']);

if (!existsSync(vercelBin)) {
  console.error('deploy: the pinned vercel CLI is missing after install, refusing');
  process.exit(1);
}
// The pinned CLI offers no way to read the token from the environment or stdin:
// `vercel deploy --help` lists only -t/--token, and `vercel login` would write a
// credentials file to disk. So the flag is the only path that keeps nothing at rest;
// it is visible to `ps` for the length of the deploy on this machine only.
try {
  run(vercelBin, ['deploy', '--prebuilt', '--prod', '--yes', '--token', vercelToken]);
} catch (error) {
  // The thrown message carries the command line, so the token is stripped before
  // anything is printed: it must never reach a log or an error report.
  const message = String((error && error.message) || error).split(vercelToken).join('***');
  console.error('deploy: vercel deploy failed\n' + message);
  process.exit(1);
}

run(NODE, ['scripts/warm-images.mjs']);
console.log('deploy: done, warm-up complete');
