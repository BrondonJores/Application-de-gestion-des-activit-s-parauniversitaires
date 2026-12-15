import { apiFetch, query } from './client';
import type { NotificationRecue, Paginated } from './types';

export type FiltresNotifications = {
  non_lues?: string;
  page?: number;
};

export function listeNotifications(
  token: string | null,
  filtres: FiltresNotifications,
): Promise<Paginated<NotificationRecue>> {
  return apiFetch(`/notifications${query(filtres)}`, { token });
}

export function compteurNotifications(token: string | null): Promise<{ non_lues: number }> {
  return apiFetch('/notifications/compteur', { token });
}

export function marquerNotificationLue(token: string | null, id: number): Promise<NotificationRecue> {
  return apiFetch(`/notifications/${id}/lue`, { method: 'POST', token });
}

export function toutMarquerNotificationsLues(token: string | null): Promise<{ marquees: number }> {
  return apiFetch('/notifications/lues', { method: 'POST', token });
}

export function supprimerNotification(token: string | null, id: number): Promise<void> {
  return apiFetch(`/notifications/${id}`, { method: 'DELETE', token });
}
