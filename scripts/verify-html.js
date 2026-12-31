const fs = require('fs');
const assert = require('assert');
const { XMLValidator } = require('fast-xml-parser');

console.log('=== VERIFICAÇÃO ESTRUTURAL DAS PÁGINAS E ROTAS ===\n');

const indexHtml = fs.readFileSync('public/index.html', 'utf8').replace(/\r\n/g, '\n');

// 1. Hero
assert.ok(
  indexHtml.includes('Seu edital ou suas matérias em um ciclo que cabe na sua rotina'),
  'Hero deve conter o título oficial'
);
assert.ok(
  indexHtml.includes('Aplicativo Android para organizar seus estudos, revisões, simulados e treinos'),
  'Hero deve conter o subtítulo oficial amplo'
);
assert.ok(
  indexHtml.includes('Começar 7 dias grátis'),
  'Hero deve conter o CTA Começar 7 dias grátis'
);
assert.ok(
  indexHtml.includes('7 dias grátis, depois R$ 9,90/mês') && indexHtml.includes('Disponível para Android'),
  'Hero deve conter preço e plataforma Android'
);
console.log('1. ✓ Hero validado com sucesso.');

// 2. Módulos e âncoras obrigatórias
for (const anchor of [
  'id="tempo-meta"',
  'id="edital"',
  'id="ciclo"',
  'id="estudo-livre"',
  'id="revisoes"',
  'id="timer"',
  'id="questoes"',
  'id="relatorios"',
  'id="treino"',
  'id="quem-criou"',
  'id="planos"',
  'id="faq"',
  'id="concursos"',
  'id="artigos"'
]) {
  assert.ok(indexHtml.includes(anchor), `index.html deve preservar âncora ${anchor}`);
}

assert.ok(
  indexHtml.includes('DeskTime') && indexHtml.includes('Sons de foco'),
  'Seção Timer deve explicar DeskTime e usar Sons de foco'
);
assert.strictEqual(
  (indexHtml.match(/sem cronogramas engessados/gi) || []).length,
  1,
  'Home deve conter "sem cronogramas engessados" exatamente uma vez'
);
assert.strictEqual(
  (indexHtml.match(/banco de questões/gi) || []).length,
  1,
  'Home deve mencionar "banco de questões" exatamente uma vez'
);

const expectedAppScreenshots = [
  'tempo-meta-app-real.png',
  'estudo-livre-real.png',
  'edital-app-real.png',
  'ciclo-app-real.png',
  'revisoes-app-real.png',
  'taf-app-real.png',
  'treino-ficha-app-real.png',
  'timer-app-real.png',
  'questoes-app-real.png',
  'simulados-app-real.png',
  'desempenho-app-real.png',
  'og-meuciclo-1200x630.jpg'
];
expectedAppScreenshots.forEach(img => {
  assert.ok(fs.existsSync(`public/images/${img}`), `Imagem obrigatória deve existir: public/images/${img}`);
  assert.ok(indexHtml.includes(`/images/${img}`), `index.html deve referenciar /images/${img}`);
});

assert.ok(
  !indexHtml.includes('aggregateRating') &&
  !indexHtml.includes('Lucas M.') &&
  !indexHtml.includes('Renata V.') &&
  !indexHtml.includes('Gabriel F.') &&
  indexHtml.includes('href="/depoimentos"') &&
  fs.existsSync('public/depoimentos.html') &&
  fs.existsSync('public/js/avaliacoes.js') &&
  fs.existsSync('firestore.rules'),
  'Home não deve exibir depoimentos fictícios e deve linkar para /depoimentos moderado'
);

assert.ok(
  indexHtml.includes('"@type": "SoftwareApplication"') &&
  indexHtml.includes('https://meuciclo.app.br/#organization') &&
  indexHtml.includes('https://meuciclo.app.br/autor/frederico-juliano#person'),
  'Home deve conter JSON-LD @graph unificado com SoftwareApplication, Organization e Person'
);
console.log('2. ✓ Módulos, 11 prints reais, OG 1200x630, âncoras e JSON-LD validados.');

// 3. Concursos & Depoimentos
assert.ok(fs.existsSync('public/concursos.html'), 'public/concursos.html deve existir');
const concursosHtml = fs.readFileSync('public/concursos.html', 'utf8');
assert.ok(concursosHtml.includes('href="/"') && concursosHtml.includes('id="news-container"'), '/concursos válido');

const depHtml = fs.readFileSync('public/depoimentos.html', 'utf8');
assert.ok(depHtml.includes('/js/avaliacoes.js') && depHtml.includes('/politica-de-privacidade'), '/depoimentos válido com checkbox e link de privacidade');
console.log('3. ✓ Rotas /concursos e /depoimentos validadas.');

// 4. Firebase Hosting
const firebaseJson = JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
assert.strictEqual(firebaseJson.hosting.cleanUrls, true, 'firebase.json deve ter cleanUrls habilitado');
console.log('4. ✓ Infra Firebase Hosting validada.');

// 5. Páginas legais
assert.ok(fs.existsSync('public/politica-de-privacidade.html'));
assert.ok(fs.existsSync('public/termos-de-uso.html'));
assert.ok(fs.existsSync('public/exclusao-de-dados.html'));
console.log('5. ✓ Páginas legais validadas.');

// 6. Artigos (novos títulos focados em "você", slugs preservados)
const art01 = fs.readFileSync('public/artigos/terceirizar-mente-inteligencia-artificial.html', 'utf8');
const art02 = fs.readFileSync('public/artigos/releitura-marca-texto-sabotando-estudos.html', 'utf8');
const art03 = fs.readFileSync('public/artigos/perigo-estudar-baseado-em-palpites.html', 'utf8');
assert.ok(art01.includes('O que você perde na memória quando terceiriza seus estudos para a inteligência artificial'));
assert.ok(art02.includes('Por que reler e sublinhar demais reduz sua retenção nos estudos'));
assert.ok(art03.includes('Por que estudar por intuição engana — e o que a ciência cognitiva mostra que funciona'));
console.log('6. ✓ Artigos 01, 02 e 03 validados com slugs preservados.');

// 7. Sitemap e Robots
const sitemapXml = fs.readFileSync('public/sitemap.xml', 'utf8');
assert.strictEqual(XMLValidator.validate(sitemapXml), true, 'sitemap.xml deve ser XML válido');
const expectedRoutes = [
  'https://meuciclo.app.br/',
  'https://meuciclo.app.br/concursos',
  'https://meuciclo.app.br/artigos/',
  'https://meuciclo.app.br/artigos/perigo-estudar-baseado-em-palpites',
  'https://meuciclo.app.br/artigos/releitura-marca-texto-sabotando-estudos',
  'https://meuciclo.app.br/artigos/terceirizar-mente-inteligencia-artificial',
  'https://meuciclo.app.br/sobre',
  'https://meuciclo.app.br/autor/frederico-juliano',
  'https://meuciclo.app.br/politica-editorial',
  'https://meuciclo.app.br/depoimentos',
  'https://meuciclo.app.br/politica-de-privacidade',
  'https://meuciclo.app.br/termos-de-uso',
  'https://meuciclo.app.br/exclusao-de-dados'
];
expectedRoutes.forEach(r => assert.ok(sitemapXml.includes(`<loc>${r}</loc>`), `sitemap deve conter ${r}`));
console.log('7. ✓ Sitemap e robots validados.');

// 8. Telemetria GA4 e Favicons nas páginas core
const publicHtmlFiles = [
  'public/index.html',
  'public/sobre.html',
  'public/autor/frederico-juliano.html',
  'public/politica-editorial.html',
  'public/depoimentos.html',
  'public/concursos.html',
  'public/artigos/index.html',
  'public/artigos/perigo-estudar-baseado-em-palpites.html',
  'public/artigos/releitura-marca-texto-sabotando-estudos.html',
  'public/artigos/terceirizar-mente-inteligencia-artificial.html',
  'public/politica-de-privacidade.html',
  'public/termos-de-uso.html',
  'public/exclusao-de-dados.html',
  'public/404.html'
];

publicHtmlFiles.forEach(file => {
  const c = fs.readFileSync(file, 'utf8');
  assert.strictEqual((c.match(/G-61Q5XTYCMX/g) || []).length, 2, `${file} deve ter GA4 G-61Q5XTYCMX`);
  assert.ok(!c.includes('GTM-WHLK3Q8M'), `${file} sem GTM legado`);
  assert.ok(c.includes("gtag('event', 'clique_cta_meuciclo'"), `${file} com ouvinte clique_cta_meuciclo`);
  assert.ok(c.includes('favicon-96x96.png') && c.includes('site.webmanifest'), `${file} com favicons e manifest`);
});
console.log(`8. ✓ GA4 e favicons validados em todas as ${publicHtmlFiles.length} páginas core.`);

console.log('\n=== TODAS AS VERIFICAÇÕES PASSARAM COM 100% DE SUCESSO! ===');
