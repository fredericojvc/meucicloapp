import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  limit,
  getDocs,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

let dbPromise = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = fetch('/__/firebase/init.json', { cache: 'no-cache' })
      .then(res => {
        if (!res.ok) throw new Error('Falha ao carregar configuração do Firebase Hosting');
        return res.json();
      })
      .then(cfg => {
        const app = initializeApp({
          apiKey: cfg.apiKey,
          authDomain: cfg.authDomain,
          projectId: cfg.projectId,
          storageBucket: cfg.storageBucket,
          messagingSenderId: cfg.messagingSenderId,
          appId: cfg.appId
        });
        return getFirestore(app);
      });
  }
  return dbPromise;
}

const COOLDOWN_KEY = 'mc_review_last_submit_ts';
const COOLDOWN_MS = 10 * 60 * 1000;

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDatePt(ts) {
  if (!ts) return '';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function createStarsFragment(rating) {
  const wrap = document.createElement('div');
  wrap.className = 'review-stars-display';
  wrap.setAttribute('aria-label', `Avaliação ${rating} de 5 estrelas`);
  for (let i = 1; i <= 5; i++) {
    const span = document.createElement('span');
    span.className = i <= rating ? 'star-filled' : 'star-empty';
    span.textContent = '★';
    wrap.appendChild(span);
  }
  return wrap;
}

function renderApprovedReviews(reviews) {
  const listEl = document.getElementById('avaliacoes-list');
  const summaryEl = document.getElementById('avaliacoes-summary');
  if (!listEl) return;

  listEl.innerHTML = '';

  if (!reviews.length) {
    if (summaryEl) summaryEl.style.display = 'none';
    const empty = document.createElement('div');
    empty.className = 'avaliacoes-empty';
    empty.innerHTML = `
      <div class="avaliacoes-empty-icon" aria-hidden="true">★</div>
      <h3>Seja um dos primeiros a compartilhar sua experiência real</h3>
      <p>
        Aqui exibimos apenas relatos verdadeiros de quem utiliza o Meu Ciclo — sem comentários artificiais.
        Você pode avaliar diretamente na Google Play ou enviar seu relato pelo formulário abaixo para publicação após revisão.
      </p>
    `;
    listEl.appendChild(empty);
    return;
  }

  // Média real calculada apenas sobre relatos aprovados
  if (summaryEl) {
    const avg = reviews.reduce((acc, r) => acc + Number(r.nota || 0), 0) / reviews.length;
    summaryEl.style.display = 'flex';
    summaryEl.textContent = '';

    const badge = document.createElement('strong');
    badge.textContent = `${avg.toFixed(1).replace('.', ',')} / 5,0`;
    const meta = document.createElement('span');
    meta.textContent = `Média real baseada em ${reviews.length} ${reviews.length === 1 ? 'relato aprovado' : 'relatos aprovados'} no site`;
    summaryEl.appendChild(badge);
    summaryEl.appendChild(meta);
  }

  const grid = document.createElement('div');
  grid.className = 'avaliacoes-cards-grid';

  reviews.forEach(item => {
    const card = document.createElement('article');
    card.className = 'avaliacao-card';

    const top = document.createElement('div');
    top.className = 'avaliacao-card-top';
    top.appendChild(createStarsFragment(Math.min(5, Math.max(1, Number(item.nota) || 5))));

    const verified = document.createElement('span');
    verified.className = 'avaliacao-moderated-pill';
    verified.textContent = 'Relato moderado';
    top.appendChild(verified);

    const text = document.createElement('p');
    text.className = 'avaliacao-card-text';
    text.textContent = `“${item.relato}”`;

    const author = document.createElement('div');
    author.className = 'avaliacao-card-author';

    const avatar = document.createElement('div');
    avatar.className = 'avaliacao-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = getInitials(item.nome);

    const info = document.createElement('div');
    const nameEl = document.createElement('strong');
    nameEl.className = 'avaliacao-author-name';
    nameEl.textContent = item.nome;

    const metaEl = document.createElement('span');
    metaEl.className = 'avaliacao-author-meta';
    const dateStr = formatDatePt(item.criado_em);
    metaEl.textContent = dateStr ? `${item.objetivo} • ${dateStr}` : item.objetivo;

    info.appendChild(nameEl);
    info.appendChild(metaEl);
    author.appendChild(avatar);
    author.appendChild(info);

    card.appendChild(top);
    card.appendChild(text);
    card.appendChild(author);
    grid.appendChild(card);
  });

  listEl.appendChild(grid);
}

async function loadApprovedReviews() {
  const listEl = document.getElementById('avaliacoes-list');
  if (!listEl) return;

  try {
    const db = await getDb();
    const q = query(
      collection(db, 'avaliacoes'),
      where('status', '==', 'aprovado'),
      limit(24)
    );
    const snapshot = await getDocs(q);
    const items = [];
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      if (data && data.status === 'aprovado' && data.nome && data.relato) {
        items.push(data);
      }
    });

    items.sort((a, b) => {
      const ta = a.criado_em && typeof a.criado_em.toMillis === 'function' ? a.criado_em.toMillis() : 0;
      const tb = b.criado_em && typeof b.criado_em.toMillis === 'function' ? b.criado_em.toMillis() : 0;
      return tb - ta;
    });

    renderApprovedReviews(items);
  } catch (err) {
    renderApprovedReviews([]);
  }
}

function setupReviewForm() {
  const toggleBtn = document.getElementById('btn-toggle-review-form');
  const formBox = document.getElementById('avaliacao-form-wrapper');
  const form = document.getElementById('avaliacao-form');
  const feedbackEl = document.getElementById('avaliacao-feedback');
  const submitBtn = document.getElementById('btn-submit-review');
  const relatoInput = document.getElementById('rev-relato');
  const counterEl = document.getElementById('rev-char-count');
  const starBtns = Array.from(document.querySelectorAll('.star-picker-btn'));
  const notaInput = document.getElementById('rev-nota');

  if (toggleBtn && formBox) {
    toggleBtn.addEventListener('click', () => {
      const isHidden = formBox.hasAttribute('hidden');
      if (isHidden) {
        formBox.removeAttribute('hidden');
        toggleBtn.setAttribute('aria-expanded', 'true');
        formBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        formBox.setAttribute('hidden', '');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function updateStars(value) {
    if (notaInput) notaInput.value = String(value);
    starBtns.forEach(btn => {
      const v = Number(btn.dataset.value);
      const active = v <= value;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', v === value ? 'true' : 'false');
    });
  }

  starBtns.forEach(btn => {
    btn.addEventListener('click', () => updateStars(Number(btn.dataset.value)));
  });
  updateStars(5);

  if (relatoInput && counterEl) {
    relatoInput.addEventListener('input', () => {
      counterEl.textContent = `${relatoInput.value.length}/600`;
    });
  }

  function showFeedback(type, message) {
    if (!feedbackEl) return;
    feedbackEl.className = `avaliacao-feedback avaliacao-feedback-${type}`;
    feedbackEl.textContent = message;
    feedbackEl.style.display = 'block';
  }

  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (feedbackEl) feedbackEl.style.display = 'none';

    // Honeypot anti-bot
    const trap = document.getElementById('rev-website');
    if (trap && trap.value.trim() !== '') {
      showFeedback('success', 'Relato recebido para moderação. Obrigado!');
      form.reset();
      updateStars(5);
      return;
    }

    // Cooldown anti-duplicidade no navegador
    const lastTs = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
    if (lastTs && Date.now() - lastTs < COOLDOWN_MS) {
      showFeedback('error', 'Você já enviou um relato recentemente. Aguarde alguns minutos antes de enviar outro.');
      return;
    }

    const nome = (document.getElementById('rev-nome')?.value || '').trim();
    const objetivo = (document.getElementById('rev-objetivo')?.value || '').trim();
    const nota = parseInt(notaInput?.value || '0', 10);
    const relato = (relatoInput?.value || '').trim();
    const consentimento = Boolean(document.getElementById('rev-consentimento')?.checked);

    if (nome.length < 2 || nome.length > 60) {
      showFeedback('error', 'Informe seu nome ou iniciais (entre 2 e 60 caracteres).');
      return;
    }
    if (objetivo.length < 2 || objetivo.length > 60) {
      showFeedback('error', 'Selecione o seu objetivo de estudo.');
      return;
    }
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
      showFeedback('error', 'Escolha uma nota de 1 a 5 estrelas.');
      return;
    }
    if (relato.length < 20 || relato.length > 600) {
      showFeedback('error', 'Escreva um relato entre 20 e 600 caracteres.');
      return;
    }
    if (!consentimento) {
      showFeedback('error', 'Marque a autorização de publicação para enviar seu relato.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando relato...';
    }

    try {
      const db = await getDb();
      await addDoc(collection(db, 'avaliacoes'), {
        nome,
        objetivo,
        nota,
        relato,
        consentimento: true,
        status: 'pendente',
        criado_em: serverTimestamp()
      });

      localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      form.reset();
      updateStars(5);
      if (counterEl) counterEl.textContent = '0/600';

      showFeedback(
        'success',
        'Relato enviado com sucesso! Ele passará por moderação antes de ser publicado nesta página. Muito obrigado por contribuir.'
      );

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'envio_relato_meuciclo', {
          objetivo,
          nota
        });
      }
    } catch (err) {
      showFeedback(
        'error',
        'Não foi possível registrar seu relato agora. Tente novamente em instantes ou avalie direto na Google Play.'
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar relato para moderação';
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupReviewForm();
  loadApprovedReviews();
});
