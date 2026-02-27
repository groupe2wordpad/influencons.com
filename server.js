const express = require('express');
const session = require('express-session');
const path = require('path');
const { pool, initDB } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'influencons2026';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'influencons-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Middleware auth admin
function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.redirect('/admin/login');
}

// ═══════════════════════════════════════
// ROUTES PUBLIQUES
// ═══════════════════════════════════════

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

// Articles
app.get('/api/articles', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM articles ORDER BY date_creation DESC');
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/articles/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM articles WHERE id = $1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Article non trouvé' });
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Défis
app.get('/api/defis', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM defis ORDER BY date_creation DESC');
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/defis/:id/participer', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE defis SET participants = participants + 1 WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Défi non trouvé' });
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Solidarité
app.get('/api/solidarite', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM solidarite ORDER BY date_creation DESC');
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Forum
app.get('/api/forum', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM forum ORDER BY date_creation DESC');
    res.json(result.rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/forum', async (req, res) => {
  const { auteur, message } = req.body;
  if (!auteur || !message) return res.status(400).json({ error: 'Auteur et message requis' });
  try {
    const result = await pool.query(
      'INSERT INTO forum (auteur, message) VALUES ($1, $2) RETURNING *',
      [auteur.trim(), message.trim()]
    );
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ═══════════════════════════════════════
// ROUTES ADMIN
// ═══════════════════════════════════════

app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/admin-login.html'));
});

app.post('/admin/login', (req, res) => {
  if (req.body.password === ADMIN_PASSWORD) {
    req.session.admin = true;
    res.redirect('/admin');
  } else {
    res.redirect('/admin/login?error=1');
  }
});

app.get('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

app.get('/admin', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/admin.html'));
});

// Stats admin
app.get('/api/admin/stats', requireAdmin, async (req, res) => {
  try {
    const [art, def, sol, for_] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM articles'),
      pool.query('SELECT COUNT(*) FROM defis'),
      pool.query('SELECT COUNT(*) FROM solidarite'),
      pool.query('SELECT COUNT(*) FROM forum')
    ]);
    res.json({
      articles: parseInt(art.rows[0].count),
      defis: parseInt(def.rows[0].count),
      solidarite: parseInt(sol.rows[0].count),
      forum: parseInt(for_.rows[0].count)
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// CRUD Articles
app.post('/api/admin/articles', requireAdmin, async (req, res) => {
  const { titre, contenu, image } = req.body;
  if (!titre || !contenu) return res.status(400).json({ error: 'Titre et contenu requis' });
  try {
    const result = await pool.query(
      'INSERT INTO articles (titre, contenu, image) VALUES ($1, $2, $3) RETURNING *',
      [titre.trim(), contenu.trim(), image || '']
    );
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/articles/:id', requireAdmin, async (req, res) => {
  await pool.query('DELETE FROM articles WHERE id = $1', [req.params.id]);
  res.json({ success: true });
});

// CRUD Défis
app.post('/api/admin/defis', requireAdmin, async (req, res) => {
  const { titre, contenu } = req.body;
  if (!titre || !contenu) return res.status(400).json({ error: 'Titre et contenu requis' });
  try {
    const result = await pool.query(
      'INSERT INTO defis (titre, contenu) VALUES ($1, $2) RETURNING *',
      [titre.trim(), contenu.trim()]
    );
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/defis/:id', requireAdmin, async (req, res) => {
  await pool.query('DELETE FROM defis WHERE id = $1', [req.params.id]);
  res.json({ success: true });
});

// CRUD Solidarité
app.post('/api/admin/solidarite', requireAdmin, async (req, res) => {
  const { titre, contenu, lien } = req.body;
  if (!titre || !contenu) return res.status(400).json({ error: 'Titre et contenu requis' });
  try {
    const result = await pool.query(
      'INSERT INTO solidarite (titre, contenu, lien) VALUES ($1, $2, $3) RETURNING *',
      [titre.trim(), contenu.trim(), lien || '']
    );
    res.json(result.rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/solidarite/:id', requireAdmin, async (req, res) => {
  await pool.query('DELETE FROM solidarite WHERE id = $1', [req.params.id]);
  res.json({ success: true });
});

// CRUD Forum
app.delete('/api/admin/forum/:id', requireAdmin, async (req, res) => {
  await pool.query('DELETE FROM forum WHERE id = $1', [req.params.id]);
  res.json({ success: true });
});

// Démarrage
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✨ Influencons.com démarré sur http://localhost:${PORT}`);
  });
});
