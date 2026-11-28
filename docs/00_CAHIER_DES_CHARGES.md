# Cahier des charges — résumé fidèle du sujet

Source : `NB Projet SGBDR 11 Nov 2026.pdf` (Pr N. Benmoussa, Cycle d'Ingénieur).
Titre : **Application de gestion des activités parauniversitaires**.

## Objet

Plateforme centralisée de gestion, planification, suivi et validation des
activités parauniversitaires, sous la supervision de la
**Responsable de la Vie Estudiantine**.

Cycle de vie d'une activité : proposition par un club → validation →
réalisation → archivage → production des documents associés.

## Acteurs

ADE, clubs, présidents de clubs, membres, marraines/parrains,
administration, Responsable de la Vie Estudiantine.

## Exigences fonctionnelles (issues du sujet)

1. Centraliser les informations : ADE, clubs, membres, marraines/parrains.
2. Afficher les trombinoscopes de l'ADE et des clubs.
3. Faciliter la programmation et le suivi des activités.
4. Gérer les demandes de réservation des salles.
5. Assurer le contrôle et la validation administrative des activités.
6. Générer automatiquement les documents administratifs et de communication.
7. Afficher un tableau de bord (nombres d'activités réalisées, prix…).
8. Conserver un historique des activités et des décisions.

## Objectif général

Gestion numérique, structurée et collaborative des clubs et activités,
avec **authentification et gestion des droits selon les profils** :

- base de données des clubs ;
- listes des membres et leurs fonctions ;
- bureaux des clubs et leurs mandats ;
- planification des activités + calendrier global ;
- réservations des salles et espaces ;
- soumission des activités à la validation de la Responsable de la Vie Estudiantine ;
- génération de trombinoscopes, listes, affiches, documents imprimables ;
- suivi de l'état d'avancement et bilan des activités ;
- historique numérique consultable.

## Choix techniques du binôme (décision du 28/11/2026)

- Backend : **Laravel (API REST)** — logique métier, SOLID, transactions ACID.
- Frontend : **React** — SPA par profil/ rôle.
- SGBDR : **MySQL 8 / InnoDB** — SQL versionné dans `database/sql/`,
  modélisé ensuite sous PowerAMC (MCD → MLD → MPD).
- Traçabilité : **1 action = 1 commit vérifiable** sur GitHub (voir
  [conventions](02_CONVENTIONS.md) et [roadmap](01_ROADMAP_ETAPES.md)).
