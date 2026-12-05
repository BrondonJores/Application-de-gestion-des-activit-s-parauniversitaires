import { apiFetch, query, telechargerFichier } from './client';
import type { Document, Paginated } from './types';

export const TYPES_GENERABLES = ['TROMBINOSCOPE', 'LISTE_MEMBRES', 'AFFICHE', 'PV', 'ATTESTATION'];
export const TYPES_CLUB = ['TROMBINOSCOPE', 'LISTE_MEMBRES'];

export function listeDocuments(
  token: string | null,
  filtres: { type?: string; club_id?: number; activite_id?: number; page?: number },
): Promise<Paginated<Document>> {
  return apiFetch(`/documents${query(filtres)}`, { token });
}

export function genererDocument(
  token: string | null,
  data: { type: string; club_id?: number; activite_id?: number; options?: { user_id: number } },
): Promise<Document> {
  return apiFetch('/documents/generer', { method: 'POST', body: data, token });
}

export function supprimerDocument(token: string | null, id: number): Promise<void> {
  return apiFetch(`/documents/${id}`, { method: 'DELETE', token });
}

export async function telechargerDocument(token: string | null, document: Document): Promise<void> {
  const blob = await telechargerFichier(`/documents/${document.id}/telecharger`, token);
  const url = URL.createObjectURL(blob);
  const lien = window.document.createElement('a');
  lien.href = url;
  lien.download = `${document.type.toLowerCase()}-${document.id}.pdf`;
  lien.click();
  URL.revokeObjectURL(url);
}
