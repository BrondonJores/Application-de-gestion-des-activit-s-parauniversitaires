import { apiFetch, query } from './client';
import type { ActiviteCourte, Paginated } from './types';

// Version minimale pour les listes déroulantes (prix…) ; le module
// complet arrive à l'étape 12.
export function listeActivites(
  token: string | null,
  filtres: { club_id?: string },
): Promise<Paginated<ActiviteCourte>> {
  return apiFetch(`/activites${query(filtres)}`, { token });
}
