#!/usr/bin/env node
/* ============================================================
   Vindex Software — static site builder
   ------------------------------------------------------------
   Source of truth lives in src/:
     src/pages/**.html     English pages (with data-i18n keys)
     src/partials/*.html   shared blocks, pulled in with <!-- @include name -->
     src/i18n/nl.mjs       Dutch translations (key → HTML string)
     src/site.config.mjs   routes, organisation facts, services

   For every page this script writes:
     • the English page   →  /…/index.html
     • the Dutch page     →  /nl/…/index.html  (real, crawlable HTML)
   and injects canonical/hreflang/Open Graph tags, JSON-LD
   structured data (built from the visible content, so it always
   matches the page), plus sitemap.xml.

   Usage:  npm run build      (or: node scripts/build.mjs)
   ============================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';
import config from '../src/site.config.mjs';
import NL from '../src/i18n/nl.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const SITE = config.siteUrl.replace(/\/$/, '');
const LANGS = ['en', 'nl'];

const missing = new Set();
const sitemapEntries = [];

/* ---------- helpers ---------- */
const read = (p) => fs.readFileSync(p, 'utf8');
const outPath = (route) => path.join(ROOT, route.endsWith('/') ? route + 'index.html' : route);
const abs = (route) => SITE + route;
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function resolveIncludes(html, depth = 0) {
  if (depth > 5) throw new Error('Include depth exceeded');
  return html.replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) => {
    const file = path.join(SRC, 'partials', name + '.html');
    if (!fs.existsSync(file)) throw new Error('Missing partial: ' + name);
    return resolveIncludes(read(file), depth + 1);
  });
}

// EN route → NL route (for rewriting internal links on Dutch pages)
const routeMap = new Map();
config.pages.forEach((p) => { if (p.nl) routeMap.set(p.en, p.nl); });

function mapHref(href, toLang) {
  if (toLang !== 'nl' || !href || !href.startsWith('/') || href.startsWith('//')) return href;
  const m = href.match(/^([^?#]*)(.*)$/);
  const p = m[1] || '/';
  return routeMap.has(p) ? routeMap.get(p) + m[2] : href;
}

function t(key, enValue, lang) {
  if (lang === 'en') return enValue;
  if (NL[key] == null) { missing.add(key); return enValue; }
  return NL[key];
}

/* ---------- translation pass ---------- */
function translate(doc, lang) {
  doc.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (lang === 'nl') {
      if (NL[key] == null) missing.add(key);
      else el.innerHTML = NL[key];
    }
    el.removeAttribute('data-i18n');
  });
  doc.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.getAttribute('data-i18n-attr').split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (!attr || !key) return;
      if (lang === 'nl') {
        if (NL[key] == null) missing.add(key);
        else el.setAttribute(attr, NL[key].replace(/<[^>]+>/g, ''));
      }
    });
    el.removeAttribute('data-i18n-attr');
  });
  if (lang === 'nl') {
    doc.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', mapHref(a.getAttribute('href'), 'nl')));
  }
}

/* ---------- language switch links ---------- */
function wireLangSwitch(doc, page, lang) {
  const other = lang === 'en' ? 'nl' : 'en';
  const target = page[other] || (other === 'nl' ? '/nl/' : '/');
  doc.querySelectorAll('[data-lang-switch]').forEach((a) => {
    a.setAttribute('href', target);
    a.setAttribute('hreflang', other);
    a.setAttribute('lang', other);
    a.setAttribute('data-lang-switch', other);
  });
}

/* ---------- structured data ---------- */
function buildGraph(doc, page, lang) {
  const url = abs(page[lang]);
  const title = norm(doc.querySelector('title')?.textContent);
  const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  const o = config.org;
  const homeUrl = abs(lang === 'nl' ? '/nl/' : '/');

  const org = {
    '@type': 'Organization',
    '@id': SITE + '/#organization',
    name: o.name,
    alternateName: o.alternateName,
    url: SITE + '/',
    logo: { '@type': 'ImageObject', url: SITE + '/assets/logo.png', width: 94, height: 120 },
    image: SITE + '/assets/og-image.png',
    email: o.email,
    description: o.description[lang],
    slogan: o.slogan[lang],
    areaServed: { '@type': 'Country', name: 'Netherlands' },
    knowsLanguage: ['nl', 'en'],
    knowsAbout: o.knowsAbout,
    sameAs: o.sameAs,
    contactPoint: [{
      '@type': 'ContactPoint',
      email: o.email,
      contactType: 'sales',
      areaServed: 'NL',
      availableLanguage: ['Dutch', 'English']
    }],
    employee: o.team.map((m) => ({ '@type': 'Person', name: m.name, jobTitle: m.role[lang] })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: lang === 'nl' ? 'Diensten' : 'Services',
      itemListElement: config.pages.filter((p) => p.service).map((p) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: p.name[lang], url: abs(p[lang]) }
      }))
    }
  };
  if (o.telephone) { org.telephone = o.telephone; org.contactPoint[0].telephone = o.telephone; }
  if (o.address) org.address = { '@type': 'PostalAddress', ...o.address };
  if (o.vatID) org.vatID = o.vatID;
  if (o.kvk) org.identifier = { '@type': 'PropertyValue', propertyID: 'KvK', value: o.kvk };
  if (o.foundingDate) org.foundingDate = o.foundingDate;

  const website = {
    '@type': 'WebSite',
    '@id': SITE + '/#website',
    url: SITE + '/',
    name: o.name,
    publisher: { '@id': SITE + '/#organization' },
    inLanguage: ['en', 'nl']
  };

  const webpage = {
    '@type': page.id === 'home' ? ['WebPage', 'AboutPage'] : 'WebPage',
    '@id': url + '#webpage',
    url,
    name: title,
    description: desc,
    inLanguage: lang,
    isPartOf: { '@id': SITE + '/#website' },
    about: { '@id': SITE + '/#organization' },
    primaryImageOfPage: { '@type': 'ImageObject', url: SITE + '/assets/og-image.png' }
  };

  const graph = [org, website, webpage];

  if (page.id !== 'home') {
    const items = [{ name: lang === 'nl' ? 'Home' : 'Home', item: homeUrl }];
    if (page.service) items.push({ name: lang === 'nl' ? 'Diensten' : 'Services', item: homeUrl + '#services' });
    items.push({ name: page.name[lang], item: url });
    const crumbs = {
      '@type': 'BreadcrumbList',
      '@id': url + '#breadcrumb',
      itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.item }))
    };
    webpage.breadcrumb = { '@id': crumbs['@id'] };
    graph.push(crumbs);
  }

  if (page.service) {
    graph.push({
      '@type': 'Service',
      '@id': url + '#service',
      name: page.name[lang],
      serviceType: page.service.type[lang],
      description: desc,
      url,
      provider: { '@id': SITE + '/#organization' },
      areaServed: { '@type': 'Country', name: 'Netherlands' },
      audience: { '@type': 'BusinessAudience', audienceType: lang === 'nl' ? 'Mkb, lokale en groeiende bedrijven' : 'Small and medium-sized, local and growing businesses' },
      availableChannel: { '@type': 'ServiceChannel', serviceUrl: url + '#contact', availableLanguage: ['Dutch', 'English'] }
    });
  }

  // FAQ straight from the visible accordion → always in sync with the page
  const faqs = [...doc.querySelectorAll('.faq-item')].map((d) => ({
    q: norm(d.querySelector('summary .faq-q')?.textContent),
    a: norm(d.querySelector('.faq-body')?.textContent)
  })).filter((f) => f.q && f.a);
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': url + '#faq',
      isPartOf: { '@id': url + '#webpage' },
      inLanguage: lang,
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    });
  }

  // Case studies (home page) as CreativeWork items
  const works = [...doc.querySelectorAll('[data-case]')].map((el) => ({
    '@type': 'CreativeWork',
    name: norm(el.querySelector('h3')?.textContent),
    description: norm(el.querySelector('.work-desc')?.textContent),
    creator: { '@id': SITE + '/#organization' },
    about: norm(el.querySelector('.work-type')?.textContent),
    ...(el.getAttribute('data-case-url') ? { url: el.getAttribute('data-case-url') } : {})
  }));
  if (works.length) {
    graph.push({
      '@type': 'ItemList',
      '@id': url + '#work',
      name: lang === 'nl' ? 'Geselecteerde projecten' : 'Selected projects',
      itemListElement: works.map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: w }))
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ---------- <head> SEO block ---------- */
function injectHead(doc, page, lang) {
  const head = doc.querySelector('head');
  const html = doc.documentElement;
  const url = abs(page[lang]);
  const title = norm(doc.querySelector('title')?.textContent);
  const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  html.setAttribute('lang', lang);
  if (lang === 'en' && page.nl) html.setAttribute('data-alt-nl', page.nl);

  const tags = [];
  const v = config.verification || {};
  if (v.google) tags.push(`<meta name="google-site-verification" content="${esc(v.google)}" />`);
  if (v.bing) tags.push(`<meta name="msvalidate.01" content="${esc(v.bing)}" />`);
  if (page.noindex) {
    const r = head.querySelector('meta[name="robots"]');
    if (r) r.setAttribute('content', 'noindex, follow');
  } else {
    tags.push(`<link rel="canonical" href="${url}" />`);
    if (page.nl) {
      tags.push(`<link rel="alternate" hreflang="en" href="${abs(page.en)}" />`);
      tags.push(`<link rel="alternate" hreflang="nl" href="${abs(page.nl)}" />`);
      tags.push(`<link rel="alternate" hreflang="x-default" href="${abs(page.en)}" />`);
    }
  }
  const ogImg = SITE + '/assets/og-image.png';
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(config.org.name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${lang === 'nl' ? 'nl_NL' : 'en_US'}" />`,
    `<meta property="og:locale:alternate" content="${lang === 'nl' ? 'en_US' : 'nl_NL'}" />`,
    `<meta property="og:image" content="${ogImg}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(config.org.ogAlt[lang])}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${ogImg}" />`
  );
  if (!page.noindex) {
    const json = JSON.stringify(buildGraph(doc, page, lang), null, 2).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json">\n${json}\n  </script>`);
  }
  head.insertAdjacentHTML('beforeend', '\n  <!-- SEO: generated by scripts/build.mjs -->\n  ' + tags.join('\n  ') + '\n');

  // Runtime strings for JS (form messages etc.) on Dutch pages
  if (lang === 'nl') {
    const js = Object.fromEntries(Object.entries(NL).filter(([k]) => k.startsWith('js.')));
    const main = doc.querySelector('script[src*="main.js"]');
    const s = `<script>window.VX_I18N=${JSON.stringify(js).replace(/</g, '\\u003c')};</script>\n  `;
    if (main) main.insertAdjacentHTML('beforebegin', s);
  }
}

/* ---------- build one page in one language ---------- */
function buildPage(page, lang) {
  const raw = resolveIncludes(read(path.join(SRC, 'pages', page.src)));
  const { document } = parseHTML(raw);
  translate(document, lang);
  wireLangSwitch(document, page, lang);
  document.querySelectorAll('[data-page-only]').forEach((el) => {
    if (!el.getAttribute('data-page-only').split(/\s+/).includes(page.id)) el.remove();
    else el.removeAttribute('data-page-only');
  });
  document.querySelectorAll('[data-page-hide]').forEach((el) => {
    if (el.getAttribute('data-page-hide').split(/\s+/).includes(page.id)) el.remove();
    else el.removeAttribute('data-page-hide');
  });
  // Pages without their own contact section send "#contact" links to the home page form
  if (!document.getElementById('contact')) {
    document.querySelectorAll('a[href="#contact"]').forEach((a) => a.setAttribute('href', lang === 'nl' ? '/nl/#contact' : '/#contact'));
  }
  injectHead(document, page, lang);

  // Drop authoring-only comments (e.g. the commented-out testimonials template)
  const walker = document.createTreeWalker(document.documentElement, 128 /* SHOW_COMMENT */);
  const drop = [];
  while (walker.nextNode()) if (/data-i18n|@include/.test(walker.currentNode.data)) drop.push(walker.currentNode);
  drop.forEach((c) => c.remove());

  let out = document.toString();
  if (!/^<!DOCTYPE/i.test(out)) out = '<!DOCTYPE html>\n' + out;
  out = out.replace(/^<!DOCTYPE html>(?!\n)/i, '<!DOCTYPE html>\n') + (out.endsWith('\n') ? '' : '\n');

  const file = outPath(page[lang]);
  const prev = fs.existsSync(file) ? read(file) : null;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (prev !== out) fs.writeFileSync(file, out);
  return { file, changed: prev !== out };
}

/* ---------- sitemap (keeps lastmod stable for unchanged pages) ---------- */
function pageImages(file) {
  const { document } = parseHTML(read(file));
  return [...document.querySelectorAll('main img[src^="/assets/"]')].map((img) => ({
    loc: SITE + img.getAttribute('src'),
    title: img.getAttribute('alt') || ''
  }));
}

function previousLastmods() {
  const f = path.join(ROOT, 'sitemap.xml');
  const map = new Map();
  if (!fs.existsSync(f)) return map;
  const xml = read(f);
  for (const m of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)) map.set(m[1], m[2]);
  return map;
}

function writeSitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const prev = previousLastmods();
  const body = sitemapEntries.map(({ page, lang, changed, images = [] }) => {
    const loc = abs(page[lang]);
    const lastmod = changed || !prev.has(loc) ? today : prev.get(loc);
    const alts = page.nl ? [
      `    <xhtml:link rel="alternate" hreflang="en" href="${abs(page.en)}" />`,
      `    <xhtml:link rel="alternate" hreflang="nl" href="${abs(page.nl)}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(page.en)}" />`
    ].join('\n') + '\n' : '';
    const imgs = images.map((im) => `    <image:image>\n      <image:loc>${im.loc}</image:loc>\n    </image:image>\n`).join('');
    return `  <url>\n    <loc>${loc}</loc>\n${alts}${imgs}    <lastmod>${lastmod}</lastmod>\n    <priority>${page.priority ?? 0.5}</priority>\n  </url>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
}

/* ---------- run ---------- */
let changedCount = 0;
for (const page of config.pages) {
  for (const lang of LANGS) {
    if (!page[lang]) continue;
    const { file, changed } = buildPage(page, lang);
    if (changed) changedCount++;
    if (!page.noindex) sitemapEntries.push({ page, lang, changed, images: pageImages(file) });
    console.log(`${changed ? '✎' : '·'} ${path.relative(ROOT, file)}`);
  }
}
writeSitemap();
console.log(`\nBuilt ${sitemapEntries.length} indexable pages (${changedCount} changed) + sitemap.xml`);
if (missing.size) {
  console.warn(`\n⚠  ${missing.size} Dutch translation key(s) missing in src/i18n/nl.mjs (English used instead):`);
  [...missing].sort().forEach((k) => console.warn('   - ' + k));
  process.exitCode = 1;
}
