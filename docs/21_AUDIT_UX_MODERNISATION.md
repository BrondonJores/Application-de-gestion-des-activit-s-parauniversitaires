# Audit UX — modernisation (toasts, modales, pages détail)

Date : 2026-12-15. Périmètre : `frontend/` React + comparaison avec
`think-tank-backend` (Filament 4.2). Méthode : lecture du code et relevés
`grep` (preuves entre parenthèses).

## 1. Constats chiffrés

- **12 formulaires inline dans des `<details className="pliable">`** : création et
  édition mélangées aux listes (`Clubs`, `Salles`, `Reservations`, `Parrains`,
  `Activites`, `Documents`, `Validations`, `ActiviteDetail`, `ClubDetail`,
  `SectionMembres`, `SectionBureaux`, `SectionParrainages`, `SectionPrix`).
  Conséquences : pages « fourre-tout » (jusqu'à ~300 lignes), pas de focus
  géré, fermeture en cliquant ailleurs impossible, historique navigateur muet.
- **9 `window.confirm()` natifs** pour les suppressions/retraits. Bloquants,
  non stylés, inaccessibles au clavier avancé, pas de contexte.
- **2 routes détail sur 7 entités** : seuls `/clubs/:id` et `/activites/:id`
  existent. Salles, parrains, réservations, documents, historique : listes
  + panneaux inline, pas d'URL partageable, pas de vue focalisée.
- **0 toast, 0 modale générique**. Succès = silence (simple re-fetch),
  erreurs = bloc `.erreur` inline uniquement (`Erreur` dans 17 fichiers).
  L'utilisateur n'a aucune confirmation visible de ses actions.
- **1 seul dialogue accessible** : `PanneauJour` (focus, `Escape`, restauration
  du focus, `role="dialog"`). C'est la base saine pour généraliser.

## 2. Ce qu'on récupère du think tank (Filament 4.2)

Relevé dans `think-tank-backend/app` :

1. **Toast systématique après chaque action** :
   `Notification::make()->success()->title()->body()->send()` (13 usages).
   Jamais de succès silencieux.
2. **Actions en modales** : `ViewAction` / `EditAction` / `DeleteAction` par
   ligne, formulaires custom (`->form([...])`), `->modalWidth()`,
   `->requiresConfirmation()` pour les destructives.
3. **Notifications persistantes** : modèle (`user`, `type`, `title`,
   `is_read`, `created_at`) + services (`markAsRead`, `markAllAsRead`,
   `delete`) + écran de gestion. Double étage : toast éphémère + centre persistant.
4. **Navigation groupée et widgets** : déjà partiellement en place chez nous
   (sections sidebar, stats d'accueil).

Notre backend (Laravel) n'a **aucun système de notification** : à construire.

## 3. Cible

- `notifier({ ton, titre, message })` utilisable depuis n'importe quelle page ;
  tons `succes/erreur/info/alerte`, auto-fermeture, `aria-live`, réduit si
  `prefers-reduced-motion`.
- Composant `Modale` générique (partant de `PanneauJour`) : tailles,
  `Escape`, restauration du focus, `aria-modal`.
- `Confirmer` remplaçant les 9 `window.confirm`.
- Formulaires de création/édition migrés des pliables vers modales.
- Pages détail : salles, parrains, réservations (+ documents/historique à cadrer).
- Centre de notifications persistantes (migration + API + cloche header).

## 4. Règles UX retenues

- Erreur de **formulaire** : message inline près du champ (contexte conservé).
- **Succès** ou erreur d'**action** : toast (jamais de succès silencieux).
- Action **destructive** : modale de confirmation (jamais `window.confirm`).
- Création/édition **courte (≤ 5 champs)** : modale.
- Création/édition **longue (> 5 champs)** : page dédiée en sections
  (fil d'Ariane, cartes par thème, actions en pied). Référence :
  `/activites/nouvelle`.
- **Visuel** : cadre photo avec aperçu instantané, JPG/PNG 2 Mo max,
  remplacement et retrait explicites. Stockage disque `public`,
  colonne `image_couverture`, ancienne image supprimée au remplacement.

## 5. Plan par phases (1 commit par micro-étape, build+lint par commit)

- **P1 — fondations (front seul)** : extraction `Icone`, contexte + viewport
  de toasts + CSS, `Modale` générique + `Confirmer`, 1 page migrée en référence.
- **P2 — migration** : les 12 pliables : modales/boutons d'action, les 9
  confirms : `Confirmer`, toasts de succès partout. Page par page, commit par page.
- **P3 — pages détail** : `/salles/:id` (créneaux), `/parrains/:id`,
  `/reservations/:id`, allègement des listes.
- **P4 — notifications persistantes** : migration `notifications`, API
  (liste, tout-marquer-lu, supprimer), cloche dans la barre, écran de gestion.

Critère d'acceptation global : `grep -rn "window.confirm\|<details" pages/`
vide, chaque action mutante avec toast, chaque commit vert (build+lint).

## 6. Suivi

- **P1 fondations : terminé.** `useDialogue` (focus, `Escape`, piège Tab,
  verrou scroll, restauration focus), `Modale` (3 tailles), `Confirmer`,
  toasts. `PanneauJour` migré sur le crochet partagé.
- **P2 migration : terminé (12 pages / 12).** `window.confirm` et
  `<details>` éradiqués des pages (vérifié par `grep`), chaque action
  mutante avec toast, composant `Erreur` supprimé (orphelin). Seule
  exception volontaire : `Login` garde son erreur inline (contexte
  formulaire, conforme aux règles §4).
- **P3 pages détail : terminé.** `/salles/:id` (infos, créneaux, édition),
  `/parrains/:id` (coordonnées, clubs suivis, édition), `/reservations/:id`
  (détails, confirmer/annuler/modifier/refuser). Listes allégées (panneaux
  inline supprimés, navigation par liens).
- **P4 notifications persistantes : terminé.** Table `notifications`, API
  (liste, compteur, marquer, tout-marquer, supprimer), hooks :
  proposition : RESP_VE, confirmation/refus : demandeur. Cloche dans la
  barre (compteur, 60 s) + écran `/notifications`. Volontairement exclus :
  hook `annuler` (acteur ambigu), décision de validation (pas de
  proposant en base).
- **Correctif voiles : fait.** Les voiles (boutons plein écran) héritaient
  du survol bleu global + écrasement `:active`. Neutralisés explicitement.
- **Pages riches : proposition d'activité.** `/activites/nouvelle` en
  4 sections (porteur, contenu, calendrier/lieu, visuel) avec description
  et budget (champs API jusqu'ici inexposés). Image de couverture :
  colonne + endpoints + tests (6), aperçu instantané, remplacement avec
  nettoyage, retrait, couverture du détail utilisant l'image.
- **Visuels étendus aux clubs et salles.** Même pattern (`image_couverture`
  + `image_url`, endpoints `POST/DELETE …/image`, 6 tests chacun, carte
  Visuel + couverture). Nettoyage du fichier déplacé après suppression
  effective (conflits FK 409 préservés).
- **Détails calendriers.** Clic sur une puce ou un événement du panneau :
  fiche aperçu en modale (visuel, statut, club, dates, lieu, salle,
  description) avec bouton vers la page complète. Les liens `href`
  restent intacts (clic droit, copier le lien).
- **Finitions user-friendly.** Dates en français (`1 mars 2026, 10h00`,
  `il y a 2 h`), statuts/types en clair (`En vérification`), titres
  d'onglet par route, remontée + focus en navigation, pagination qui
  remonte, états vides avec réinitialisation des filtres, page 404,
  mot de passe visible, session de chargement brandée, toasts avec
  action (« Voir… »).
- **Finitions vague 2.** Squelettes + erreurs dans les listes, recherche
  avec délai (350 ms), compteur notifications partagé temps réel,
  déconnexion propre sur session expirée, toasts hors-ligne/en-ligne,
  pagination avec plage (`1–15 sur 42`), autofocus login, contrôles
  fin ≥ début, raccourci `/` vers la recherche, tableaux défilants sur
  mobile, garde anti-perte sur la proposition.
- **Personnalisation visuelle.** Aperçu calendrier sur fond d'image de
  l'activité, bannière « club à l'honneur » (tirage quotidien parmi les
  clubs avec visuel). Voir `22_PLAN_IA_LOCALE.md` pour l'assistant IA.
- **Calendrier enrichi.** Réservations DEMANDEE/CONFIRMEE du mois en
  puces pointillées (lien vers le détail), panneau jour en deux groupes
  (activités, réservations), légende. Flèches `→`/`←` remplacées par
  `›`/`‹` et tirets dans toute l'interface.
- **Marque Agora.** Nom choisi, logo SVG (arche `A` sur dégradé bleu),
  favicon, titres d'onglet, sidebar, login, chargement, pied de page,
  README, `APP_NAME`. Base de données `parauniversitaire` inchangée
  (infra stable).
- **Rebranding total.** Layout PDF (en-tête logo + nom, tableaux à
  en-têtes bleu accent, zébrage, pied de page Agora), page d'accueil
  API, fallbacks `APP_NAME`, en-tête SQL. Exclus : binaire de
  soutenance (`.pptx`) et modèle PowerDesigner (artefacts figés).
- **Bannières PDF façon IFTTS.** Bandeau haut (tuile, marque, date et
  auteur) et pied fixe avec pagination, répétition des en-têtes de
  tableau, libellés français via `App\Support\Libelles`, pluriels
  corrects. SVG abandonné (non rendu par DomPDF) au profit d'un
  monogramme texte garanti. Rendu vérifié visuellement.
