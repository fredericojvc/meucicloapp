import fs from 'fs';
import path from 'path';

const SITE_ORIGIN = 'https://meuciclo.app.br';
const ROOT = process.cwd();

// 1. Inspeciona firebase.json para descobrir o diretório público oficial
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8'));
const PUBLIC_DIR = path.resolve(ROOT, firebaseConfig?.hosting?.public || 'public');
const DATA_DIR = path.join(ROOT, 'data', 'seo');
const TEMPLATES_DIR = path.join(ROOT, 'templates');

// 2. Extrai URL oficial da Google Play e tag ativa do Google diretamente de public/index.html
const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
const playUrlMatch = indexHtml.match(/https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.meuciclo\.app/);
const PLAY_STORE_URL = playUrlMatch ? playUrlMatch[0] : 'https://play.google.com/store/apps/details?id=com.meuciclo.app';

const gaHeadMatch = indexHtml.match(/<!-- Google tag \(gtag\.js\) -->[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/);
const ANALYTICS_HEAD = gaHeadMatch
  ? gaHeadMatch[0].split('\n').map(l => '  ' + l.trimStart()).join('\n')
  : `  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-61Q5XTYCMX"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-61Q5XTYCMX');
  </script>`;

const ANALYTICS_CLICK = `  <!-- Rastreamento de Conversão do Google Analytics 4 (gtag.js) -->
  <script>
    document.addEventListener('click', function(e) {
      const target = e.target.closest('a, button');
      if (!target) return;
      const href = target.getAttribute('href') || '';
      const text = target.innerText.trim().replace(/\\s+/g, ' ');
      if (href.includes('play.google.com') || text.toUpperCase().includes('GRÁTIS') || text.includes('SALVAR ROTINA')) {
        if (typeof gtag === 'function') {
          gtag('event', 'clique_cta_meuciclo', {
            'texto_botao': text,
            'destino_url': href,
            'pagina_atual': window.location.pathname
          });
        }
      }
    });
  </script>`;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateBr(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso || '');
}

function buildSharedHeader(activeSection) {
  const isRadar = activeSection === 'radar';
  return `  <!-- Header Nav -->
  <header class="header-nav">
    <div class="nav-container">
      <a href="/" class="brand-logo" aria-label="Página inicial Meu Ciclo">
        <svg class="brand-icon-svg" viewBox="0 0 100 100" fill="none">
          <rect width="100" height="100" rx="20" fill="#0E213D"/>
          <path d="M 50 16 A 34 34 0 1 1 20 62" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"/>
          <polygon points="50,4 66,22 44,28" fill="#FFFFFF"/>
          <rect x="42" y="38" width="16" height="24" fill="#FFFFFF"/>
          <path d="M 42 56 L 50 50 L 58 56 L 58 64 L 50 58 L 42 64 Z" fill="#C59B27"/>
        </svg>
        <span>Meu Ciclo</span>
      </a>

      <nav aria-label="Navegação Principal">
        <ul class="nav-menu">
          <li class="nav-dropdown" id="nav-dropdown-func">
            <button type="button" class="nav-link nav-dropdown-btn" id="btn-dropdown-func" aria-expanded="false" aria-haspopup="true" aria-controls="dropdown-func-menu">
              <span>Funcionalidades</span>
              <svg class="dropdown-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div class="dropdown-menu dropdown-mega" id="dropdown-func-menu" role="menu" aria-labelledby="btn-dropdown-func">
              <div class="dropdown-col">
                <div class="dropdown-col-title">Módulos do App</div>
                <a href="/#tempo-meta" class="dropdown-item" role="menuitem">Tempo &amp; Meta</a>
                <a href="/#edital" class="dropdown-item" role="menuitem">Edital</a>
                <a href="/#ciclo" class="dropdown-item" role="menuitem">Ciclo &amp; Revisões</a>
                <a href="/#treino" class="dropdown-item" role="menuitem">Treino &amp; TAF</a>
                <a href="/#questoes" class="dropdown-item" role="menuitem">Questões &amp; Simulados</a>
              </div>
              <div class="dropdown-col dropdown-col-centrais">
                <div class="dropdown-col-title">Centrais Gratuitas (Web)</div>
                <a href="/editais" class="dropdown-central-item" role="menuitem">
                  <span class="dropdown-central-name">Editais Verticalizados</span>
                  <span class="dropdown-central-meta">25 concursos oficiais &bull; /editais</span>
                </a>
                <a href="/taf" class="dropdown-central-item" role="menuitem">
                  <span class="dropdown-central-name">Índices Oficiais de TAF</span>
                  <span class="dropdown-central-meta">20 tabelas + simulador &bull; /taf</span>
                </a>
                <a href="/ciclo" class="dropdown-central-item" role="menuitem">
                  <span class="dropdown-central-name">Ciclos de Estudos</span>
                  <span class="dropdown-central-meta">8 guias + rotinas &bull; /ciclo</span>
                </a>
              </div>
            </div>
          </li>
          <li><a href="/#planos" class="nav-link">Planos</a></li>
          <li><a href="/artigos/" class="nav-link">Artigos</a></li>
          <li>
            <a href="/concursos" class="nav-link${isRadar ? ' active' : ''}" title="Hub Radar de Concursos e Provas (72h)">
              <span>Radar 72h</span>
              <span class="nav-pill-radar">NOVO</span>
            </a>
          </li>
        </ul>
      </nav>

      <div class="nav-divider"></div>

      <div class="nav-actions">
        <a href="${PLAY_STORE_URL}" class="btn btn-gold btn-play" data-play-url="${PLAY_STORE_URL}">
          Começar 7 Dias Grátis
        </a>
        <button id="apple-menu-toggle" class="apple-menu-btn" aria-label="Abrir Menu de Navegação" aria-expanded="false">
          <span></span>
          <span></span>
        </button>
      </div>
    </div>
  </header>

  <div id="mobile-menu-overlay" class="mobile-menu-overlay" aria-hidden="true">
    <ul class="mobile-nav-list">
      <li class="mobile-accordion-item" id="mobile-accordion-item">
        <button type="button" class="mobile-accordion-btn" id="mobile-accordion-func" aria-expanded="false" aria-controls="mobile-func-submenu">
          <span>Funcionalidades &amp; Guias</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <ul class="mobile-submenu" id="mobile-func-submenu">
          <li><a href="/#tempo-meta" class="mobile-menu-link mobile-sublink">Tempo &amp; Meta</a></li>
          <li><a href="/#edital" class="mobile-menu-link mobile-sublink">Edital</a></li>
          <li><a href="/#ciclo" class="mobile-menu-link mobile-sublink">Ciclo &amp; Revisões</a></li>
          <li><a href="/#treino" class="mobile-menu-link mobile-sublink">Treino &amp; TAF</a></li>
          <li><a href="/#questoes" class="mobile-menu-link mobile-sublink">Questões &amp; Simulados</a></li>
          <li class="mobile-subhead">Centrais Gratuitas (Web)</li>
          <li><a href="/editais" class="mobile-menu-link mobile-sublink">25 Editais Verticalizados</a></li>
          <li><a href="/taf" class="mobile-menu-link mobile-sublink">20 Índices Oficiais de TAF</a></li>
          <li><a href="/ciclo" class="mobile-menu-link mobile-sublink">8 Ciclos de Estudos</a></li>
        </ul>
      </li>
      <li><a href="/#planos" class="mobile-menu-link">Planos</a></li>
      <li><a href="/artigos/" class="mobile-menu-link">Artigos</a></li>
      <li><a href="/concursos" class="mobile-menu-link">Radar Concursos &amp; Provas (72h)</a></li>
    </ul>
    <div style="margin-top: auto; padding-top: 1.25rem; text-align: center;">
      <a href="${PLAY_STORE_URL}" class="btn btn-gold btn-play" data-play-url="${PLAY_STORE_URL}" style="width: 100%; height: 50px;">
        COMEÇAR 7 DIAS GRÁTIS
      </a>
    </div>
  </div>`;
}

const SHARED_FOOTER = `  <!-- Rodapé Institucional -->
  <footer class="site-footer">
    <div class="container footer-flex">
      <div class="footer-col" style="max-width: 320px;">
        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
          <svg class="brand-icon-svg" style="width: 24px; height: 24px;" viewBox="0 0 100 100" fill="none">
            <rect width="100" height="100" rx="20" fill="#142E54"/>
            <path d="M 50 16 A 34 34 0 1 1 20 62" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"/>
            <polygon points="50,4 66,22 44,28" fill="#FFFFFF"/>
            <rect x="42" y="38" width="16" height="24" fill="#FFFFFF"/>
            <path d="M 42 56 L 50 50 L 58 56 L 58 64 L 50 58 L 42 64 Z" fill="#C59B27"/>
          </svg>
          <span style="font-weight: 800; color: var(--white); font-size: 1.1rem;">Meu Ciclo</span>
        </div>
        <p style="font-size: 0.85rem; color: var(--slate-400); line-height: 1.5;">
          A engenharia da sua preparação. Desenvolvido para pessoas de alta performance.
        </p>
      </div>

      <div class="footer-col">
        <h5>Canais &amp; Recursos</h5>
        <div style="display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.88rem;">
          <div>Radar: <a href="/concursos" style="color: var(--gold-light); font-weight: 600;">Concursos &amp; Provas (72h)</a></div>
          <div>Artigos: <a href="/artigos/" style="color: var(--gold-light); font-weight: 600;">Artigos &amp; Guias</a></div>
          <div>Editais: <a href="/editais" style="color: var(--gold-light); font-weight: 600;">25 Editais Verticalizados</a></div>
          <div>TAF: <a href="/taf" style="color: var(--gold-light); font-weight: 600;">20 Índices Oficiais de TAF</a></div>
          <div>Ciclos: <a href="/ciclo" style="color: var(--gold-light); font-weight: 600;">8 Guias de Ciclo de Estudos</a></div>
          <div>Contato: <a href="mailto:contato@meuciclo.app.br">contato@meuciclo.app.br</a></div>
          <div>Suporte: <a href="mailto:suporte@meuciclo.app.br">suporte@meuciclo.app.br</a></div>
        </div>
      </div>

      <div class="footer-col">
        <h5>Exclusão de Dados</h5>
        <p style="font-size: 0.85rem; color: var(--slate-400); line-height: 1.5;">
          Eliminação total e revogação de conta.<br>
          Arquitetura Local-First (SQLite/Room no aparelho).<br>
          <a href="/exclusao-de-dados" style="color: var(--gold-light); font-weight: 600;">Exclusão de Conta &amp; Dados</a>
        </p>
      </div>

      <div class="footer-col">
        <h5>Privacidade &amp; Tecnologia</h5>
        <p style="font-size: 0.85rem; color: var(--slate-400); line-height: 1.5;">
          Sem anúncios intrusivos. Google Play Billing.<br>
          <a href="/politica-de-privacidade" style="color: var(--gold-light); font-weight: 600;">Declaração de Privacidade</a><br>
          <a href="/termos-de-uso" style="color: var(--gold-light); font-weight: 600;">Termos de Uso</a>
        </p>
      </div>
    </div>

    <div class="container footer-meta-bar">
      <div class="footer-meta-copy">&copy; 2026 Meu Ciclo. Todos os direitos reservados.</div>
      <div class="footer-meta-links">
        <a href="/sobre">Sobre</a>
        <span class="meta-sep">|</span>
        <a href="/autor/frederico-juliano">Autor</a>
        <span class="meta-sep">|</span>
        <a href="/politica-de-privacidade">Política de Privacidade</a>
        <span class="meta-sep">|</span>
        <a href="/termos-de-uso">Termos de Uso</a>
        <span class="meta-sep">|</span>
        <a href="/exclusao-de-dados">Exclusão de Dados</a>
        <span class="meta-sep">|</span>
        <a href="mailto:contato@meuciclo.app.br">Fale Conosco</a>
      </div>
    </div>
  </footer>

  <!-- Modal QR Code Desktop -->
  <div id="qr-modal" class="qr-modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="qr-modal-title">
    <div class="qr-modal-card">
      <button id="qr-modal-close-btn" class="qr-modal-close" aria-label="Fechar modal">&times;</button>
      <div class="section-tag section-tag-gold" style="margin-bottom: 0.5rem;">Instale no Smartphone</div>
      <h3 id="qr-modal-title" style="font-size: 1.25rem; color: var(--brand-navy-950); margin-bottom: 0.4rem; font-weight: 800;">
        Abra o Meu Ciclo no seu celular
      </h3>
      <p style="font-size: 0.86rem; color: var(--slate-600); line-height: 1.45;">
        Aponte a câmera do seu Android para o QR Code abaixo e comece seus <strong>7 dias grátis</strong> na Google Play.
      </p>
      <div class="qr-modal-frame">
        <img src="/qrcode-play.svg" alt="QR Code para download do app Meu Ciclo na Google Play Store" width="170" height="170">
      </div>
      <div>
        <a id="qr-browser-direct-link" href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="width: 100%;">
          Abrir página na Google Play &rarr;
        </a>
      </div>
    </div>
  </div>`;

const SHARED_SCRIPTS = `  <script>
    document.addEventListener('DOMContentLoaded', function () {
      const PLAY_URL = "${PLAY_STORE_URL}";
      const qrModal = document.getElementById('qr-modal');
      const qrClose = document.getElementById('qr-modal-close-btn');
      const qrLink = document.getElementById('qr-browser-direct-link');

      function closeQr() {
        if (!qrModal) return;
        qrModal.classList.remove('active');
        qrModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }

      if (qrClose) qrClose.addEventListener('click', closeQr);
      if (qrModal) qrModal.addEventListener('click', e => { if (e.target === qrModal) closeQr(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') closeQr(); });

      document.querySelectorAll('.btn-play').forEach(btn => {
        btn.addEventListener('click', function (e) {
          if (window.innerWidth > 992 && qrModal) {
            e.preventDefault();
            if (qrLink) qrLink.href = this.getAttribute('data-play-url') || PLAY_URL;
            qrModal.classList.add('active');
            qrModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
          }
        });
      });

      const navDrop = document.getElementById('nav-dropdown-func');
      const btnDrop = document.getElementById('btn-dropdown-func');
      if (navDrop && btnDrop) {
        btnDrop.addEventListener('click', e => {
          e.stopPropagation();
          const open = navDrop.classList.toggle('open');
          btnDrop.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        document.addEventListener('click', e => {
          if (!navDrop.contains(e.target)) {
            navDrop.classList.remove('open');
            btnDrop.setAttribute('aria-expanded', 'false');
          }
        });
      }

      const menuBtn = document.getElementById('apple-menu-toggle');
      const mobileOverlay = document.getElementById('mobile-menu-overlay');
      if (menuBtn && mobileOverlay) {
        menuBtn.addEventListener('click', () => {
          const open = menuBtn.classList.toggle('active');
          mobileOverlay.classList.toggle('open', open);
          menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
          mobileOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
        });
      }

      const mobAccBtn = document.getElementById('mobile-accordion-func');
      const mobAccItem = document.getElementById('mobile-accordion-item');
      if (mobAccBtn && mobAccItem) {
        mobAccBtn.addEventListener('click', () => {
          const open = mobAccItem.classList.toggle('open');
          mobAccBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
    });
  </script>`;

function renderTemplate(tpl, vars) {
  let out = tpl;
  for (const [k, v] of Object.entries(vars)) {
    out = out.split(`{{${k}}}`).join(String(v ?? ''));
  }
  return out;
}

function buildFaqHtml(faqs) {
  return (faqs || []).map((f, idx) => `
          <details class="faq-item"${idx === 0 ? ' open' : ''}>
            <summary>${escapeHtml(f.q)}</summary>
            <p>${escapeHtml(f.a)}</p>
          </details>`).join('\n');
}

function buildRelatedHtml(list) {
  return (list || []).map(r => `
          <a href="${escapeHtml(r.url)}" class="related-card">
            <span class="related-tag">${escapeHtml(r.tag)}</span>
            <span class="related-title">${escapeHtml(r.titulo)}</span>
          </a>`).join('\n');
}

function buildGraphJsonLd(breadcrumbs, faqs) {
  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: b.item
      }))
    }
  ];
  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a
        }
      }))
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

// Carrega templates e JSONs
const tplEdital = fs.readFileSync(path.join(TEMPLATES_DIR, 'edital.html'), 'utf8');
const tplTaf = fs.readFileSync(path.join(TEMPLATES_DIR, 'taf.html'), 'utf8');
const tplCiclo = fs.readFileSync(path.join(TEMPLATES_DIR, 'ciclo.html'), 'utf8');
const tplRadar = fs.readFileSync(path.join(TEMPLATES_DIR, 'radar-hub.html'), 'utf8');
const tplHubIndex = fs.readFileSync(path.join(TEMPLATES_DIR, 'hub-index.html'), 'utf8');

const editaisData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'editais.json'), 'utf8'));
const tafData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'taf.json'), 'utf8'));
const ciclosData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'ciclos.json'), 'utf8'));
const radarData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'radar-hubs.json'), 'utf8'));

for (const dir of ['editais', 'taf', 'ciclo', 'radar']) {
  fs.mkdirSync(path.join(PUBLIC_DIR, dir), { recursive: true });
}

const validatedUrls = [];
const pendingItems = [];

// =========================================================================
// CLUSTER A — EDITAIS VERTICALIZADOS (25 páginas + /editais/index.html)
// =========================================================================
for (const item of editaisData) {
  const isValid = item.status_dados === 'validado';
  const canonical = `${SITE_ORIGIN}/editais/${item.slug}`;
  const robots = isValid ? 'index, follow' : 'noindex, follow';

  let bodyHtml = '';
  if (isValid) {
    const accordionsHtml = item.disciplinas.map((disc, dIdx) => {
      const topicsHtml = disc.topicos.map((top, tIdx) => {
        const tid = `d${dIdx}-t${tIdx}`;
        return `<li class="topic-item"><input type="checkbox" class="edital-topic-cb" id="${tid}" data-tid="${tid}"><label for="${tid}">${escapeHtml(top)}</label></li>`;
      }).join('\n              ');
      return `
        <details class="disc-accordion"${dIdx < 2 ? ' open' : ''}>
          <summary>
            <span>${escapeHtml(disc.nome)}</span>
            <span class="disc-badge">${disc.topicos.length} tópicos</span>
          </summary>
          <ul class="topic-list">
            ${topicsHtml}
          </ul>
        </details>`;
    }).join('\n');

    bodyHtml = `
      <section class="panel-card" id="edital-interactive-root" data-slug="${escapeHtml(item.slug)}">
        <h2>Árvore Verticalizada — ${item.total_disciplinas} Disciplinas e ${item.total_topicos} Tópicos</h2>
        <p class="panel-sub">Filtre ou marque os tópicos estudados abaixo para simular o controle do seu edital verticalizado.</p>

        <div class="progress-summary-bar">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <strong style="color: var(--brand-navy-950); font-size: 0.92rem;">Progresso Demonstrativo (Navegador)</strong>
            <span id="edital-progress-text" style="font-size: 0.86rem; font-weight: 800; color: var(--blue-accent);">0 de ${item.total_topicos} tópicos marcados (0%)</span>
          </div>
          <div class="progress-track"><div class="progress-fill" id="edital-progress-fill"></div></div>
          <div class="offline-hint">
            <span>ℹ️</span>
            <span>O progresso completo, a rotação do ciclo e a revisão espaçada automática (D+1 a D+360) ficam salvos offline no aplicativo Meu Ciclo.</span>
          </div>
        </div>

        <div class="edital-toolbar">
          <div class="filter-pills" role="tablist" aria-label="Filtro de tópicos do edital">
            <button type="button" class="filter-pill active" data-filter="all">Todos</button>
            <button type="button" class="filter-pill" data-filter="done">Estudado</button>
            <button type="button" class="filter-pill" data-filter="pending">Pendente</button>
          </div>
          <input type="search" id="edital-search-box" class="search-input" placeholder="Buscar assunto ou lei no edital..." aria-label="Buscar assunto no edital">
        </div>

        ${accordionsHtml}
      </section>`;
    validatedUrls.push({ loc: canonical, lastmod: item.ultima_atualizacao, changefreq: 'monthly', priority: '0.8', cluster: 'Editais', title: item.nome_curto });
  } else {
    bodyHtml = `
      <section class="panel-card">
        <h2>Estrutura do Edital Verticalizado</h2>
        <div class="pending-notice">
          <strong>Dados oficiais deste certame em consolidação a partir do edital vigente</strong>
          Para preservar rigor técnico e fidelidade à banca organizadora, a árvore verticalizada de ${escapeHtml(item.nome_curto)} não exibe estimativas nem tópicos aproximados. Assim que o JSON oficial for importado do catálogo do aplicativo, a lista interativa completa será liberada automaticamente nesta página.
        </div>
      </section>`;
    pendingItems.push({ cluster: 'Editais', slug: item.slug, url: canonical, file: 'data/seo/editais.json', nome: item.nome_curto });
  }

  const jsonLd = buildGraphJsonLd(
    [
      { name: 'Início', item: `${SITE_ORIGIN}/` },
      { name: 'Editais Verticalizados', item: `${SITE_ORIGIN}/editais/` },
      { name: item.nome_curto, item: canonical }
    ],
    item.faqs
  );

  const html = renderTemplate(tplEdital, {
    ANALYTICS_HEAD,
    ANALYTICS_CLICK,
    SHARED_HEADER: buildSharedHeader('editais'),
    SHARED_FOOTER,
    SHARED_SCRIPTS,
    PLAY_STORE_URL,
    SEO_TITLE: escapeHtml(item.seo_title),
    SEO_DESCRIPTION: escapeHtml(item.seo_description),
    ROBOTS: robots,
    CANONICAL: canonical,
    JSON_LD: jsonLd,
    NOME_CURTO: escapeHtml(item.nome_curto),
    AREA: escapeHtml(item.area),
    H1: escapeHtml(item.h1),
    SUBTITULO: escapeHtml(item.subtitulo),
    STATUS_CLASS: isValid ? 'validado' : 'pendente',
    STATUS_LABEL: isValid ? 'Dados Oficiais Validados' : 'Em Consolidação Oficial',
    EDITAL_REFERENCIA: escapeHtml(item.edital_referencia),
    ULTIMA_ATUALIZACAO_BR: formatDateBr(item.ultima_atualizacao),
    EDITAL_BODY_HTML: bodyHtml,
    FAQ_HTML: buildFaqHtml(item.faqs),
    RELATED_HTML: buildRelatedHtml(item.relacionados)
  });

  fs.writeFileSync(path.join(PUBLIC_DIR, 'editais', `${item.slug}.html`), html, 'utf8');
}

// Índice /editais/index.html
const editaisIndexHtml = renderTemplate(tplHubIndex, {
  ANALYTICS_HEAD,
  ANALYTICS_CLICK,
  SHARED_HEADER: buildSharedHeader('editais'),
  SHARED_FOOTER,
  SHARED_SCRIPTS,
  PLAY_STORE_URL,
  SEO_TITLE: 'Editais Verticalizados de Concursos Públicos | Meu Ciclo',
  SEO_DESCRIPTION: 'Explore 25 editais verticalizados de concursos federais, policiais, fiscais, bancários e tribunais prontos para organizar seu ciclo de estudos.',
  CANONICAL: `${SITE_ORIGIN}/editais/`,
  JSON_LD: buildGraphJsonLd([
    { name: 'Início', item: `${SITE_ORIGIN}/` },
    { name: 'Editais Verticalizados', item: `${SITE_ORIGIN}/editais/` }
  ], []),
  CLUSTER_NAME: 'Editais Verticalizados',
  TAG_CLASS: 'section-tag-gold',
  CLUSTER_BADGE: 'CATÁLOGO DE EDITAIS VERTICALIZADOS',
  H1: 'Editais Verticalizados de Concursos Públicos',
  SUBTITULO: 'Consulte a estrutura completa de disciplinas e tópicos dos principais concursos do Brasil para transformar seu edital em um ciclo de estudos executável.',
  LIST_TITLE: 'Todos os Editais Mapeados (25 Certames)',
  LIST_SUBTITLE: 'Selecione um certame abaixo para filtrar tópicos, acompanhar seu progresso e estruturar revisões espaçadas.',
  HUB_CARDS_HTML: editaisData.map(it => {
    const ok = it.status_dados === 'validado';
    return `
          <a href="/editais/${escapeHtml(it.slug)}" class="hub-card">
            <div>
              <div class="hub-card-top">
                <span class="hub-card-tag">${escapeHtml(it.area)}</span>
                <span class="hub-status ${ok ? 'ok' : 'pending'}">${ok ? `${it.total_disciplinas} disc. · ${it.total_topicos} tóp.` : 'Em consolidação'}</span>
              </div>
              <h3 style="margin-top: 0.5rem;">${escapeHtml(it.nome_curto)}</h3>
              <p style="margin-top: 0.35rem;">${escapeHtml(it.edital_referencia)}</p>
            </div>
            <span class="hub-card-cta">Abrir edital verticalizado &rarr;</span>
          </a>`;
  }).join('\n')
});
fs.writeFileSync(path.join(PUBLIC_DIR, 'editais', 'index.html'), editaisIndexHtml, 'utf8');

// =========================================================================
// CLUSTER B — ÍNDICES OFICIAIS DE TAF (20 páginas + /taf/index.html)
// =========================================================================
for (const item of tafData) {
  const isValid = item.status_dados === 'validado';
  const canonical = `${SITE_ORIGIN}/taf/${item.slug}`;
  const robots = isValid ? 'index, follow' : 'noindex, follow';

  let bodyHtml = '';
  if (!isValid) {
    bodyHtml = `
      <section class="panel-card">
        <h2>Tabela Oficial de Índices Físicos</h2>
        <div class="pending-notice">
          <strong>Dados oficiais deste certame em consolidação a partir do edital vigente</strong>
          Não publicamos índices mínimos aproximados ou de fontes não verificadas. Assim que os anexos oficiais do TAF de ${escapeHtml(item.nome)} forem validados na base do Meu Ciclo, a tabela masculino/feminino e o comparador interativo serão ativados nesta página.
        </div>
      </section>`;
    pendingItems.push({ cluster: 'TAF', slug: item.slug, url: canonical, file: 'data/seo/taf.json', nome: item.nome });
  } else if (item.sem_taf) {
    bodyHtml = `
      <section class="panel-card">
        <h2>Exigência Oficial de TAF — ${escapeHtml(item.nome)}</h2>
        <div class="pending-notice" style="background: var(--emerald-50); border-color: rgba(16,185,129,0.35); border-left-color: var(--emerald-500); color: var(--emerald-text);">
          <strong style="color: #064E3B;">Situação validada no edital (${escapeHtml(item.edital_referencia)}): Sem TAF</strong>
          Na referência vigente analisada, este certame não prevê etapa eliminatória de Teste de Aptidão Física (TAF). Ainda assim, manter uma ficha regular de condicionamento físico no aplicativo Meu Ciclo auxilia na resistência cognitiva e na preparação para futuras alterações de edital.
        </div>
      </section>`;
    validatedUrls.push({ loc: canonical, lastmod: item.ultima_atualizacao, changefreq: 'monthly', priority: '0.8', cluster: 'TAF', title: item.nome });
  } else {
    const renderRows = (list) => list.map(t => `
              <tr>
                <td><strong>${escapeHtml(t.nome)}</strong>${t.tempo_prova ? `<br><span style="font-size:0.78rem;color:var(--slate-500);">Tempo limite: ${escapeHtml(t.tempo_prova)}</span>` : ''}</td>
                <td><strong>${escapeHtml(t.indice_formatado)}</strong></td>
                <td>${t.teto_formatado ? escapeHtml(t.teto_formatado) : 'Aprovação mínima'}</td>
                <td>${t.tentativas ? `${t.tentativas} tentativa${t.tentativas > 1 ? 's' : ''}` : 'Conforme edital'}</td>
              </tr>`).join('');

    const embeddedJson = JSON.stringify({ masculino: item.masculino, feminino: item.feminino });

    bodyHtml = `
      <section class="panel-card">
        <h2>Tabela Oficial — Masculino (${escapeHtml(item.carater)})</h2>
        <p class="panel-sub">Índices mínimos consolidados diretamente de ${escapeHtml(item.edital_referencia)}.</p>
        <div class="taf-table-wrap">
          <table class="taf-table">
            <thead>
              <tr><th>Teste Físico</th><th>Índice Mínimo</th><th>Pontuação Máxima / Teto</th><th>Tentativas</th></tr>
            </thead>
            <tbody>${renderRows(item.masculino)}</tbody>
          </table>
        </div>
      </section>

      <section class="panel-card">
        <h2>Tabela Oficial — Feminino (${escapeHtml(item.carater)})</h2>
        <p class="panel-sub">Índices mínimos consolidados diretamente de ${escapeHtml(item.edital_referencia)}.</p>
        <div class="taf-table-wrap">
          <table class="taf-table">
            <thead>
              <tr><th>Teste Físico</th><th>Índice Mínimo</th><th>Pontuação Máxima / Teto</th><th>Tentativas</th></tr>
            </thead>
            <tbody>${renderRows(item.feminino)}</tbody>
          </table>
        </div>
      </section>

      <section class="panel-card" id="taf-sim-root">
        <div class="edital-toolbar" style="margin-bottom: 0.75rem;">
          <div>
            <h2>Simulador Rápido de Aprovação no TAF</h2>
            <p class="panel-sub" style="margin-bottom: 0;">Escolha a tabela e digite sua marca atual para comparar com o corte oficial.</p>
          </div>
          <div class="filter-pills">
            <button type="button" class="filter-pill taf-sex-btn active" data-sex="M">Masculino</button>
            <button type="button" class="filter-pill taf-sex-btn" data-sex="F">Feminino</button>
          </div>
        </div>
        <script type="application/json" id="taf-data-json">${embeddedJson}</script>
        <div id="taf-sim-grid" class="taf-sim-grid"></div>
      </section>`;
    validatedUrls.push({ loc: canonical, lastmod: item.ultima_atualizacao, changefreq: 'monthly', priority: '0.8', cluster: 'TAF', title: item.nome });
  }

  const jsonLd = buildGraphJsonLd(
    [
      { name: 'Início', item: `${SITE_ORIGIN}/` },
      { name: 'Índices Oficiais de TAF', item: `${SITE_ORIGIN}/taf/` },
      { name: item.nome, item: canonical }
    ],
    item.faqs
  );

  const html = renderTemplate(tplTaf, {
    ANALYTICS_HEAD,
    ANALYTICS_CLICK,
    SHARED_HEADER: buildSharedHeader('taf'),
    SHARED_FOOTER,
    SHARED_SCRIPTS,
    PLAY_STORE_URL,
    SEO_TITLE: escapeHtml(item.seo_title),
    SEO_DESCRIPTION: escapeHtml(item.seo_description),
    ROBOTS: robots,
    CANONICAL: canonical,
    JSON_LD: jsonLd,
    NOME: escapeHtml(item.nome),
    CARREIRA: escapeHtml(item.carreira),
    H1: escapeHtml(item.h1),
    SUBTITULO: escapeHtml(item.subtitulo),
    STATUS_CLASS: isValid ? 'validado' : 'pendente',
    STATUS_LABEL: isValid ? (item.sem_taf ? 'Validado · Sem TAF' : 'Índices Oficiais Validados') : 'Em Consolidação Oficial',
    EDITAL_REFERENCIA: escapeHtml(item.edital_referencia),
    ULTIMA_ATUALIZACAO_BR: formatDateBr(item.ultima_atualizacao),
    TAF_BODY_HTML: bodyHtml,
    FAQ_HTML: buildFaqHtml(item.faqs),
    RELATED_HTML: buildRelatedHtml(item.relacionados)
  });

  fs.writeFileSync(path.join(PUBLIC_DIR, 'taf', `${item.slug}.html`), html, 'utf8');
}

// Índice /taf/index.html
const tafIndexHtml = renderTemplate(tplHubIndex, {
  ANALYTICS_HEAD,
  ANALYTICS_CLICK,
  SHARED_HEADER: buildSharedHeader('taf'),
  SHARED_FOOTER,
  SHARED_SCRIPTS,
  PLAY_STORE_URL,
  SEO_TITLE: 'Índices Oficiais de TAF: Concursos Policiais e Militares | Meu Ciclo',
  SEO_DESCRIPTION: 'Consulte tabelas oficiais de TAF masculino e feminino para PF, PRF, EsPCEx, ESA, EEAR, EPCAR, EFOMM, PMs, PCs e Bombeiros com simulador de corte.',
  CANONICAL: `${SITE_ORIGIN}/taf/`,
  JSON_LD: buildGraphJsonLd([
    { name: 'Início', item: `${SITE_ORIGIN}/` },
    { name: 'Índices Oficiais de TAF', item: `${SITE_ORIGIN}/taf/` }
  ], []),
  CLUSTER_NAME: 'Índices Oficiais de TAF',
  TAG_CLASS: 'section-tag-taf',
  CLUSTER_BADGE: 'PREPARAÇÃO FÍSICA & TAF',
  H1: 'Índices Oficiais de TAF — Carreiras Policiais e Militares',
  SUBTITULO: 'Tabelas oficiais masculino e feminino para você simular seu desempenho atual frente às notas de corte e integrar seus treinos ao ciclo de estudos.',
  LIST_TITLE: 'Todos os TAFs Mapeados (20 Órgãos e Escolas)',
  LIST_SUBTITLE: 'Selecione a carreira para abrir a tabela oficial de testes físicos e o simulador interativo.',
  HUB_CARDS_HTML: tafData.map(it => {
    const ok = it.status_dados === 'validado';
    const badge = !ok ? 'Em consolidação' : it.sem_taf ? 'Sem TAF (validado)' : `${it.masculino.length} testes oficiais`;
    return `
          <a href="/taf/${escapeHtml(it.slug)}" class="hub-card">
            <div>
              <div class="hub-card-top">
                <span class="hub-card-tag">${escapeHtml(it.carreira)}</span>
                <span class="hub-status ${ok ? 'ok' : 'pending'}">${escapeHtml(badge)}</span>
              </div>
              <h3 style="margin-top: 0.5rem;">TAF — ${escapeHtml(it.nome)}</h3>
              <p style="margin-top: 0.35rem;">${escapeHtml(it.edital_referencia)}</p>
            </div>
            <span class="hub-card-cta">Ver índices e simulador &rarr;</span>
          </a>`;
  }).join('\n')
});
fs.writeFileSync(path.join(PUBLIC_DIR, 'taf', 'index.html'), tafIndexHtml, 'utf8');

// =========================================================================
// CLUSTER C — CICLOS & ROTINAS / ESTUDO LIVRE (8 páginas + /ciclo/index.html)
// =========================================================================
for (const item of ciclosData) {
  const isValid = item.status_dados === 'validado';
  const canonical = `${SITE_ORIGIN}/ciclo/${item.slug}`;
  const robots = isValid ? 'index, follow' : 'noindex, follow';

  let bodyHtml = '';
  if (!isValid) {
    bodyHtml = `
      <section class="panel-card">
        <h2>Estrutura do Ciclo — ${escapeHtml(item.nome_curto)}</h2>
        <div class="pending-notice">
          <strong>Dados oficiais deste certame em consolidação a partir do edital vigente</strong>
          A matriz programática detalhada para ${escapeHtml(item.nome_curto)} aguarda validação oficial antes de ser publicada. Enquanto isso, você já pode usar o simulador semanal abaixo e o modo Estudo Livre no app Meu Ciclo.
        </div>
        <ul class="pilares-list" style="margin-top: 1.25rem;">
          ${item.pilares.map(p => `<li>${escapeHtml(p)}</li>`).join('\n          ')}
        </ul>
      </section>`;
    pendingItems.push({ cluster: 'Ciclos', slug: item.slug, url: canonical, file: 'data/seo/ciclos.json', nome: item.titulo });
  } else {
    const discHtml = (item.disciplinas_base && item.disciplinas_base.length > 0)
      ? `
      <section class="panel-card">
        <h2>Áreas e Disciplinas de Referência</h2>
        <p class="panel-sub">Estrutura consolidada a partir de ${escapeHtml(item.edital_referencia)}.</p>
        ${item.disciplinas_base.map((d, i) => `
          <details class="disc-accordion"${i === 0 ? ' open' : ''}>
            <summary><span>${escapeHtml(d.nome)}</span><span class="disc-badge">${d.topicos.length} tópicos</span></summary>
            <ul class="topic-list">${d.topicos.map(t => `<li class="topic-item"><span>• ${escapeHtml(t)}</span></li>`).join('')}</ul>
          </details>`).join('')}
      </section>`
      : '';

    bodyHtml = `
      <section class="panel-card">
        <h2>Pilares do Ciclo — ${escapeHtml(item.nome_curto)}</h2>
        <p class="panel-sub">Princípios práticos baseados em ciência da aprendizagem, intercalação e memória ativa.</p>
        <ul class="pilares-list">
          ${item.pilares.map(p => `<li>${escapeHtml(p)}</li>`).join('\n          ')}
        </ul>
      </section>
      ${discHtml}`;
    validatedUrls.push({ loc: canonical, lastmod: item.ultima_atualizacao, changefreq: 'monthly', priority: '0.8', cluster: 'Ciclos', title: item.titulo });
  }

  const jsonLd = buildGraphJsonLd(
    [
      { name: 'Início', item: `${SITE_ORIGIN}/` },
      { name: 'Ciclos & Rotinas', item: `${SITE_ORIGIN}/ciclo/` },
      { name: item.nome_curto, item: canonical }
    ],
    item.faqs
  );

  const html = renderTemplate(tplCiclo, {
    ANALYTICS_HEAD,
    ANALYTICS_CLICK,
    SHARED_HEADER: buildSharedHeader('ciclo'),
    SHARED_FOOTER,
    SHARED_SCRIPTS,
    PLAY_STORE_URL,
    SEO_TITLE: escapeHtml(item.seo_title),
    SEO_DESCRIPTION: escapeHtml(item.seo_description),
    ROBOTS: robots,
    CANONICAL: canonical,
    JSON_LD: jsonLd,
    NOME_CURTO: escapeHtml(item.nome_curto),
    CATEGORIA: escapeHtml(item.categoria),
    H1: escapeHtml(item.h1),
    SUBTITULO: escapeHtml(item.subtitulo),
    STATUS_CLASS: isValid ? 'validado' : 'pendente',
    STATUS_LABEL: isValid ? 'Metodologia & Dados Validados' : 'Matriz em Consolidação Oficial',
    EDITAL_REFERENCIA: escapeHtml(item.edital_referencia),
    ULTIMA_ATUALIZACAO_BR: formatDateBr(item.ultima_atualizacao),
    HORAS_DEFAULT: item.horas_sugeridas_dia,
    DIAS_DEFAULT: item.dias_sugeridos_semana,
    CICLO_BODY_HTML: bodyHtml,
    FAQ_HTML: buildFaqHtml(item.faqs),
    RELATED_HTML: buildRelatedHtml(item.relacionados)
  });

  fs.writeFileSync(path.join(PUBLIC_DIR, 'ciclo', `${item.slug}.html`), html, 'utf8');
}

// Índice /ciclo/index.html
const cicloIndexHtml = renderTemplate(tplHubIndex, {
  ANALYTICS_HEAD,
  ANALYTICS_CLICK,
  SHARED_HEADER: buildSharedHeader('ciclo'),
  SHARED_FOOTER,
  SHARED_SCRIPTS,
  PLAY_STORE_URL,
  SEO_TITLE: 'Ciclos de Estudos e Rotinas (ENEM, Faculdade, 2h e 4h Líquidas) | Meu Ciclo',
  SEO_DESCRIPTION: 'Guias práticos de ciclo de estudos para vestibulares, faculdade, certificações financeiras e rotinas de 2h ou 4h líquidas por dia.',
  CANONICAL: `${SITE_ORIGIN}/ciclo/`,
  JSON_LD: buildGraphJsonLd([
    { name: 'Início', item: `${SITE_ORIGIN}/` },
    { name: 'Ciclos & Rotinas', item: `${SITE_ORIGIN}/ciclo/` }
  ], []),
  CLUSTER_NAME: 'Ciclos & Rotinas',
  TAG_CLASS: 'section-tag-gold',
  CLUSTER_BADGE: 'EXAMES, ESTUDO LIVRE & ROTINAS',
  H1: 'Ciclos de Estudos & Rotinas de Alta Performance',
  SUBTITULO: 'Modelos práticos de ciclo para vestibulares, graduação, certificações e rotinas reais de 2h ou 4h líquidas com blocos 52/17 e Pomodoro.',
  LIST_TITLE: 'Todos os Guias de Ciclo e Rotina (8 Guias)',
  LIST_SUBTITLE: 'Escolha seu perfil abaixo e simule sua alocação semanal de blocos líquidos.',
  HUB_CARDS_HTML: ciclosData.map(it => {
    const ok = it.status_dados === 'validado';
    return `
          <a href="/ciclo/${escapeHtml(it.slug)}" class="hub-card">
            <div>
              <div class="hub-card-top">
                <span class="hub-card-tag">${escapeHtml(it.categoria)}</span>
                <span class="hub-status ${ok ? 'ok' : 'pending'}">${ok ? 'Validado' : 'Em consolidação'}</span>
              </div>
              <h3 style="margin-top: 0.5rem;">${escapeHtml(it.titulo)}</h3>
              <p style="margin-top: 0.35rem;">${escapeHtml(it.edital_referencia)}</p>
            </div>
            <span class="hub-card-cta">Abrir guia e simulador &rarr;</span>
          </a>`;
  }).join('\n')
});
fs.writeFileSync(path.join(PUBLIC_DIR, 'ciclo', 'index.html'), cicloIndexHtml, 'utf8');

// =========================================================================
// CLUSTER D — 7 HUBS DO RADAR 72h (sem sobrescrever /concursos.html)
// =========================================================================
for (const item of radarData) {
  const isValid = item.status_dados === 'validado';
  const canonical = `${SITE_ORIGIN}/radar/${item.slug}`;
  const robots = isValid ? 'index, follow' : 'noindex, follow';

  const jsonLd = buildGraphJsonLd(
    [
      { name: 'Início', item: `${SITE_ORIGIN}/` },
      { name: 'Radar 72h', item: `${SITE_ORIGIN}/concursos` },
      { name: item.nome, item: canonical }
    ],
    item.faqs
  );

  const html = renderTemplate(tplRadar, {
    ANALYTICS_HEAD,
    ANALYTICS_CLICK,
    SHARED_HEADER: buildSharedHeader('radar'),
    SHARED_FOOTER,
    SHARED_SCRIPTS,
    PLAY_STORE_URL,
    SEO_TITLE: escapeHtml(item.seo_title),
    SEO_DESCRIPTION: escapeHtml(item.seo_description),
    ROBOTS: robots,
    CANONICAL: canonical,
    JSON_LD: jsonLd,
    NOME: escapeHtml(item.nome),
    H1: escapeHtml(item.h1),
    SUBTITULO: escapeHtml(item.subtitulo),
    KEYWORDS_JSON: JSON.stringify(item.keywords),
    FAQ_HTML: buildFaqHtml(item.faqs),
    RELATED_HTML: buildRelatedHtml(item.relacionados)
  });

  fs.writeFileSync(path.join(PUBLIC_DIR, 'radar', `${item.slug}.html`), html, 'utf8');
  if (isValid) {
    validatedUrls.push({ loc: canonical, lastmod: item.ultima_atualizacao, changefreq: 'daily', priority: '0.8', cluster: 'Radar 72h', title: item.nome });
  } else {
    pendingItems.push({ cluster: 'Radar 72h', slug: item.slug, url: canonical, file: 'data/seo/radar-hubs.json', nome: item.nome });
  }
}

// =========================================================================
// SINCRONIZA LISTA AUTOMÁTICA DE ARTIGOS NA PÁGINA DO AUTOR
// =========================================================================
const authorPagePath = path.join(PUBLIC_DIR, 'autor', 'frederico-juliano.html');
if (fs.existsSync(authorPagePath)) {
  const artigosDir = path.join(PUBLIC_DIR, 'artigos');
  const articleFiles = fs.readdirSync(artigosDir).filter(f => f.endsWith('.html') && f !== 'index.html');
  const articlesMeta = articleFiles.map(file => {
    const html = fs.readFileSync(path.join(artigosDir, file), 'utf8');
    const slug = file.replace(/\.html$/, '');
    const title = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || slug;
    const desc = (html.match(/<meta\s+name="description"\s+content="([^"]+)"/) || [])[1] || '';
    const isoDate = (html.match(/<time\s+datetime="(\d{4}-\d{2}-\d{2})"/) || [])[1] || '2026-01-01';
    const readTime = (html.match(/(\d+\s*min\s*de\s*leitura)/i) || [])[1] || '5 min de leitura';
    return { slug, title, desc, isoDate, readTime };
  }).sort((a, b) => b.isoDate.localeCompare(a.isoDate));

  const cardsHtml = `<!-- AUTHOR_ARTICLES_START -->\n        <div class="author-articles-grid">\n${articlesMeta
    .map(a => `          <a href="/artigos/${a.slug}" class="author-article-card">\n            <div>\n              <div class="author-article-meta">${formatDateBr(a.isoDate)} &bull; ${escapeHtml(a.readTime)}</div>\n              <div class="author-article-title" style="margin-top: 0.45rem;">${escapeHtml(a.title)}</div>\n              <p class="author-article-excerpt" style="margin-top: 0.45rem;">${escapeHtml(a.desc)}</p>\n            </div>\n            <div class="author-article-cta">Ler artigo completo &rarr;</div>\n          </a>`)
    .join('\n\n')}\n        </div>\n        <!-- AUTHOR_ARTICLES_END -->`;

  const authorHtml = fs.readFileSync(authorPagePath, 'utf8');
  const updatedAuthorHtml = authorHtml.replace(/<!-- AUTHOR_ARTICLES_START -->[\s\S]*?<!-- AUTHOR_ARTICLES_END -->/, cardsHtml);
  fs.writeFileSync(authorPagePath, updatedAuthorHtml, 'utf8');
}

// =========================================================================
// ATUALIZA sitemap.xml (preservando rotas existentes + índices + validadas)
// =========================================================================
const baseRoutes = [
  { loc: `${SITE_ORIGIN}/`, lastmod: '2026-12-29', changefreq: 'daily', priority: '1.0' },
  { loc: `${SITE_ORIGIN}/sobre`, lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.7' },
  { loc: `${SITE_ORIGIN}/autor/frederico-juliano`, lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.7' },
  { loc: `${SITE_ORIGIN}/concursos`, lastmod: '2026-12-29', changefreq: 'daily', priority: '0.9' },
  { loc: `${SITE_ORIGIN}/editais/`, lastmod: '2026-12-29', changefreq: 'weekly', priority: '0.9' },
  { loc: `${SITE_ORIGIN}/taf/`, lastmod: '2026-12-29', changefreq: 'weekly', priority: '0.9' },
  { loc: `${SITE_ORIGIN}/ciclo/`, lastmod: '2026-12-29', changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE_ORIGIN}/artigos/`, lastmod: '2026-11-24', changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE_ORIGIN}/artigos/perigo-estudar-baseado-em-palpites`, lastmod: '2026-11-24', changefreq: 'monthly', priority: '0.8' },
  { loc: `${SITE_ORIGIN}/artigos/releitura-marca-texto-sabotando-estudos`, lastmod: '2026-11-23', changefreq: 'monthly', priority: '0.8' },
  { loc: `${SITE_ORIGIN}/artigos/terceirizar-mente-inteligencia-artificial`, lastmod: '2026-11-18', changefreq: 'monthly', priority: '0.8' },
  ...validatedUrls.map(u => ({ loc: u.loc, lastmod: u.lastmod, changefreq: u.changefreq, priority: u.priority })),
  { loc: `${SITE_ORIGIN}/politica-de-privacidade`, lastmod: '2026-11-16', changefreq: 'monthly', priority: '0.5' },
  { loc: `${SITE_ORIGIN}/termos-de-uso`, lastmod: '2026-11-16', changefreq: 'monthly', priority: '0.5' },
  { loc: `${SITE_ORIGIN}/exclusao-de-dados`, lastmod: '2026-11-16', changefreq: 'monthly', priority: '0.4' }
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${baseRoutes
  .map(r => `  <url>\n    <loc>${r.loc}</loc>\n    <lastmod>${r.lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`)
  .join('\n')}\n</urlset>\n`;

fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

// =========================================================================
// RELATÓRIOS: PENDENCIAS_VALIDACAO.md e RELATORIO_SEO_60_URLS.md
// =========================================================================
const pendenciasMd = `# Pendências de Validação Oficial — SEO Programático (Meu Ciclo)

Data da última geração: **2026-12-29**

As **${pendingItems.length} URLs** abaixo foram geradas com estrutura semântica completa, mas marcadas com \`"status_dados": "pendente_validacao"\` e \`<meta name="robots" content="noindex, follow">\` — portanto **excluídas do \`sitemap.xml\`** até a importação dos respectivos editais/índices oficiais (regra E-E-A-T contra dados estimados).

| # | Cluster | Certame / Guia | URL Estática | Arquivo JSON |
|---|---|---|---|---|
${pendingItems.map((p, i) => `| ${i + 1} | ${p.cluster} | ${p.nome} | ${p.url} | \`${p.file}\` (slug: \`${p.slug}\`) |`).join('\n')}

## Como liberar cada URL no \`sitemap.xml\`
1. Abra o arquivo JSON correspondente em \`data/seo/\`.
2. Localize o objeto pelo campo \`"slug"\`.
3. Preencha os dados oficiais conferidos no edital vigente (\`disciplinas\` em \`editais.json\` / \`ciclos.json\`, ou \`masculino\` e \`feminino\` em \`taf.json\`).
4. Atualize \`"edital_referencia"\`, \`"ultima_atualizacao"\` e mude \`"status_dados"\` para \`"validado"\`.
5. Rode \`node scripts/build-seo.mjs\` e \`node scripts/audit-seo.mjs\`. A página passará automaticamente para \`index, follow\` e entrará no \`public/sitemap.xml\`.
`;

fs.writeFileSync(path.join(ROOT, 'PENDENCIAS_VALIDACAO.md'), pendenciasMd, 'utf8');

const countByCluster = (arr) => ({
  total: arr.length,
  validado: arr.filter(x => x.status_dados === 'validado').length,
  pendente: arr.filter(x => x.status_dados === 'pendente_validacao').length
});
const cA = countByCluster(editaisData);
const cB = countByCluster(tafData);
const cC = countByCluster(ciclosData);
const cD = countByCluster(radarData);

const relatorioMd = `# Relatório de SEO Programático — 60 URLs Estáticas (Meu Ciclo)

Gerado automaticamente por \`scripts/build-seo.mjs\` em **2026-12-29**.

## 1. Resumo Quantitativo
- **Diretório público (\`firebase.json\`):** \`public/\` (\`cleanUrls: true\`, \`trailingSlash: false\`)
- **Total de URLs de conteúdo geradas:** **60**
- **Páginas-índice de navegação criadas:** **3** (\`/editais/\`, \`/taf/\`, \`/ciclo/\`)
- **URLs com \`status_dados: "validado"\` (\`index, follow\` + no \`sitemap.xml\`):** **${validatedUrls.length}**
- **URLs com \`status_dados: "pendente_validacao"\` (\`noindex, follow\` + fora do \`sitemap.xml\`):** **${pendingItems.length}**
- **Total de URLs canônicas no \`public/sitemap.xml\`:** **${baseRoutes.length}** (9 pré-existentes + 3 índices de cluster + ${validatedUrls.length} páginas validadas)

| Cluster | Rota Base | Total | Validadas (\`index, follow\`) | Pendentes (\`noindex, follow\`) |
|---|---|---:|---:|---:|
| A — Editais Verticalizados | \`/editais/[slug]\` | ${cA.total} | ${cA.validado} | ${cA.pendente} |
| B — Índices Oficiais de TAF | \`/taf/[slug]\` | ${cB.total} | ${cB.validado} | ${cB.pendente} |
| C — Ciclos & Rotinas | \`/ciclo/[slug]\` | ${cC.total} | ${cC.validado} | ${cC.pendente} |
| D — Hubs do Radar 72h | \`/radar/[slug]\` | ${cD.total} | ${cD.validado} | ${cD.pendente} |
| **Total Conteúdo** | — | **60** | **${validatedUrls.length}** | **${pendingItems.length}** |

## 2. Observação Técnica de Telemetria (Google Analytics 4)
- O gerador extrai automaticamente a tag ativa do \`public/index.html\`, que hoje utiliza o **Google Analytics 4 oficial direto (\`G-61Q5XTYCMX\` via \`gtag.js\`)** com o evento de conversão \`clique_cta_meuciclo\` (em substituição ao \`GTM-WHLK3Q8M\` sem contêiner ativo).

## 3. Fluxo de Manutenção e Liberação das ${pendingItems.length} Pendências
Consulte \`PENDENCIAS_VALIDACAO.md\` para a lista completa das ${pendingItems.length} URLs pendentes. Basta preencher os campos oficiais nos arquivos em \`data/seo/\`, alternar \`status_dados\` para \`"validado"\` e executar:

\`\`\`bash
node scripts/build-seo.mjs
node scripts/audit-seo.mjs
\`\`\`

*(Deploy não executado automaticamente — aguardando validação antes de \`firebase deploy --only hosting\`.)*
`;

fs.writeFileSync(path.join(ROOT, 'RELATORIO_SEO_60_URLS.md'), relatorioMd, 'utf8');

console.log(`\n✓ Build SEO concluído com sucesso!`);
console.log(`  • 60 páginas de conteúdo + 3 índices de cluster gerados em ${PUBLIC_DIR}`);
console.log(`  • Validadas (index, follow + sitemap): ${validatedUrls.length}`);
console.log(`  • Pendentes (noindex, follow + PENDENCIAS_VALIDACAO.md): ${pendingItems.length}`);
console.log(`  • Total de URLs no public/sitemap.xml: ${baseRoutes.length}`);
