# Guide de test manuel — Agora

## 1. Lancer la stack

```bash
# Terminal 1 — backend (http://localhost:8000)
cd backend
php artisan migrate          # obligatoire après pull (notifications, images, ia_requetes)
php artisan storage:link     # une fois par machine (sinon les images uploadées sont cassées)
php artisan serve

# Terminal 2 — frontend (http://localhost:5173)
cd frontend
npm install                  # première fois seulement
npm run dev
```

## 2. Comptes (`password` partout)

| Email | Rôle | Pour tester |
|---|---|---|
| `admin@demo.test` | ADMIN | tout |
| `resp.ve@demo.test` | RESP_VE | validations, pré-analyse IA |
| `ade@demo.test` | ADE | clubs, salles, dashboard |
| `president@demo.test` | PRESIDENT_CLUB | membres, pilotage |
| `membre@demo.test` | MEMBRE | proposition, réservation |

## 3. Parcours de test (20 min)

1. **Connexion** : mot de passe visible, erreur inline si mauvais.
2. **Accueil** : stats, bandeau d'action, graphique.
3. **Clubs** : recherche (délai 350 ms, touche `/`), pastille dans
   le bandeau, fiche club (trombinoscope, membres, bureaux,
   parrainages, prix), visuel (choisir/remplacer/retirer).
4. **Activités** : **Proposer** (page riche 4 sections + photo),
   garde anti-perte (remplir puis cliquer Retour), bouton
   **Améliorer** (IA), fiche détail (frise, pilotage, visuel).
5. **Calendrier** : bannière club à l'honneur, puces activités +
   réservations, clic puce → aperçu, `+N` → panneau jour.
6. **Salles / Réservations** : créer, déplacer, confirmer, refuser
   avec motif (toasts + modales partout).
7. **Validations** (RESP_VE) : bouton **Analyser** → pré-analyse IA,
   puis Décider.
8. **Documents** : générer un trombinoscope → ouvrir le PDF
   (bannière Agora, tableaux bleus, pagination).
9. **Notifications** : cloche + compteur, marquer/supprimer,
   compteur temps réel.
10. **Bulle `?`** : poser « Qui peut valider une activité ? ».
11. **404** : aller sur `/n-importe-quoi`.
12. **Thème/densité** : soleil/lune, menu réduit, responsive mobile.

## 4. Tester l'IA (Ollama)

```bash
OLLAMA_MODELS=/home/haro/projects/ollama-local/models ollama serve
# backend/.env : IA_ACTIVE=true (+ IA_MODELE=mistral-nemo:latest si voulu)
# puis redémarrer php artisan serve
```

Premier appel lent (chargement modèle), suivants rapides
(`keep_alive` 30 min). Désactivée par défaut : les boutons
répondent « indisponible » proprement.

## 5. Tests automatisés

```bash
cd backend && php artisan test        # 169 passed + 3 dorés skippés
IA_EVAL=1 php artisan test --filter=GoldenTest   # éval modèle réel
cd ../frontend && npm run build && npm run lint
```

## 6. Pannes fréquentes

- **500 API** → `php artisan migrate` oublié après pull.
- **IA 422/503** → Ollama éteint (`ollama list` pour vérifier),
  `IA_ACTIVE` manquant, ou timeout premier appel (réessayer).
- **PDF sans logo** → normal : tuile texte (GD absent, voir rappels).
- **Port occupé** → `vite --port 5174` ou tuer l'ancien processus.
