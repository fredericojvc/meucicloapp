# Relatório de SEO Programático — 60 URLs Estáticas (Meu Ciclo)

Gerado automaticamente por `scripts/build-seo.mjs` em **2026-12-29**.

## 1. Resumo Quantitativo
- **Diretório público (`firebase.json`):** `public/` (`cleanUrls: true`, `trailingSlash: false`)
- **Total de URLs de conteúdo geradas:** **60**
- **Páginas-índice de navegação criadas:** **3** (`/editais/`, `/taf/`, `/ciclo/`)
- **URLs com `status_dados: "validado"` (`index, follow` + no `sitemap.xml`):** **49**
- **URLs com `status_dados: "pendente_validacao"` (`noindex, follow` + fora do `sitemap.xml`):** **11**
- **Total de URLs canônicas no `public/sitemap.xml`:** **61** (9 pré-existentes + 3 índices de cluster + 49 páginas validadas)

| Cluster | Rota Base | Total | Validadas (`index, follow`) | Pendentes (`noindex, follow`) |
|---|---|---:|---:|---:|
| A — Editais Verticalizados | `/editais/[slug]` | 25 | 19 | 6 |
| B — Índices Oficiais de TAF | `/taf/[slug]` | 20 | 17 | 3 |
| C — Ciclos & Rotinas | `/ciclo/[slug]` | 8 | 6 | 2 |
| D — Hubs do Radar 72h | `/radar/[slug]` | 7 | 7 | 0 |
| **Total Conteúdo** | — | **60** | **49** | **11** |

## 2. Observação Técnica de Telemetria (Google Analytics 4)
- O gerador extrai automaticamente a tag ativa do `public/index.html`, que hoje utiliza o **Google Analytics 4 oficial direto (`G-61Q5XTYCMX` via `gtag.js`)** com o evento de conversão `clique_cta_meuciclo` (em substituição ao `GTM-WHLK3Q8M` sem contêiner ativo).

## 3. Fluxo de Manutenção e Liberação das 11 Pendências
Consulte `PENDENCIAS_VALIDACAO.md` para a lista completa das 11 URLs pendentes. Basta preencher os campos oficiais nos arquivos em `data/seo/`, alternar `status_dados` para `"validado"` e executar:

```bash
node scripts/build-seo.mjs
node scripts/audit-seo.mjs
```

*(Deploy não executado automaticamente — aguardando validação antes de `firebase deploy --only hosting`.)*
