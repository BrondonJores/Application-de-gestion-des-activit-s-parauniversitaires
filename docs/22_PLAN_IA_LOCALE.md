# Plan d'action — assistant IA local

Date : 2026-12-15. Objectif : assister les utilisateurs (jamais décider à
leur place) avec une IA 100 % locale : données on-prem, zéro coût par
requête, pas de dépendance réseau externe. L'outillage Ollama existe déjà
côté utilisateur (`ollama-local`) et le think-tank fournit des patterns
(services IA + contrats, travaux asynchrones, page de chat).

## 1. Cas d'usage

- **V1 — aide à la saisie** : reformule/améliore titre et description sur
  `/activites/nouvelle`, détecte les champs manquants avant envoi.
- **V1 — aide contextuelle** : bulle « ? » répondant aux questions
  d'utilisation (droits, statuts, cycle de vie), nourrie du dictionnaire
  de données et de l'audit UX.
- **V2 — validation assistée** : pré-analyse d'un dossier pour RESP_VE
  (points forts/risques, conflits de salles expliqués) affichée à côté
  du bouton Décider. La décision reste humaine, toujours.
- **V3 — recherche sémantique** : retrouver activités/documents/clubs par
  sens (« tournoi foot l'an dernier »), résumés automatiques.

## 2. Architecture cible

- `App\Services\IA\AssistantService` derrière un contrat, implémentation
  `OllamaAssistantService` (HTTP local, modèle paramétré : `qwen2.5:7b`
  ou `llama3.1:8b`, bon français), plus `FauxAssistantService` pour les
  tests (aucun appel réseau en CI).
- Travaux longs en jobs Laravel (file `database` ou Horizon), résultats
  en notifications persistantes (le canal existe déjà).
- Endpoints `POST /api/ia/ameliorer`, `/api/ia/aider`, `...` avec
  `throttle`, timeouts courts, feature flag `IA_ACTIVE=true/false`.
- Front : panneau latéral réutilisant `useDialogue` (focus, `Escape`),
  toasts existants, streaming SSE en V2 seulement.
- `.env` : `OLLAMA_URL`, `IA_MODELE`, `IA_ACTIVE`. Profil `compose`
  optionnel pour Ollama (jamais obligatoire en dev).

## 3. Garde-fous (non négociables)

- Aucune décision, validation, suppression ou envoi automatique.
- `opt-out` utilisateur, mention « suggestion IA » sur chaque contenu.
- Journalisation des prompts/réponses (sans mots de passe), jeu
  d'évaluation fixe (`tests/IA/golden.json`) rejoué à chaque changement
  de modèle ou de prompt.
- Garde contre l'injection de prompt : entrées utilisateur toujours
  citées comme données, jamais comme instructions.

## 4. Phases

1. **Socle (M) : FAIT.** Contrat + client Ollama + faux client + flag +
   endpoint `/api/ia/ameliorer` + 6 tests (faux, simulé, indisponible).
2. **Proposition assistée (S) : FAIT (bouton).** Bouton « Améliorer »
   sur titre et description.
3. **Aide contextuelle (S) : FAIT.** Endpoint `/api/ia/aider` (base de
   connaissances officielle), bulle `?` globale + dialogue de
   conversation. Reste : pré-analyse validation.
4. **Validation assistée (M) : FAIT (synchrone).** Endpoint
   `POST activites/{id}/preanalyser` (droit `valider`, dossier : infos +
   historique club), composant `AnalyseValidation` sur `/validations`
   et le pilotage du détail. Async (jobs + notifications) reporté :
   inutile à ce volume, à réévaluer si > 30 s réguliers.
5. **Durcissement (M) : FAIT.** Quota 20/min partagé (`throttle:ia`),
   table `ia_requetes` (route, statut, durée), jeu doré manuel
   (`IA_EVAL=1`), guide `23_IA_UTILISATEUR.md`. Satisfaction (pouces)
   reportée : décision produit.

Critère d'acceptation global : suite verte sans Ollama lancé,
désactivable par une variable, chaque suggestion tracée et réversible.

## 5. Mise en route locale

```bash
OLLAMA_MODELS=/home/haro/projects/ollama-local/models ollama serve
# .env : IA_ACTIVE=true (modèles dispo : llama3.2:3b, phi3:mini, …)
```
