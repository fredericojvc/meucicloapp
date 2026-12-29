# Pendências de Validação Oficial — SEO Programático (Meu Ciclo)

Data da última geração: **2026-12-29**

As **0 URLs** abaixo foram geradas com estrutura semântica completa, mas marcadas com `"status_dados": "pendente_validacao"` e `<meta name="robots" content="noindex, follow">` — portanto **excluídas do `sitemap.xml`** até a importação dos respectivos editais/índices oficiais (regra E-E-A-T contra dados estimados).

| # | Cluster | Certame / Guia | URL Estática | Arquivo JSON |
|---|---|---|---|---|


## Como liberar cada URL no `sitemap.xml`
1. Abra o arquivo JSON correspondente em `data/seo/`.
2. Localize o objeto pelo campo `"slug"`.
3. Preencha os dados oficiais conferidos no edital vigente (`disciplinas` em `editais.json` / `ciclos.json`, ou `masculino` e `feminino` em `taf.json`).
4. Atualize `"edital_referencia"`, `"ultima_atualizacao"` e mude `"status_dados"` para `"validado"`.
5. Rode `node scripts/build-seo.mjs` e `node scripts/audit-seo.mjs`. A página passará automaticamente para `index, follow` e entrará no `public/sitemap.xml`.
