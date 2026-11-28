# Roadmap — étapes clés, claires et traçables

Chaque étape = un ou plusieurs **commits vérifiables** sur GitHub.
Règle du binôme : **1 action = 1 commit**, message conventionnel
(voir [conventions](02_CONVENTIONS.md)).

| # | Étape | Contenu | Preuve GitHub |
|---|-------|---------|---------------|
| 0 | Architecture (aujourd'hui, 28/11/2026) | Cadrage, architecture Laravel + React, principes SOLID/ACID, schéma SQL v1 pour PowerAMC | `docs/*`, `database/sql/*` |
| 1 | Modélisation PowerAMC | MCD → MLD → MPD + dictionnaire de données final, alignés sur le SQL v1 | `docs/modele/*` (exports `.pdm`, `.cdm`, PNG) |
| 2 | Scaffolding | Backend Laravel API + frontend React + README de lancement | `backend/*`, `frontend/*` |
| 3 | Auth + rôles | Sanctum, profils : Responsable VE, ADE, Président, Membre, Parrain, Admin | `backend/app/*` + tests |
| 4 | Clubs & co | Clubs, membres/fonctions, bureaux/mandats, parrainages, trombinoscopes | module + écrans React |
| 5 | Activités | CRUD, calendrier global, workflow PROPOSEE → VALIDEE → TERMINEE → ARCHIVEE | module + tests |
| 6 | Réservations | Salles/espaces, anti-chevauchement transactionnel | module + tests de concurrence |
| 7 | Documents | Trombinoscopes, listes, affiches, PDF imprimables | génération + téléchargement |
| 8 | Pilotage | Tableau de bord (activités, prix), historique/audit des décisions | dashboard + journal |
| 9 | Finition | Seeds de démo, tests, README final, démo de soutenance | tag `v1.0` |

## Workflow de validation d'une activité (rappel, détaillé à l'étape 5)

`PROPOSEE → EN_VERIFICATION → VALIDEE ou REJETEE → EN_COURS → TERMINEE → ARCHIVEE`

Seule la Responsable de la Vie Estudiantine valide. Chaque transition est
journalisée (étape 8).

## Workflow d'une réservation (rappel, détaillé à l'étape 6)

`DEMANDEE → CONFIRMEE ou REFUSEE`

Contrôle anti-chevauchement sous transaction (verrou pessimiste),
jamais deux confirmations sur le même créneau.
