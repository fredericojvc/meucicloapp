import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { XMLValidator } = require('fast-xml-parser');

const PUBLIC_DIR = 'public';
const BASE_URL = 'https://meuciclo.app.br';

function walkHtml(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out = out.concat(walkHtml(full));
    } else if (entry.name.endsWith('.html')) {
      out.push(full.replace(/\\/g, '/'));
    }
  }
  return out.sort();
}

const firebaseJson = JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
const rewriteMap = new Map(
  (firebaseJson.hosting.rewrites || [])
    .filter(r => r.source && r.destination)
    .map(r => [r.source, r.destination])
);

const allHtmlFiles = walkHtml(PUBLIC_DIR);
const errors = [];
const warnings = [];

const titles = new Map();
const h1s = new Map();
const canonicals = new Map();
const indexableUrls = new Set();
const noindexUrls = new Set();
const unversionedAssets = [];

const FORBIDDEN_REVIEWS = [
  /Lucas M\./i,
  /Renata V\./i,
  /Gabriel F\./i,
  /plantão no hospital/i,
  /AggregateRating/i
];

const FORBIDDEN_PRICES = [
  /\b7[.,]90\b/,
  /\b10[.,]90\b/,
  /\b14[.,]99\b/,
  /\b29[.,]70\b/,
  /\b53[.,]40\b/,
  /\b94[.,]80\b/,
  /\b94[.,]99\b/,
  /\b297[.,]00\b/,
  /\b356[.,]40\b/,
  /Black Friday/i,
  /\b31\/12\b/
];

const BANNED_COPY = /engenharia da sua|sem truncamento|central unificada|auditar|não fabrica|simula taxas|alta performance|Isso fica no site|anti-ansiedade|hiperfoco|blindagem mental|cansaço mental|Sons Neurais|intervalos ideais|ápice da retenção|toda a sua aprovação|em tempo real|em 1 clique|Salvar rotina|Ideal 22h|Local-First|SQLite|Room|v5\.0|seu filho|Trilha|Ofensiva|Moedas/gi;

function stripHtml(s) {
  return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function resolveInternalPath(rawHref) {
  const clean = rawHref.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync('public/index.html');
  if (clean.startsWith('/__/')) return true; // Firebase Hosting reserved path
  if (rewriteMap.has(clean)) {
    const dest = path.join(PUBLIC_DIR, rewriteMap.get(clean).replace(/^\//, ''));
    return fs.existsSync(dest);
  }
  const rel = clean.replace(/^\//, '').replace(/\/$/, '');
  const candidates = [
    path.join(PUBLIC_DIR, rel),
    path.join(PUBLIC_DIR, `${rel}.html`),
    path.join(PUBLIC_DIR, rel, 'index.html')
  ];
  return candidates.some(c => fs.existsSync(c));
}

function fileToCleanUrl(filePath) {
  const rel = filePath.replace(/^public\//, '');
  if (rel === 'index.html') return `${BASE_URL}/`;
  if (rel === 'artigos/index.html') return `${BASE_URL}/artigos/`;
  if (rel.endsWith('/index.html')) return `${BASE_URL}/${rel.replace(/\/index\.html$/, '')}`;
  return `${BASE_URL}/${rel.replace(/\.html$/, '')}`;
}

for (const file of allHtmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const is404 = file === 'public/404.html';
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
  const isNoindex = is404 || (robotsMatch && /noindex/i.test(robotsMatch[1]));

  // 1. Duplicate title, h1, canonical (indexable pages)
  if (!isNoindex) {
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? stripHtml(titleMatch[1]) : '';
    if (!title) errors.push(`${file}: <title> ausente`);
    else if (titles.has(title)) errors.push(`${file}: <title> duplicado com ${titles.get(title)} ("${title}")`);
    else titles.set(title, file);

    const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    const h1 = h1Match ? stripHtml(h1Match[1]) : '';
    if (!h1) errors.push(`${file}: <h1> ausente`);
    else if (h1s.has(h1)) errors.push(`${file}: <h1> duplicado com ${h1s.get(h1)} ("${h1}")`);
    else h1s.set(h1, file);

    const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    const canonical = canMatch ? canMatch[1].trim() : '';
    if (!canonical) errors.push(`${file}: canonical ausente`);
    else {
      if (!canonical.startsWith(`${BASE_URL}/`)) {
        errors.push(`${file}: canonical fora do host padrão (${canonical})`);
      }
      if (/\.html$/i.test(canonical)) {
        errors.push(`${file}: canonical contém extensão .html (${canonical})`);
      }
      if (canonicals.has(canonical)) {
        errors.push(`${file}: canonical duplicado com ${canonicals.get(canonical)} (${canonical})`);
      } else {
        canonicals.set(canonical, file);
      }
      indexableUrls.add(canonical);
    }
  } else if (!is404) {
    noindexUrls.add(fileToCleanUrl(file));
  }

  // 2. Broken internal links
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    const href = m[1];
    if (href.startsWith('//')) continue;
    if (!resolveInternalPath(href)) {
      errors.push(`${file}: link interno quebrado -> ${href}`);
    }
  }

  // Check external CSS/JS versioning
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]+\.(?:css|js)(?:\?[^"]*)?)"/g)) {
    const asset = m[1];
    if (!asset.includes('?v=')) {
      unversionedAssets.push(`${file}: ${asset}`);
    }
  }

  // 3. Raw placeholders or undefined
  if (/\{\{[A-Z0-9_]+\}\}/.test(html)) {
    errors.push(`${file}: contém placeholder {{...}} cru`);
  }
  const textWithoutScripts = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  if (/\bundefined\b/.test(textWithoutScripts)) {
    errors.push(`${file}: contém texto "undefined" no HTML renderizado`);
  }

  // 4. Residual fictional reviews / AggregateRating
  for (const rx of FORBIDDEN_REVIEWS) {
    if (rx.test(html)) {
      errors.push(`${file}: ocorrência proibida encontrada (${rx})`);
    }
  }

  // 5. Residual obsolete prices & banned copy
  for (const rx of FORBIDDEN_PRICES) {
    if (rx.test(html)) {
      errors.push(`${file}: possível resíduo de preço/campanha antiga (${rx})`);
    }
  }
  const bannedMatches = html.match(BANNED_COPY);
  if (bannedMatches) {
    errors.push(`${file}: termo proibido encontrado (${[...new Set(bannedMatches)].join(', ')})`);
  }

  // 6. Analytics (GA4 G-61Q5XTYCMX active, zero legacy GTM-WHLK3Q8M), CTA click listener, favicons
  const gaCount = (html.match(/G-61Q5XTYCMX/g) || []).length;
  if (gaCount !== 2) {
    errors.push(`${file}: esperado exatamente 2 refs GA4 G-61Q5XTYCMX (script+config), encontrado ${gaCount}`);
  }
  if (html.includes('GTM-WHLK3Q8M')) {
    errors.push(`${file}: contém referência legada GTM-WHLK3Q8M`);
  }
  if (!html.includes("gtag('event', 'clique_cta_meuciclo'")) {
    errors.push(`${file}: ouvinte clique_cta_meuciclo ausente`);
  }
  for (const requiredTag of [
    'favicon-96x96.png',
    'favicon.ico',
    'apple-touch-icon.png',
    'site.webmanifest',
    'name="theme-color" content="#0B192C"'
  ]) {
    if (!html.includes(requiredTag)) {
      errors.push(`${file}: tag/ícone obrigatório ausente (${requiredTag})`);
    }
  }

  // Validate every JSON-LD block parses cleanly
  for (const m of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      errors.push(`${file}: JSON-LD inválido (${e.message})`);
    }
  }
}

// 7. Sitemap validation
const sitemapXml = fs.readFileSync('public/sitemap.xml', 'utf8');
if (XMLValidator.validate(sitemapXml) !== true) {
  errors.push('public/sitemap.xml: XML inválido');
}
const sitemapUrls = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].trim());
const sitemapSet = new Set(sitemapUrls);
if (sitemapSet.size !== sitemapUrls.length) {
  errors.push('public/sitemap.xml: contém URLs duplicadas');
}
for (const u of sitemapUrls) {
  if (!u.startsWith(`${BASE_URL}/`)) {
    errors.push(`sitemap.xml: host fora do padrão (${u})`);
  }
  if (/\.html$/i.test(u)) {
    errors.push(`sitemap.xml: URL contém .html (${u})`);
  }
  if (noindexUrls.has(u)) {
    errors.push(`sitemap.xml: inclui URL noindex (${u})`);
  }
  const urlPath = u.slice(BASE_URL.length) || '/';
  if (!resolveInternalPath(urlPath)) {
    errors.push(`sitemap.xml: URL não resolve para arquivo físico em public/ (${u})`);
  }
}
for (const u of indexableUrls) {
  if (!sitemapSet.has(u)) {
    warnings.push(`Página indexável ausente do sitemap.xml: ${u}`);
  }
}

// 8. Index.html payload breakdown
const idxHtml = fs.readFileSync('public/index.html', 'utf8');
const idxBytes = Buffer.byteLength(idxHtml, 'utf8');
const styleBytes = [...idxHtml.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].reduce((a, m) => a + Buffer.byteLength(m[0], 'utf8'), 0);
const ldBytes = [...idxHtml.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi)].reduce((a, m) => a + Buffer.byteLength(m[0], 'utf8'), 0);
const allScriptBytes = [...idxHtml.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].reduce((a, m) => a + Buffer.byteLength(m[0], 'utf8'), 0);
const jsInlineBytes = allScriptBytes - ldBytes;
const svgBytes = [...idxHtml.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi)].reduce((a, m) => a + Buffer.byteLength(m[0], 'utf8'), 0);
const base64Bytes = [...idxHtml.matchAll(/data:[a-zA-Z0-9/+.-]+;base64,[A-Za-z0-9+/=]+/g)].reduce((a, m) => a + Buffer.byteLength(m[0], 'utf8'), 0);

console.log('=== AUDITORIA COMPLETA DE PRODUÇÃO — MEU CICLO ===');
console.log(`Total de páginas HTML públicas auditadas: ${allHtmlFiles.length}`);
console.log(`Páginas indexáveis únicas: ${indexableUrls.size} | Páginas noindex (exceto 404): ${noindexUrls.size}`);
console.log(`Total de URLs no sitemap.xml: ${sitemapUrls.length}`);
console.log(`Assets CSS/JS locais sem ?v=: ${unversionedAssets.length}`);
if (unversionedAssets.length) console.log('  -> ' + unversionedAssets.join('\n  -> '));
console.log(`Payload final public/index.html: ${idxBytes} bytes (${(idxBytes / 1024).toFixed(1)} KB)`);
console.log(`  - <style> inline: ${styleBytes} B`);
console.log(`  - <script> inline (sem JSON-LD): ${jsInlineBytes} B`);
console.log(`  - <svg> inline: ${svgBytes} B`);
console.log(`  - Base64/data: ${base64Bytes} B`);
console.log(`  - JSON-LD: ${ldBytes} B`);
console.log(`  - Markup HTML puro: ${idxBytes - styleBytes - jsInlineBytes - svgBytes - ldBytes} B`);

if (warnings.length) {
  console.log(`\nAVISOS (${warnings.length}):`);
  warnings.forEach(w => console.log('  [WARN]', w));
}

if (errors.length) {
  console.error(`\nFALHAS (${errors.length}):`);
  errors.forEach(e => console.error('  [FAIL]', e));
  process.exit(1);
}

console.log('\n✓ AUDITORIA COMPLETA APROVADA COM 0 ERROS!');
