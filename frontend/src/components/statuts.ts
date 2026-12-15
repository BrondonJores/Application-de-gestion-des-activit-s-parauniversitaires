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
