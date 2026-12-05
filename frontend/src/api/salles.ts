import { apiFetch, query } from './client';
import type { Paginated, Salle } from './types';

// Version minimale pour les listes déroulantes ; le module
// complet arrive à l'étape 13.
export function listeSalles(
  token: string | null,
  filtres: { search?: string; page?: number },
): Promise<Paginated<Salle>> {
  return apiFetch(`/salles${query(filtres)}`, { token });
}
