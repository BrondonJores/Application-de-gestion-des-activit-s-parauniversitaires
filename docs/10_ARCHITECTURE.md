# Architecture — Laravel (API) + React (SPA) + MySQL

Date : 28/11/2026 — étape 0 de la [roadmap](01_ROADMAP_ETAPES.md).

## Vue d'ensemble

```text
React SPA (frontend/)  ──REST/JSON──▶  Laravel API (backend/)  ──Eloquent──▶  MySQL 8 / InnoDB
     ▲                                       │                                  ▲
     │ Sanctum (token)                       │ jobs PDF / mails                 │ database/sql/*.sql
rôles + routes                               ▼                                  │ (source versionnée,
protégées                              Fichiers / storage               reverse PowerAMC MCD/MLD/MPD)
```

- `backend/` : API REST Laravel, seule détentrice des règles métier.
- `frontend/` : SPA React, aucun SQL direct, tout passe par l'API.
- `database/sql/` : schéma versionné, base du travail PowerAMC.

## Backend Laravel — couches et SOLID

```text
routes/api.php → Controller (mince) → FormRequest (validation)
  → Policy (autorisation par rôle) → Service (règle métier)
  → Repository (interface + implémentation Eloquent) → Model
  → API Resource (réponse JSON) ; Event/Observer → historique ; Job → PDF
```

| Principe SOLID | Application concrète dans Laravel |
|---|---|
| S — responsabilité unique | Controller = HTTP seul ; Service = 1 cas d'usage (ex. `ValiderActivite`) ; Repository = 1 agrégat |
| O — ouvert/fermé | Nouveau type de document ou statut = nouvelle classe, pas de `if` géant modifié |
| L — substitution | Toute implémentation d'une interface Repository est interchangeable (Eloquent, fake de test) |
| I — ségrégation | Petites interfaces (`ClubRepository`, `SalleDisponibilite`) au lieu d'un dépôt universel |
| D — inversion | Controllers/Services dépendent des interfaces, liées dans `AppServiceProvider` ; injection au constructeur |

Modules (1 dossier de Service + Repository + Policy chacun) :
`Auth`, `Clubs`, `Membres`, `Bureaux`, `Parrainages`, `Activites`,
`Reservations`, `Validations`, `Documents`, `Dashboard`, `Historique`.

Rôles : `ADMIN`, `RESP_VE`, `ADE`, `PRESIDENT_CLUB`, `MEMBRE`, `PARRAIN`.
La validation d'activité est réservée à `RESP_VE` (Policy).

## Garanties ACID côté applicatif et SGBD

| Lettre | Mesure |
|---|---|
| Atomicité | Chaque cas d'usage multi-écritures (réserver, valider, archiver) tourne dans `DB::transaction()` : tout ou rien |
| Cohérence | Clés étrangères + `CHECK` + `UNIQUE` en base (voir `database/sql/01_schema_base.sql`) + `FormRequest` + Policies ; une transition de statut illégale est rejetée avant écriture |
| Isolation | Réservations : `lockForUpdate()` sur la salle + vérification du chevauchement dans la même transaction ; niveau InnoDB `REPEATABLE READ` par défaut |
| Durabilité | InnoDB + migrations versionnées ; journal `historique` append-only (on n'efface jamais une décision, on archive) |

Règle anti-double-réservation : une seule réservation `CONFIRMEE` par
`(salle, créneau)` — contrainte vérifiée sous verrou, testée à l'étape 6.

## Frontend React — structure

```text
frontend/src/
  api/          client HTTP + appels par ressource (clubs, activites…)
  auth/         contexte session, garde de routes par rôle
  components/   UI réutilisable (tableaux, badges de statut, formulaires)
  pages/        1 page par écran : Clubs, Trombinoscope, Calendrier,
                Reservations, Validations (RESP_VE), Documents, Dashboard
  hooks/        logique partagée (usePagination, useActivites…)
```

- Les rôles masquent/affichent les pages, mais **seule l'API autorise**.
- Calendrier global alimenté par `GET /api/activites?statut=VALIDEE`.
- Documents PDF ouverts via URL signée (impression directe).

## Contrats d'API (aperçu, figés à l'étape 2)

```text
POST /api/login                      token Sanctum
GET  /api/clubs  POST /api/clubs     CRUD + membres + trombinoscope
POST /api/activites                  un club propose (statut PROPOSEE)
POST /api/activites/{id}/valider     RESP_VE uniquement
POST /api/reservations               transaction + anti-chevauchement
GET  /api/dashboard                  compteurs + prix + historique
```

## Prochaine étape

Étape 1 : modéliser sous PowerAMC à partir de
[01_schema_base.sql](../database/sql/01_schema_base.sql), puis confronter
MCD/MLD/MPD au SQL versionné.
