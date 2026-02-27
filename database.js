const { Pool } = require('pg');

// Connexion PostgreSQL via variable d'environnement Render
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Créer les tables si elles n'existent pas encore
async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id SERIAL PRIMARY KEY,
        titre TEXT NOT NULL,
        contenu TEXT NOT NULL,
        image TEXT DEFAULT '',
        date_creation TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS defis (
        id SERIAL PRIMARY KEY,
        titre TEXT NOT NULL,
        contenu TEXT NOT NULL,
        participants INTEGER DEFAULT 0,
        date_creation TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS solidarite (
        id SERIAL PRIMARY KEY,
        titre TEXT NOT NULL,
        contenu TEXT NOT NULL,
        lien TEXT DEFAULT '',
        date_creation TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS forum (
        id SERIAL PRIMARY KEY,
        auteur TEXT NOT NULL,
        message TEXT NOT NULL,
        date_creation TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Base de données initialisée');
  } catch (err) {
    console.error('❌ Erreur initialisation DB:', err.message);
  } finally {
    client.release();
  }
}

module.exports = { pool, initDB };
