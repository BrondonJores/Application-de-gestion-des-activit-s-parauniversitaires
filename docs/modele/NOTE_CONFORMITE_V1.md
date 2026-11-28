# Note de conformité — modèles v1 (28/11/2026)

Référence : `database/sql/01_schema_base.sql` (15 tables).

## État du reverse (MCD + MLD + MPD)

- 14/15 tables retrouvées dans les 3 modèles : activites, bureaux,
  bureau_membres, club_membres, clubs, documents, parrainages, parrains,
  prix, reservations, roles, salles, users, validations.
- Associations MCD présentes (PARRAINER, APPARTENIR, COMPOSER…).

## Écarts à corriger sous PowerAMC (v2)

1. **3 entités intruses** d'un autre projet à supprimer :
   `ETUDIANT`, `ENSEIGNANT`, `PROJET` (+ leurs liens).
2. **1 table manquante** à régénérer depuis le SQL : `historique`
   (journal append-only des décisions).

## Après correction

Réexporter `.mcd/.mld/.mpd` (mêmes noms), remplacer les fichiers ici,
et le prochain commit `docs(modele)` tracera la v2 conforme à 15/15.
