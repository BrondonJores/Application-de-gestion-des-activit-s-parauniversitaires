import { apiFetch } from './client';

export interface PermissionItem {
  id: number;
  code: string;
  libelle: string;
  domaine: string;
}

export interface RoleDetail {
  id: number;
  code: string;
  libelle: string;
  users_count: number;
  permissions_count: number;
  permissions: string[];
  protege: boolean;
}

export interface PermissionsResponse {
  data: PermissionItem[];
  groupes: Record<string, PermissionItem[]>;
}

export async function listerRolesComplets(token: string): Promise<RoleDetail[]> {
  const res = await apiFetch<{ data: RoleDetail[] }>('/roles', { token });
  return res.data;
}

export async function listerPermissions(token: string): Promise<PermissionsResponse> {
  return apiFetch<PermissionsResponse>('/permissions', { token });
}

export async function creerRole(
  token: string,
  payload: { code: string; libelle: string; permissions: string[] },
): Promise<RoleDetail> {
  return apiFetch<RoleDetail>('/roles', {
    method: 'POST',
    token,
    body: payload,
  });
}

export async function modifierRole(
  token: string,
  roleId: number,
  payload: { libelle?: string; permissions?: string[] },
): Promise<RoleDetail> {
  return apiFetch<RoleDetail>(`/roles/${roleId}`, {
    method: 'PUT',
    token,
    body: payload,
  });
}

export async function supprimerRole(token: string, roleId: number): Promise<void> {
  await apiFetch<{ message: string }>(`/roles/${roleId}`, {
    method: 'DELETE',
    token,
  });
}
