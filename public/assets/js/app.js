document.addEventListener('DOMContentLoaded', function () {
  // ========================================================================
  // 1. TEMA CLARO / ESCURO (html.dark)
  // ========================================================================
  const themeBtn = document.getElementById('theme-toggle');
  const rootEl = document.documentElement;

  function syncThemeButton() {
    if (!themeBtn) return;
    const isDark = rootEl.classList.contains('dark');
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
  }

  syncThemeButton();
  themeBtn?.addEventListener('click', function () {
    const nextDark = !rootEl.classList.contains('dark');
    rootEl.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('meuciclo_theme', nextDark ? 'dark' : 'light');
    } catch (_) {}
    syncThemeButton();
  });

  // ========================================================================
  // 2. MENU MOBILE
  // ========================================================================
  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(open) {
    if (!mobileBtn || !mobileDrawer) return;
    mobileDrawer.hidden = !open;
    mobileBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  mobileBtn?.addEventListener('click', function () {
    setDrawerOpen(mobileDrawer.hidden);
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  // ========================================================================
  // 3. GALERIA DO HERO + LIGHTBOX (ABRE SOMENTE AO CLICAR)
  // ========================================================================
  const HERO_SCREENS = {
    ciclo: {
      src: '/images/ciclo-app-real.png',
      alt: 'Captura real da tela de Ciclo de Estudos no aplicativo Meu Ciclo para Android, mostrando a sequência do dia e progresso das disciplinas',
      caption: 'Ciclo de Estudos: próxima matéria e progresso do ciclo'
    },
    tempo: {
      src: '/images/tempo-meta-app-real.png',
      alt: 'Captura real da tela de Tempo e Meta no aplicativo Meu Ciclo para Android, exibindo o gráfico da rotina diária de 24 horas e meta semanal',
      caption: 'Tempo & Meta: rotina real de 24 horas e meta semanal'
    },
    edital: {
      src: '/images/edital-app-real.png',
      alt: 'Captura real da tela de Edital Verticalizado no aplicativo Meu Ciclo para Android, com disciplinas e tópicos marcados por progresso',
      caption: 'Edital Verticalizado: tópicos organizados por disciplina'
    },
    timer: {
      src: '/images/timer-app-real.png',
      alt: 'Captura real da tela do Timer no aplicativo Meu Ciclo para Android, com contagem líquida, regra 52/17 e sons de foco',
      caption: 'Timer: contagem de horas líquidas, 52/17, Pomodoro e sons de foco'
    },
    desempenho: {
      src: '/images/desempenho-app-real.png',
      alt: 'Captura real da tela de Desempenho no aplicativo Meu Ciclo para Android, destacando acertos e matérias com mais erros',
      caption: 'Desempenho: acompanhamento de acertos e prioridades por matéria'
    },
    taf: {
      src: '/images/taf-app-real.png',
      alt: 'Captura real da tela de Treino e TAF no aplicativo Meu Ciclo para Android, exibindo metas físicas e evolução nos exercícios',
      caption: 'Treino & TAF: índices físicos e acompanhamento de evolução'
    }
  };

  const heroImg = document.getElementById('hero-preview-img');
  const heroCaption = document.getElementById('hero-preview-caption');
  const heroZoomBtn = document.getElementById('hero-zoom-btn');

  document.querySelectorAll('[data-hero-screen]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.heroScreen;
      const item = HERO_SCREENS[key];
      if (!item || !heroImg) return;
      document.querySelectorAll('[data-hero-screen]').forEach((t) => {
        t.setAttribute('aria-selected', String(t === tab));
      });
      heroImg.src = item.src;
      heroImg.alt = item.alt;
      if (heroCaption) heroCaption.textContent = item.caption;
      if (heroZoomBtn) {
        heroZoomBtn.dataset.zoomSrc = item.src;
        heroZoomBtn.dataset.zoomAlt = item.alt;
        heroZoomBtn.dataset.zoomCaption = item.caption;
      }
    });
  });

  // Lightbox global para qualquer print com [data-zoom-src]
  const lightbox = document.getElementById('screen-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox(src, alt, caption, trigger) {
    if (!lightbox || !lightboxImg) return;
    lastTrigger = trigger || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lastTrigger?.focus();
  }

  document.querySelectorAll('[data-zoom-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(
        btn.dataset.zoomSrc,
        btn.dataset.zoomAlt,
        btn.dataset.zoomCaption,
        btn
      );
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      if (mobileDrawer && !mobileDrawer.hidden) setDrawerOpen(false);
    }
  });

  // ========================================================================
  // 4. SIMULADOR INTERATIVO 24H TEMPO & META + PRINT REAL
  // ========================================================================
  (function initTempoMetaPreview() {
    const DEFAULTS = [
      { id: 'DORMIR', name: 'Sono e Descanso', short: 'Sono', color: '#7C3AED', hours: 8.0, max: 12 },
      { id: 'ESTUDAR', name: 'Estudo Líquido', short: 'Estudo', color: '#2563EB', hours: 3.0, max: 12 },
      { id: 'TRABALHAR', name: 'Trabalho / Aulas', short: 'Trabalho', color: '#0D9488', hours: 8.0, max: 14 },
      { id: 'DESLOCAMENTO', name: 'Deslocamento', short: 'Transporte', color: '#EA580C', hours: 1.5, max: 6 },
      { id: 'REFEICAO', name: 'Refeições & Família', short: 'Família', color: '#E11D48', hours: 2.5, max: 8 },
      { id: 'LAZER', name: 'Lazer / Treino', short: 'Lazer', color: '#16A34A', hours: 0.5, max: 6 }
    ];

    let categories = DEFAULTS.map((c) => ({ ...c }));
    let activeDays = new Set([1, 2, 3, 4, 5]);

    const svg = document.getElementById('sim-donut-svg');
    const pctEl = document.getElementById('sim-donut-pct');
    const filledEl = document.getElementById('sim-rotina-filled');
    const saldoEl = document.getElementById('sim-saldo-text');
    const legendEl = document.getElementById('sim-legend-list');
    const listEl = document.getElementById('sim-categories-list');
    const weeklyEl = document.getElementById('sim-weekly-display');
    const resetBtn = document.getElementById('sim-reset-btn');
    if (!svg || !listEl) return;

    const fmtH = (v) => Number(v).toFixed(1).replace('.', ',') + 'h';
    const polar = (cx, cy, r, deg) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };
    const arc = (cx, cy, r, start, end) => {
      const clamped = Math.min(end, start + 359.8);
      const p1 = polar(cx, cy, r, start);
      const p2 = polar(cx, cy, r, clamped);
      const large = clamped - start <= 180 ? 0 : 1;
      return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    };

    function render() {
      const total = Number(categories.reduce((s, c) => s + c.hours, 0).toFixed(1));
      const study = categories.find((c) => c.id === 'ESTUDAR')?.hours || 0;
      const free = Number((24 - total).toFixed(1));
      const pct = Math.min(100, Math.round((total / 24) * 100));

      const base = Math.max(24, total);
      let cursor = 0;
      const paths = categories
        .filter((c) => c.hours > 0)
        .map((c) => {
          const sweep = (c.hours / base) * 360;
          const d = arc(60, 60, 44, cursor, cursor + sweep);
          cursor += sweep;
          return `<path d="${d}" fill="none" stroke="${c.color}" stroke-width="12" />`;
        })
        .join('');

      svg.innerHTML = `<circle cx="60" cy="60" r="44" fill="none" stroke="#CBD5E1" stroke-width="12" />${paths}`;
      pctEl.textContent = `${pct}%`;
      filledEl.textContent = `${fmtH(total)} / 24,0h preenchidas`;
      saldoEl.textContent = free < 0 ? `Excede ${fmtH(Math.abs(free))}` : `${fmtH(free)} livres no dia`;
      saldoEl.style.color = free < 0 ? '#DC2626' : 'var(--emerald-text)';
      weeklyEl.textContent = `${fmtH(study * activeDays.size)} líquidas / semana`;

      legendEl.innerHTML = categories
        .map(
          (c) =>
            `<div style="display:flex;align-items:center;gap:5px;font-size:0.66rem;color:var(--text-body);">
              <span style="width:7px;height:7px;border-radius:99px;background:${c.color};flex-shrink:0;"></span>
              <span>${c.short}</span>
              <strong style="margin-left:auto;color:var(--text-heading);font-variant-numeric:tabular-nums;">${fmtH(c.hours)}</strong>
            </div>`
        )
        .join('');
    }

    function mountSliders() {
      listEl.innerHTML = categories
        .map(
          (c) =>
            `<div class="sim-slider-item">
              <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:2px;">
                <label for="sl-${c.id}">${c.name}</label>
                <strong id="val-${c.id}" style="font-variant-numeric:tabular-nums;">${fmtH(c.hours)}</strong>
              </div>
              <input id="sl-${c.id}" type="range" min="0" max="${c.max}" step="0.5" value="${c.hours}" style="width:100%;accent-color:${c.color};margin:0;" />
            </div>`
        )
        .join('');

      categories.forEach((c) => {
        const input = document.getElementById(`sl-${c.id}`);
        input?.addEventListener('input', (e) => {
          c.hours = Number(e.target.value);
          const valEl = document.getElementById(`val-${c.id}`);
          if (valEl) valEl.textContent = fmtH(c.hours);
          render();
        });
      });
    }

    document.querySelectorAll('#sim-days-row .sim-day-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = Number(btn.dataset.day);
        if (activeDays.has(day)) {
          if (activeDays.size === 1) return;
          activeDays.delete(day);
          btn.classList.remove('active');
          btn.setAttribute('aria-pressed', 'false');
        } else {
          activeDays.add(day);
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
        }
        render();
      });
    });

    document.querySelectorAll('[data-tm-view]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.tmView;
        document.querySelectorAll('[data-tm-view]').forEach((t) =>
          t.setAttribute('aria-selected', String(t.dataset.tmView === mode))
        );
        document.getElementById('tm-panel-simulador').hidden = mode !== 'simulador';
        document.getElementById('tm-panel-print').hidden = mode !== 'print';
      });
    });

    resetBtn?.addEventListener('click', () => {
      categories = DEFAULTS.map((c) => ({ ...c }));
      activeDays = new Set([1, 2, 3, 4, 5]);
      document.querySelectorAll('#sim-days-row .sim-day-btn').forEach((btn) => {
        const active = activeDays.has(Number(btn.dataset.day));
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      mountSliders();
      render();
    });

    mountSliders();
    render();
  })();

  // ========================================================================
  // 5. FILTRO DE EDITAIS POR ÁREA (#edital)
  // ========================================================================
  const editalFilterBtns = document.querySelectorAll('[data-edital-filter]');
  const editalCards = document.querySelectorAll('[data-edital-area]');

  editalFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const area = btn.dataset.editalFilter;
      editalFilterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      editalCards.forEach((card) => {
        const match = area === 'todos' || card.dataset.editalArea === area;
        card.hidden = !match;
      });
    });
  });

  // ========================================================================
  // 6. ABAS ACESSÍVEIS DOS MÓDULOS (CICLO, QUESTÕES, TREINO & TAF)
  // ========================================================================
  function bindTabGroup(attrName, panelPrefix) {
    const tabs = document.querySelectorAll(`[${attrName}]`);
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute(attrName);
        tabs.forEach((t) => {
          const active = t === tab;
          t.setAttribute('aria-selected', String(active));
          const panel = document.getElementById(`${panelPrefix}-${t.getAttribute(attrName)}`);
          if (panel) panel.hidden = !active;
        });

        // Atualizar imagem correspondente se existir atributo data-img-target
        const imgTargetId = tab.dataset.imgTarget;
        if (imgTargetId) {
          const img = document.getElementById(imgTargetId);
          if (img && tab.dataset.imgSrc) {
            img.src = tab.dataset.imgSrc;
            img.alt = tab.dataset.imgAlt || img.alt;
          }
          const cap = document.getElementById(`${imgTargetId}-caption`);
          if (cap && tab.dataset.imgCaption) {
            cap.textContent = tab.dataset.imgCaption;
          }
          const zoomBtn = document.getElementById(`${imgTargetId}-zoom`);
          if (zoomBtn && tab.dataset.imgSrc) {
            zoomBtn.dataset.zoomSrc = tab.dataset.imgSrc;
            zoomBtn.dataset.zoomAlt = tab.dataset.imgAlt || '';
            zoomBtn.dataset.zoomCaption = tab.dataset.imgCaption || '';
          }
        }
      });
    });
  }

  bindTabGroup('data-ciclo-tab', 'ciclo-panel');
  bindTabGroup('data-questoes-tab', 'questoes-panel');
  bindTabGroup('data-treino-tab', 'treino-panel');

  // ========================================================================
  // 7. PRÉVIA DE 4 SEGUNDOS DOS SONS DE FOCO (#timer)
  // ========================================================================
  let activeAudio = null;
  let activeAudioBtn = null;
  let audioTimer = null;

  function stopFocusAudio() {
    if (audioTimer) {
      clearTimeout(audioTimer);
      audioTimer = null;
    }
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('playing');
      activeAudioBtn.setAttribute('aria-pressed', 'false');
      const label = activeAudioBtn.querySelector('span');
      if (label) label.textContent = 'Ouvir 4s';
      activeAudioBtn = null;
    }
  }

  document.querySelectorAll('[data-sound-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasSame = activeAudioBtn === btn;
      stopFocusAudio();
      if (wasSame) return;

      const src = btn.dataset.soundSrc;
      if (!src) return;
      const audio = new Audio(src);
      audio.volume = 0.65;
      activeAudio = audio;
      activeAudioBtn = btn;
      btn.classList.add('playing');
      btn.setAttribute('aria-pressed', 'true');
      const label = btn.querySelector('span');
      if (label) label.textContent = 'Parar';

      audio.play().catch(() => stopFocusAudio());
      audioTimer = setTimeout(stopFocusAudio, 4000);
      audio.addEventListener('ended', stopFocusAudio);
    });
  });
});
