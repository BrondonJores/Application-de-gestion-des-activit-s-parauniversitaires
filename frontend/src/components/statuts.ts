const LIBELLES: Record<string, string> = {
  PROPOSEE: 'Proposée',
  EN_VERIFICATION: 'En vérification',
  MISE_EN_VERIFICATION: 'En vérification',
  VALIDEE: 'Validée',
  REJETEE: 'Rejetée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
  ARCHIVEE: 'Archivée',
  ACTIF: 'Actif',
  INACTIF: 'Inactif',
  EN_SOMMEIL: 'En sommeil',
  DISSOUS: 'Dissous',
  DISPONIBLE: 'Disponible',
  INDISPONIBLE: 'Indisponible',
  DEMANDEE: 'Demandée',
  CONFIRMEE: 'Confirmée',
  REFUSEE: 'Refusée',
  ANNULEE: 'Annulée',
  PARRAIN: 'Parrain',
  MARRAINE: 'Marraine',
  EXTERNE: 'Externe',
  SALLE: 'Salle',
  AMPHI: 'Amphi',
  ESPACE_EXTERIEUR: 'Espace extérieur',
  AUTRE: 'Autre',
  TROMBINOSCOPE: 'Trombinoscope',
  ATTESTATION: 'Attestation',
};

const AIDES: Record<string, string> = {
  PROPOSEE: 'Proposée par le club, en attente de vérification.',
  EN_VERIFICATION: 'En cours de vérification par l’administration.',
  MISE_EN_VERIFICATION: 'En cours de vérification par l’administration.',
  VALIDEE: 'Validée : l’activité peut avoir lieu.',
  REJETEE: 'Rejetée : voir le motif dans l’historique.',
  EN_COURS: 'En cours actuellement.',
  TERMINEE: 'Terminée, en attente du compte-rendu.',
  ARCHIVEE: 'Archivée, consultable dans l’historique.',
  ACTIF: 'Club actif.',
  INACTIF: 'Club inactif.',
  EN_SOMMEIL: 'Club en sommeil, sans activités.',
  DISSOUS: 'Club dissous.',
  DISPONIBLE: 'Salle disponible à la réservation.',
  INDISPONIBLE: 'Salle indisponible pour le moment.',
  DEMANDEE: 'Demande en attente de confirmation.',
  CONFIRMEE: 'Réservation confirmée.',
  REFUSEE: 'Réservation refusée.',
  ANNULEE: 'Réservation annulée.',
};

/** Explication courte d'un statut, pour les infobulles (indéfini si générique). */
export function aideStatut(code: string): string | undefined {
  return AIDES[code];
}

/** "EN_VERIFICATION" -> "En vérification" (repli élégant si inconnu). */
export function libelleStatut(code: string): string {
  const connu = LIBELLES[code];
  if (connu) {
    return connu;
  }
  return code
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/^\w/, (lettre) => lettre.toUpperCase());
}
