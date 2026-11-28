# Backend — API Laravel (scaffold à l'étape 2)

Rôle : seule détentrice des règles métier (SOLID + transactions ACID).
La SPA React ne parle qu'à cette API, jamais au SQL directement.

Structure cible (détaillée dans `docs/10_ARCHITECTURE.md`) :

```text
backend/app/
  Http/Controllers  | minces : HTTP uniquement
  Http/Requests     | validation (FormRequest)
  Http/Resources    | réponses JSON stables
  Policies/         | autorisation par rôle (RESP_VE valide seul)
  Services/         | 1 classe = 1 cas d'usage (ValiderActivite, ReserverSalle…)
  Repositories/     | interfaces + implémentations Eloquent
  Models/           | Eloquent, relations = MLD PowerAMC
  Events|Observers/ | journalisation historique (append-only)
  Jobs/             | génération PDF, mails
```

Pré-requis constatés le 28/11/2026 : PHP 8.3, Composer 2.7.
Scaffold prévu étape 2 : `composer create-project laravel/laravel backend`
+ Sanctum + structure ci-dessus.
