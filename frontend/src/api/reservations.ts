import { apiFetch, query } from './client';
import type { Paginated, Reservation } from './types';

export type FiltresReservations = {
  salle_id?: number;
  statut?: string;
  du?: string;
  au?: string;
  page?: number;
};

export type NouvelleReservation = {
  salle_id: number;
  activite_id?: number | null;
  date_debut: string;
  date_fin: string;
};

export function listeReservations(
  token: string | null,
  filtres: FiltresReservations,
): Promise<Paginated<Reservation>> {
  return apiFetch(`/reservations${query(filtres)}`, { token });
}

export function detailReservation(token: string | null, id: number): Promise<Reservation> {
  return apiFetch(`/reservations/${id}`, { token });
}

export function creerReservation(token: string | null, data: NouvelleReservation): Promise<Reservation> {
  return apiFetch('/reservations', { method: 'POST', body: data, token });
}

export function modifierReservation(
  token: string | null,
  id: number,
  data: Partial<NouvelleReservation>,
): Promise<Reservation> {
  return apiFetch(`/reservations/${id}`, { method: 'PUT', body: data, token });
}

export function confirmerReservation(token: string | null, id: number): Promise<Reservation> {
  return apiFetch(`/reservations/${id}/confirmer`, { method: 'POST', token });
}

export function refuserReservation(token: string | null, id: number, motif: string): Promise<Reservation> {
  return apiFetch(`/reservations/${id}/refuser`, { method: 'POST', body: { motif_refus: motif }, token });
}

export function annulerReservation(token: string | null, id: number): Promise<Reservation> {
  return apiFetch(`/reservations/${id}/annuler`, { method: 'POST', token });
}
