// ============================================
// Mini Blog - Backend Node.js
// Express + JWT + bcrypt
// Stockage : simple fichier JSON (db.json)
// ============================================

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

// ---------- Configuration ----------
const PORT = 3000;
const JWT_SECRET = 'change-moi-en-prod-svp-mini-blog-secret-key';
const JWT_EXPIRES_IN = '7d';
const DB_FILE = path.join(__dirname, 'db.json');

// ============================================
// "Base de données" : un simple fichier JSON
// ============================================
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { users: [], articles: [], nextUserId: 1, nextArticleId: 1 };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('⚠️  db.json corrompu, réinitialisation.');
    const initial = { users: [], articles: [], nextUserId: 1, nextArticleId: 1 };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// On charge la BDD en mémoire au démarrage
let db = loadDB();

// ---------- App Express ----------
const app = express();
app.use(cors());
app.use(express.json());

// Log simple
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()} → ${req.method} ${req.url}`);
  next();
});

// ---------- Middleware d'authentification ----------
function authRequired(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Token manquant. Veuillez vous connecter.' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { id, email }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalide ou expiré.' });
  }
}

// ---------- Helpers ----------
function findUserById(id) {
  return db.users.find(u => u.id === id);
}

function buildArticleResponse(article) {
  const author = findUserById(article.authorId);
  return {
    _id: String(article.id),
    id: String(article.id),
    title: article.title,
    content: article.content,
    author: author
      ? { _id: String(author.id), id: String(author.id), email: author.email }
      : { _id: String(article.authorId), id: String(article.authorId), email: 'Auteur supprimé' },
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
  };
}

// ============================================
// ROUTES AUTH
// ============================================

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit faire au moins 6 caractères.' });
    }

    // Vérifier si l'utilisateur existe déjà
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(409).json({ message: 'Un compte existe déjà avec cet email.' });
    }

    // Hash du mot de passe
    const hashed = await bcrypt.hash(password, 10);

    // Création
    const newUser = {
      id: db.nextUserId++,
      email,
      password: hashed,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDB(db);

    // Token
    const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(201).json({
      token,
      user: { _id: String(newUser.id), id: String(newUser.id), email: newUser.email },
    });
  } catch (err) {
    console.error('Erreur register:', err);
    res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }

    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ message: 'Identifiants invalides.' });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: 'Identifiants invalides.' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.json({
      token,
      user: { _id: String(user.id), id: String(user.id), email: user.email },
    });
  } catch (err) {
    console.error('Erreur login:', err);
    res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
  }
});

// ============================================
// ROUTES ARTICLES
// ============================================

// GET /api/articles - Liste publique (du plus récent au plus ancien)
app.get('/api/articles', (req, res) => {
  const sorted = [...db.articles].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(sorted.map(buildArticleResponse));
});

// GET /api/articles/mine - Mes articles (privé)
// IMPORTANT : avant /api/articles/:id sinon "mine" est interprété comme un :id
app.get('/api/articles/mine', authRequired, (req, res) => {
  const mine = db.articles
    .filter(a => a.authorId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(mine.map(buildArticleResponse));
});

// GET /api/articles/:id - Détail public
app.get('/api/articles/:id', (req, res) => {
  const id = Number(req.params.id);
  const article = db.articles.find(a => a.id === id);
  if (!article) {
    return res.status(404).json({ message: 'Article introuvable.' });
  }
  res.json(buildArticleResponse(article));
});

// POST /api/articles - Création (privé)
app.post('/api/articles', authRequired, (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Titre et contenu requis.' });
  }

  const now = new Date().toISOString();
  const newArticle = {
    id: db.nextArticleId++,
    title,
    content,
    authorId: req.user.id,
    createdAt: now,
    updatedAt: now,
  };
  db.articles.push(newArticle);
  saveDB(db);

  res.status(201).json(buildArticleResponse(newArticle));
});

// PUT /api/articles/:id - Modification (auteur uniquement)
app.put('/api/articles/:id', authRequired, (req, res) => {
  const id = Number(req.params.id);
  const article = db.articles.find(a => a.id === id);

  if (!article) {
    return res.status(404).json({ message: 'Article introuvable.' });
  }
  if (article.authorId !== req.user.id) {
    return res.status(403).json({ message: "Vous n'êtes pas l'auteur de cet article." });
  }

  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Titre et contenu requis.' });
  }

  article.title = title;
  article.content = content;
  article.updatedAt = new Date().toISOString();
  saveDB(db);

  res.json(buildArticleResponse(article));
});

// DELETE /api/articles/:id - Suppression (auteur uniquement)
app.delete('/api/articles/:id', authRequired, (req, res) => {
  const id = Number(req.params.id);
  const index = db.articles.findIndex(a => a.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Article introuvable.' });
  }
  if (db.articles[index].authorId !== req.user.id) {
    return res.status(403).json({ message: "Vous n'êtes pas l'auteur de cet article." });
  }

  db.articles.splice(index, 1);
  saveDB(db);

  res.json({ message: 'Article supprimé avec succès.' });
});

// ---------- Route de test ----------
app.get('/', (req, res) => {
  res.json({
    message: '✅ Mini Blog API en ligne',
    endpoints: {
      auth: ['POST /api/auth/register', 'POST /api/auth/login'],
      articles: [
        'GET /api/articles',
        'GET /api/articles/:id',
        'POST /api/articles (auth)',
        'PUT /api/articles/:id (auth, author)',
        'DELETE /api/articles/:id (auth, author)',
        'GET /api/articles/mine (auth)',
      ],
    },
    stats: {
      users: db.users.length,
      articles: db.articles.length,
    },
  });
});

// ---------- Lancement ----------
app.listen(PORT, () => {
  console.log('');
  console.log('===============================================');
  console.log(`  🚀 Mini Blog API démarrée`);
  console.log(`  📡 http://localhost:${PORT}`);
  console.log(`  💾 Stockage : ./db.json`);
  console.log(`  👥 Users    : ${db.users.length}`);
  console.log(`  📝 Articles : ${db.articles.length}`);
  console.log('===============================================');
  console.log('');
});
