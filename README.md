# Influencons.com — Guide de déploiement sur Render

## 🗂️ Structure du projet
```
influencons/
├── server.js           ← Serveur principal
├── database.js         ← Connexion PostgreSQL
├── package.json        ← Dépendances Node.js
├── render.yaml         ← Config Render (auto-détecté)
└── public/
    ├── index.html      ← Page d'accueil
    ├── admin.html      ← Dashboard admin
    ├── admin-login.html
    ├── css/style.css
    └── js/app.js
```

---

## 🚀 Déploiement en 5 étapes

### 1. Créer un compte GitHub
→ github.com → "Sign up"

### 2. Mettre le projet sur GitHub
1. "New repository" → nom : `influencons-blog`
2. "uploading an existing file"
3. Dézipper + glisser-déposer tous les fichiers
4. "Commit changes"

### 3. Créer un compte Render
→ render.com → "Continue with GitHub"

### 4. Déployer avec render.yaml
1. Render → "New +" → "Blueprint"
2. Connecter le repo `influencons-blog`
3. Render lit le fichier render.yaml automatiquement
4. Il crée le Web Service ET la base PostgreSQL en même temps
5. Attendre 3-5 minutes ✅

### 5. Configurer le mot de passe admin
Render → votre service → "Environment" → modifier :
- `ADMIN_PASSWORD` → votre mot de passe secret
- `SESSION_SECRET` → une phrase longue aléatoire

---

## 🔐 Accès admin
URL : `https://votre-site.onrender.com/admin`
Mot de passe par défaut : `influencons2026` ← À CHANGER !

## 🌐 Connecter influencons.com
1. Render → service → "Custom Domains" → ajouter `influencons.com`
2. Copier les enregistrements DNS fournis
3. Les coller chez votre registrar (GoDaddy, OVH, etc.)
4. Attendre 24-48h

## 💾 Base de données PostgreSQL
- Créée automatiquement par render.yaml
- Les tables sont créées automatiquement au 1er démarrage
- Données PERMANENTES — rien n'est jamais effacé au redémarrage
