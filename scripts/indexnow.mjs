#!/usr/bin/env node
/* Ping IndexNow (Bing, Yandex, Seznam, Naver …) with every URL in sitemap.xml.
   Bing's index also feeds ChatGPT search and Copilot, so run this after each deploy:
     npm run indexnow
   The key file (<key>.txt in the site root) must be live on vindexsoft.com first. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keyFile = fs.readdirSync(ROOT).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) { console.error('No IndexNow key file (32 hex chars + .txt) found in the site root.'); process.exit(1); }
const key = keyFile.replace('.txt', '');
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

let res;
try {
  res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'vindexsoft.com', key, keyLocation: `https://vindexsoft.com/${keyFile}`, urlList })
  });
} catch (e) {
  console.error(`IndexNow: could not reach api.indexnow.org (${e.cause?.code || e.message}). Check your internet connection and try again.`);
  process.exit(1);
}
// 200 = accepted, 202 = accepted (key check pending). 403 = key file not reachable on the live site yet.
console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URLs`);
if (res.status >= 300) console.log(await res.text());
