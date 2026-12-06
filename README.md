# Recettes et listes de courses

Projet de développement web (React + Node.js) — **Thème 2 : Recettes et listes de courses**.

Application permettant de gérer des recettes, des ingrédients et des listes de courses :

- les utilisateurs créent et gèrent leurs recettes et leurs listes de courses ;
- une recette peut être partagée (publique) ou rester privée ;
- les administrateurs supervisent les données globales (comptes, catalogue d'ingrédients, toutes les recettes et listes).

## Équipe

| Membre | GitHub | Back | Front |
|---|---|---|---|
| **Thibaud Margotteau** | `Destroyeur923` | Authentification (inscription, connexion, `/me`), middlewares `checkAuth` et `checkRole`, gestion des comptes (`/api/users`), jeu de données de démo | Page de connexion / inscription, navigation, page d'administration des comptes, design CSS |
| **Pierre-Alexandre Tepe** | `tepehacks` | Docker, modèles et routes des ingrédients et des recettes (`/api/ingredients`, `/api/recipes`) | Pages recettes, détail d'une recette, catalogue d'ingrédients, vidéo de démonstration |
| **Abdulrahman El Najjar** | `GrOCmI` | Modèles et routes des listes de courses et de leurs articles (`/api/shopping-lists`), ajout des ingrédients d'une recette à une liste | Composants génériques `DataTable` et `ConfirmModal`, pages « Mes listes » et détail d'une liste, vue admin des listes |

## Technologies

- **Front** : React 19, Vite
- **Back** : Node.js, Express 5, Sequelize
- **Base de données** : PostgreSQL 17
- **Sécurité** : JWT (`jsonwebtoken`), mots de passe hashés avec `bcryptjs`
- **Lancement** : Docker Compose (3 conteneurs : `frontend`, `backend`, `database`)

---

## Procédure complète de lancement

### 1. Prérequis

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — il doit être **lancé** avant de continuer.

Node.js n'a pas besoin d'être installé sur la machine : il tourne dans les conteneurs Docker.

### 2. Récupérer le projet

```bash
git clone https://github.com/Destroyeur923/Projet_JS_V1.git
cd Projet_JS_V1
```

### 3. Créer le fichier `.env`

À la racine du projet, copier le fichier d'exemple :

```bash
# Linux / macOS / Git Bash
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Puis ouvrir `.env` et remplir les valeurs (sans espace après les `=`) :

```env
POSTGRES_USER=recettes_user
POSTGRES_PASSWORD=un_mot_de_passe
POSTGRES_DB=recettes
JWT_SECRET=une_longue_chaine_aleatoire
```

> Le fichier `.env` contient des secrets : il est ignoré par Git et ne doit jamais être poussé.

### 4. Lancer l'application

```bash
docker compose up
```

Au premier lancement, Docker télécharge les images et installe les dépendances (`npm install`) : cela peut prendre quelques minutes. C'est prêt quand le terminal affiche :

- `backend-1 | Serveur demarre sur http://localhost:3000`
- `frontend-1 | VITE ... ready`

### 5. Créer les tables et le jeu de données

Laisser `docker compose up` tourner et ouvrir **un deuxième terminal** à la racine du projet :

```bash
docker compose exec backend npm run migrate
docker compose exec backend npm run seed
```

- `migrate` crée les tables dans PostgreSQL ;
- `seed` ajoute des données de démonstration (comptes, ingrédients, recettes, listes).

### 6. Ouvrir l'application

- **Application** : http://localhost:5173
- **API** : http://localhost:3000/api (ex. http://localhost:3000/api/health)

### Comptes de démonstration (créés par le `seed`)

| Pseudo | Mot de passe | Rôle |
|---|---|---|
| `admin` | `admin1234` | ADMIN |
| `alice` | `alice1234` | USER |
| `bob` | `bob1234` | USER |

On peut aussi créer un nouveau compte depuis le formulaire d'inscription (il aura le rôle USER).

### Arrêter / réinitialiser

```bash
# Arrêter 
Ctrl + C

# Arrêter et supprimer les conteneurs
docker compose down

# Repartir d'une base vide 
docker compose down -v
```

Après `docker compose down -v`, relancer les étapes 4 et 5.

> **Note pour le développement** : sous Docker (notamment sur Windows), le serveur Node ne détecte pas toujours les modifications des fichiers du back. Après une modification dans `server/`, lancer `docker compose restart backend`.

---

## Rôles et droits

Les droits sont **appliqués côté serveur** (middlewares `checkAuth` et `checkRole` + vérifications dans chaque route). L'interface s'adapte au rôle, mais ce n'est que de l'affichage : un utilisateur qui modifierait le front ne pourrait pas accéder à des données qui ne sont pas à lui.

| Données | USER | ADMIN |
|---|---|---|
| **Comptes** | — | Lister, changer le rôle, supprimer |
| **Ingrédients** (catalogue) | Lire | Créer, modifier, supprimer |
| **Recettes** | Lire ses recettes + les recettes publiques ; créer ; modifier / supprimer les siennes ; choisir publique ou privée | Tout voir, modifier, supprimer |
| **Listes de courses** | Voir, créer, modifier, supprimer **uniquement les siennes** | Voir toutes les listes avec leur propriétaire |

Exemples de protections :

- sans token → `401` ;
- un utilisateur qui demande la liste de courses d'un autre → `404` (on ne révèle même pas qu'elle existe) ;
- un identifiant mal formé (ex. `/api/shopping-lists/abc`) → `422` ;
- le propriétaire d'une liste ou d'une recette est toujours pris dans le token, jamais dans le corps de la requête ;
- le mot de passe (hashé) n'est jamais renvoyé par l'API.

## API (résumé)

Toutes les routes, sauf `register` et `login`, demandent l'en-tête `Authorization: Bearer <token>`.

| Ressource | Routes |
|---|---|
| Authentification | `POST /api/security/register`, `POST /api/security/login`, `GET /api/security/me` |
| Comptes (admin) | `GET /api/users`, `PATCH /api/users/:id`, `DELETE /api/users/:id` |
| Ingrédients | `GET /api/ingredients`, `GET /api/ingredients/:id`, `POST` / `PATCH` / `DELETE` (admin) |
| Recettes | `GET` / `POST /api/recipes`, `GET` / `PATCH` / `DELETE /api/recipes/:id`, `POST /api/recipes/:id/ingredients`, `PATCH` / `DELETE /api/recipes/:id/ingredients/:ingredientId` |
| Listes de courses | `GET` / `POST /api/shopping-lists`, `GET` / `PATCH` / `DELETE /api/shopping-lists/:id` |
| Articles d'une liste | `POST /api/shopping-lists/:id/items`, `PATCH` / `DELETE /api/shopping-lists/:id/items/:itemId` |
| Recette → liste | `POST /api/shopping-lists/:id/from-recipe/:recipeId` (ajoute tous les ingrédients de la recette) |

## Entités

- **User** — pseudo, mot de passe hashé, rôle (`USER` / `ADMIN`)
- **Ingredient** — nom, unité (`g`, `kg`, `ml`, `l`, `piece`)
- **Recipe** — titre, description, étapes, publique ou privée, propriétaire
- **ShoppingList** — nom, propriétaire

Tables de relation : **RecipeIngredient** (ingrédients d'une recette + quantité) et **ShoppingListItem** (articles d'une liste + quantité + coché).

## Composants génériques (React)

- **`DataTable`** (`client/src/components/DataTable.jsx`) : tableau configurable par colonnes (`key`, `label`, et `render` optionnel pour afficher des boutons, cases à cocher…), avec une **recherche** optionnelle (`searchable`). Utilisé dans les listes de courses, le détail d'une liste et la page d'administration des comptes.
- **`ConfirmModal`** (`client/src/components/ConfirmModal.jsx`) : fenêtre de confirmation avant une suppression (liste, article, compte…).

## Vidéo de démonstration

La vidéo est disponible **dans le dépôt** : [`video_app_tour/app_tour.mp4`](video_app_tour/app_tour.mp4)

Elle montre le parcours utilisateur, le parcours administrateur, les restrictions d'accès et l'utilisation des composants génériques.
