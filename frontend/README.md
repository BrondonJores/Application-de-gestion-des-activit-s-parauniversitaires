# Frontend — SPA React (scaffold à l'étape 2)

Rôle : interface par profil (Responsable VE, ADE, Président, Membre, Parrain).
Aucune règle métier critique ici : l'API Laravel autorise et valide tout.

Structure cible (détaillée dans `docs/10_ARCHITECTURE.md`) :

```text
frontend/src/
  api/         client HTTP + ressources (clubs, activites, reservations…)
  auth/        session Sanctum + garde de routes par rôle
  components/  UI réutilisable
  pages/       Clubs, Trombinoscope, Calendrier, Reservations,
               Validations, Documents, Dashboard
  hooks/       logique partagée
```

Pré-requis constaté le 28/11/2026 : Node 22.
Scaffold prévu étape 2 : Vite + React + client API typé.
