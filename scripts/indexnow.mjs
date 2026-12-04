#!/usr/bin/env node
/* Ping IndexNow (Bing, Yandex, Seznam, Naver …) about pages that changed.
   Bing's index also feeds ChatGPT search and Copilot.

   Runs automatically after every Cloudflare deploy (deploy command:
   `npx wrangler deploy && node scripts/indexnow.mjs`). Uses only Node built-ins,
   so it needs no `npm install`.

     node scripts/indexnow.mjs          pages changed in the last commit
     node scripts/indexnow.mjs --all    every page in sitemap.xml (e.g. once after launch)

   It never fails the deploy: problems are printed as warnings and it exits 0. */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://vindexsoft.com';
const warn = (msg) => { console.warn(`IndexNow: ${msg}`); process.exit(0); };

const keyFile = fs.readdirSync(ROOT).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) warn('no key file (32 hex chars + .txt) in the site root — skipped.');
const key = keyFile.replace('.txt', '');

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const entries = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)]
  .map((m) => ({ loc: m[1], lastmod: m[2] }));
const allUrls = entries.map((e) => e.loc);

// Generated file → public URL (index.html → /, nl/diensten/x/index.html → /nl/diensten/x/)
const fileToUrl = (f) => SITE + '/' + f.replace(/(^|\/)index\.html$/, '$1');

function changedUrls() {
  try {
    // First parent of HEAD, so a merge commit compares against what main had before it
    const out = execSync('git diff --name-only HEAD^1 HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    const urls = out.split('\n').filter((f) => f.endsWith('.html')).map(fileToUrl);
    return { how: 'last commit', urls: urls.filter((u) => allUrls.includes(u)) };
  } catch {
    // Shallow clone without history: fall back to pages whose lastmod is from the last 3 days
    const cutoff = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10);
    return { how: 'sitemap lastmod (no git history)', urls: entries.filter((e) => e.lastmod >= cutoff).map((e) => e.loc) };
  }
}

const { how, urls: urlList } = process.argv.includes('--all') ? { how: '--all', urls: allUrls } : changedUrls();
if (!urlList.length) warn(`no page changed (${how}) — nothing to ping.`);

let res;
try {
  res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'vindexsoft.com', key, keyLocation: `${SITE}/${keyFile}`, urlList })
  });
} catch (e) {
  warn(`could not reach api.indexnow.org (${e.cause?.code || e.message}) — skipped.`);
}
// 200/202 = accepted. 403 = key file not reachable on the live site yet. 422 = URL/host mismatch.
console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URL(s) (${how})`);
urlList.forEach((u) => console.log('  ' + u));
if (res.status >= 300) console.warn(await res.text());
