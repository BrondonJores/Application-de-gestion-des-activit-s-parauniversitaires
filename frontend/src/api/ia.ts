import { apiFetch } from './client';

export function ameliorerTexte(
  token: string | null,
  data: { texte: string; contexte: 'titre' | 'description' },
): Promise<{ texte: string }> {
  return apiFetch('/ia/ameliorer', { method: 'POST', body: data, token });
}

export function poserQuestion(token: string | null, question: string): Promise<{ texte: string }> {
  return apiFetch('/ia/aider', { method: 'POST', body: { question }, token });
}
