import { apiFetch, query } from './client';
import type { Activite, Paginated } from './types';

export type FiltresActivites = {
  search?: string;
  club_id?: string;
  statut?: string;
  tag?: string;
  du?: string;
  au?: string;
  page?: number;
};

export type NouvelleActivite = {
  club_id: number;
  titre: string;
  description?: string;
  tags?: string[];
  date_debut: string;
  date_fin: string;
  lieu?: string;
  salle_id?: number | null;
  budget_previsionnel?: number | null;
};

export function listeActivites(token: string | null, filtres: FiltresActivites): Promise<Paginated<Activite>> {
  return apiFetch(`/activites${query(filtres)}`, { token });
}

export function detailActivite(token: string | null, id: string): Promise<Activite> {
  return apiFetch(`/activites/${id}`, { token });
}

export function suggestionsTags(token: string | null, q: string): Promise<string[]> {
  return apiFetch(`/tags${query({ q })}`, { token });
}

export function creerActivite(token: string | null, data: NouvelleActivite): Promise<Activite> {
  return apiFetch('/activites', { method: 'POST', body: data, token });
}

export function envoyerImageActivite(token: string | null, id: number, image: File): Promise<Activite> {
  const donnees = new FormData();
  donnees.append('image', image);
  return apiFetch(`/activites/${id}/image`, { method: 'POST', body: donnees, token });
}

export function retirerImageActivite(token: string | null, id: number): Promise<Activite> {
  return apiFetch(`/activites/${id}/image`, { method: 'DELETE', token });
}

export function modifierActivite(
  token: string | null,
  id: number,
  data: Partial<NouvelleActivite>,
): Promise<Activite> {
  return apiFetch(`/activites/${id}`, { method: 'PUT', body: data, token });
}

export function supprimerActivite(token: string | null, id: number): Promise<void> {
  return apiFetch(`/activites/${id}`, { method: 'DELETE', token });
}

export function validerActivite(
  token: string | null,
  id: number,
  data: { decision: string; commentaire?: string },
): Promise<Activite> {
  return apiFetch(`/activites/${id}/valider`, { method: 'POST', body: data, token });
}

export function demarrerActivite(token: string | null, id: number): Promise<Activite> {
  return apiFetch(`/activites/${id}/demarrer`, { method: 'POST', token });
}

export function terminerActivite(token: string | null, id: number, bilan: string): Promise<Activite> {
  return apiFetch(`/activites/${id}/terminer`, { method: 'POST', body: { bilan }, token });
}

export function archiverActivite(token: string | null, id: number): Promise<Activite> {
  return apiFetch(`/activites/${id}/archiver`, { method: 'POST', token });
}
