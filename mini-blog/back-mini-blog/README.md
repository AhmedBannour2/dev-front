# Mini Blog — Backend

Backend Node.js minimaliste pour l'app Mini Blog (frontend React).

## 🛠 Stack

- **Express** — serveur web
- **SQLite** (via `better-sqlite3`) — base de données dans un simple fichier `database.sqlite` (aucune installation supplémentaire requise)
- **JWT** — authentification par token
- **bcryptjs** — hashage des mots de passe
- **CORS** — pour autoriser le front à appeler l'API

## 🚀 Démarrage

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur
npm start
```

Le serveur écoute sur **http://localhost:3000**.

Une base SQLite est créée automatiquement dans `database.sqlite` au premier lancement.

## 📚 Endpoints

### Auth
- `POST /api/auth/register` — body : `{ email, password }` → `{ token, user }`
- `POST /api/auth/login` — body : `{ email, password }` → `{ token, user }`

### Articles
- `GET /api/articles` — liste publique
- `GET /api/articles/:id` — détail public
- `GET /api/articles/mine` — articles de l'utilisateur (🔒 auth)
- `POST /api/articles` — créer (🔒 auth) — body : `{ title, content }`
- `PUT /api/articles/:id` — modifier (🔒 auth, auteur uniquement)
- `DELETE /api/articles/:id` — supprimer (🔒 auth, auteur uniquement)

Le token JWT doit être envoyé via l'en-tête `Authorization: Bearer <token>`.

## 🧪 Test rapide dans le navigateur

Une fois le serveur démarré, va sur :
- http://localhost:3000 → tu verras un message de bienvenue
- http://localhost:3000/api/articles → tu verras `[]` (tableau vide au début)

## 🗑 Réinitialiser la BDD

Supprime simplement le fichier `database.sqlite` et relance le serveur.
