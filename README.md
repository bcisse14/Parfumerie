# Parfumerie

Projet full-stack dockerisé : Symfony (backend) + React/Tailwind (frontend) + MySQL.

## Démarrage

Prérequis : Docker + Docker Compose + Make.

- `make start`
- Backend: http://localhost:8080
- Frontend: http://localhost:5173

## Compte admin (bootstrap)

Par défaut (dev/local), un compte admin est créé automatiquement au démarrage :

- email: `admin@example.com`
- password: `admin1234`

Ces valeurs viennent des variables d’environnement `ADMIN_EMAIL` / `ADMIN_PASSWORD` (voir `docker-compose.yml`).

## API (JWT)

Endpoints principaux :

- `POST /api/register` (public) body: `{ "email": "...", "password": "..." }`
- `POST /api/login` (public) body: `{ "email": "...", "password": "..." }` → `{ "token": "..." }`
- `GET /api/perfumes` (protégé) header: `Authorization: Bearer <token>`
- `POST /api/perfumes` (protégé) body: `{ "name": "...", "brand": "...", "description": null|"...", "priceCents": 123, "stockQuantity": 5 }`

Catégories :

- `GET /api/categories` (protégé)
- `GET /api/admin/categories` (admin)
- `POST /api/admin/categories` (admin) body: `{ "name": "Fruité" }`

## Stripe (à venir)

L’intégration Stripe (PaymentIntent + webhook) sera branchée via des variables d’environnement (clé publique/privée + secret webhook).

Le frontend utilise par défaut `http://localhost:8080` comme base URL (modifiable via `VITE_API_BASE_URL`).

## Architecture backend (Hexagonale)

Le backend est organisé pour isoler le domaine :

- `src/Domain` : entités + value objects + interfaces de repositories (ports)
- `src/Application` : cas d’usage (services applicatifs) + DTO/Command
- `src/Infrastructure` : Doctrine, implémentations des repos, adaptateurs (hashing, etc.)
- `src/UI` : Controllers REST (fins) + sérialisation

> Remarque : le cahier des charges métier n’est pas présent dans le repo au moment du scaffold. La première implémentation fournit un socle complet (auth + CRUD exemple) à adapter dès que les règles métier exactes sont disponibles.
