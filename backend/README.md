# Backend — API Laravel

API REST, seule détentrice des règles métier. Base URL : `/api`.
Authentification Sanctum : `POST /api/login` → `token`, puis
`Authorization: Bearer <token>`. Réponses JSON à plat, pagination Laravel
(`data`, `meta`, `links`).

## Rôles

`ADMIN` (super-admin, passe tout), `RESP_VE` (valide les activités),
`ADE` (pilote clubs/salles), `PRESIDENT_CLUB`, `MEMBRE`, `PARRAIN`.

## Référence des routes (61)

### Auth

```text
POST /api/login                      throttlé 10/min ; 422 identifiants, 403 suspendu
GET  /api/me                         auth
POST /api/logout                     auth, révoque le token courant (204)
GET  /api/users                      annuaire (?search, paginé), tout authentifié
```

### Clubs, membres, bureaux, parrains, prix

```text
GET    /api/clubs                    ?search (nom/sigle) ?statut, paginé
POST   /api/clubs                    ADMIN, ADE
GET    /api/clubs/{club}             + PUT + DELETE (ADMIN, ADE ; 409 si activités liées)
GET    /api/clubs/{club}/trombinoscope   membres actifs + bureau EN_COURS

GET    /api/clubs/{club}/membres     + POST (ADMIN, ADE, président du club)
PUT    /api/clubs/{club}/membres/{membre}   + DELETE (correction ; fin normale = INACTIF)
GET    /api/clubs/{club}/bureaux     + POST (ADMIN, ADE ; clôture auto du mandat EN_COURS)
GET    /api/bureaux/{bureau}         + PUT + DELETE (ADMIN, ADE)

GET    /api/parrains                 ?search, paginé
POST   /api/parrains                 + GET/PUT/DELETE /api/parrains/{parrain} (ADMIN, ADE)
GET    /api/clubs/{club}/parrainages + POST (ADMIN, ADE)
DELETE /api/parrainages/{parrainage} (ADMIN, ADE)

GET    /api/clubs/{club}/prix        + POST (ADMIN, ADE, président du club)
GET    /api/prix/{prix}              + PUT + DELETE (mêmes droits)
```

Lecture : tout compte authentifié. Doublons d'adhésion/parrainage → `422`.

### Activités + workflow

```text
GET    /api/activites                ?search ?club_id ?statut ?du ?au (calendrier), paginé
POST   /api/activites                membre actif du club (+ADMIN/ADE) ; naît PROPOSEE
GET    /api/activites/{activite}     + PUT (figé après décision) + DELETE (PROPOSEE/REJETEE)

POST   /api/activites/{id}/valider   RESP_VE ; {decision, commentaire?} → journalisé
POST   /api/activites/{id}/demarrer  président du club (+ADMIN/ADE) ; VALIDEE → EN_COURS
POST   /api/activites/{id}/terminer  idem + {bilan} exigé ; → TERMINEE
POST   /api/activites/{id}/archiver  ADMIN, ADE ; → ARCHIVEE
```

Machine à états : `PROPOSEE → EN_VERIFICATION → VALIDEE/REJETEE → EN_COURS
→ TERMINEE → ARCHIVEE`. Transition illégale → `422` avant toute écriture.

### Salles + réservations

```text
GET    /api/salles                   ?search ?type ?statut, paginé
POST   /api/salles                   + GET/PUT/DELETE /api/salles/{salle} (ADMIN, ADE ; 409 si réservations)
GET    /api/salles/{salle}/disponibilites   ?du ?au → créneaux DEMANDEE/CONFIRMEE

GET    /api/reservations             ?salle_id ?statut ?du ?au ; périmètre : pilotage = tout, sinon les siennes
POST   /api/reservations             tout authentifié (demandeur = soi) ; 409 si chevauche une CONFIRMEE
GET    /api/reservations/{reservation} + PUT (DEMANDEE seulement)
POST   /api/reservations/{id}/confirmer   ADMIN, ADE ; revérifie sous verrou → 409
POST   /api/reservations/{id}/refuser     ADMIN, ADE ; {motif_refus} exigé
POST   /api/reservations/{id}/annuler     demandeur (+ADMIN/ADE)
```

Pas de `DELETE` : `REFUSEE`/`ANNULEE` conservent l'historique.
Anti-chevauchement : `lockForUpdate()` sur la salle + vérification dans la
même transaction (MySQL/InnoDB) ; chevauchement strict (créneaux adjacents OK).

### Documents (PDF)

```text
GET    /api/documents                ?type ?club_id ?activite_id, paginé
POST   /api/documents/generer        {type, club_id|activite_id, options?} ; membre du club (+ADMIN/ADE)
GET    /api/documents/{document}
GET    /api/documents/{document}/telecharger   → application/pdf
DELETE /api/documents/{document}     auteur (+ADMIN/ADE), fichier supprimé aussi
```

Types générables : `TROMBINOSCOPE`, `LISTE_MEMBRES` (cible club),
`AFFICHE`, `PV`, `ATTESTATION` (cible activité, `options.user_id` exigé pour
l'attestation). Nouveau type = nouvelle classe (`app/Documents`, registre
ouvert/fermé).

### Pilotage

```text
GET /api/dashboard    ADMIN, ADE, RESP_VE → compteurs, 5 prochaines activités, 5 derniers prix, 10 dernières entrées journal
GET /api/historique   ADMIN, ADE, RESP_VE ; ?entite ?entite_id ?user_id ?du ?au, paginé
```

Le journal est append-only (update/delete vetoés au modèle). Salles et
parrains (référentiels hors `CHECK` historique) n'y figurent pas.

## Commandes

```bash
composer install
php artisan migrate:fresh --seed   # 10 users, 3 clubs, 6 activités (6 statuts), 3 réservations, 2 prix, journal
php artisan test                   # 122 tests
./vendor/bin/pint --test
```

## Couches (SOLID + ACID)

```text
routes/api.php → Controller (mince, Gate) → FormRequest → Policy
  → Service (cas d'usage, DB::transaction) → Repository (interface + Eloquent, bindé)
  → Resource ; HistoriqueService (journal) ; Dompdf via PdfService
```

Migrations = miroir de `database/sql/01_schema_base.sql` (noms de
contraintes conservés) ; `CHECK` SQL dupliqués en FormRequests.
