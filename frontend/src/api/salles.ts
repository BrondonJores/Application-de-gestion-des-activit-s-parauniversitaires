import { apiFetch, query } from './client';
import type { Paginated, Reservation, Salle } from './types';

export type FiltresSalles = {
  search?: string;
  type?: string;
  statut?: string;
  page?: number;
};

export type NouvelleSalle = {
  nom: string;
  type?: string;
  capacite?: number | null;
  localisation?: string | null;
  statut?: string;
};

export function listeSalles(token: string | null, filtres: FiltresSalles): Promise<Paginated<Salle>> {
  return apiFetch(`/salles${query(filtres)}`, { token });
}

export function detailSalle(token: string | null, id: number): Promise<Salle> {
  return apiFetch(`/salles/${id}`, { token });
}

export function creerSalle(token: string | null, data: NouvelleSalle): Promise<Salle> {
  return apiFetch('/salles', { method: 'POST', body: data, token });
}

export function modifierSalle(token: string | null, id: number, data: Partial<NouvelleSalle>): Promise<Salle> {
  return apiFetch(`/salles/${id}`, { method: 'PUT', body: data, token });
}

export function supprimerSalle(token: string | null, id: number): Promise<void> {
  return apiFetch(`/salles/${id}`, { method: 'DELETE', token });
}

export function envoyerImageSalle(token: string | null, id: number, image: File): Promise<Salle> {
  const donnees = new FormData();
  donnees.append('image', image);
  return apiFetch(`/salles/${id}/image`, { method: 'POST', body: donnees, token });
}

export function retirerImageSalle(token: string | null, id: number): Promise<Salle> {
  return apiFetch(`/salles/${id}/image`, { method: 'DELETE', token });
}

export function disponibilites(
  token: string | null,
  salleId: number,
  fenetre: { du?: string; au?: string },
): Promise<Reservation[]> {
  return apiFetch(`/salles/${salleId}/disponibilites${query(fenetre)}`, { token });
}
