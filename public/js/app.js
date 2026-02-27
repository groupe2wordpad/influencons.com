// ═══════════════════════════════════════════
// INFLUENCONS.COM — JavaScript Frontend
// ═══════════════════════════════════════════

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.className = 'toast', 3000);
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// ── VERSET DU JOUR ──
const versets = [
  { texte: "L'Éternel est mon berger, je ne manquerai de rien.", ref: "Psaume 23.1" },
  { texte: "Je puis tout par celui qui me fortifie.", ref: "Philippiens 4.13" },
  { texte: "Courons avec persévérance dans la carrière qui nous est ouverte.", ref: "Hébreux 12.1" },
  { texte: "Vous êtes la lumière du monde.", ref: "Matthieu 5.14" },
  { texte: "Car je connais les projets que j'ai formés sur vous, projets de paix et non de malheur.", ref: "Jérémie 29.11" },
  { texte: "Remets ton sort à l'Éternel, confie-toi en lui, et il agira.", ref: "Psaume 37.5" },
  { texte: "Soyez forts et courageux. Ne craignez rien, ne vous effrayez pas.", ref: "Josué 1.9" }
];

function loadVerset() {
  const v = versets[new Date().getDay()];
  const t = document.getElementById('verset-texte');
  const r = document.getElementById('verset-ref');
  if (t) t.textContent = `« ${v.texte} »`;
  if (r) r.textContent = v.ref;
}

// ── ARTICLES ──
async function loadArticles() {
  try {
    const res = await fetch('/api/articles');
    const articles = await res.json();
    const grid = document.getElementById('articles-grid');
    if (!grid) return;
    if (!articles.length) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon">📖</div><p>Aucun article pour l'instant.<br>Revenez bientôt !</p></div>`;
      return;
    }
    grid.innerHTML = articles.map(a => `
      <div class="card">
        <div class="card-date">✦ ${formatDate(a.date_creation)}</div>
        <h3>${a.titre}</h3>
        <p>${a.contenu}</p>
        <div class="card-footer"><span class="btn-lire">Lire l'article</span></div>
      </div>`).join('');
  } catch(e) {
    document.getElementById('articles-grid').innerHTML = '<div class="empty-state"><p>Erreur de chargement</p></div>';
  }
}

// ── DÉFIS ──
async function loadDefis() {
  try {
    const res = await fetch('/api/defis');
    const defis = await res.json();
    const grid = document.getElementById('defis-grid');
    if (!grid) return;
    if (!defis.length) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🎯</div><p>Aucun défi pour l'instant.</p></div>`;
      return;
    }
    grid.innerHTML = defis.map(d => `
      <div class="card defi-card">
        <div class="defi-badge">🎯 Défi du moment</div>
        <div class="card-date">✦ ${formatDate(d.date_creation)}</div>
        <h3>${d.titre}</h3>
        <p>${d.contenu}</p>
        <div class="card-footer">
          <span class="defi-participants" id="part-${d.id}">🙏 ${d.participants || 0} participant(s)</span>
          <button class="btn-participer" onclick="participer('${d.id}', this)">Je relève le défi !</button>
        </div>
      </div>`).join('');
  } catch(e) {
    document.getElementById('defis-grid').innerHTML = '<div class="empty-state"><p>Erreur de chargement</p></div>';
  }
}

async function participer(id, btn) {
  try {
    const res = await fetch(`/api/defis/${id}/participer`, { method: 'POST' });
    const defi = await res.json();
    btn.textContent = '✅ Inscrit !';
    btn.disabled = true;
    btn.style.background = '#2D7A4F';
    document.getElementById(`part-${id}`).textContent = `🙏 ${defi.participants} participant(s)`;
    showToast('Bravo ! Que Dieu vous accompagne dans ce défi 🙏', 'success');
  } catch(e) {
    showToast('Erreur, réessayez', 'error');
  }
}

// ── SOLIDARITÉ ──
async function loadSolidarite() {
  try {
    const res = await fetch('/api/solidarite');
    const items = await res.json();
    const grid = document.getElementById('solidarite-grid');
    if (!grid) return;
    if (!items.length) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🤝</div><p>Aucune action en cours.</p></div>`;
      return;
    }
    grid.innerHTML = items.map(s => `
      <div class="card solid-card">
        <div class="solid-icon">🤝</div>
        <div class="card-date">✦ ${formatDate(s.date_creation)}</div>
        <h3>${s.titre}</h3>
        <p>${s.contenu}</p>
        ${s.lien ? `<div class="card-footer"><a href="${s.lien}" target="_blank" class="btn-lire">En savoir plus</a></div>` : ''}
      </div>`).join('');
  } catch(e) {
    document.getElementById('solidarite-grid').innerHTML = '<div class="empty-state"><p>Erreur de chargement</p></div>';
  }
}

// ── FORUM ──
async function loadForum() {
  try {
    const res = await fetch('/api/forum');
    const messages = await res.json();
    const container = document.getElementById('forum-messages');
    if (!container) return;
    if (!messages.length) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">💬</div><p>Soyez le premier à partager !</p></div>`;
      return;
    }
    container.innerHTML = messages.map(m => `
      <div class="forum-msg">
        <div class="forum-msg-header">
          <span class="forum-msg-auteur">✦ ${m.auteur}</span>
          <span class="forum-msg-date">${formatDate(m.date_creation)}</span>
        </div>
        <p>${m.message}</p>
      </div>`).join('');
  } catch(e) {
    document.getElementById('forum-messages').innerHTML = '<div class="empty-state"><p>Erreur de chargement</p></div>';
  }
}

async function postForumMessage() {
  const auteur = document.getElementById('forum-auteur').value.trim();
  const message = document.getElementById('forum-message').value.trim();
  if (!auteur || !message) { showToast('Veuillez remplir votre prénom et votre message', 'error'); return; }
  try {
    const res = await fetch('/api/forum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ auteur, message })
    });
    if (res.ok) {
      document.getElementById('forum-auteur').value = '';
      document.getElementById('forum-message').value = '';
      showToast('Message publié ! Merci pour votre partage 🙏', 'success');
      loadForum();
    }
  } catch(e) { showToast('Erreur, réessayez', 'error'); }
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  loadVerset();
  loadArticles();
  loadDefis();
  loadSolidarite();
  loadForum();
});
