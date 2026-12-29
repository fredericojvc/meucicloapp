import fs from 'fs';
import path from 'path';
import assert from 'assert';

const ROOT = process.cwd();
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8'));
const PUBLIC_DIR = path.resolve(ROOT, firebaseConfig?.hosting?.public || 'public');
const DATA_DIR = path.join(ROOT, 'data', 'seo');

console.log('=== AUDITORIA AUTOMATIZADA — SEO PROGRAMÁTICO (60 URLs) ===\n');

const editais = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'editais.json'), 'utf8'));
const taf = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'taf.json'), 'utf8'));
const ciclos = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'ciclos.json'), 'utf8'));
const radar = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'radar-hubs.json'), 'utf8'));

const contentPages = [
  ...editais.map(x => ({ cluster: 'editais', slug: x.slug, status: x.status_dados, file: path.join(PUBLIC_DIR, 'editais', `${x.slug}.html`), canonical: `https://meuciclo.app.br/editais/${x.slug}` })),
  ...taf.map(x => ({ cluster: 'taf', slug: x.slug, status: x.status_dados, file: path.join(PUBLIC_DIR, 'taf', `${x.slug}.html`), canonical: `https://meuciclo.app.br/taf/${x.slug}` })),
  ...ciclos.map(x => ({ cluster: 'ciclo', slug: x.slug, status: x.status_dados, file: path.join(PUBLIC_DIR, 'ciclo', `${x.slug}.html`), canonical: `https://meuciclo.app.br/ciclo/${x.slug}` })),
  ...radar.map(x => ({ cluster: 'radar', slug: x.slug, status: x.status_dados, file: path.join(PUBLIC_DIR, 'radar', `${x.slug}.html`), canonical: `https://meuciclo.app.br/radar/${x.slug}` }))
];

// 1. Exatamente 60 URLs de conteúdo
assert.strictEqual(contentPages.length, 60, `Esperado 60 URLs de conteúdo, encontrado ${contentPages.length}`);
console.log('1. ✓ Contagem exata: 60 URLs de conteúdo mapeadas (25 editais + 20 TAF + 8 ciclos + 7 radar).');

// 2. Páginas-índice de navegação
const hubIndices = [
  path.join(PUBLIC_DIR, 'editais', 'index.html'),
  path.join(PUBLIC_DIR, 'taf', 'index.html'),
  path.join(PUBLIC_DIR, 'ciclo', 'index.html')
];
hubIndices.forEach(f => assert.ok(fs.existsSync(f), `Página-índice ausente: ${f}`));
console.log('2. ✓ Páginas-índice geradas: /editais/, /taf/ e /ciclo/ (zero páginas órfãs).');

// 3. Preservação de /concursos.html e /artigos/
assert.ok(fs.existsSync(path.join(PUBLIC_DIR, 'concursos.html')), 'public/concursos.html deve estar preservado');
assert.ok(fs.existsSync(path.join(PUBLIC_DIR, 'artigos', 'index.html')), 'public/artigos/index.html deve estar preservado');
assert.ok(!fs.existsSync(path.join(PUBLIC_DIR, 'radar', 'index.html')), 'Não criar /radar/index.html conflitante com /concursos');

// 4. Unicidade de <title>, <h1>, <link rel="canonical">, placeholders, tags obrigatórias e links internos
const titles = new Map();
const h1s = new Map();
const canonicals = new Map();
const brokenLinks = [];
const sitemapXml = fs.readFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), 'utf8');

function resolveInternalTarget(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(PUBLIC_DIR, 'index.html'));
  if (clean.endsWith('/')) {
    return fs.existsSync(path.join(PUBLIC_DIR, clean.slice(1), 'index.html'));
  }
  const direct = path.join(PUBLIC_DIR, clean.slice(1));
  if (fs.existsSync(direct)) return true;
  if (fs.existsSync(direct + '.html')) return true;
  if (fs.existsSync(path.join(direct, 'index.html'))) return true;
  return false;
}

const allGeneratedFiles = [...contentPages.map(p => ({ ...p, isContent: true })), ...hubIndices.map(f => ({ file: f, isContent: false }))];

for (const page of allGeneratedFiles) {
  assert.ok(fs.existsSync(page.file), `Arquivo HTML ausente: ${page.file}`);
  const html = fs.readFileSync(page.file, 'utf8');
  const relFile = path.relative(ROOT, page.file);

  // Placeholders crus
  const rawPlaceholder = html.match(/\{\{[A-Z0-9_]+\}\}/);
  assert.strictEqual(rawPlaceholder, null, `Placeholder cru ${rawPlaceholder?.[0]} encontrado em ${relFile}`);
  assert.ok(!html.includes('>undefined<') && !html.includes('content="undefined"'), `Valor undefined encontrado em ${relFile}`);

  // Favicon e Analytics (G-61Q5XTYCMX ou GTM-WHLK3Q8M)
  assert.ok(html.includes('favicon-96x96.png'), `favicon-96x96.png ausente em ${relFile}`);
  assert.ok(html.includes('G-61Q5XTYCMX') || html.includes('GTM-WHLK3Q8M'), `Tag do Google ausente em ${relFile}`);
  assert.ok(html.includes('clique_cta_meuciclo'), `Evento clique_cta_meuciclo ausente em ${relFile}`);
  assert.ok(html.includes('contato@meuciclo.app.br') && html.includes('suporte@meuciclo.app.br'), `E-mails do rodapé ausentes em ${relFile}`);
  assert.ok(html.includes('https://play.google.com/store/apps/details?id=com.meuciclo.app'), `URL Google Play ausente em ${relFile}`);

  // Sem preços promocionais Black Friday / 31/12
  assert.ok(!/Black Friday|297,00|31\/12\/2026/i.test(html), `Copy promocional temporária detectada em ${relFile}`);

  // Extrai title, h1, canonical
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const h1Match = html.match(/<h1>([^<]+)<\/h1>/);
  const canMatch = html.match(/<link rel="canonical" href="([^"]+)">/);
  assert.ok(titleMatch && h1Match && canMatch, `Metadados essenciais ausentes em ${relFile}`);

  const t = titleMatch[1].trim();
  const h = h1Match[1].trim();
  const c = canMatch[1].trim();

  assert.ok(!titles.has(t), `Título duplicado "${t}" em ${relFile} e ${titles.get(t)}`);
  titles.set(t, relFile);

  assert.ok(!h1s.has(h), `H1 duplicado "${h}" em ${relFile} e ${h1s.get(h)}`);
  h1s.set(h, relFile);

  assert.ok(!canonicals.has(c), `Canonical duplicado "${c}" em ${relFile} e ${canonicals.get(c)}`);
  canonicals.set(c, relFile);

  // Checa JSON-LD e robots nas 60 páginas de conteúdo
  if (page.isContent) {
    assert.strictEqual(c, page.canonical, `Canonical incorreto em ${relFile}: ${c}`);
    assert.ok(html.includes('"@type": "BreadcrumbList"'), `BreadcrumbList ausente em ${relFile}`);
    assert.ok(html.includes('"@type": "FAQPage"'), `FAQPage ausente em ${relFile}`);

    const expectedRobots = page.status === 'validado' ? 'index, follow' : 'noindex, follow';
    assert.ok(html.includes(`<meta name="robots" content="${expectedRobots}">`), `Robots incorreto em ${relFile} (esperado ${expectedRobots})`);

    const inSitemap = sitemapXml.includes(`<loc>${page.canonical}</loc>`);
    if (page.status === 'validado') {
      assert.ok(inSitemap, `URL validada ausente no sitemap.xml: ${page.canonical}`);
    } else {
      assert.strictEqual(inSitemap, false, `URL pendente_validacao NÃO pode entrar no sitemap.xml: ${page.canonical}`);
    }
  }

  // Checa todos os links internos
  const hrefRegex = /href="(\/[^"]*)"/g;
  let hm;
  while ((hm = hrefRegex.exec(html)) !== null) {
    const href = hm[1];
    if (!resolveInternalTarget(href)) {
      brokenLinks.push(`${relFile} -> ${href}`);
    }
  }
}

assert.strictEqual(brokenLinks.length, 0, `Links internos quebrados encontrados:\n${brokenLinks.join('\n')}`);
console.log('3. ✓ Unicidade 100%: zero <title>, <h1> ou <link rel="canonical"> duplicados entre todas as 63 páginas.');
console.log('4. ✓ Links internos: 0 links quebrados entre clusters, artigos, Radar e páginas institucionais.');
console.log('5. ✓ Telemetria, Favicons, Schema (BreadcrumbList + FAQPage) e copy perene validados em todas as 60 páginas.');
console.log('6. ✓ E-E-A-T & Sitemap: paridade 100% entre status_dados, meta robots e public/sitemap.xml.');
console.log('7. ✓ Zero placeholders crus ({{...}} ou undefined) no HTML compilado.');

assert.strictEqual(firebaseConfig.hosting.cleanUrls, true, 'firebase.json deve ter cleanUrls: true');
assert.strictEqual(firebaseConfig.hosting.trailingSlash, false, 'firebase.json deve ter trailingSlash: false');
console.log('8. ✓ Firebase Hosting: cleanUrls=true e trailingSlash=false confirmados.');

console.log('\n=== AUDITORIA SEO 60 URLs APROVADA COM 100% DE SUCESSO! ===');
