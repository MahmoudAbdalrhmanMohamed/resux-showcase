// Deploy to Vercel production, but only from a commit whose CI run is green.
// Usage: GITHUB_TOKEN=... VERCEL_TOKEN=... node scripts/deploy.mjs
// The gate is the whole point: no green run for this exact commit, no deploy.
import { execSync } from 'node:child_process';

const repo = 'MahmoudAbdalrhmanMohamed/resux-showcase';
const ghToken = process.env.GITHUB_TOKEN;
const vercelToken = process.env.VERCEL_TOKEN;
if (!ghToken || !vercelToken) {
  console.error('deploy: GITHUB_TOKEN and VERCEL_TOKEN are required');
  process.exit(1);
}

const sha = execSync('git rev-parse HEAD').toString().trim();
const dirty = execSync('git status --porcelain').toString().trim();
if (dirty) {
  console.error('deploy: working tree is not clean, refusing');
  process.exit(1);
}

const res = await fetch(`https://api.github.com/repos/${repo}/actions/runs?head_sha=${sha}`, {
  headers: { Authorization: `token ${ghToken}`, Accept: 'application/vnd.github+json' }
});
const runs = (await res.json()).workflow_runs || [];
const green = runs.find((run) =>
  run.name === 'CI' &&
  run.head_branch === 'main' &&
  run.event === 'push' &&
  run.status === 'completed' &&
  run.conclusion === 'success'
);
if (!green) {
  console.error(`deploy: no completed successful CI run on main for ${sha.slice(0, 7)}, refusing`);
  process.exit(1);
}
const runUrl = /^https:\/\/[A-Za-z0-9._\/-]+$/.test(green.html_url) ? green.html_url : '(run url withheld)';
console.log(`deploy: CI green for ${sha.slice(0, 7)} (${runUrl})`);

execSync('rm -rf .output .vercel/output', { stdio: 'inherit' });
execSync('npm run build:vercel', { stdio: 'inherit' });
execSync('vercel deploy --prebuilt --prod --yes', { stdio: 'inherit', env: { VERCEL_TOKEN: vercelToken } });
execSync('node scripts/warm-images.mjs', { stdio: 'inherit' });
console.log('deploy: done, warm-up complete');
