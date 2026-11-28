# Guide PowerAMC — étape 1 : SQL → MPD → MCD/MLD

Source de vérité : [01_schema_base.sql](../../database/sql/01_schema_base.sql)
(15 tables, 21 FK). Ce guide décrit le reverse-engineering sous PowerAMC 16.x.
Les libellés de menus varient légèrement selon la version.

## A. Reverser le script en MPD

1. Récupérer `database/sql/01_schema_base.sql` (après `git pull`).
2. PowerAMC : **Fichier → Nouveau modèle → Modèle Physique de Données**,
   SGBD **MySQL** (prendre la version la plus proche de 8.0).
3. **Fichier → Reverse Engineering → Fichier de script** (ou
   Base de données → Reverse Engineering de script selon version).
4. Sélectionner `01_schema_base.sql`, encodage UTF-8, exécuter.
5. Contrôle : 15 tables présentes, PK/FK/UNIQUE/CHECK récupérés.
   Sauver sous `docs/modele/mpd_v1.pdm`.

## B. Générer le MCD depuis le MPD

1. Depuis le MPD : **Outils → Générer un modèle conceptuel de données**.
2. Vérifier les entités attendues : ROLE, USER, CLUB, PARRAIN, MEMBRE
   (via CLUB_MEMBRE), BUREAU, SALLE, ACTIVITE, VALIDATION, RESERVATION,
   DOCUMENT, PRIX, HISTORIQUE.
3. Vérifier les associations N-N datées : PARRAINER (club↔parrain),
   ADHERER (club↔user), COMPOSER (bureau↔user).
4. Sauver sous `docs/modele/mcd_v1.cdm`.

## C. MLD et exports

- Le MLD = la lecture relationnelle (tables + clés) issue du MCD :
  l'exporter/l'imprimer depuis PowerAMC et confronter chaque relation
  au SQL v1 (même nom, même clé, même FK).
- Exports à déposer dans `docs/modele/` : `mcd_v1.cdm`, `mpd_v1.pdm`,
  `mcd_v1.png`, `mpd_v1.png` (+ `mld_v1` si exporté séparément).

## D. Règle d'alignement (importante)

- Le **SQL versionné reste la référence**. Si le MCD révèle une erreur
  (cardinalité, association manquante), on corrige `01_schema_base.sql`
  (+ dictionnaire), on commit `db(...)`, puis on re-reverse.
- On ne fait jamais diverger PowerAMC et le SQL : chaque version
  (`v1`, `v2`…) existe des deux côtés.

## Checklist de fin d'étape 1

- [ ] MPD régénéré depuis le SQL v1 sans erreur
- [ ] MCD généré, entités et associations vérifiées
- [ ] MLD confronté ligne par ligne au SQL
- [ ] Exports déposés dans `docs/modele/` et commités
