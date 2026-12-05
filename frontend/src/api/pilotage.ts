import { apiFetch, query } from './client';
import type { Dashboard, HistoriqueEntree, Paginated } from './types';

export function apercuDashboard(token: string | null): Promise<Dashboard> {
  return apiFetch('/dashboard', { token });
}

export function listeHistorique(
  token: string | null,
  filtres: { entite?: string; entite_id?: number; user_id?: number; page?: number },
): Promise<Paginated<HistoriqueEntree>> {
  return apiFetch(`/historique${query(filtres)}`, { token });
}
