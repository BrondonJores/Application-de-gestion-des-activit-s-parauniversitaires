# Conventions — commits et traçabilité GitHub

## 1 action = 1 commit vérifiable

- Un commit = une action logique (jamais de commit fourre-tout).
- Vérifiable = `git show` doit montrer exactement l'action annoncée.
- On pousse vers `origin/main` à la fin de chaque séance (`git push`).

## Format des messages

```text
<type>(<scope>): <description courte à l'impératif>
```

Types : `docs`, `db`, `feat`, `fix`, `refactor`, `test`, `chore`.
Scopes : `cadrage`, `archi`, `sql-v1`, `auth`, `clubs`, `activites`,
`reservations`, `documents`, `dashboard`, `ci`…

Exemples :

```text
docs(cadrage): cahier des charges, roadmap étapes et conventions
db(sql-v1): schéma de base versionné pour PowerAMC
feat(auth): login Sanctum + rôles et policies
```

## Branches (à partir de l'étape 2)

- `main` : toujours stable et démontrable.
- `feat/<etape>-<sujet>` : une branche par étape, mergée après vérification.

## Base SQL et PowerAMC

- `database/sql/*.sql` est la **source de vérité versionnée** du schéma.
- PowerAMC reverse-engineer ce SQL pour produire MCD/MLD/MPD.
- Toute évolution du modèle = nouveau script `NN_*.sql` + commit `db(...)`
  + mise à jour du [dictionnaire](../docs/20_DICTIONNAIRE_DONNEES.md).
