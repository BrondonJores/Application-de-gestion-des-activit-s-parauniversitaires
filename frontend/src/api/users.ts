import { apiRequest, query } from './client';
import type { Pagine, Role, User } from './types';

export type FiltresUtilisateurs = {
  search?: string;
  role?: string;
  statut?: 'ACTIF' | 'SUSPENDU' | '';
  page?: number;
};

export type NouveauUtilisateurPayload = {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role_code: string;
};

export type ModifierUtilisateurPayload = {
  nom?: string;
  prenom?: string;
  email?: string;
  role_code?: string;
  password?: string;
};

export async function listerUtilisateurs(
  token: string,
  filtres: FiltresUtilisateurs = {},
): Promise<Pagine<User>> {
  return apiRequest<Pagine<User>>(`/users${query(filtres)}`, { token });
}

export async function listerRoles(token: string): Promise<Role[]> {
  const res = await apiRequest<{ data: Role[] }>('/roles', { token });
  return res.data;
}

export async function creerUtilisateur(
  token: string,
  payload: NouveauUtilisateurPayload,
): Promise<User> {
  const res = await apiRequest<{ data: User }>('/users', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function modifierUtilisateur(
  token: string,
  id: number,
  payload: ModifierUtilisateurPayload,
): Promise<User> {
  const res = await apiRequest<{ data: User }>(`/users/${id}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function suspendreUtilisateur(token: string, id: number): Promise<User> {
  const res = await apiRequest<{ data: User }>(`/users/${id}/suspendre`, {
    method: 'POST',
    token,
  });
  return res.data;
}

export async function reactiverUtilisateur(token: string, id: number): Promise<User> {
  const res = await apiRequest<{ data: User }>(`/users/${id}/reactiver`, {
    method: 'POST',
    token,
  });
  return res.data;
}

export async function modifierProfil(
  token: string,
  payload: { nom?: string; prenom?: string },
): Promise<User> {
  const res = await apiRequest<{ data: User }>('/me', {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function modifierMotDePasse(
  token: string,
  payload: {
    mot_de_passe_actuel: string;
    nouveau_mot_de_passe: string;
    nouveau_mot_de_passe_confirmation: string;
  },
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/me/password', {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  });
}
