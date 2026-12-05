import type { User } from '../api/types';

// Indications d'affichage uniquement : seule l'API autorise.
function aRole(user: User | null, codes: string[]): boolean {
  return !!user && (codes.includes(user.role.code) || user.role.code === 'ADMIN');
}

export function peutEcrireClubs(user: User | null): boolean {
  return aRole(user, ['ADE']);
}

export function peutGererMembres(user: User | null): boolean {
  return aRole(user, ['ADE', 'PRESIDENT_CLUB']);
}
