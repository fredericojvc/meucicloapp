# Pendências de Validação Oficial — SEO Programático (Meu Ciclo)

Data da última geração: **2026-12-29**

As **11 URLs** abaixo foram geradas com estrutura semântica completa, mas marcadas com `"status_dados": "pendente_validacao"` e `<meta name="robots" content="noindex, follow">` — portanto **excluídas do `sitemap.xml`** até a importação dos respectivos editais/índices oficiais (regra E-E-A-T contra dados estimados).

| # | Cluster | Certame / Guia | URL Estática | Arquivo JSON |
|---|---|---|---|---|
| 1 | Editais | Correios (Agente de Correios) | https://meuciclo.app.br/editais/correios-agente-correios | `data/seo/editais.json` (slug: `correios-agente-correios`) |
| 2 | Editais | IBGE (Técnico em Informações Geográficas e Estatísticas) | https://meuciclo.app.br/editais/ibge-tecnico-informacoes | `data/seo/editais.json` (slug: `ibge-tecnico-informacoes`) |
| 3 | Editais | Polícia Penal Federal (SENAPPEN) | https://meuciclo.app.br/editais/policia-penal-federal | `data/seo/editais.json` (slug: `policia-penal-federal`) |
| 4 | Editais | Polícia Civil de SP (Investigador) | https://meuciclo.app.br/editais/pc-sp-investigador | `data/seo/editais.json` (slug: `pc-sp-investigador`) |
| 5 | Editais | Polícia Militar de MG (Soldado) | https://meuciclo.app.br/editais/pm-mg-soldado | `data/seo/editais.json` (slug: `pm-mg-soldado`) |
| 6 | Editais | TJ-MG (Oficial Judiciário) | https://meuciclo.app.br/editais/tj-mg-oficial-judiciario | `data/seo/editais.json` (slug: `tj-mg-oficial-judiciario`) |
| 7 | TAF | Polícia Penal Federal (SENAPPEN) | https://meuciclo.app.br/taf/policia-penal-federal | `data/seo/taf.json` (slug: `policia-penal-federal`) |
| 8 | TAF | AFA (Academia da Força Aérea) | https://meuciclo.app.br/taf/afa | `data/seo/taf.json` (slug: `afa`) |
| 9 | TAF | Escola Naval | https://meuciclo.app.br/taf/escola-naval | `data/seo/taf.json` (slug: `escola-naval`) |
| 10 | Ciclos | Ciclo de Estudos para a Fuvest | https://meuciclo.app.br/ciclo/fuvest | `data/seo/ciclos.json` (slug: `fuvest`) |
| 11 | Ciclos | Ciclo de Estudos para Residência Médica | https://meuciclo.app.br/ciclo/residencia-medica | `data/seo/ciclos.json` (slug: `residencia-medica`) |

## Como liberar cada URL no `sitemap.xml`
1. Abra o arquivo JSON correspondente em `data/seo/`.
2. Localize o objeto pelo campo `"slug"`.
3. Preencha os dados oficiais conferidos no edital vigente (`disciplinas` em `editais.json` / `ciclos.json`, ou `masculino` e `feminino` em `taf.json`).
4. Atualize `"edital_referencia"`, `"ultima_atualizacao"` e mude `"status_dados"` para `"validado"`.
5. Rode `node scripts/build-seo.mjs` e `node scripts/audit-seo.mjs`. A página passará automaticamente para `index, follow` e entrará no `public/sitemap.xml`.
