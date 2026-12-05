import { apiFetch, query } from './client';
import type { Paginated, User } from './types';

export function rechercherUsers(token: string | null, search: string): Promise<Paginated<User>> {
  return apiFetch(`/users${query({ search })}`, { token });
}
