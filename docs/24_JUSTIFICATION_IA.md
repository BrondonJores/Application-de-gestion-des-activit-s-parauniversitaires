# Justification de l'IA — notre innovation et pourquoi

Date : 2026-12-16. Objet : défendre l'usage de l'IA devant un jury
ou un décideur. Pas de marketing : problèmes réels, choix techniques,
preuves et limites assumées.

## 1. Le pitch (30 secondes)

> « Agora embarque un assistant IA **100 % local** qui aide à rédiger
> les propositions, répond aux questions d'utilisation et **pré-analyse
> les dossiers pour les validateurs**. Aucune donnée ne quitte le
> serveur, aucun coût par requête, et **l'IA ne décide jamais** : elle
> structure, l'humain tranche. Chaque appel est tracé et mesuré. »

## 2. Les trois problèmes réels

1. **Dossiers pauvres** : titres vagues (« sortie », « projet »),
   descriptions d'une ligne → allers-retours avec les validateurs.
2. **Validateurs débordés** : chaque décision exige de reconstituer le
   contexte (club, historique, créneau) éparpillé sur plusieurs écrans.
3. **Prise en main** : nouveaux membres perdus (droits, cycle de vie,
   démarches), questions répétitives aux admins.

Chaque fonctionnalité IA répond à exactement un problème — rien n'est
décoratif.

## 3. Pourquoi une IA (et pas des règles)

- Les textes sont **libres** (pas de cases à cocher) : seules des
  règles du type « titre < 10 caractères » seraient possibles, et
  elles frustrent sans aider.
- Les dossiers sont **hétérogènes** (sport, culture, sorties) : un
  résumé structuré ne se code pas en `if/else`.
- L'aide couvre des questions **ouvertes** (« qui peut réserver ? »),
  pas un arbre de décision figé.

## 4. Pourquoi LOCALE (et pas une API cloud)

C'est le cœur de l'innovation, et c'est contextuel :

- **Coût zéro par requête** : une université ne peut pas facturer
  chaque clic en dollars. Ollama + `llama3.2:3b` tournent sur le
  serveur existant.
- **Connectivité** : l'IA répond même avec un internet instable,
  dès lors que le serveur est joignable.
- **Souveraineté des données** : noms, emails, dossiers étudiants —
  rien ne sort du serveur. Aucune CGU de tiers, aucune fuite possible.
- **Reproductibilité** : modèle versionné, prompt versionné, jeu
  d'évaluation fixe — un jury peut rejouer les résultats.

## 5. Ce que l'IA fait — et ne fait PAS

Fait : reformuler, résumer, lister des points de vigilance,
répondre depuis la base de connaissances officielle.
Ne fait JAMAIS : valider, refuser, supprimer, envoyer, décider.
Principe inscrit dans le code et les prompts : l'humain tranche,
toujours. C'est ce qui rend le système **auditable** plutôt que
magique.

## 6. Garde-fous techniques (preuves d'ingénierie)

- `IA_ACTIVE=false` par défaut : désactivable en une variable.
- Contrat + pilote factice : **la suite passe sans Ollama**
  (158 tests verts, 0 appel réseau).
- Quota 20/min par utilisateur, timeout, prompt à température 0.3,
  nettoyage déterministe des sorties (guillemets, bavardage).
- Traçabilité : table `ia_requetes` (route, statut, durée) pour
  mesurer latence, volume et refus réels.
- Jeu doré manuel (`IA_EVAL=1`) rejoué à chaque changement
  de modèle ou de prompt.

## 7. Limites assumées (à dire avant qu'on vous les demande)

- Petit modèle (3B) : français correct mais perfectible, dérive
  possible sur les cas ambigus — d'où la relecture humaine exigée
  et le passage à `mistral-nemo` documenté.
- Pas d'apprentissage : l'assistant ne s'améliore pas avec l'usage
  (pas de fine-tuning) — choix volontaire de prédictibilité.
- Latence CPU : premier appel lent (chargement), atténué par
  `keep_alive` 30 minutes.

## 8. Travaux futurs crédibles

Recherche sémantique sur documents/activités (`nomic-embed-text`
déjà présent), pouces de satisfaction avec tableau de bord,
passage en jobs asynchrones si les latences dépassent 30 s
régulièrement (mesurable dès aujourd'hui via `ia_requetes`).
