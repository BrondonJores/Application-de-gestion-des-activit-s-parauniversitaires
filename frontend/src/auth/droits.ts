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

export function peutValider(user: User | null): boolean {
  return aRole(user, ['RESP_VE']);
}

export function peutPiloterActivite(user: User | null): boolean {
  return aRole(user, ['ADE', 'PRESIDENT_CLUB']);
}

export function estPilotage(user: User | null): boolean {
  return aRole(user, ['ADE', 'RESP_VE']);
}

export function peutGererSalles(user: User | null): boolean {
  return aRole(user, ['ADE']);
}
