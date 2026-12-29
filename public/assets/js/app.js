    document.addEventListener('DOMContentLoaded', function () {
      const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.meuciclo.app";

      // Modal Desktop QR Code
      const qrModal = document.getElementById('qr-modal');
      const qrModalClose = document.getElementById('qr-modal-close-btn');
      const qrDirectLink = document.getElementById('qr-browser-direct-link');

      function isDesktopScreen() {
        return window.innerWidth > 992;
      }

      function openQrModal(targetUrl) {
        if (!qrModal) return;
        if (qrDirectLink) {
          qrDirectLink.href = targetUrl || PLAY_STORE_URL;
        }
        qrModal.classList.add('active');
        qrModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }

      function closeQrModal() {
        if (!qrModal) return;
        qrModal.classList.remove('active');
        qrModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }

      if (qrModalClose) {
        qrModalClose.addEventListener('click', closeQrModal);
      }

      if (qrModal) {
        qrModal.addEventListener('click', function (e) {
          if (e.target === qrModal) {
            closeQrModal();
          }
        });
      }

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && qrModal && qrModal.classList.contains('active')) {
          closeQrModal();
        }
      });

      // Disparo de Play Store CTAs
      document.querySelectorAll('.btn-play').forEach(btn => {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          const target = this.getAttribute('data-play-url') || PLAY_STORE_URL;

          // Se estiver em Desktop (> 992px), exibe modal com QR Code
          if (isDesktopScreen()) {
            openQrModal(target);
          } else {
            // Em mobile/tablet, abre direto na Google Play Store
            window.open(target, '_blank', 'noopener,noreferrer');
          }
        });
      });

      // Menu Mobile Sanduíche Apple Style
      const menuBtn = document.getElementById('apple-menu-toggle');
      const mobileOverlay = document.getElementById('mobile-menu-overlay');
      const mobileLinks = document.querySelectorAll('.mobile-menu-link');

      if (menuBtn && mobileOverlay) {
        function toggleMenu() {
          const isOpen = mobileOverlay.classList.contains('open');
          if (isOpen) {
            mobileOverlay.classList.remove('open');
            menuBtn.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            mobileOverlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
          } else {
            mobileOverlay.classList.add('open');
            menuBtn.classList.add('active');
            menuBtn.setAttribute('aria-expanded', 'true');
            mobileOverlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
          }
        }

        menuBtn.addEventListener('click', toggleMenu);

        mobileLinks.forEach(link => {
          link.addEventListener('click', () => {
            mobileOverlay.classList.remove('open');
            menuBtn.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            mobileOverlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
          });
        });
      }

      // Dropdown Desktop Funcionalidades (suporte a clique e acessibilidade)
      const navDropdown = document.getElementById('nav-dropdown-func');
      const navDropdownBtn = document.getElementById('btn-dropdown-func');
      if (navDropdown && navDropdownBtn) {
        navDropdownBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          const isOpen = navDropdown.classList.toggle('active');
          navDropdownBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        document.addEventListener('click', function(e) {
          if (!navDropdown.contains(e.target)) {
            navDropdown.classList.remove('active');
            navDropdownBtn.setAttribute('aria-expanded', 'false');
          }
        });

        navDropdown.querySelectorAll('.dropdown-item').forEach(item => {
          item.addEventListener('click', () => {
            navDropdown.classList.remove('active');
            navDropdownBtn.setAttribute('aria-expanded', 'false');
          });
        });
      }

      // Acordeão Mobile Funcionalidades
      const mobileAccordionBtn = document.getElementById('mobile-accordion-func');
      const mobileAccordionItem = mobileAccordionBtn ? mobileAccordionBtn.closest('.mobile-accordion-item') : null;
      if (mobileAccordionBtn && mobileAccordionItem) {
        mobileAccordionBtn.addEventListener('click', function(e) {
          e.preventDefault();
          const isOpen = mobileAccordionItem.classList.toggle('open');
          mobileAccordionBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
      }

      // ========================================================================
      // SIMULADOR INTERATIVO TEMPO & META (100% FIEL À TELA REAL TempoMetaScreen.kt)
      // ========================================================================
      (function initTempoMetaRealSimulator() {
        const donutSvg = document.getElementById('sim-donut-svg');
        const donutPct = document.getElementById('sim-donut-pct');
        const legendList = document.getElementById('sim-legend-list');
        const rotinaFilled = document.getElementById('sim-rotina-filled');
        const saldoPill = document.getElementById('sim-saldo-pill');
        const catListEl = document.getElementById('sim-categories-list');
        const sugCard = document.getElementById('sim-suggestion-card');
        const sugText = document.getElementById('sim-suggestion-text');
        const weeklyDisplay = document.getElementById('sim-weekly-display');
        const realLabel = document.getElementById('sim-real-label');
        const ctaBtn = document.getElementById('tempo-meta-cta');
        const dayButtons = document.querySelectorAll('#sim-days-row .sim-day-btn');
        const addCatBtn = document.getElementById('sim-btn-add-cat');

        const editorOverlay = document.getElementById('sim-inline-editor');
        const editorTitle = document.getElementById('sim-editor-title');
        const editorName = document.getElementById('sim-editor-name');
        const editorColors = document.getElementById('sim-editor-colors');
        const editorDelete = document.getElementById('sim-editor-delete');
        const editorCancel = document.getElementById('sim-editor-cancel');
        const editorClose = document.getElementById('sim-editor-close');
        const editorSave = document.getElementById('sim-editor-save');

        if (!donutSvg || !catListEl) return;

        const PALETTE = ['#7C3AED', '#2563EB', '#0D9488', '#EA580C', '#E11D48', '#16A34A', '#4F46E5', '#DB2777'];
        const ICONS = {
          moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
          book: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
          briefcase: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
          car: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
          utensils: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
          gamepad: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="2"/></svg>',
          sparkles: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>'
        };

        let categories = [
          { id: 'DORMIR', nome: 'Sono e Descanso', nomeCurto: 'Sono', icone: 'moon', cor: '#7C3AED', horas: 8.0, maxHoras: 14, protegida: false },
          { id: 'ESTUDAR', nome: 'Estudo Líquido', nomeCurto: 'Estudo', icone: 'book', cor: '#2563EB', horas: 3.0, maxHoras: 14, protegida: true },
          { id: 'TRABALHAR', nome: 'Trabalho / Emprego Formal', nomeCurto: 'Trabalho', icone: 'briefcase', cor: '#0D9488', horas: 8.0, maxHoras: 16, protegida: false },
          { id: 'DESLOCAMENTO', nome: 'Deslocamento / Transporte', nomeCurto: 'Transporte', icone: 'car', cor: '#EA580C', horas: 1.5, maxHoras: 8, protegida: false },
          { id: 'REFEICAO', nome: 'Refeições, Higiene & Família', nomeCurto: 'Refeições', icone: 'utensils', cor: '#E11D48', horas: 2.5, maxHoras: 10, protegida: false },
          { id: 'LAZER', nome: 'Lazer / Projetos', nomeCurto: 'Lazer', icone: 'gamepad', cor: '#16A34A', horas: 0.5, maxHoras: 10, protegida: false }
        ];
        let activeDays = new Set([1, 2, 3, 4, 5]);
        let editingId = null;
        let selectedColor = '#4F46E5';

        function fmtH(h) { return Number(h).toFixed(1).replace('.', ',') + 'h'; }
        function fmtCompactH(h) { return Math.abs(h - Math.round(h)) < 0.01 ? `${Math.round(h)}h` : fmtH(h); }
        function fmtPct(p) { return Number(p).toFixed(1).replace('.', ',') + '%'; }
        function shortName(nome) {
          const clean = String(nome || '').trim();
          if (!clean) return 'Categoria';
          const before = clean.split('/')[0].split(',')[0].trim();
          if (before.length <= 12) return before;
          return before.split(/\s+/)[0].slice(0, 12);
        }

        function polarToCartesian(cx, cy, r, angleDeg) {
          const rad = (angleDeg * Math.PI) / 180;
          return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
        }

        function describeArc(cx, cy, r, startAngle, endAngle) {
          const start = polarToCartesian(cx, cy, r, startAngle);
          const end = polarToCartesian(cx, cy, r, endAngle);
          const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
          return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
        }

        function renderDonutAndSummary() {
          const total = Math.round(categories.reduce((s, c) => s + c.horas, 0) * 2) / 2;
          const pct = Math.round((total / 24) * 100);
          const over = total > 24.001;
          const free = over ? 0 : Math.round((24 - total) * 2) / 2;
          const excess = over ? Math.round((total - 24) * 2) / 2 : 0;
          const study = categories.filter(c => c.id === 'ESTUDAR').reduce((s, c) => s + c.horas, 0);
          const weekly = Math.round(study * activeDays.size * 2) / 2;

          // SVG Donut (idêntico a GraficoAnelRotina)
          const active = categories.filter(c => c.horas > 0);
          const base = Math.max(24, total);
          const gap = active.length > 1 ? 2.2 : 0;
          let svgInner = `<circle cx="60" cy="60" r="47" fill="none" stroke="#E2E8F0" stroke-width="14"/>`;
          let cursor = -90;
          active.forEach(c => {
            const sweep = (c.horas / base) * 360;
            const visible = Math.max(1.5, sweep - gap);
            const start = cursor + gap / 2;
            const end = start + Math.min(visible, 359.5);
            svgInner += `<path d="${describeArc(60, 60, 47, start, end)}" fill="none" stroke="${c.cor}" stroke-width="14" stroke-linecap="butt"/>`;
            cursor += sweep;
          });
          donutSvg.innerHTML = svgInner;

          donutPct.textContent = `${pct}%`;
          donutPct.classList.toggle('over', over);

          // Legenda compacta
          const legendItems = active.length ? active : categories;
          legendList.innerHTML = '';
          legendItems.forEach(c => {
            const row = document.createElement('div');
            row.className = 'sim-legend-row';
            const dot = document.createElement('span');
            dot.className = 'sim-legend-dot';
            dot.style.background = c.cor;
            dot.innerHTML = (ICONS[c.icone] || ICONS.sparkles).replace(/width="16" height="16"/g, 'width="9" height="9"');
            const txt = document.createElement('span');
            const nameStrong = document.createElement('strong');
            nameStrong.textContent = c.nomeCurto;
            const hStrong = document.createElement('strong');
            hStrong.textContent = fmtH(c.horas);
            txt.append(nameStrong, ' — ', hStrong, ` (${fmtPct((c.horas / 24) * 100)})`);
            row.append(dot, txt);
            legendList.appendChild(row);
          });

          // Resumo 24h
          rotinaFilled.classList.toggle('over', over);
          rotinaFilled.querySelector('span').textContent = `${fmtH(total)} / 24h preenchidas`;
          saldoPill.classList.toggle('over', over);
          saldoPill.querySelector('span').textContent = over ? `+${fmtH(excess)} acima` : `${fmtH(free)} livre`;

          // Sugestão Dinâmica (idêntica a gerarSugestaoRotina)
          const isWeekdays = activeDays.size === 5 && [1, 2, 3, 4, 5].every(d => activeDays.has(d));
          const daysDesc = activeDays.size === 7
            ? 'todos os dias'
            : isWeekdays
              ? 'nos dias úteis'
              : activeDays.size === 1
                ? 'no dia selecionado'
                : activeDays.size === 0
                  ? 'na semana'
                  : `nos ${activeDays.size} dias escolhidos`;
          const optimizable = categories
            .filter(c => c.id !== 'ESTUDAR' && c.id !== 'DORMIR' && c.id !== 'TRABALHAR' && c.horas > 0)
            .sort((a, b) => b.horas - a.horas)[0];

          let suggestion = '';
          if (over) {
            const target = optimizable ? optimizable.nomeCurto.toLowerCase() : 'compromissos secundários';
            suggestion = `Sua rotina passou ${fmtH(excess)} do limite de 24h. Reduza ${target} ou redistribua horários para manter o plano realista.`;
          } else if (study <= 0 || activeDays.size === 0) {
            suggestion = 'Defina suas horas de Estudo Líquido e selecione os dias da semana para calcular sua meta semanal.';
          } else if (free <= 1.0) {
            const tip = optimizable && optimizable.id === 'DESLOCAMENTO'
              ? 'Tempo livre baixo — considere otimizar deslocamento ou revisar áudios no trajeto.'
              : optimizable
                ? `Tempo livre baixo — considere otimizar ${optimizable.nomeCurto.toLowerCase()}.`
                : 'Tempo livre baixo — proteja pausas curtas para evitar fadiga.';
            suggestion = `Para bater a meta, mantenha ${fmtCompactH(study)} de estudo ${daysDesc}. ${tip}`;
          } else if (total <= 22) {
            suggestion = `Ritmo sustentável: ${fmtCompactH(study)} ${daysDesc} (${fmtCompactH(weekly)}/semana) com ${fmtH(free)} de margem para imprevistos.`;
          } else {
            suggestion = `Para bater a meta, mantenha ${fmtCompactH(study)} de estudo ${daysDesc} e preserve ${fmtH(free)} livres para descanso.`;
          }

          sugCard.classList.toggle('alert', over);
          sugText.innerHTML = '';
          const boldPrefix = document.createElement('strong');
          boldPrefix.textContent = 'Sugestão: ';
          sugText.append(boldPrefix, suggestion);

          // Meta Semanal + Real vs Ideal + CTA da seção
          const weeklyNum = weekly.toFixed(1).replace('.', ',');
          weeklyDisplay.textContent = `${weeklyNum} horas líquidas / semana`;
          realLabel.textContent = `Real ${fmtH(total)}`;
          realLabel.style.color = over ? '#DC2626' : '#1565C0';

          if (ctaBtn) {
            ctaBtn.textContent = `Começar Grátis com meu Ciclo de ${weeklyNum}h Semanais`;
          }
        }

        function styleSlider(slider, cor) {
          const pct = (parseFloat(slider.value) / parseFloat(slider.max)) * 100;
          slider.style.setProperty('--slider-color', cor);
          slider.style.background = `radial-gradient(circle, rgba(255,255,255,0.65) 1.5px, transparent 1.7px) 0 50% / 14px 12px repeat-x, linear-gradient(to right, ${cor} 0%, ${cor} ${pct}%, ${cor}2E ${pct}%, ${cor}2E 100%)`;
        }

        function renderCategories() {
          catListEl.innerHTML = '';
          categories.forEach(cat => {
            const card = document.createElement('div');
            card.className = 'sim-cat-row-card';

            const top = document.createElement('div');
            top.className = 'sim-cat-row-top';

            const iconCircle = document.createElement('div');
            iconCircle.className = 'sim-cat-icon-circle';
            iconCircle.style.background = cat.cor;
            iconCircle.innerHTML = ICONS[cat.icone] || ICONS.sparkles;

            const info = document.createElement('div');
            info.className = 'sim-cat-info';
            const nameEl = document.createElement('div');
            nameEl.className = 'sim-cat-name';
            nameEl.textContent = cat.nome;
            const hoursEl = document.createElement('div');
            hoursEl.className = 'sim-cat-hours';
            hoursEl.style.color = cat.cor;
            hoursEl.textContent = fmtH(cat.horas);
            info.append(nameEl, hoursEl);

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'sim-cat-edit-btn';
            editBtn.setAttribute('aria-label', `Editar ${cat.nome}`);
            editBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
            editBtn.addEventListener('click', () => openEditor(cat));

            top.append(iconCircle, info, editBtn);

            const slider = document.createElement('input');
            slider.type = 'range';
            slider.className = 'm3-slider';
            slider.min = '0';
            slider.max = String(cat.maxHoras);
            slider.step = '0.5';
            slider.value = String(cat.horas);
            slider.setAttribute('aria-label', `Horas de ${cat.nome}`);
            styleSlider(slider, cat.cor);

            slider.addEventListener('input', () => {
              cat.horas = Math.round(parseFloat(slider.value) * 2) / 2;
              hoursEl.textContent = fmtH(cat.horas);
              styleSlider(slider, cat.cor);
              renderDonutAndSummary();
            });

            card.append(top, slider);
            catListEl.appendChild(card);
          });
        }

        function renderColorDots() {
          editorColors.innerHTML = '';
          PALETTE.forEach(hex => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sim-color-dot-btn' + (hex === selectedColor ? ' selected' : '');
            btn.style.background = hex;
            btn.setAttribute('aria-label', `Selecionar cor ${hex}`);
            btn.addEventListener('click', () => {
              selectedColor = hex;
              renderColorDots();
            });
            editorColors.appendChild(btn);
          });
        }

        function openEditor(cat) {
          editingId = cat ? cat.id : null;
          editorTitle.textContent = cat ? 'Editar categoria' : 'Nova categoria';
          editorName.value = cat ? cat.nome : '';
          selectedColor = cat ? cat.cor : '#4F46E5';
          editorDelete.style.display = cat && !cat.protegida ? 'inline-block' : 'none';
          renderColorDots();
          editorOverlay.classList.add('open');
          editorOverlay.setAttribute('aria-hidden', 'false');
          editorName.focus();
        }

        function closeEditor() {
          editorOverlay.classList.remove('open');
          editorOverlay.setAttribute('aria-hidden', 'true');
        }

        if (addCatBtn) addCatBtn.addEventListener('click', () => openEditor(null));
        if (editorCancel) editorCancel.addEventListener('click', closeEditor);
        if (editorClose) editorClose.addEventListener('click', closeEditor);
        if (editorOverlay) editorOverlay.addEventListener('click', e => { if (e.target === editorOverlay) closeEditor(); });

        if (editorDelete) {
          editorDelete.addEventListener('click', () => {
            if (!editingId) return;
            categories = categories.filter(c => c.id !== editingId || c.protegida);
            closeEditor();
            renderCategories();
            renderDonutAndSummary();
          });
        }

        if (editorSave) {
          editorSave.addEventListener('click', () => {
            const nome = editorName.value.trim();
            if (!nome) return;
            if (editingId) {
              categories = categories.map(c => c.id === editingId ? { ...c, nome, nomeCurto: shortName(nome), cor: selectedColor } : c);
            } else {
              categories.push({
                id: 'CUSTOM_' + Date.now(),
                nome,
                nomeCurto: shortName(nome),
                icone: 'sparkles',
                cor: selectedColor,
                horas: 1.0,
                maxHoras: 12,
                protegida: false
              });
            }
            closeEditor();
            renderCategories();
            renderDonutAndSummary();
          });
        }

        dayButtons.forEach(btn => {
          btn.addEventListener('click', function () {
            const day = parseInt(this.dataset.day, 10);
            if (activeDays.has(day)) {
              activeDays.delete(day);
              this.classList.remove('active');
            } else {
              activeDays.add(day);
              this.classList.add('active');
            }
            renderDonutAndSummary();
          });
        });

        renderCategories();
        renderDonutAndSummary();
      })();

      // ========================================================================
      // INTERATIVIDADE DO EDITAL VERTICALIZADO (BUSCA & FILTROS)
      // ========================================================================
      const editalSearch = document.getElementById('edital-search-input');
      const editalPills = document.querySelectorAll('.edital-filter-pill');
      const editalCards = document.querySelectorAll('#edital-materias-container .edital-materia-card');

      if (editalSearch) {
        editalSearch.addEventListener('input', function () {
          const query = this.value.trim().toLowerCase();
          editalCards.forEach(card => {
            const name = (card.getAttribute('data-name') || '').toLowerCase();
            if (!query || name.includes(query)) {
              card.style.display = 'flex';
            } else {
              card.style.display = 'none';
            }
          });
        });
      }

      if (editalPills.length > 0) {
        editalPills.forEach(pill => {
          pill.addEventListener('click', function () {
            editalPills.forEach(p => p.classList.remove('active'));
            this.classList.add('active');
          });
        });
      }

      editalCards.forEach(card => {
        card.addEventListener('click', function () {
          this.style.transition = 'all 0.2s ease';
          this.style.borderColor = '#1976D2';
          setTimeout(() => {
            this.style.borderColor = '#E2E8F0';
          }, 450);
        });
      });

      // ========================================================================
      // INTERATIVIDADE DO TIMER REAL (TELAS, DISPLAY DIGITAL & PLAYER DE ÁUDIO 4S)
      // ========================================================================
      (function initTimerInteractive() {
        // --- 1. Alternador entre Tela Real v5.0, Tela 1 (Configurar Método) e Tela 2 (Sons) ---
        const tabReal = document.getElementById('btn-timer-real');
        const tabScreen1 = document.getElementById('btn-timer-screen1');
        const tabScreen2 = document.getElementById('btn-timer-screen2');
        const timerRealPanel = document.getElementById('timer-real-panel');
        const timerInteractivePanel = document.getElementById('timer-interactive-panel');
        const accMetodo = document.getElementById('accordion-metodo');
        const accSom = document.getElementById('accordion-som');
        const headerMetodo = document.getElementById('header-metodo');
        const headerSom = document.getElementById('header-som');

        function showRealScreen() {
          if (timerRealPanel) timerRealPanel.style.display = 'block';
          if (timerInteractivePanel) timerInteractivePanel.style.display = 'none';
          if (tabReal) { tabReal.classList.add('active'); tabReal.setAttribute('aria-selected', 'true'); }
          if (tabScreen1) { tabScreen1.classList.remove('active'); tabScreen1.setAttribute('aria-selected', 'false'); }
          if (tabScreen2) { tabScreen2.classList.remove('active'); tabScreen2.setAttribute('aria-selected', 'false'); }
        }

        function showScreen1() {
          if (timerRealPanel) timerRealPanel.style.display = 'none';
          if (timerInteractivePanel) timerInteractivePanel.style.display = 'block';
          if (accMetodo) accMetodo.classList.add('open');
          if (accSom) accSom.classList.remove('open');
          if (tabReal) { tabReal.classList.remove('active'); tabReal.setAttribute('aria-selected', 'false'); }
          if (tabScreen1) { tabScreen1.classList.add('active'); tabScreen1.setAttribute('aria-selected', 'true'); }
          if (tabScreen2) { tabScreen2.classList.remove('active'); tabScreen2.setAttribute('aria-selected', 'false'); }
        }

        function showScreen2() {
          if (timerRealPanel) timerRealPanel.style.display = 'none';
          if (timerInteractivePanel) timerInteractivePanel.style.display = 'block';
          if (accSom) accSom.classList.add('open');
          if (accMetodo) accMetodo.classList.remove('open');
          if (tabReal) { tabReal.classList.remove('active'); tabReal.setAttribute('aria-selected', 'false'); }
          if (tabScreen2) { tabScreen2.classList.add('active'); tabScreen2.setAttribute('aria-selected', 'true'); }
          if (tabScreen1) { tabScreen1.classList.remove('active'); tabScreen1.setAttribute('aria-selected', 'false'); }
        }

        if (tabReal) tabReal.addEventListener('click', showRealScreen);
        if (tabScreen1) tabScreen1.addEventListener('click', showScreen1);
        if (tabScreen2) tabScreen2.addEventListener('click', showScreen2);
        if (headerMetodo) headerMetodo.addEventListener('click', () => {
          if (accMetodo.classList.contains('open')) {
            accMetodo.classList.remove('open');
          } else {
            showScreen1();
          }
        });
        if (headerSom) headerSom.addEventListener('click', () => {
          if (accSom.classList.contains('open')) {
            accSom.classList.remove('open');
          } else {
            showScreen2();
          }
        });

        // --- 2. Timer Digital e Controles (PLAY, RESETAR, PULAR) ---
        const digitsEl = document.getElementById('timer-digits');
        const playBtn = document.getElementById('btn-timer-play');
        const playIcon = document.getElementById('timer-play-icon');
        const playLabel = document.getElementById('timer-play-label');
        const resetBtn = document.getElementById('btn-timer-reset');
        const skipBtn = document.getElementById('btn-timer-skip');
        const focusLink = document.getElementById('btn-toggle-modo-foco');
        const focusToast = document.getElementById('modo-foco-toast');

        let isRunning = false;
        let timerInterval = null;
        let baseSeconds = 52 * 60; // Padrão 52 min
        let currentSeconds = baseSeconds;
        let isCountUp = false;

        function formatDisplay(sec) {
          const h = Math.floor(sec / 3600);
          const m = Math.floor((sec % 3600) / 60);
          const s = sec % 60;
          return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
        }

        function updateDigits() {
          if (digitsEl) digitsEl.textContent = formatDisplay(currentSeconds);
        }

        function setPlayState(playing) {
          isRunning = playing;
          if (playing) {
            playBtn.classList.add('playing');
            playBtn.classList.remove('label-long');
            playIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
            playLabel.textContent = 'PAUSAR';
          } else {
            playBtn.classList.remove('playing');
            playIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"/>';
            if (currentSeconds < baseSeconds) {
              playBtn.classList.add('label-long');
              playLabel.textContent = 'CONTINUAR';
            } else {
              playBtn.classList.remove('label-long');
              playLabel.textContent = 'PLAY';
            }
          }
        }

        function startTimer() {
          if (isRunning) {
            clearInterval(timerInterval);
            setPlayState(false);
            return;
          }

          setPlayState(true);
          timerInterval = setInterval(() => {
            if (isCountUp) {
              currentSeconds++;
              updateDigits();
            } else {
              if (currentSeconds > 0) {
                currentSeconds--;
                updateDigits();
              } else {
                clearInterval(timerInterval);
                setPlayState(false);
              }
            }
          }, 1000);
        }

        function resetTimer() {
          clearInterval(timerInterval);
          setPlayState(false);
          currentSeconds = baseSeconds;
          playBtn.classList.remove('label-long');
          playLabel.textContent = 'PLAY';
          updateDigits();
        }

        if (playBtn) playBtn.addEventListener('click', startTimer);
        if (resetBtn) resetBtn.addEventListener('click', resetTimer);
        if (skipBtn) skipBtn.addEventListener('click', () => {
          clearInterval(timerInterval);
          setPlayState(false);
          // Pular para o descanso de 17 min
          currentSeconds = 17 * 60;
          playBtn.classList.remove('label-long');
          playLabel.textContent = 'PLAY';
          updateDigits();
        });

        // Alternar Modo Foco
        if (focusLink) {
          focusLink.addEventListener('click', () => {
            if (focusToast) {
              const isShown = focusToast.style.display !== 'none';
              focusToast.style.display = isShown ? 'none' : 'block';
              if (!isShown) {
                setTimeout(() => {
                  focusToast.style.display = 'none';
                }, 4000);
              }
            }
          });
        }

        // --- 3. Seleção de Métodos (52/17, Pomodoro, Progressivo, Regressivo) ---
        const methodItems = document.querySelectorAll('.timer-method-item');
        methodItems.forEach(item => {
          item.addEventListener('click', function () {
            methodItems.forEach(m => {
              m.classList.remove('active');
              const radio = m.querySelector('.timer-radio-circle');
              if (radio) radio.classList.remove('selected');
            });
            this.classList.add('active');
            const radio = this.querySelector('.timer-radio-circle');
            if (radio) radio.classList.add('selected');

            const mType = this.getAttribute('data-method');
            clearInterval(timerInterval);
            setPlayState(false);
            playBtn.classList.remove('label-long');
            playLabel.textContent = 'PLAY';

            if (mType === '52-17') {
              baseSeconds = 52 * 60;
              isCountUp = false;
            } else if (mType === 'pomodoro') {
              baseSeconds = 25 * 60;
              isCountUp = false;
            } else if (mType === 'progressivo') {
              baseSeconds = 0;
              isCountUp = true;
            } else if (mType === 'regressivo') {
              baseSeconds = 60 * 60;
              isCountUp = false;
            }
            currentSeconds = baseSeconds;
            updateDigits();
          });
        });

        // Pausas
        const pause5 = document.getElementById('pause-5min');
        const pause17 = document.getElementById('pause-17min');
        if (pause5 && pause17) {
          pause5.addEventListener('click', () => {
            pause5.classList.add('active');
            pause17.classList.remove('active');
          });
          pause17.addEventListener('click', () => {
            pause17.classList.add('active');
            pause5.classList.remove('active');
          });
        }

        // --- 4. Áudio Nativos (40 Hz Binaural, Ruído Branco, Ruído Marrom) com Amostra de 4s ---
        let currentAudio = null;
        let audioTimer = null;
        let countdownTimer = null;
        let activePlayBtn = null;
        let isSoundOn = true;

        const toggleSoundBtn = document.getElementById('btn-toggle-sound');
        const soundGroup = document.getElementById('sound-options-group');
        const statusBox = document.getElementById('audio-playback-status');
        const statusText = document.getElementById('audio-status-text');
        const soundItems = document.querySelectorAll('.timer-sound-item');
        const playSampleBtns = document.querySelectorAll('.btn-play-sample');
        const explanationBtn = document.getElementById('btn-toggle-sound-explanation');
        const explanationCard = document.getElementById('sound-explanation-card');

        function stopAudio() {
          if (currentAudio) {
            try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
            currentAudio = null;
          }
          if (audioTimer) { clearTimeout(audioTimer); audioTimer = null; }
          if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
          if (activePlayBtn) {
            activePlayBtn.classList.remove('playing');
            activePlayBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg><span>Ouvir 4s</span>';
            activePlayBtn = null;
          }
          if (statusBox) statusBox.style.display = 'none';
        }

        function playSoundSample(audioSrc, soundName, btn) {
          if (!isSoundOn) return;

          // Se clicar no botão que já está tocando, para
          if (activePlayBtn === btn) {
            stopAudio();
            return;
          }

          stopAudio();

          currentAudio = new Audio(audioSrc);
          activePlayBtn = btn;
          btn.classList.add('playing');

          let remainingSeconds = 4;
          btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>${remainingSeconds}s</span>`;

          if (statusBox && statusText) {
            statusBox.style.display = 'flex';
            statusText.textContent = `Reproduzindo amostra de ${soundName} (4s)...`;
          }

          currentAudio.play().catch(err => {
            console.log('Audio playback prevented or unsupported:', err);
          });

          // Countdown regressivo de 4 segundos
          countdownTimer = setInterval(() => {
            remainingSeconds--;
            if (remainingSeconds > 0 && activePlayBtn) {
              activePlayBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>${remainingSeconds}s</span>`;
              if (statusText) statusText.textContent = `Reproduzindo amostra de ${soundName} (${remainingSeconds}s)...`;
            }
          }, 1000);

          // Limite estrito de 4 segundos
          audioTimer = setTimeout(() => {
            stopAudio();
          }, 4000);
        }

        playSampleBtns.forEach(btn => {
          btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const src = this.getAttribute('data-audio');
            const name = this.getAttribute('data-name');
            playSoundSample(src, name, this);
          });
        });

        soundItems.forEach(item => {
          item.addEventListener('click', function () {
            soundItems.forEach(s => {
              s.classList.remove('active');
              const radio = s.querySelector('.timer-radio-circle');
              if (radio) radio.classList.remove('selected');
            });
            this.classList.add('active');
            const radio = this.querySelector('.timer-radio-circle');
            if (radio) radio.classList.add('selected');

            // Ao clicar na linha, dispara a amostra de 4s daquele som
            const btn = this.querySelector('.btn-play-sample');
            const src = this.getAttribute('data-audio');
            const name = (this.querySelector('.timer-sound-title') || {}).textContent || 'Som';
            if (btn && src) {
              playSoundSample(src, name, btn);
            }
          });
        });

        // Alternar "Som ligado"
        if (toggleSoundBtn) {
          toggleSoundBtn.addEventListener('click', function () {
            isSoundOn = !isSoundOn;
            this.classList.toggle('active', isSoundOn);
            this.setAttribute('aria-pressed', isSoundOn ? 'true' : 'false');
            if (!isSoundOn) {
              stopAudio();
              if (soundGroup) {
                soundGroup.style.opacity = '0.4';
                soundGroup.style.pointerEvents = 'none';
              }
            } else {
              if (soundGroup) {
                soundGroup.style.opacity = '1';
                soundGroup.style.pointerEvents = 'auto';
              }
            }
          });
        }

        // Alternar card de explicação científica
        if (explanationBtn && explanationCard) {
          explanationBtn.addEventListener('click', function () {
            const isShown = explanationCard.style.display !== 'none';
            explanationCard.style.display = isShown ? 'none' : 'block';
          });
        }

        // --- 5. Tabs de Alternância Questões & Simulados (Showcase Dual) ---
        window.switchQuestoesTab = function(mode) {
          const colQuestoes = document.getElementById('col-phone-questoes');
          const colSimulados = document.getElementById('col-phone-simulados');
          const btnBoth = document.getElementById('tab-btn-both');
          const btnQuestoes = document.getElementById('tab-btn-questoes');
          const btnSimulados = document.getElementById('tab-btn-simulados');

          if (!colQuestoes || !colSimulados) return;

          [btnBoth, btnQuestoes, btnSimulados].forEach(b => { if (b) b.classList.remove('active'); });

          if (mode === 'both') {
            colQuestoes.style.display = 'flex';
            colSimulados.style.display = 'flex';
            if (btnBoth) btnBoth.classList.add('active');
          } else if (mode === 'questoes') {
            colQuestoes.style.display = 'flex';
            colSimulados.style.display = 'none';
            if (btnQuestoes) btnQuestoes.classList.add('active');
          } else if (mode === 'simulados') {
            colQuestoes.style.display = 'none';
            colSimulados.style.display = 'flex';
            if (btnSimulados) btnSimulados.classList.add('active');
          }
        };

        function initQuestoesView() {
          if (window.innerWidth <= 960) {
            window.switchQuestoesTab('questoes');
          } else {
            window.switchQuestoesTab('both');
          }
        }
        initQuestoesView();

        // --- 6. Alternador Tempo & Meta (Tela Real v5.0 vs Simulador 24h) ---
        window.switchTempoMetaView = function(mode) {
          const realPanel = document.getElementById('tempometa-real-panel');
          const simPanel = document.getElementById('tempometa-sim-panel');
          const btnReal = document.getElementById('btn-tempometa-real');
          const btnSim = document.getElementById('btn-tempometa-sim');
          if (!realPanel || !simPanel) return;
          if (mode === 'sim') {
            realPanel.style.display = 'none';
            simPanel.style.display = 'block';
            if (btnReal) { btnReal.classList.remove('active'); btnReal.setAttribute('aria-selected', 'false'); }
            if (btnSim) { btnSim.classList.add('active'); btnSim.setAttribute('aria-selected', 'true'); }
          } else {
            realPanel.style.display = 'flex';
            simPanel.style.display = 'none';
            if (btnReal) { btnReal.classList.add('active'); btnReal.setAttribute('aria-selected', 'true'); }
            if (btnSim) { btnSim.classList.remove('active'); btnSim.setAttribute('aria-selected', 'false'); }
          }
        };

        // --- 7. Tabs de Alternância Treino & TAF (Showcase Dual v5.0) ---
        window.switchTreinoTab = function(mode) {
          const colTaf = document.getElementById('col-phone-taf');
          const colFicha = document.getElementById('col-phone-ficha');
          const btnBoth = document.getElementById('tab-treino-both');
          const btnTaf = document.getElementById('tab-treino-taf');
          const btnFicha = document.getElementById('tab-treino-ficha');
          if (!colTaf || !colFicha) return;

          [btnBoth, btnTaf, btnFicha].forEach(b => { if (b) b.classList.remove('active'); });

          if (mode === 'both') {
            colTaf.style.display = 'flex';
            colFicha.style.display = 'flex';
            if (btnBoth) btnBoth.classList.add('active');
          } else if (mode === 'taf') {
            colTaf.style.display = 'flex';
            colFicha.style.display = 'none';
            if (btnTaf) btnTaf.classList.add('active');
          } else if (mode === 'ficha') {
            colTaf.style.display = 'none';
            colFicha.style.display = 'flex';
            if (btnFicha) btnFicha.classList.add('active');
          }
        };

        function initTreinoView() {
          if (window.innerWidth <= 960) {
            window.switchTreinoTab('taf');
          } else {
            window.switchTreinoTab('both');
          }
        }
        initTreinoView();

        window.addEventListener('resize', function () {
          const btnBoth = document.getElementById('tab-btn-both');
          if (window.innerWidth <= 960 && btnBoth && btnBoth.classList.contains('active')) {
            window.switchQuestoesTab('questoes');
          }
          const btnTreinoBoth = document.getElementById('tab-treino-both');
          if (window.innerWidth <= 960 && btnTreinoBoth && btnTreinoBoth.classList.contains('active')) {
            window.switchTreinoTab('taf');
          }
        });
      })();

      // ========================================================================
      // INICIALIZAÇÃO CONCLUÍDA
      // ========================================================================
    });
