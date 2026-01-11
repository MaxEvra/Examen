-- ==============================================
-- INITIALISATION DE LA BASE DE DONNÉES DU PROJET
-- Version Nettoyée : Livres de test supprimés
-- ==============================================

-- Suppression des tables existantes (ordre inverse des dépendances)
DROP TABLE IF EXISTS reading_progress CASCADE;
DROP TABLE IF EXISTS minigame CASCADE;
DROP TABLE IF EXISTS event CASCADE;
DROP TABLE IF EXISTS bookLog CASCADE;
DROP TABLE IF EXISTS bookCollaborator CASCADE;
DROP TABLE IF EXISTS collection CASCADE;
DROP TABLE IF EXISTS editor_publisher CASCADE;
DROP TABLE IF EXISTS authorBook CASCADE;
DROP TABLE IF EXISTS book CASCADE;
DROP TABLE IF EXISTS publisher CASCADE;
DROP TABLE IF EXISTS accessory CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS user_character CASCADE;

-- =======================
-- TABLE : users
-- =======================
CREATE TABLE users (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(50) NOT NULL,
    firstName VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    hashPassword VARCHAR(255) NOT NULL,
    isAgeMajor BOOLEAN NOT NULL,
    isActive BOOLEAN NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================
-- TABLE : publisher (maisons d'édition)
-- =======================
CREATE TABLE publisher (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================
-- TABLE : book
-- =======================
CREATE TABLE book (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    title VARCHAR(100) NOT NULL,
    summary VARCHAR(500) NOT NULL,
    genre VARCHAR(100) NOT NULL,
    coverURL VARCHAR(100) NOT NULL,
    publisher_id INT REFERENCES publisher(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    story_flow JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT book_status_check CHECK (status IN ('draft', 'submitted', 'under_review', 'accepted', 'published', 'rejected'))
);

-- =======================
-- TABLE : authorBook
-- =======================
CREATE TABLE authorBook (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    id_author INT NOT NULL,
    id_book INT NOT NULL UNIQUE,
    FOREIGN KEY (id_author) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (id_book) REFERENCES book(id) ON DELETE CASCADE
);

-- =======================
-- TABLE : editor_publisher (liaison éditeurs <-> maisons d'édition)
-- =======================
CREATE TABLE editor_publisher (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    editor_id INT NOT NULL UNIQUE,
    publisher_id INT NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (editor_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (publisher_id) REFERENCES publisher(id) ON DELETE CASCADE
);

-- =======================
-- TABLE : collection
-- =======================
CREATE TABLE collection (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(100) NOT NULL,
    id_author INT NOT NULL,
    id_book INT,
    publisher_id INT REFERENCES publisher(id) ON DELETE SET NULL,
    FOREIGN KEY (id_author) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (id_book) REFERENCES book(id) ON DELETE CASCADE
);

-- =======================
-- TABLE : accessory
-- =======================
CREATE TABLE accessory (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(100) NOT NULL,
    imageURL VARCHAR(200) NOT NULL
);

-- =======================
-- TABLE : user_character
-- =======================
CREATE TABLE user_character (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    skin_index INT NOT NULL,
    skin_url VARCHAR(255) NULL,
    shirt_index INT NOT NULL,
    shirt_url VARCHAR(255) NULL,
    pants_index INT NOT NULL,
    pants_url VARCHAR(255) NULL,
    eye_index INT NOT NULL,
    eye_url VARCHAR(255) NULL,
    mouth_index INT NOT NULL,
    mouth_url VARCHAR(255) NULL,
    hair_index INT NOT NULL,
    hair_url VARCHAR(255) NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =======================
-- TABLE : bookLog
-- =======================
CREATE TABLE bookLog (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    log VARCHAR(200) NOT NULL,
    id_user INT NOT NULL,
    id_book INT NOT NULL,
    FOREIGN KEY (id_user) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (id_book) REFERENCES book(id) ON DELETE CASCADE
);

-- =======================
-- TABLE : bookCollaborator (droits d'édition partagés)
-- =======================
CREATE TABLE bookCollaborator (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    id_book INT NOT NULL,
    id_user INT NOT NULL,
    permission VARCHAR(20) NOT NULL DEFAULT 'edit', -- view | edit
    added_by INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (id_book) REFERENCES book(id) ON DELETE CASCADE,
    FOREIGN KEY (id_user) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (added_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT book_collaborator_permission_check CHECK (permission IN ('view','edit')),
    CONSTRAINT book_collaborator_unique UNIQUE (id_book, id_user)
);

-- =======================
-- TABLE : event (scènes d'un livre)
-- =======================
CREATE TABLE event (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    book_id INT NOT NULL REFERENCES book(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    background VARCHAR(500) NOT NULL,
    content_html TEXT NOT NULL,
    characters JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_start BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================
-- TABLE : minigame (mini-jeux globaux)
-- =======================
CREATE TABLE minigame (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name VARCHAR(150) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT,
    config JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =======================
-- TABLE : reading_progress
-- =======================
CREATE TABLE reading_progress (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id INT NOT NULL REFERENCES book(id) ON DELETE CASCADE,
    current_node_id VARCHAR(50) NOT NULL,
    progress_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed BOOLEAN DEFAULT FALSE,

    -- Un lecteur ne peut avoir qu'une progression active par livre
    UNIQUE(user_id, book_id)
);

-- =======================
-- INDEXES DE PERFORMANCE
-- =======================

CREATE INDEX idx_book_publisher_id ON book(publisher_id);
CREATE INDEX idx_book_status ON book(status);
CREATE INDEX idx_authorbook_author_id ON authorBook(id_author);
CREATE INDEX idx_authorbook_book_id ON authorBook(id_book);
CREATE INDEX idx_collection_author_id ON collection(id_author);
CREATE INDEX idx_collection_book_id ON collection(id_book);
CREATE INDEX idx_collection_publisher_id ON collection(publisher_id);
CREATE INDEX idx_booklog_user_id ON bookLog(id_user);
CREATE INDEX idx_booklog_book_id ON bookLog(id_book);
CREATE INDEX idx_reading_progress_user ON reading_progress(user_id);
CREATE INDEX idx_reading_progress_book ON reading_progress(book_id);
CREATE INDEX idx_reading_progress_updated ON reading_progress(updated_at DESC);
CREATE INDEX idx_bookcollab_book_id ON bookCollaborator(id_book);
CREATE INDEX idx_bookcollab_user_id ON bookCollaborator(id_user);
CREATE INDEX idx_user_character_user_id ON user_character(user_id);
CREATE INDEX idx_editorpublisher_publisher_id ON editor_publisher(publisher_id);

-- =======================
-- INSERTIONS D'EXEMPLES
-- =======================

-- Utilisateurs de test
INSERT INTO users(name, firstName, email, hashPassword, isAgeMajor, isActive, role)
VALUES
('Doe', 'John', 'john.doe@example.com', '$2a$10$id6g1dm4yZ.Eth7E4qt8mujqkNGjR1RtAUTp3CZ7ZGkJLCEm6N//K', TRUE, TRUE, 'author'),
('Smith', 'Anna', 'anna.smith@example.com', '$2b$10$jOK2ZHKxXblV3Jn6Ok7CSOMi1kMsr4IgH2gh9ZeOax9xFhslwHXI.', TRUE, TRUE, 'reader'),
('Antoine', 'Collard', 'antoine_collard@outlook.com', '$2b$10$OwDJoZ3dz4.T8OiCwbs0ueUZU/mf8oCWsma1d31XNW9ShVhqfqyfa', TRUE, TRUE, 'admin'),
('LeGrand', 'Auteur', 'auteurtest@gmail.com', '$2b$10$jOK2ZHKxXblV3Jn6Ok7CSOMi1kMsr4IgH2gh9ZeOax9xFhslwHXI.', TRUE, TRUE, 'author'),
('Dupont', 'Editeur', 'editeur@example.com', '$2b$10$jOK2ZHKxXblV3Jn6Ok7CSOMi1kMsr4IgH2gh9ZeOax9xFhslwHXI.', TRUE, TRUE, 'editor');

-- Maisons d'édition de test
INSERT INTO publisher (name, description) VALUES
('Éditions Fantastique', 'Spécialisé dans la fantasy et le fantastique'),
('Sci-Fi Press', 'Maison d''édition de science-fiction'),
('Mystère & Suspense', 'Romans policiers et mystère');

-- Affectation éditeur -> maison d'édition
INSERT INTO editor_publisher (editor_id, publisher_id, assigned_at)
VALUES (5, 2, '2025-12-24 10:59:46.734454 +00:00');

-- ==========================================================
-- LIVRES (SELECTION NETTOYÉE)
-- ==========================================================

-- Livre 1 (ID 1 dans la nouvelle séquence) : "La grande histoire"
-- Ancien ID: 5
INSERT INTO book (title, summary, genre, coverURL, publisher_id, status, story_flow, created_at, updated_at)
VALUES (
  'La grande histoire',
  'C''est un test final',
  'Medieval Adventure',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzp4OZpFy2rGjrbDmKdjQfr24XJx0Gj_ekJA&s',
  2,
  'published',
  '{
  "edges": [
    {
      "id": "xy-edge__minigame-1766586386092success-node-1766586369981",
      "label": "Succès",
      "source": "minigame-1766586386092",
      "target": "node-1766586369981",
      "sourceHandle": "success"
    },
    {
      "id": "xy-edge__minigame-1766586386092failure-node-1766586420495",
      "label": "Échec",
      "source": "minigame-1766586386092",
      "target": "node-1766586420495",
      "sourceHandle": "failure"
    },
    {
      "id": "minigame-1766586342126-node-1766586313273-0",
      "label": "Succès",
      "source": "minigame-1766586342126",
      "target": "node-1766586313273",
      "sourceHandle": "success"
    },
    {
      "id": "xy-edge__minigame-1766586342126failure-node-1766586312365",
      "label": "Échec",
      "source": "minigame-1766586342126",
      "target": "node-1766586312365",
      "sourceHandle": "failure"
    },
    {
      "id": "start-minigame-1766586342126-0",
      "label": "Choix vers Association d''Animaux",
      "source": "start",
      "target": "minigame-1766586342126"
    },
    {
      "id": "node-1766586313273-node-1766586370567-0",
      "label": "Choix vers La lumière retrouvée",
      "source": "node-1766586313273",
      "target": "node-1766586370567"
    },
    {
      "id": "node-1766586312365-minigame-1766586386092-0",
      "label": "Choix vers Morpion contre l''IA",
      "source": "node-1766586312365",
      "target": "minigame-1766586386092"
    }
  ],
  "nodes": [
    {
      "id": "start",
      "label": "Départ",
      "choices": [
        {
          "label": "Choix vers Association d''Animaux",
          "nextNodeId": "minigame-1766586342126"
        }
      ],
      "sceneId": 1,
      "nodeType": "scene",
      "position": {
        "x": 0,
        "y": 90
      },
      "minigameId": null
    },
    {
      "id": "node-1766586312365",
      "label": "Dérive",
      "choices": [
        {
          "label": "Choix vers Morpion contre l''IA",
          "nextNodeId": "minigame-1766586386092"
        }
      ],
      "sceneId": 3,
      "nodeType": "scene",
      "position": {
        "x": 660,
        "y": 180
      },
      "minigameId": null
    },
    {
      "id": "node-1766586313273",
      "label": "Passage sécurisé",
      "choices": [
        {
          "label": "Choix vers La lumière retrouvée",
          "nextNodeId": "node-1766586370567"
        }
      ],
      "sceneId": 2,
      "nodeType": "scene",
      "position": {
        "x": 660,
        "y": 0
      },
      "minigameId": null
    },
    {
      "id": "minigame-1766586342126",
      "label": "Association d''Animaux",
      "choices": [
        {
          "label": "Succès",
          "nextNodeId": "node-1766586313273"
        },
        {
          "label": "Échec",
          "nextNodeId": "node-1766586312365"
        }
      ],
      "sceneId": null,
      "nodeType": "minigame",
      "position": {
        "x": 330,
        "y": 90
      },
      "minigameId": 2
    },
    {
      "id": "node-1766586369981",
      "label": "L’équilibre fragile",
      "choices": [],
      "sceneId": 5,
      "nodeType": "scene",
      "position": {
        "x": 1320,
        "y": 90
      },
      "minigameId": null
    },
    {
      "id": "node-1766586370567",
      "label": "La lumière retrouvée",
      "choices": [],
      "sceneId": 4,
      "nodeType": "scene",
      "position": {
        "x": 990,
        "y": 0
      },
      "minigameId": null
    },
    {
      "id": "minigame-1766586386092",
      "label": "Morpion contre l''IA",
      "choices": [
        {
          "label": "Succès",
          "nextNodeId": "node-1766586369981"
        },
        {
          "label": "Échec",
          "nextNodeId": "node-1766586420495"
        }
      ],
      "sceneId": null,
      "nodeType": "minigame",
      "position": {
        "x": 990,
        "y": 180
      },
      "minigameId": 4
    },
    {
      "id": "node-1766586420495",
      "label": "Le silence (fin cachée)",
      "choices": [],
      "sceneId": 6,
      "nodeType": "scene",
      "position": {
        "x": 1320,
        "y": 270
      },
      "minigameId": null
    }
  ],
  "bookId": 1
}'::jsonb,
  '2025-12-24 14:01:45.227080+00',
  '2025-12-24 14:42:09.247087+00'
);

-- Livre 2 (ID 2 dans la nouvelle séquence) : Red Dog Redemption
-- Ancien ID: 6
INSERT INTO book (title, summary, genre, coverURL, status, story_flow, created_at, updated_at)
VALUES (
  'Red Dog Redemption',
  'Rufus le Collie est un chien de berger rapide comme l''éclair, mais il a un gros problème : il a accidentellement mangé les chaussettes porte-bonheur du Shérif ! Pour se racheter, il doit traverser les déserts de croquettes et déjouer les plans du gang des Félins du Canyon.',
  'Western Adventure',
  '/covers/cover_red_dog_redemption.png',
  'published',
  '{
    "edges": [
      {
        "id": "start-minigame-duel-0",
        "label": "Choix vers Le Duel de Regards",
        "source": "start",
        "target": "minigame-duel"
      },
      {
        "id": "minigame-duel-scene2-success",
        "label": "Succès",
        "source": "minigame-duel",
        "target": "scene2",
        "sourceHandle": "success"
      },
      {
        "id": "minigame-duel-scene3-failure",
        "label": "Échec",
        "source": "minigame-duel",
        "target": "scene3",
        "sourceHandle": "failure"
      },
      {
        "id": "scene2-scene4-0",
        "label": "Choix vers Le Héros Triomphant",
        "source": "scene2",
        "target": "scene4"
      },
      {
        "id": "scene3-minigame-course-0",
        "label": "Choix vers La Course-Poursuite",
        "source": "scene3",
        "target": "minigame-course"
      },
      {
        "id": "minigame-course-scene4-success",
        "label": "Succès",
        "source": "minigame-course",
        "target": "scene4",
        "sourceHandle": "success"
      },
      {
        "id": "minigame-course-scene5-failure",
        "label": "Échec",
        "source": "minigame-course",
        "target": "scene5",
        "sourceHandle": "failure"
      },
      {
        "id": "scene5-scene6-0",
        "label": "Choix vers Mission Accomplie",
        "source": "scene5",
        "target": "scene6"
      }
    ],
    "nodes": [
      {
        "id": "start",
        "label": "Départ",
        "choices": [
          {
            "label": "Choix vers Le Duel de Regards",
            "nextNodeId": "minigame-duel"
          }
        ],
        "sceneId": 1,
        "nodeType": "scene",
        "position": {
          "x": 0,
          "y": 100
        },
        "isEndNode": false,
        "minigameId": null
      },
      {
        "id": "minigame-duel",
        "label": "Le Duel de Regards",
        "choices": [
          {
            "label": "Succès",
            "nextNodeId": "scene2"
          },
          {
            "label": "Échec",
            "nextNodeId": "scene3"
          }
        ],
        "sceneId": null,
        "nodeType": "minigame",
        "position": {
          "x": 330,
          "y": 100
        },
        "isEndNode": false,
        "minigameId": 5
      },
      {
        "id": "scene2",
        "label": "Scène 2",
        "choices": [
          {
            "label": "Choix vers Le Héros Triomphant",
            "nextNodeId": "scene4"
          }
        ],
        "sceneId": 2,
        "nodeType": "scene",
        "position": {
          "x": 990,
          "y": 0
        },
        "isEndNode": false,
        "minigameId": null
      },
      {
        "id": "scene3",
        "label": "Scène 3",
        "choices": [
          {
            "label": "Choix vers La Course-Poursuite",
            "nextNodeId": "minigame-course"
          }
        ],
        "sceneId": 3,
        "nodeType": "scene",
        "position": {
          "x": 660,
          "y": 190
        },
        "isEndNode": false,
        "minigameId": null
      },
      {
        "id": "minigame-course",
        "label": "La Course-Poursuite",
        "choices": [
          {
            "label": "Succès",
            "nextNodeId": "scene4"
          },
          {
            "label": "Échec",
            "nextNodeId": "scene5"
          }
        ],
        "sceneId": null,
        "nodeType": "minigame",
        "position": {
          "x": 990,
          "y": 190
        },
        "isEndNode": false,
        "minigameId": 3
      },
      {
        "id": "scene4",
        "label": "Le Héros Triomphant",
        "choices": [],
        "sceneId": 4,
        "nodeType": "scene",
        "position": {
          "x": 1328,
          "y": 4
        },
        "isEndNode": true,
        "minigameId": null
      },
      {
        "id": "scene5",
        "label": "La chaussette perdue",
        "choices": [
          {
            "label": "Choix vers Mission Accomplie",
            "nextNodeId": "scene6"
          }
        ],
        "sceneId": 5,
        "nodeType": "scene",
        "position": {
          "x": 1320,
          "y": 200
        },
        "isEndNode": false,
        "minigameId": null
      },
      {
        "id": "scene6",
        "label": "Mission Accomplie... à Moitié",
        "choices": [],
        "sceneId": 6,
        "nodeType": "scene",
        "position": {
          "x": 1650,
          "y": 200
        },
        "isEndNode": true,
        "minigameId": null
      }
    ],
    "bookId": 2
  }'::jsonb,
  NOW(),
  NOW()
);

-- Livre 3 (ID 3) : The Legend of PANDA
INSERT INTO book (title, summary, genre, coverURL, status, created_at, updated_at)
VALUES (
  'The Legend of PANDA',
  'Le royaume de Pan-da-lia est en danger ! Une brume mystérieuse empêche les pousses de bambou de pousser. Incarnez Po, le jeune guerrier panda, dans une quête magique à travers des temples oubliés et des rivières de jade.',
  'Fantasy Adventure',
  '/covers/cover_the_legend_of_panda.png',
  'published',
  NOW(),
  NOW()
);

-- Livre 4 (ID 4) : SNAILRIM
INSERT INTO book (title, summary, genre, coverURL, status, created_at, updated_at)
VALUES (
  'SNAILRIM',
  'Dans les terres glacées du Nord, les escargots géants règnent sur les montagnes. Vous jouez le rôle du "Né-du-Sel", un petit escargot destiné à accomplir de grandes choses. Un dragon-papillon menace de s''envoler avec la réserve de salade du village !',
  'Epic Fantasy',
  '/covers/cover_snailrim.png',
  'published',
  NOW(),
  NOW()
);

-- Livre 5 (ID 5) : World of warcats
INSERT INTO book (title, summary, genre, coverURL, status, created_at, updated_at)
VALUES (
  'World of warcats',
  'Le monde de Matou-roth est divisé : d''un côté, les élégants Chats de l''Alliance, de l''autre, les sauvages Félins de la Horde. Le terrible Roi-Niche (un vieux bouledogue qui garde le canapé sacré) menace de confisquer tous les jouets en plume !',
  'Fantasy Adventure',
  '/covers/cover_world_of_warcats.png',
  'published',
  NOW(),
  NOW()
);

-- Livre 6 (ID 6) : Baldur's goat
INSERT INTO book (title, summary, genre, coverURL, status, created_at, updated_at)
VALUES (
  'Baldur''s goat',
  'Grogneur la chèvre n''est pas une bête de ferme ordinaire. Après avoir mangé un trèfle magique, elle doit rejoindre la célèbre cité de Baldur pour lever une malédiction qui transforme tout le lait en jus de citron.',
  'Fantasy RPG',
  '/covers/cover_baldurs_goat.png',
  'published',
  NOW(),
  NOW()
);

-- =======================
-- SCÈNES (Event)
-- =======================

-- Scènes pour Red Dog Redemption (Nouveau ID = 2)
INSERT INTO event (book_id, title, background, content_html, characters, is_start, created_at, updated_at)
VALUES
-- Scène 1 : Le Bureau du Shérif (Départ)
(
  2,
  'Le Bureau du Shérif',
  '/covers/sheriff_office.jpg',
  '<p>Le Shérif moustache vous regarde d''un air sévère par-dessus ses lunettes.</p><p><strong>"Rufus ! C''était mes chaussettes porte-bonheur en laine de lama ! Sans elles, je ne peux pas attraper les bandits !"</strong></p><p>Il soupire et vous tend votre badge.</p><p><em>"Tu es un bon chien, mais tu as fait une bêtise. Va me les retrouver. La rumeur dit que le Gang des Félins les a volées pour en faire des sacs de couchage."</em></p>',
  '[]'::jsonb,
  TRUE,
  NOW(),
  NOW()
),
-- Scène 2 : Le Saloon (après succès au duel)
(
  2,
  'Le Saloon "La Gamelle Percée"',
  '/covers/saloon.jpg',
  '<p><strong>Impressionnant !</strong> Vous avez réussi le duel de regards ! Le Saint-Bernard vous félicite.</p><p><em>"Tu es un vrai cow-boy, Rufus. Voici la carte pour trouver El Gato et récupérer les chaussettes !"</em></p><p>Grâce à votre victoire, vous trouvez rapidement la tanière. El Gato n''a aucune chance face à vous !</p>',
  '[]'::jsonb,
  FALSE,
  NOW(),
  NOW()
),
-- Scène 3 : Le Canyon (après échec au duel - chemin plus long)
(
  2,
  'Le Canyon de la Sieste',
  '/covers/canyon.jpg',
  '<p>Vous avez raté le duel et dû prendre un détour par le désert...</p><p>Après avoir erré un moment, vous arrivez enfin au Canyon de la Sieste. Le territoire des Félins est juste devant vous.</p><p><em>C''était plus long que prévu, mais vous n''abandonnez jamais ! Il est temps de retrouver El Gato !</em></p>',
  '[]'::jsonb,
  FALSE,
  NOW(),
  NOW()
),
-- Scène 4 : Le Héros Triomphant (fin succès)
(
  2,
  'Le Héros Triomphant',
  '/covers/hero_return.jpg',
  '<p><strong>Bravo !</strong> Vous avez réussi à attraper El Gato ! Vous revenez en ville avec les <strong>DEUX chaussettes</strong> bien serrées dans la gueule !</p><p>Le Shérif vous attend sur le perron. Ses yeux s''illuminent quand il voit les chaussettes intactes.</p><p><strong>"Rufus ! Tu es un vrai héros !"</strong></p><p>Il vous accroche une <strong>médaille d''or en forme d''os</strong>. Ce soir, c''est <strong>banquet de saucisses</strong> pour tout le monde ! 🏆</p>',
  '[]'::jsonb,
  FALSE,
  NOW(),
  NOW()
),
-- Scène 5 : La chaussette perdue (après échec à la course)
(
  2,
  'La chaussette perdue',
  '/covers/cat_lair.jpg',
  '<p>El Gato s''est échappé par une sortie secrète ! Vous fouillez la tanière et trouvez des traces...</p><p>En suivant les empreintes, vous découvrez <strong>une chaussette</strong> accrochée à une branche !</p><p><em>Ce n''est pas les deux, mais c''est mieux que rien...</em></p>',
  '[]'::jsonb,
  FALSE,
  NOW(),
  NOW()
),
-- Scène 6 : Mission Accomplie à Moitié (fin échec)
(
  2,
  'Mission Accomplie... à Moitié',
  '/covers/hero_return.jpg',
  '<p>Vous rentrez en ville, un peu penaud, avec <strong>une seule chaussette</strong> dans la gueule.</p><p>Le Shérif vous attend. Il regarde la chaussette solitaire et soupire.</p><p><em>"Bon... c''est mieux que rien, Rufus. Au moins j''aurai un pied au chaud."</em></p><p>Il vous tapote la tête avec un sourire en coin.</p><p><strong>"Tu as fait de ton mieux, et ça, c''est déjà beaucoup."</strong> 🐕</p>',
  '[]'::jsonb,
  FALSE,
  NOW(),
  NOW()
);

-- Scènes du livre "La grande histoire" (Nouveau ID = 1)
INSERT INTO event ( book_id, title, background, content_html, characters, is_start, created_at, updated_at)
VALUES
(
  1,
  'Chapitre 1 : Le seuil',
  '/covers/cover_neon_eclipse.jpg',
  '<p>Le silence de l’espace n’est jamais vraiment vide.<br>Devant toi, l’étoile noire masque la lumière et brouille les capteurs.<br>Une seule trajectoire est possible… mais elle n’est pas stable.</p><p><em>« Si tu veux passer, il faudra décider maintenant »</em>, murmure ton alliée.</p>',
  '[{"x":21,"id":"hero","src":null,"name":"Perso bizzare","eye_url":"","hair_url":"","skin_url":"","eye_index":1,"isFlipped":false,"mouth_url":"","pants_url":"","shirt_url":"","hair_index":0,"skin_index":0,"characterId":1,"mouth_index":2,"pants_index":3,"shirt_index":1},{"x":37,"id":"ally","src":null,"name":"La légende","eye_url":null,"hair_url":null,"skin_url":null,"eye_index":2,"isFlipped":true,"mouth_url":null,"pants_url":null,"shirt_url":null,"hair_index":9,"skin_index":1,"characterId":2,"mouth_index":3,"pants_index":3,"shirt_index":2}]'::jsonb,
  FALSE,
  '2025-12-24 14:14:15.347623+00',
  '2025-12-24 14:20:16.925638+00'
),
(
  1,
  'Passage sécurisé',
  '/covers/cover_neon_eclipse.jpg',
  '<p>Les moteurs se stabilisent.<br>La station apparaît, intacte.<br>Tu as gagné du temps… et la confiance de ton alliée.</p>',
  '[{"x":18,"id":"hero","src":null,"name":"Perso bizzare","eye_url":"","hair_url":"","skin_url":"","eye_index":1,"isFlipped":false,"mouth_url":"","pants_url":"","shirt_url":"","hair_index":0,"skin_index":0,"characterId":1,"mouth_index":2,"pants_index":3,"shirt_index":1},{"x":37,"id":"ally","src":null,"name":"La légende","eye_url":null,"hair_url":null,"skin_url":null,"eye_index":2,"isFlipped":true,"mouth_url":null,"pants_url":null,"shirt_url":null,"hair_index":9,"skin_index":1,"characterId":2,"mouth_index":3,"pants_index":3,"shirt_index":2}]'::jsonb,
  FALSE,
  '2025-12-24 14:20:18.005457+00',
  '2025-12-24 14:20:47.096046+00'
),
(
  1,
  'Dérive',
  '/covers/cover_neon_eclipse.jpg',
  '<p>Une alarme retentit.<br>La trajectoire est perdue.<br>Vous dérivez vers une zone inconnue.</p>',
  '[{"x":41,"id":"hero","src":null,"name":"Perso bizzare","eye_url":"","hair_url":"","skin_url":"","eye_index":1,"isFlipped":true,"mouth_url":"","pants_url":"","shirt_url":"","hair_index":0,"skin_index":0,"characterId":1,"mouth_index":2,"pants_index":3,"shirt_index":1},{"x":52,"id":"ally","src":null,"name":"La légende","eye_url":null,"hair_url":null,"skin_url":null,"eye_index":2,"isFlipped":false,"mouth_url":null,"pants_url":null,"shirt_url":null,"hair_index":9,"skin_index":1,"characterId":2,"mouth_index":3,"pants_index":3,"shirt_index":2}]'::jsonb,
  FALSE,
  '2025-12-24 14:20:48.895468+00',
  '2025-12-24 14:37:25.814896+00'
),
(
  1,
  'La lumière retrouvée',
  '/covers/cover_neon_eclipse.jpg',
  '<p>Commencez à écrire votre scène ici...L’étoile ne s’éteint pas.<br>Elle attendait.</p><p>Tes décisions ont rétabli l’équilibre. Les systèmes se réalignent,<br>et la lumière traverse enfin l’ombre.</p><p>Ton alliée reste silencieuse quelques secondes, puis murmure :<br><em>« Peu auraient tenu jusqu’ici. »</em></p><p>Tu n’as pas seulement survécu au voyage.<br>Tu as compris le passage.</p>',
  '[{"x":15,"id":"hero","src":null,"name":"Perso bizzare","eye_url":"","hair_url":"","skin_url":"","eye_index":1,"isFlipped":false,"mouth_url":"","pants_url":"","shirt_url":"","hair_index":0,"skin_index":0,"characterId":1,"mouth_index":2,"pants_index":3,"shirt_index":1},{"x":90,"id":"ally","src":null,"name":"La légende","eye_url":null,"hair_url":null,"skin_url":null,"eye_index":2,"isFlipped":false,"mouth_url":null,"pants_url":null,"shirt_url":null,"hair_index":9,"skin_index":1,"characterId":2,"mouth_index":3,"pants_index":3,"shirt_index":2}]'::jsonb,
  FALSE,
  '2025-12-24 14:23:18.253084+00',
  '2025-12-24 14:23:35.227686+00'
),
(
  1,
  'L’équilibre fragile',
  '/covers/cover_neon_eclipse.jpg',
  '<p>Rien ne s’est vraiment effondré.<br>Rien ne s’est vraiment réparé.</p><p>Le voyage laisse des traces.<br>Tu quittes la zone avec des réponses… et de nouvelles questions.</p><p>Peut-être qu’un jour, quelqu’un reviendra terminer ce que tu as commencé.</p><p>Mais aujourd’hui, c’est assez.</p>',
  '[{"x":16,"id":"hero","src":null,"name":"Perso bizzare","eye_url":"","hair_url":"","skin_url":"","eye_index":1,"isFlipped":false,"mouth_url":"","pants_url":"","shirt_url":"","hair_index":0,"skin_index":0,"characterId":1,"mouth_index":2,"pants_index":3,"shirt_index":1},{"x":64,"id":"ally","src":null,"name":"La légende","eye_url":null,"hair_url":null,"skin_url":null,"eye_index":2,"isFlipped":false,"mouth_url":null,"pants_url":null,"shirt_url":null,"hair_index":9,"skin_index":1,"characterId":2,"mouth_index":3,"pants_index":3,"shirt_index":2}]'::jsonb,
  FALSE,
  '2025-12-24 14:23:48.221419+00',
  '2025-12-24 14:37:42.373150+00'
),
(
  1,
  'Le silence (fin cachée)',
  '/covers/cover_mission_orion.jpg',
  '<p>Il n’y a pas d’explosion.<br>Pas de cris.</p><p>Juste le silence.</p><p>Certaines histoires ne se terminent pas.<br>Elles s’arrêtent.</p>',
  '[{"x":80,"id":"hero","src":null,"name":"Perso bizzare","eye_url":"","hair_url":"","skin_url":"","eye_index":1,"isFlipped":false,"mouth_url":"","pants_url":"","shirt_url":"","hair_index":0,"skin_index":0,"characterId":1,"mouth_index":2,"pants_index":3,"shirt_index":1},{"x":28,"id":"ally","src":null,"name":"La légende","eye_url":null,"hair_url":null,"skin_url":null,"eye_index":2,"isFlipped":false,"mouth_url":null,"pants_url":null,"shirt_url":null,"hair_index":9,"skin_index":1,"characterId":2,"mouth_index":3,"pants_index":3,"shirt_index":2}]'::jsonb,
  FALSE,
  '2025-12-24 14:24:13.182088+00',
  '2025-12-24 14:37:46.536593+00'
);


-- Accessoires
INSERT INTO accessory(name, type, imageURL)
VALUES
('Helmet of Wisdom', 'Head', 'helmet.png'),
('Armor of Light', 'Trunk', 'armor.png'),
('Boots of Speed', 'Leg', 'boots.png');

-- Personnages utilisateur
INSERT INTO user_character(user_id, name, skin_index, skin_url, shirt_index, shirt_url, pants_index, pants_url, eye_index, eye_url, mouth_index, mouth_url, hair_index, hair_url)
VALUES
(3, 'Perso bizzare', 0, '', 1, '', 3, '', 1, '', 2, '', 0, ''),
(3, 'La légende', 1, '', 2, '', 3, '', 2, '', 3, '', 9, '');


-- Liaison auteur -> livre (IDs mis à jour)
INSERT INTO authorBook(id_author, id_book)
VALUES
(4, 1), -- La grande histoire
(4, 2), -- Red Dog Redemption
(4, 3), -- The Legend of PANDA
(4, 4), -- SNAILRIM
(4, 5), -- World of warcats
(4, 6); -- Baldur's goat

-- Collaborateurs (IDs mis à jour)
INSERT INTO bookCollaborator(id_book, id_user, permission, added_by, created_at, updated_at)
VALUES
(1, 3, 'edit', 3, '2025-12-17 20:13:51.137316+00', '2025-12-17 20:13:51.137316+00'),
(2, 3, 'edit', 4, NOW(), NOW()), -- Red Dog
(3, 3, 'edit', 4, NOW(), NOW()), -- Panda
(4, 3, 'edit', 4, NOW(), NOW()), -- Snailrim
(5, 3, 'edit', 4, NOW(), NOW()), -- Warcats
(6, 3, 'edit', 4, NOW(), NOW()); -- Baldur

-- Logs (Référençant le livre ID 1 "La grande histoire")
INSERT INTO bookLog(created_at, log, id_user, id_book)
VALUES
('2025-12-24 14:01:45.242054+00', 'Livre créé', 4, 1),
('2025-12-24 14:02:26.631357+00', 'Métadonnées du livre mises à jour', 4, 1),
('2025-12-24 14:09:46.835903+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:12:14.808588+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:14:15.352198+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:20:16.928885+00', 'Scène "Chapitre 1 : Le seuil" mise à jour', 4, 1),
('2025-12-24 14:20:18.019521+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:20:47.100352+00', 'Scène "Passage sécurisé" mise à jour', 4, 1),
('2025-12-24 14:20:48.898261+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:22:11.258834+00', 'Scène "Dérive" mise à jour', 4, 1),
('2025-12-24 14:23:18.257504+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:23:35.232320+00', 'Scène "La lumière retrouvée" mise à jour', 4, 1),
('2025-12-24 14:23:48.226303+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:24:12.326614+00', 'Scène "L’équilibre fragile" mise à jour', 4, 1),
('2025-12-24 14:24:13.188051+00', 'Scène "Nouvelle scène" créée', 4, 1),
('2025-12-24 14:24:32.533204+00', 'Scène "Le silence (fin cachée)" mise à jour', 4, 1),
('2025-12-24 14:27:15.666221+00', 'Story flow mis à jour', 4, 1),
('2025-12-24 14:31:13.170097+00', 'Story flow mis à jour', 4, 1),
('2025-12-24 14:33:29.968782+00', 'Story flow mis à jour', 4, 1),
('2025-12-24 14:35:11.716844+00', 'Métadonnées du livre mises à jour', 4, 1),
('2025-12-24 14:36:54.201559+00', 'Statut du livre mis à jour à ''under_review'' par l''éditeur', 5, 1),
('2025-12-24 14:37:25.818976+00', 'Scène "Dérive" mise à jour', 5, 1),
('2025-12-24 14:37:42.379759+00', 'Scène "L’équilibre fragile" mise à jour', 5, 1),
('2025-12-24 14:37:46.541452+00', 'Scène "Le silence (fin cachée)" mise à jour', 5, 1),
('2025-12-24 14:42:09.251934+00', 'Métadonnées du livre mises à jour par l''éditeur', 5, 1),
('2025-12-27 08:36:53.931758+00','Partage edit accordé à antoine_collard@outlook.com',3,1),
('2025-12-27 08:37:22.459505+00','Scène "Chapitre 1 : Le seuil" mise à jour',3,1),
('2025-12-27 08:43:08.108229+00','Scène "La lumière retrouvée" mise à jour',3,1),
('2025-12-27 09:05:04.846477+00','Scène "Chapitre 1 : Le seuil" mise à jour',3,1),
('2025-12-27 09:05:30.839117+00','Scène "Passage sécurisé" mise à jour',3,1),
('2025-12-27 09:05:59.373763+00','Scène "Dérive" mise à jour', 3, 1),
('2025-12-27 09:06:14.047087+00','Scène "La lumière retrouvée" mise à jour', 3, 1),
('2025-12-27 09:06:28.153608+00','Scène "L’équilibre fragile" mise à jour', 3, 1),
('2025-12-27 09:06:44.898774+00','Scène "Le silence (fin cachée)" mise à jour', 3, 1);


INSERT INTO minigame (name, type, description, config) VALUES
(
  'Le Pendu',
  'hangman',
  'Devinez le mot mystère lettre par lettre. Attention, vous n''avez que 8 erreurs possibles !',
  '{"attempts": 3, "difficulty": "medium", "maxLives": 8}'::jsonb
),
(
  'Association d''Animaux',
  'match',
  'Associez chaque animal à son emoji en glissant-déposant les éléments. Ne vous trompez pas trop !',
  '{"attempts": 3, "maxLives": 3}'::jsonb
),
(
  'Memory - Cartes',
  'memory',
  'Retrouvez toutes les paires de cartes avant la fin du temps imparti. Mémorisez bien !',
  '{"attempts": 3, "difficulty": "medium", "timeLimit": 120, "theme": "animals"}'::jsonb
),
(
  'Morpion contre l''IA',
  'tictactoe',
  'Alignez 3 symboles avant l''IA. Premiers à gagner 3 manches remporte la partie !',
  '{"attempts": 3, "winsNeeded": 3}'::jsonb
),
(
  'Feu-Eau-Plante',
  'rockpaperscissors',
  'Une variante du pierre-feuille-ciseaux. Le Feu brûle la Plante, l''Eau éteint le Feu, la Plante absorbe l''Eau !',
  '{"attempts": 3, "winsNeeded": 3}'::jsonb
);

INSERT INTO collection (name, id_author, id_book, publisher_id)
VALUES
('L''espace',4,NULL,2),
('L''espace',4,1,2);