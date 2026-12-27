#!/usr/bin/env node
/**
 * Cloudflare Pages (Git) already uploads the build output directory.
 * Running `wrangler pages deploy` inside that build often fails with
 * Authentication error [10000] because the build token is not scoped for Pages API.
 */
const onPagesBuild =
  process.env.CF_PAGES === '1' ||
  process.env.CF_PAGES === 'true' ||
  Boolean(process.env.CF_PAGES_BRANCH);

if (onPagesBuild) {
  console.log(
    'Cloudflare Pages Git build: skip wrangler pages deploy. Platform will publish the output directory (/).'
  );
  console.log('Remove Deploy command in dashboard if you prefer an empty step.');
  process.exit(0);
}

const { spawnSync } = require('child_process');
const project = process.env.CF_PAGES_PROJECT_NAME || 'ayat-profetik';
const result = spawnSync(
  'npx',
  ['wrangler@4', 'pages', 'deploy', '.', '--project-name', project, '--commit-dirty=true'],
  { stdio: 'inherit', shell: true }
);
process.exit(result.status === null ? 1 : result.status);