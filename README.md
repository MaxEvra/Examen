# 📚 Cipe Studio — Plateforme de Création de Livres Interactifs

Application Next.js 16 pour créer et lire des livres interactifs avec narration à choix multiples. Le projet inclut un éditeur visuel de scènes, un éditeur de flux narratif avec graphe, et un système de gestion des utilisateurs avec authentification JWT.

Accessible depuis : https://cipe-studio.vercel.app/

---

## ✨ Fonctionnalités principales

### 🎭 Pour les Auteurs
- **Création de livres** : Créer des livres avec titre, résumé, genre et couverture
- **Éditeur de scènes** :
  - Éditeur de texte riche (TipTap) pour le contenu des scènes
  - Upload et sélection de fonds d'écran
  - Positionnement de personnages sur la scène
  - Aperçu en temps réel
- **Éditeur de flux narratif** :
  - Interface visuelle avec graphe (ReactFlow)
  - Création de nœuds représentant les scènes
  - Liaison automatique des choix entre nœuds
  - Réorganisation de l'ordre des choix
  - Auto-layout avec algorithme Dagre
- **Gestion des livres** :
  - Édition des métadonnées (titre, résumé, genre, couverture)
  - Soumission à la maison d'édition Cipe Studio
  - Suivi du statut (brouillon, soumis, en révision, accepté, publié, refusé)
  - Prévisualisation de la lecture interactive

### 📖 Pour les Lecteurs
- **Bibliothèque de livres** : Navigation dans les livres publiés
- **Lecture interactive** :
  - Affichage des scènes avec fonds d'écran et personnages
  - Choix multiples pour naviguer dans l'histoire
  - Progression selon le flux narratif défini par l'auteur
  - Possibilité de recommencer l'histoire

### 🎨 Créateur de Personnages
- Interface de création de personnages personnalisés
- Galerie de personnages créés

### 👥 Gestion des Utilisateurs (Admin)
- CRUD complet des utilisateurs
- Système de rôles : `admin`, `author`, `editor`, `reader`
- Gestion des demandes d'auteurs et d'éditeurs
- Attribution d'éditeurs aux maisons d'édition

---

## 🛠 Technologies

- **Framework** : Next.js 16 (App Router)
- **React** : 19.2.0 avec React Compiler
- **Base de données** : PostgreSQL avec driver `pg`
- **Authentification** : JWT avec `jose`, cookies HTTP-only
- **UI** : Ant Design v5.28.0
- **Éditeur de texte** : TipTap avec StarterKit, Underline, Placeholder
- **Graphe de flux** : ReactFlow v12.10.0
- **Layout de graphe** : Dagre
- **State Management** : Zustand
- **Hashing** : bcrypt

---

## 📋 Prérequis

- Node.js ≥ 18 (recommandé: Node 20 LTS)
- npm
- PostgreSQL (local ou via Docker)

---

## 🚀 Démarrage rapide (avec Docker pour PostgreSQL)

### 1. Lancer PostgreSQL en Docker

```bash
docker run --name postgres -e POSTGRES_PASSWORD=password -e POSTGRES_USER=john -e POSTGRES_DB=exercices -p 5432:5432 --rm -d postgres
```

### 2. Configurer les variables d'environnement

Créer le fichier `.env` à la racine du projet :

```env
JWT_SECRET=votre-clé-secrète-très-longue-et-complexe
USERDB=john
HOSTDB=localhost
DATABASEDB=exercices
PASSWORDDB=password
PORTDB=5432
```

### 3. Installer les dépendances et initialiser la base

```bash
npm install
npm run initDB
```

### 4. Lancer l'application

```bash
npm run dev
```

L'application sera accessible sur **http://localhost:3000**

---

## 🗄️ Structure de la base de données

### Tables principales

- **users** : Utilisateurs avec rôles et authentification
- **book** : Livres avec métadonnées, status et flux narratif (JSONB)
- **scene** : Scènes avec contenu HTML, fond d'écran, personnages (JSONB)
- **user_character** : Personnages créés par les utilisateurs
- **authorBook** : Relation many-to-many entre auteurs et livres
- **publisher** : Maisons d'édition
- **editorPublisher** : Attribution d'éditeurs aux maisons d'édition
- **collection** : Collections de livres des utilisateurs

### Flux de données

Le flux narratif est stocké en JSONB dans la table `book` avec la structure :
```json
{
  "nodes": [
    {
      "id": "node-1",
      "sceneId": 1,
      "label": "Titre de la scène",
      "choices": [
        {
          "label": "Choix 1",
          "nextNodeId": "node-2"
        }
      ]
    }
  ],
  "edges": [
    {
      "source": "node-1",
      "target": "node-2"
    }
  ]
}
```

---

## 🔑 Authentification et Rôles

### Système d'authentification

- **Connexion** : POST `/api/auth/login` (email, password)
- **Déconnexion** : POST `/api/auth/logout`
- **Utilisateur actuel** : GET `/api/auth/me`
- Token JWT stocké dans un cookie HTTP-only (durée : 24h)

### Rôles utilisateurs

- **admin** : Accès complet à toutes les fonctionnalités
- **author** : Création et gestion de livres, accès aux éditeurs
- **editor** : Révision des livres soumis
- **reader** : Lecture des livres publiés uniquement

---

## 📡 API — Points d'entrée

### Authentification
- `POST /api/auth/login` — Connexion
- `POST /api/auth/logout` — Déconnexion
- `GET /api/auth/me` — Utilisateur authentifié

### Utilisateurs
- `GET /api/users` — Liste des utilisateurs
- `POST /api/users` — Créer un utilisateur
- `GET /api/users/[id]` — Détails d'un utilisateur
- `PATCH /api/users/[id]` — Mettre à jour un utilisateur
- `DELETE /api/users/[id]` — Supprimer un utilisateur

### Livres
- `GET /api/books` — Liste des livres
- `POST /api/books` — Créer un livre
- `GET /api/books/[id]` — Détails d'un livre
- `PUT /api/books/[id]` — Mettre à jour un livre
- `DELETE /api/books/[id]` — Supprimer un livre
- `GET /api/books/[id]/story-flow` — Récupérer le flux narratif
- `PUT /api/books/[id]/story-flow` — Sauvegarder le flux narratif

### Scènes
- `GET /api/scenes?bookId=[id]` — Scènes d'un livre
- `POST /api/scenes` — Créer une scène
- `PUT /api/scenes` — Mettre à jour une scène

### Personnages
- `GET /api/characters` — Personnages de l'utilisateur
- `POST /api/characters` — Créer un personnage
- `GET /api/characters/[id]` — Détails d'un personnage
- `PUT /api/characters/[id]` — Mettre à jour un personnage
- `DELETE /api/characters/[id]` — Supprimer un personnage

### Auteurs
- `GET /api/authors/me/books` — Livres de l'auteur connecté

### Éditeurs
- `GET /api/editors` — Liste des éditeurs
- `POST /api/editors` — Créer un éditeur
- `GET /api/editor-publisher` — Attributions éditeur-maison d'édition
- `POST /api/editor-publisher` — Créer une attribution

### Maisons d'édition
- `GET /api/publishers` — Liste des maisons d'édition
- `POST /api/publishers` — Créer une maison d'édition

### Demandes
- `GET /api/author-requests` — Demandes d'auteurs
- `POST /api/author-requests` — Créer une demande d'auteur
- `PATCH /api/author-requests/[id]` — Approuver/refuser
- `GET /api/editor-requests` — Demandes d'éditeurs
- `POST /api/editor-requests` — Créer une demande d'éditeur

---

## 🗂️ Architecture du projet

```
webmobile/
├── app/
│   ├── (admin)/              # Routes admin uniquement
│   │   ├── author-requests/  # Gestion des demandes d'auteurs
│   │   ├── editor-assignments/ # Attribution d'éditeurs
│   │   └── publishers/       # Gestion des maisons d'édition
│   ├── (app)/                # Routes authentifiées
│   │   ├── books/            # Bibliothèque et lecture
│   │   │   ├── page.js       # Liste des livres
│   │   │   └── [id]/page.js  # Lecture interactive
│   │   ├── characters/       # Créateur de personnages
│   │   └── edition/          # Éditeur de scènes (auteurs)
│   ├── (auth)/               # Routes publiques d'authentification
│   │   ├── login/            # Page de connexion
│   │   └── register/         # Page d'inscription
│   ├── author/               # Routes auteurs
│   │   ├── edition/          # Éditeur de scènes
│   │   ├── flow/             # Éditeur de flux narratif
│   │   └── my-books/         # Gestion des livres
│   │       └── [id]/         # Prévisualisation
│   ├── api/                  # Routes API Next.js
│   ├── DB/                   # Couche base de données
│   │   ├── database.js       # Pool PostgreSQL
│   │   ├── userDB.js         # CRUD utilisateurs
│   │   ├── bookDB.js         # CRUD livres
│   │   ├── sceneDB.js        # CRUD scènes
│   │   └── ...
│   ├── store/                # Zustand stores
│   │   ├── userStore.js      # Store utilisateur
│   │   └── useCurrentUser.js # Hook utilisateur
│   ├── styles/               # Styles partagés
│   │   └── colors.js         # Constantes de couleurs
│   └── utils/                # Utilitaires
│       ├── AppLayout.js      # Layout principal
│       └── hashPassword.js   # Bcrypt helpers
├── public/                   # Assets statiques
│   ├── covers/               # Couvertures de livres
│   └── images/               # Images (personnages, etc.)
├── scripts/
│   └── SQL/
│       └── initDB.sql        # Script d'initialisation DB
├── .env                      # Variables d'environnement
└── .gitignore                # Fichiers à ignorer
```

---

## 🎮 Scripts disponibles

```bash
npm run dev      # Démarrer en mode développement (port 3000)
npm run build    # Build de production
npm start        # Démarrer le serveur en production
npm run lint     # Linter ESLint
npm run initDB   # Initialiser/réinitialiser la base de données
```

---

## 🎨 Format des couvertures de livres

Les couvertures de livres doivent être au format **vertical** avec un ratio **790x1024** pour un affichage optimal dans l'application.

---

## 🔒 Sécurité

- Mots de passe hashés avec bcrypt (10 rounds)
- Tokens JWT signés avec clé secrète
- Cookies HTTP-only pour empêcher l'accès XSS
- Validation des rôles côté serveur
- Champs sensibles (`hashPassword`) jamais exposés dans les réponses API

---

## 📝 Workflow de création d'un livre

1. **Créer un livre** : Dans "Mes Livres", cliquer sur "Créer un nouveau livre"
2. **Ajouter des scènes** : Depuis "Éditer les scènes", créer les différentes scènes de l'histoire
3. **Créer le flux narratif** : Dans "Éditer le flux", relier les scènes avec des choix
4. **Prévisualiser** : Tester la lecture interactive dans "Prévisualiser"
5. **Soumettre** : Soumettre le livre à la maison d'édition pour validation
6. **Publication** : Une fois accepté, le livre est publié et accessible aux lecteurs

---

## 🤝 Contribution

Ce projet est développé dans le cadre d'un Master 2 en Développement Mobile.

---

## 📄 Licence

Projet éducatif - Master 2 Dev Mobile

---