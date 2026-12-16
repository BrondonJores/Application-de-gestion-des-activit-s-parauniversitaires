# Dictionnaire de données — SQL v1 (28/11/2026)

Source de vérité : [01_schema_base.sql](../database/sql/01_schema_base.sql)
(MySQL 8 / InnoDB). Ce dictionnaire suit le script : toute évolution du
modèle met à jour les deux dans le même commit `db(...)`.

## Légende

PK = clé primaire, FK = clé étrangère, UQ = unique, NN = NOT NULL.

## roles — référentiel des profils

| Colonne | Type | Ctt | Rôle |
|---|---|---|---|
| id | BIGINT U | PK | identifiant |
| code | VARCHAR(30) | NN, UQ | ADMIN, RESP_VE, ADE, PRESIDENT_CLUB, MEMBRE, PARRAIN |
| libelle | VARCHAR(100) | NN | libellé affiché |

## users — comptes authentifiés

| Colonne | Type | Ctt | Rôle |
|---|---|---|---|
| id | BIGINT U | PK | identifiant |
| nom, prenom | VARCHAR(100) | NN | identité (trombinoscope) |
| email | VARCHAR(255) | NN, UQ | login |
| password_hash | VARCHAR(255) | NN | hash (jamais en clair) |
| role_id | BIGINT U | NN, FK → roles | profil de droits |
| statut | ENUM | NN | ACTIF, SUSPENDU |

## clubs — base des clubs

| Colonne | Type | Ctt | Rôle |
|---|---|---|---|
| id | BIGINT U | PK | identifiant |
| nom | VARCHAR(150) | NN, UQ | nom officiel |
| sigle | VARCHAR(20) | | abréviation |
| description | TEXT | | présentation |
| date_creation | DATE | | création du club |
| statut | ENUM | NN | ACTIF, EN_SOMMEIL, DISSOUS |

## parrains + parrainages — marraines/parrains (N-N datée)

- `parrains` : identité + `type` (PARRAIN, MARRAINE, EXTERNE).
- `parrainages(club_id, parrain_id, date_debut, date_fin)` :
  quel parrain suit quel club, sur quelle période (CHECK fin ≥ début).

## club_membres — listes des membres et fonctions (trombinoscope)

| Colonne | Rôle |
|---|---|
| club_id + user_id | FK, UQ ensemble : 1 adhésion par couple |
| fonction | ex. Président, Trésorier, Membre |
| date_adhesion, date_fin | période d'adhésion |
| statut | ACTIF, INACTIF |

## bureaux + bureau_membres — bureaux et mandats

- `bureaux(club_id, date_debut, date_fin, statut)` : un mandat par ligne.
- `bureau_membres(bureau_id, user_id, poste)` : composition du bureau.

## salles — salles et espaces réservables

| Colonne | Rôle |
|---|---|
| nom | UQ (ex. Amphi A) |
| type | SALLE, AMPHI, ESPACE_EXTERIEUR, AUTRE |
| capacite, localisation | infos pratiques |
| statut | DISPONIBLE, INDISPONIBLE |

## activites — cœur du cycle de vie

| Colonne | Rôle |
|---|---|
| club_id | FK : club proposant |
| titre, description | contenu |
| tags | catégories libres : table `tags` + pivot `activite_tag` (ex. Compétition, Robotique) |
| date_debut, date_fin | CHECK fin ≥ début |
| lieu, salle_id | lieu libre ou salle réservée (SET NULL) |
| statut | PROPOSEE → EN_VERIFICATION → VALIDEE/REJETEE → EN_COURS → TERMINEE → ARCHIVEE |
| budget_previsionnel | CHECK ≥ 0 |
| bilan | compte-rendu post-réalisation (suivi/bilan) |

## validations — décisions de la Responsable VE

Une ligne par décision : `activite_id`, `valideur_id` (compte RESP_VE),
`decision` (VALIDEE, REJETEE, MISE_EN_VERIFICATION), `commentaire`,
`date_decision` auto. Conservées = historique des décisions.

## reservations — demandes de salles

| Colonne | Rôle |
|---|---|
| salle_id, activite_id | FK (activité liée si concernée) |
| demandeur_id | FK → users |
| date_debut, date_fin | CHECK fin > début ; index `(salle, début, fin, statut)` pour la recherche de chevauchement |
| statut | DEMANDEE → CONFIRMEE / REFUSEE / ANNULEE |
| motif_refus | justification en cas de refus |

Anti-double-réservation : vérification sous transaction + verrou
pessimiste côté API (MySQL n'offre pas de contrainte d'exclusion).

## documents — pièces générées (imprimables)

`type` : TROMBINOSCOPE, LISTE_MEMBRES, AFFICHE, PV, ATTESTATION, AUTRE.
Rattaché à une activité OU un club (CHECK), `chemin_fichier` vers le
stockage Laravel, `genere_par` = auteur.

## prix — distinctions (tableau de bord)

`club_id` (+ `activite_id` si liée), `titre`, `organisme`, `rang`,
`date_obtention`. Alimente le dashboard « prix ».

## historique — journal append-only

`(user_id, entite, entite_id, action, details JSON, created_at)`.
`entite` ∈ club, activite, reservation, validation, document, prix,
bureau, membre. Jamais d'UPDATE/DELETE : on archive, on ne réécrit pas.

## Correspondance avec le sujet

| Exigence du sujet | Tables |
|---|---|
| Centraliser ADE/clubs/membres/parrains | clubs, club_membres, parrains, parrainages |
| Trombinoscopes | users + club_membres + documents(TROMBINOSCOPE) |
| Programmation et suivi | activites + validations |
| Réservations de salles | salles + reservations |
| Validation administrative | validations (RESP_VE) + activites.statut |
| Documents auto | documents |
| Tableau de bord | activites, prix, historique (agrégats) |
| Historique | historique + validations |
| Bureaux et mandats | bureaux + bureau_membres |
| Auth + droits | users + roles |
