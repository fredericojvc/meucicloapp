# Relatório de Auditoria, Correção e Otimização de Produção — Meu Ciclo (`meuciclo.app.br`)

Data da auditoria: **2026-12-29**  
Branch analisada: `main` (base `cf474e7`)  
Status de publicação: **Bloqueado conforme instrução** — nenhum `git commit`, `git push` ou `firebase deploy` foi executado.

---

## 1. Diagnóstico Ao Vivo (Sem Cache) — Fase 1

Consulta HTTP direta realizada em `https://meuciclo.app.br/?nocache=1798569824`:

| Métrica / Termo Auditado | Resultado ao Vivo | Observação |
|---|---|---|
| Status HTTP | `200 OK` | Ativo em Firebase Hosting |
| Tamanho UTF-8 (antes) | `253.701 bytes` (`247,8 KB`) | Reduzido localmente para `116.462 bytes` (`-54,1%`) |
| `Cache-Control` (antes) | `no-cache, no-store, must-revalidate` | Global (`**`); segmentado por tipo de ativo no `firebase.json` |
| `Content-Encoding` | `br` (Brotli) | Compressão ativa na borda do Hosting |
| `Lucas M.` / `Renata V.` / `Gabriel F.` / `plantão no hospital` | `0` / `0` / `0` / `0` | Depoimentos fictícios já 100% ausentes |
| `AggregateRating` | `0` | Removido corretamente até existirem avaliações reais |
| `Experiência real` / `avaliacoes` | `1` / `23` | Seção híbrida moderada `#avaliacoes` ativa |
| `/sobre` / `/autor/frederico-juliano` / `/politica-editorial` | `1` / `5` / `0` | `/politica-editorial` criada e linkada globalmente na Fase 2 |
| `/radar/*` | `1` | Substituído na Home por `7 hubs ativos` na Fase 3 |
| `neurociência` / `40 Hz` | `1` / `7` | Microcopy do Timer (52/17 e 40 Hz) ajustada na Fase 3 |
| `G-61Q5XTYCMX` / `GTM-WHLK3Q8M` | `2` / `0` | GA4 direto ativo (`gtag.js`); ver nota técnica na Seção 2 |
| `favicon-96x96.png` / `site.webmanifest` / `application/ld+json` | `1` / `1` / `1` | Ícones e `@graph` unificado presentes |
| `9.90` / `7.90` / `10.90` / `297,00` / `Black Friday` | `2` / `0` / `0` / `0` / `0` | Preço único R\$ 9,90/mês sem resíduos obsoletos |

---

## 2. Tabela Consolidada de Status por Item

| Fase | Item Auditado | Status | Detalhamento Técnico |
|---|---|---|---|
| **Fase 1** | Diagnóstico HTTP ao vivo + Raio-X de payload do `index.html` | **OK — já implementado / Auditado** | `public/index.html` medido em `253.701 bytes`; 60/60 registros em `data/seo/*.json` já estavam em `status_dados: "validado"` (`0` pendentes). |
| **Fase 2** | Página `/sobre.html` | **OK — já implementado** *(CSS versionado)* | Já existia completa (propósito, Local-First, método, Google Play, `contato@` e `suporte@`); atualizado `?v=20261229` no CSS e rodapé deduplicado. |
| **Fase 2** | Página `/autor/frederico-juliano.html` | **OK — já implementado** *(CSS versionado)* | Já existia com monograma `FJ`, credenciais reais exatas (PUC Minas, IBMEC MBA Executivo, +10 anos Telecom, +10 anos preparação para concursos), lista de artigos, Google Play e `contato@meuciclo.app.br`; atualizado `?v=20261229` e rodapé deduplicado. |
| **Fase 2** | Página `/politica-editorial.html` | **Corrigido (Criado)** | Criada `public/politica-editorial.html` com critérios de apuração, fontes primárias (literatura científica + editais oficiais), política de correções (`contato@meuciclo.app.br`), revisão humana integral, `G-61Q5XTYCMX`, favicons e JSON-LD `@graph` (`Organization`, `Person`, `WebPage`, `BreadcrumbList`). |
| **Fase 2** | Rodapé global (`/sobre`, `/autor/frederico-juliano`, `/politica-editorial`) e deduplicação de links legais | **Corrigido** | Atualizado rodapé em todas as páginas estáticas (`index.html`, `concursos.html`, `sobre.html`, `autor/`, `artigos/`, `politica-de-privacidade`, `termos-de-uso`, `exclusao-de-dados`) e em `SHARED_FOOTER` de `scripts/build-seo.mjs` (63 páginas SEO recompiladas). Removida repetição de Privacidade/Termos/Exclusão na faixa inferior (mantidos uma única vez nas colunas do rodapé). |
| **Fase 2** | Upgrade estrutural dos 3 artigos em `/artigos/` (preservando 100% do texto autoral) | **Corrigido** | Adicionados `id` nos `<h2>`, `<nav class="article-toc" aria-label="Sumário">` clicável (4+ `<h2>`), datas visíveis `Publicado em` + `Atualizado em` reais, `BreadcrumbList` no `@graph` JSON-LD, caixa `Nota Editorial & Critérios de Referência` (sem inventar referências bibliográficas) e bloco de artigos relacionados do mesmo cluster. Zero palavras do texto autoral alteradas. |
| **Fase 2** | Filtro por cluster em `/artigos/index.html` | **Corrigido** | Adicionado filtro leve em Vanilla JS exibindo apenas clusters com >= 1 artigo publicado (`Todos`, `Ciência da Aprendizagem`). |
| **Fase 2** | Curadoria dos 3 artigos na Home | **Requer decisão editorial** | Ver registro detalhado na Seção 3 abaixo (todos os 3 artigos atuais focam em pais/filhos e ciência da aprendizagem; futuros artigos podem diversificar para concurseiros/TAF). |
| **Fase 3** | Consistência comercial (`R\$ 9,90/mês` e JSON-LD `SoftwareApplication`) | **OK — já implementado** | Zero resíduos de preços antigos (`7.90`, `10.90`, `14.99`, `29.70`, `53.40`, `94.80`, `297,00`, `356,40`, `Black Friday`, `31/12`) em HTML, templates e ofertas JSON-LD. |
| **Fase 3** | Auditoria da seção `#avaliacoes` e remoção de depoimentos fictícios / `AggregateRating` | **OK — já implementado** | Zero ocorrências de depoimentos fictícios e zero `AggregateRating`. Estado vazio sóbrio e honesto sem selo artificial. |
| **Fase 3** | Formulário de avaliação — Anti-spam e LGPD | **OK — já implementado** *(com melhoria opcional)* | Possui campo honeypot (`#rev-website`), cooldown de 10 min no navegador, validação estrita de schema/tamanhos/`status == "pendente"`/`consentimento == true` em `firestore.rules`, e checkbox explícito de consentimento LGPD para publicação no site. *Opcional futuro*: ativar Firebase App Check no console Firebase caso o tráfego de envios cresça (ação externa, sem alterar `firestore.rules` agora). |
| **Fase 3** | Microcopy na Home (`/radar/*`, Timer 52/17, 40 Hz Binaural, contagem de páginas SEO) | **Corrigido** | `/radar/*` -> `7 hubs ativos`; 52/17 ajustado para *"método de produtividade popularizado por estudos de foco (52 min de imersão e 17 min de descanso)"*; 40 Hz Binaural ajustado para *"Áudio estéreo com batimento de 40 Hz, amplamente explorado em sessões de concentração analítica. (Use fones estéreo)."*. A chamada de `60 páginas técnicas baseadas em editais oficiais` foi mantida pois **60 de 60** páginas já estão com `status_dados: "validado"`. |
| **Fase 3** | Telemetria GA4 (`G-61Q5XTYCMX`) e ouvinte `clique_cta_meuciclo` em todas as páginas | **OK — já implementado** *(Nota sobre GTM)* | Todas as **76 páginas HTML públicas** possuem exatamente 1 instalação limpa do **Google Analytics 4 (`G-61Q5XTYCMX`)** + ouvinte `clique_cta_meuciclo` (incluindo o link do modal QR Code desktop `#qr-browser-direct-link` e todos os links `play.google.com`). **Nota:** `GTM-WHLK3Q8M` não foi reinserido porque a conta não possui container GTM publicado e o domínio já foi migrado para GA4 direto vinculado ao Google Search Console. |
| **Fase 3** | Favicons e `site.webmanifest` em todas as páginas | **OK — já implementado** | Confirmados fisicamente na raiz `public/`: `favicon.ico`, `favicon.svg`, `favicon-96x96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest` + tags `<link>` e `theme-color="#0B192C"` nas 76 páginas HTML. |
| **Fase 4** | Extração segura de CSS/JS inline de `public/index.html` | **Corrigido** | `<style>` (`92.636 B`) extraído para `public/assets/css/styles.css?v=20261229` e script principal (`44.511 B`) para `public/assets/js/app.js?v=20261229` (`defer`). Sintaxe validada com `node --check`. `public/index.html` reduzido em **54,1%**. |
| **Fase 4** | `firebase.json` (`headers` de cache, `cleanUrls`, `trailingSlash`, `ignore`) | **Corrigido** | `cleanUrls: true`, `trailingSlash: false` e `ignore` preservados. `headers` segmentados: `no-cache, max-age=0, must-revalidate` para `**/*.html`, `/sitemap.xml` e `/site.webmanifest`; `public, max-age=31536000, immutable` para `**/*.@(css|js|png|jpg|jpeg|webp|svg|ico|woff2|mp3)` (100% dos CSS/JS locais versionados com `?v=20261229`). |
| **Fase 4** | Domínio canônico (`https://meuciclo.app.br/`) e `public/sitemap.xml` | **Corrigido** | Recompilado via `node scripts/build-seo.mjs`: **75 URLs limpas** (incluindo `/politica-editorial`), zero `.html`, zero `noindex`, 100% em `https://meuciclo.app.br/`. |
| **Fase 5** | Auditoria automatizada (`verify-html.js`, `audit-seo.mjs`, `audit-full.mjs`) | **Corrigido / Aprovado (0 erros)** | Criado `scripts/audit-full.mjs` cobrindo todas as 76 páginas HTML públicas. Todas as 3 suítes passaram com exit code `0`. |
| **Pós-deploy** | Publicação (`git commit`, `git push`, `firebase deploy`) + reenvio do `sitemap.xml` no Search Console | **Pendente de ação externa/manual** | Aguardando sua aprovação explícita para commit/push/deploy e posterior reenvio do `sitemap.xml` (agora com 75 URLs) no Google Search Console. |

---

## 3. Registro Editorial — 3 Artigos Exibidos na Home (Sem Remoção)

Os 3 artigos atualmente publicados em `/artigos/` e exibidos na vitrine editorial da Home pertencem ao cluster **Ciência da Aprendizagem**:

1. **O perigo de estudar baseado em palpites: por que a intuição do seu filho está falhando com ele** (`/artigos/perigo-estudar-baseado-em-palpites`) — *Público-alvo principal:* pais/responsáveis e estudantes do ensino médio/vestibular buscando métodos baseados em evidências.
2. **Por que horas de releitura e marca-texto estão sabotando os estudos do seu filho** (`/artigos/releitura-marca-texto-sabotando-estudos`) — *Público-alvo principal:* pais/responsáveis e estudantes que ainda dependem de estudo passivo (releitura e grifos).
3. **O perigo silencioso de terceirizar a mente do seu filho para a inteligência artificial** (`/artigos/terceirizar-mente-inteligencia-artificial`) — *Público-alvo principal:* pais/responsáveis e estudantes sobre construção de repertório próprio e memória ativa frente ao uso excessivo de chats de IA.

*Decisão editorial sugerida (para futuras publicações):* publicar artigos voltados diretamente aos clusters **Planejamento e Ciclo**, **Execução e Diagnóstico** e **Treino e TAF** (público concurseiro/militar/vestibulando adulto), ampliando a aderência da vitrine editorial aos 60 guias técnicos já indexados.

---

## 4. Raio-X de Payload do `public/index.html` (Antes vs. Depois)

| Componente | Antes (Produção / Local) | Depois (Local Otimizado) | Variação |
|---|---|---|---|
| **Total `public/index.html` (UTF-8)** | **253.701 B (247,8 KB)** *(live)* / 253.525 B *(pós-Fase 2/3)* | **116.462 B (113,7 KB)** | **-137.239 B (-54,1%)** |
| `<style>` inline | 92.654 B (36,5%) | 0 B (extraído -> `/assets/css/styles.css?v=20261229`, 92.636 B) | -92.654 B |
| `<script>` inline (sem JSON-LD) | 45.354 B (17,9%) | 1.033 B (apenas GA4 + `clique_cta_meuciclo`; UI extraída -> `/assets/js/app.js?v=20261229`, 44.511 B `defer`) | -44.321 B |
| `<svg>` inline | 13.621 B (5,4%) | 11.303 B (9,7%) | -2.318 B |
| Strings Base64 / `data:` | 0 B (0,0%) | 0 B (0,0%) | 0 B |
| Blocos `<script type="application/ld+json">` | 3.451 B (1,4%) | 3.451 B (3,0%) | 0 B |
| Markup HTML puro | 98.621 B (38,9%) | 100.675 B (86,4%) | +2.054 B |

**Top 5 maiores blocos individuais originais do `public/index.html` (Fase 1):**
1. `<style>` inline — `92.654 bytes` (`90,5 KB`) -> **extraído**
2. `<script>` inline de interatividade — `44.531 bytes` (`43,5 KB`) -> **extraído com `defer`**
3. `<section id="timer">` (showcase interativo Timer + Sons Neurais) — `22.076 bytes` (`21,6 KB`)
4. `<section id="tempo-meta">` (showcase Tempo & Meta + simulador 24h) — `14.029 bytes` (`13,7 KB`)
5. `<section id="avaliacoes">` (hub híbrido moderado) — `6.786 bytes` (`6,6 KB`)

*Nota sobre imagens Base64 / SVGs gigantes:* não há nenhuma imagem em Base64 (`0 bytes`) nem SVGs gigantes problemáticos (`11,3 KB` no total distribuídos em ícones pequenos de UI).

---

## 5. Mapa Completo do `public/sitemap.xml` (75 URLs) vs. `noindex` (0 URLs)

- **Total de URLs limpas no `public/sitemap.xml`:** **75**
- **Total de páginas `noindex` em `PENDENCIAS_VALIDACAO.md`:** **0** (todos os 60 registros de `data/seo/*.json` estão `validado`)
- **Página técnica fora do sitemap (proposital):** `public/404.html`

### 5.1 Páginas Institucionais, Hubs e Artigos (15 URLs)
1. `https://meuciclo.app.br/`
2. `https://meuciclo.app.br/sobre`
3. `https://meuciclo.app.br/autor/frederico-juliano`
4. `https://meuciclo.app.br/politica-editorial` *(nova)*
5. `https://meuciclo.app.br/concursos`
6. `https://meuciclo.app.br/editais/`
7. `https://meuciclo.app.br/taf/`
8. `https://meuciclo.app.br/ciclo/`
9. `https://meuciclo.app.br/artigos/`
10. `https://meuciclo.app.br/artigos/perigo-estudar-baseado-em-palpites`
11. `https://meuciclo.app.br/artigos/releitura-marca-texto-sabotando-estudos`
12. `https://meuciclo.app.br/artigos/terceirizar-mente-inteligencia-artificial`
13. `https://meuciclo.app.br/politica-de-privacidade`
14. `https://meuciclo.app.br/termos-de-uso`
15. `https://meuciclo.app.br/exclusao-de-dados`

### 5.2 Cluster A — Editais Verticalizados (25 URLs validadas)
`policia-federal-agente`, `policia-federal-escrivao`, `policia-federal-administrativo`, `prf-policial-rodoviario-federal`, `receita-federal-auditor-fiscal`, `receita-federal-analista-tributario`, `inss-tecnico-seguro-social`, `banco-do-brasil-escriturario`, `caixa-economica-tecnico-bancario`, `correios-agente-correios`, `ibge-tecnico-informacoes`, `mpu-tecnico-administrativo`, `bacen-analista`, `policia-penal-federal`, `pc-df-agente`, `pc-sp-investigador`, `pc-mg-investigador`, `pm-mg-soldado`, `pm-sp-soldado`, `sefaz-mg-auditor-fiscal`, `sefaz-sp-auditor-fiscal`, `tcu-auditor-controle-externo`, `cgu-auditor-federal`, `tj-sp-escrevente`, `tj-mg-oficial-judiciario` (prefixo `https://meuciclo.app.br/editais/`).

### 5.3 Cluster B — Índices Oficiais de TAF (20 URLs validadas)
`policia-federal`, `prf`, `policia-penal-federal`, `espcex`, `esa`, `eear`, `afa`, `epcar`, `efomm`, `colegio-naval`, `escola-naval`, `fuzileiros-navais`, `pm-mg`, `pm-sp`, `pm-rj`, `pm-df`, `pc-df`, `pc-mg`, `pc-sp`, `cbm-mg` (prefixo `https://meuciclo.app.br/taf/`).

### 5.4 Cluster C — Ciclos e Rotinas (8 URLs validadas)
`enem`, `fuvest`, `pism-ufjf`, `residencia-medica`, `graduacao-faculdade`, `certificacoes-financeiras`, `rotina-2h-liquidas`, `rotina-4h-liquidas` (prefixo `https://meuciclo.app.br/ciclo/`).

### 5.5 Cluster D — Hubs do Radar 72h (7 URLs validadas)
`policiais`, `fiscais`, `tribunais`, `militares`, `minas-gerais`, `sao-paulo`, `distrito-federal` (prefixo `https://meuciclo.app.br/radar/`).

---

## 6. Resultado das Auditorias Automatizadas (Fase 5)

Todas as 3 verificações executadas em sequência retornaram **exit code 0**:
- `node --check public/assets/js/app.js` — **OK**
- `node scripts/verify-html.js` — **13/13 blocos aprovados** (13 páginas estáticas core)
- `node scripts/audit-seo.mjs` — **8/8 verificações aprovadas** (60 páginas SEO + 3 índices)
- `node scripts/audit-full.mjs` — **76 páginas HTML públicas auditadas, 0 erros, 0 avisos**:
  - 0 `<title>`, `<h1>` ou `canonical` duplicados entre as 75 páginas indexáveis
  - 0 links internos quebrados (`href="/..."`)
  - 0 assets CSS/JS locais sem versionamento `?v=`
  - 0 placeholders crus (`{{...}}` ou `undefined`)
  - 0 ocorrências de depoimentos fictícios ou `AggregateRating`
  - 0 resíduos de preços obsoletos em ofertas/JSON-LD
  - 100% das 76 páginas com GA4 (`G-61Q5XTYCMX`), `clique_cta_meuciclo`, favicons e `site.webmanifest`
  - `public/sitemap.xml` XML 100% válido com 75 URLs limpas

---

## 7. Revisão Git (`git status`, `git diff --stat` e Principais Trechos)

### Resumo de Arquivos Modificados e Novos
- **Modificados (84 arquivos, `+950 / -5508` linhas):**
  - `firebase.json` (`+32 / -5`) — headers de cache diferenciados
  - `public/index.html` (`-4858` linhas via extração de CSS/JS inline + ajustes de microcopy e rodapé)
  - `public/artigos/index.html` + 3 artigos em `public/artigos/*.html` (sumário clicável, datas `Publicado em`/`Atualizado em`, `BreadcrumbList` no `@graph`, nota editorial, artigos relacionados, filtro por cluster e rodapé)
  - `public/sobre.html`, `public/autor/frederico-juliano.html`, `public/concursos.html`, `public/politica-de-privacidade.html`, `public/termos-de-uso.html`, `public/exclusao-de-dados.html` (rodapé unificado + CSS versionado)
  - `scripts/build-seo.mjs`, `scripts/verify-html.js`, `templates/*.html` (5 templates)
  - 63 páginas recompiladas em `public/editais/`, `public/taf/`, `public/ciclo/`, `public/radar/` + `public/sitemap.xml` + `RELATORIO_SEO_60_URLS.md`
- **Novos (untracked):**
  - `public/politica-editorial.html`
  - `public/assets/css/styles.css`
  - `public/assets/js/app.js`
  - `scripts/audit-full.mjs`
  - `RELATORIO_AUDITORIA_FINAL.md`

### Principais Trechos Alterados

**1. `firebase.json` (headers de cache por tipo de ativo):**
```diff
     "headers": [
       {
-        "source": "**",
+        "source": "**/*.html",
         "headers": [
           {
             "key": "Cache-Control",
-            "value": "no-cache, no-store, must-revalidate"
+            "value": "no-cache, max-age=0, must-revalidate"
           }
         ]
       },
+      { "source": "/sitemap.xml", "headers": [{ "key": "Cache-Control", "value": "no-cache, max-age=0, must-revalidate" }] },
+      { "source": "/site.webmanifest", "headers": [{ "key": "Cache-Control", "value": "no-cache, max-age=0, must-revalidate" }] },
+      {
+        "source": "**/*.@(css|js|png|jpg|jpeg|webp|svg|ico|woff2|mp3)",
+        "headers": [
+          {
+            "key": "Cache-Control",
+            "value": "public, max-age=31536000, immutable"
+          }
+        ]
+      }
     ]
```

**2. `public/index.html` (microcopy e extração de ativos):**
```diff
-  <style> ... (92.654 bytes inline) ... </style>
+  <link rel="stylesheet" href="/assets/css/styles.css?v=20261229">

-  Regra Moderna 52/17: padrão avançado da neurociência (52 min de imersão e 17 min de descanso)
+  Regra Moderna 52/17: método de produtividade popularizado por estudos de foco (52 min de imersão e 17 min de descanso)

-  <strong style="color: #1976D2;">40 Hz Binaural:</strong> Estimula a sincronização gama no cérebro, facilitando resolução de problemas analíticos e alta concentração. (Use fones estéreo).
+  <strong style="color: #1976D2;">40 Hz Binaural:</strong> Áudio estéreo com batimento de 40 Hz, amplamente explorado em sessões de concentração analítica. (Use fones estéreo).

-  <span class="central-route">/radar/*</span>
+  <span class="central-route">7 hubs ativos</span>

-  <script> ... (44.531 bytes inline) ... </script>
+  <script src="/assets/js/app.js?v=20261229" defer></script>
-  <script type="module" src="/js/avaliacoes.js"></script>
+  <script type="module" src="/js/avaliacoes.js?v=20261229"></script>
```

**3. `public/sitemap.xml` (inclusão da nova rota editorial):**
```diff
+  <url>
+    <loc>https://meuciclo.app.br/politica-editorial</loc>
+    <lastmod>2026-12-29</lastmod>
+    <changefreq>monthly</changefreq>
+    <priority>0.6</priority>
+  </url>
```
