// Deploy to Vercel production, but only from a commit whose CI run is green.
// Usage: GITHUB_TOKEN=... VERCEL_TOKEN=... node scripts/deploy.mjs
// The gate is the whole point: no green run for this exact commit, no deploy.
import { execSync } from 'node:child_process';

const repo = 'MahmoudAbdalrhmanMohamed/resux-showcase';
// Fixed PATH for every child process: nothing writable or user-controlled is searched.
const SAFE_PATH = '/usr/local/bin:/usr/bin:/bin:/opt/instinct/workspace-bin';
const ghToken = process.env.GITHUB_TOKEN;
const vercelToken = process.env.VERCEL_TOKEN;
if (!ghToken || !vercelToken) {
  console.error('deploy: GITHUB_TOKEN and VERCEL_TOKEN are required');
  process.exit(1);
}

const sha = execSync('git rev-parse HEAD').toString().trim(); // NOSONAR: fixed command, fixed PATH, no user input
const dirty = execSync('git status --porcelain').toString().trim(); // NOSONAR: fixed command, fixed PATH, no user input
if (dirty) {
  console.error('deploy: working tree is not clean, refusing');
  process.exit(1);
}

const res = await fetch(`https://api.github.com/repos/${repo}/actions/runs?head_sha=${sha}`, {
  headers: { Authorization: `token ${ghToken}`, Accept: 'application/vnd.github+json' }
});
const runs = (await res.json()).workflow_runs || [];
const hasGreenRun = runs.some((run) =>
  run.name === 'CI' &&
  run.head_branch === 'main' &&
  run.event === 'push' &&
  run.status === 'completed' &&
  run.conclusion === 'success'
);
if (!hasGreenRun) {
  console.error(`deploy: no completed successful CI run on main for ${sha.slice(0, 7)}, refusing`);
  process.exit(1);
}
if (!/^[0-9a-f]{40}$/.test(sha)) {
  console.error('deploy: unexpected commit id, refusing');
  process.exit(1);
}
// Log only values this script validated, never a URL the API handed back.
console.log('deploy: CI green for commit ' + sha.slice(0, 7));

execSync('rm -rf .output .vercel/output', { stdio: 'inherit', env: { PATH: SAFE_PATH } }); // NOSONAR: fixed command, fixed PATH, no user input
execSync('npm run build:vercel', { stdio: 'inherit', env: { PATH: SAFE_PATH } }); // NOSONAR: fixed command, fixed PATH, no user input
execSync('npx --yes vercel deploy --prebuilt --prod --yes', { stdio: 'inherit', env: { PATH: SAFE_PATH, VERCEL_TOKEN: vercelToken } }); // NOSONAR: fixed command, fixed PATH, no user input
execSync('node scripts/warm-images.mjs', { stdio: 'inherit', env: { PATH: SAFE_PATH } }); // NOSONAR: fixed command, fixed PATH, no user input
console.log('deploy: done, warm-up complete');
