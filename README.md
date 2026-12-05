# Application de gestion des activités parauniversitaires

Plateforme centralisée de gestion, planification, suivi et validation des
activités parauniversitaires, sous la supervision de la **Responsable de la
Vie Estudiantine** (sujet : `NB Projet SGBDR 11 Nov 2026`, Pr N. Benmoussa).

Cycle de vie : proposition par un club → validation → réalisation →
archivage → production des documents associés.

## Stack

| Couche | Techno |
|---|---|
| API | Laravel 13, Sanctum (tokens), Dompdf |
| Web | React 19 + Vite + TypeScript (13 écrans par profil) |
| Base cible | MySQL 8 / InnoDB (`database/sql/`, source versionnée) |
| Base dev/test | sqlite (zéro installation) |
| Tests | PHPUnit : 122 tests, 470 assertions |

## Structure

```text
backend/        API REST Laravel, seule détentrice des règles métier
frontend/       SPA React (scaffold Vite + TS)
database/sql/   schéma versionné 01_schema_base.sql + seeds 02_seeds_base.sql
docs/           dictionnaire de données + modèle PowerAMC (MCD/MLD/MPD)
```

## Démarrage (dev, sqlite)

```bash
cd backend
composer install
cp .env.example .env   # déjà configuré pour sqlite
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve       # http://localhost:8000, API sur /api
```

Vérifications :

```bash
php artisan test        # 122 tests
./vendor/bin/pint --test
```

## Comptes de démo (mot de passe : `password`)

| Email | Rôle |
|---|---|
| `admin@demo.test` | ADMIN (super-admin) |
| `resp.ve@demo.test` | RESP_VE (valide les activités) |
| `ade@demo.test` | ADE (pilote clubs/salles) |
| `president@demo.test` | PRESIDENT_CLUB (président du Club Robotique) |
| `membre@demo.test` | MEMBRE |
| `parrain@demo.test` | PARRAIN |
| `fatou.diallo@demo.test`, `moussa.sy@demo.test`, `awa.kone@demo.test`, `ibrahim.bah@demo.test` | MEMBRE |

Obtenir un token :

```bash
curl -X POST http://localhost:8000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@demo.test","password":"password"}'
# → {"user": {...}, "token": "..."} ; ensuite : Authorization: Bearer <token>
```

## API (61 routes, détail : [backend/README.md](backend/README.md))

- **Auth** : `POST /api/login`, `GET /api/me`, `POST /api/logout`
- **Clubs** : CRUD + recherche, membres/fonctions, trombinoscope,
  bureaux/mandats, parrains/parrainages, prix
- **Activités** : CRUD + calendrier (`?du&au`), workflow
  `PROPOSEE → EN_VERIFICATION → VALIDEE/REJETEE → EN_COURS → TERMINEE → ARCHIVEE`
- **Salles/réservations** : CRUD salles, créneaux occupés,
  `DEMANDEE → CONFIRMEE/REFUSEE → ANNULEE` avec anti-chevauchement
  transactionnel (verrou pessimiste, conflit → 409)
- **Documents** : génération PDF (trombinoscope, liste membres, affiche,
  PV, attestation) + téléchargement
- **Pilotage** : `GET /api/dashboard`, `GET /api/historique` (append-only)

Erreurs : `401` non authentifié, `403` rôle insuffisant, `404` introuvable,
`409` conflit (FK RESTRICT, créneau pris), `422` validation (détail par champ).

## MySQL 8 (soutenance / production)

```bash
mysql -u root -p -e "CREATE DATABASE parauniversitaire CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
cd backend
```

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=parauniversitaire
DB_USERNAME=root
DB_PASSWORD=secret
```

```bash
php artisan migrate:fresh --seed
```

Notes :

- Les migrations Laravel sont le miroir de `database/sql/01_schema_base.sql`
  (colonnes, FK, index, noms de contraintes) ; DDL MySQL vérifié par
  compilation grammaticale (`SHOW` manuel des 75 ordres).
- Les `CHECK` SQL ne sont pas portés par le schema builder : ils vivent dans
  le SQL versionné et sont dupliqués en validation applicative (FormRequests).
- `database/sql/` reste la source de vérité du modèle ; toute évolution =
  nouveau script `NN_*.sql` + commit `db(...)` + dictionnaire à jour.

## Frontend

SPA Vite + React + TS (`npm run dev` → `http://localhost:5173`) : login,
accueil, clubs (+ détail complet), parrains, activités (+ détail et
pilotage), calendrier global, validations (RESP_VE), salles, réservations,
documents PDF, tableau de bord et journal — voir
[frontend/README.md](frontend/README.md).

## Conventions du binôme

- **1 action = 1 commit** (`<type>(<scope>): <impératif>`),
  une branche `feat/<etape>-<sujet>` par étape, `main` toujours verte.
- Couches backend : routes → Controller (mince) → FormRequest → Policy →
  Service → Repository (interface + Eloquent) → Resource ; journal append-only.
