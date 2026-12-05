# Frontend — SPA React (scaffold)

Interface par profil en React 19 + Vite + TypeScript. **État : scaffold
prêt, écrans à construire** — l'API backend ([../backend/README.md](../backend/README.md))
est complète et documentée (60 routes).

## Commandes

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc + build → dist/
npm run lint     # oxlint
```

## Structure cible

```text
src/
  api/         client HTTP + ressources (clubs, activites, reservations…)
  auth/        session Sanctum (token Bearer) + garde de routes par rôle
  components/  UI réutilisable (tableaux, badges de statut, formulaires)
  pages/       Clubs, Trombinoscope, Calendrier, Reservations,
               Validations (RESP_VE), Documents, Dashboard
  hooks/       logique partagée (usePagination, useActivites…)
```

## Contrat avec l'API

- Base URL : `http://localhost:8000/api` (dev).
- Auth : `POST /api/login` → `{user, token}`, puis
  `Authorization: Bearer <token>` sur chaque appel.
- Les rôles masquent/affichent les pages, mais **seule l'API autorise**
  (`401`/`403` à gérer côté client).
- Erreurs : `422` (détail par champ), `404`, `409` (conflit : créneau
  pris, suppression liée).
- Comptes de démo : `*@demo.test` / `password` (voir README racine).
