# Relatório de SEO Programático — 60 URLs Estáticas (Meu Ciclo)

Gerado automaticamente por `scripts/build-seo.mjs` em **2026-12-29**.

## 1. Resumo Quantitativo
- **Diretório público (`firebase.json`):** `public/` (`cleanUrls: true`, `trailingSlash: false`)
- **Total de URLs de conteúdo geradas:** **60**
- **Páginas-índice de navegação criadas:** **3** (`/editais/`, `/taf/`, `/ciclo/`)
- **URLs com `status_dados: "validado"` (`index, follow` + no `sitemap.xml`):** **60**
- **URLs com `status_dados: "pendente_validacao"` (`noindex, follow` + fora do `sitemap.xml`):** **0**
- **Total de URLs canônicas no `public/sitemap.xml`:** **76** (9 pré-existentes + 3 índices de cluster + 60 páginas validadas)

| Cluster | Rota Base | Total | Validadas (`index, follow`) | Pendentes (`noindex, follow`) |
|---|---|---:|---:|---:|
| A — Editais Verticalizados | `/editais/[slug]` | 25 | 25 | 0 |
| B — Índices Oficiais de TAF | `/taf/[slug]` | 20 | 20 | 0 |
| C — Ciclos & Rotinas | `/ciclo/[slug]` | 8 | 8 | 0 |
| D — Hubs do Concursos abertos | `/radar/[slug]` | 7 | 7 | 0 |
| **Total Conteúdo** | — | **60** | **60** | **0** |

## 2. Observação Técnica de Telemetria (Google Analytics 4)
- O gerador extrai automaticamente a tag ativa do `public/index.html`, que hoje utiliza o **Google Analytics 4 oficial direto (`G-61Q5XTYCMX` via `gtag.js`)** com o evento de conversão `clique_cta_meuciclo` (em substituição ao `GTM-WHLK3Q8M` sem contêiner ativo).

## 3. Fluxo de Manutenção e Liberação das 0 Pendências
Consulte `PENDENCIAS_VALIDACAO.md` para a lista completa das 0 URLs pendentes. Basta preencher os campos oficiais nos arquivos em `data/seo/`, alternar `status_dados` para `"validado"` e executar:

```bash
node scripts/build-seo.mjs
node scripts/audit-seo.mjs
```

*(Deploy não executado automaticamente — aguardando validação antes de `firebase deploy --only hosting`.)*
