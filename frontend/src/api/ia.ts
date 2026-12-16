import { apiFetch } from './client';

export function ameliorerTexte(
  token: string | null,
  data: { texte: string; contexte: 'titre' | 'description' },
): Promise<{ texte: string }> {
  return apiFetch('/ia/ameliorer', { method: 'POST', body: data, token });
}
