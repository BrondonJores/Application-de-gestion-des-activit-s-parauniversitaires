import { apiRequest } from './client';

export type MediaItem = {
  id: number;
  cible_type: 'club' | 'activite';
  cible_id: number;
  url: string;
  fichier_url: string;
  legende: string | null;
  ordre: number;
  est_public: boolean;
  created_at: string | null;
};

export async function listerMedias(
  token: string,
  cibleType: 'club' | 'activite',
  cibleId: number,
): Promise<MediaItem[]> {
  const segment = cibleType === 'club' ? 'clubs' : 'activites';
  const res = await apiRequest<{ data: MediaItem[] }>(`/${segment}/${cibleId}/medias`, { token });
  return res.data;
}

export async function televerserMedias(
  token: string,
  cibleType: 'club' | 'activite',
  cibleId: number,
  fichiers: File[],
  legende?: string,
): Promise<MediaItem[]> {
  const segment = cibleType === 'club' ? 'clubs' : 'activites';
  const form = new FormData();
  for (const fichier of fichiers) {
    form.append('images[]', fichier);
  }
  if (legende && legende.trim() !== '') {
    form.append('legende', legende.trim());
  }

  const res = await apiRequest<{ data: MediaItem[] }>(`/${segment}/${cibleId}/medias`, {
    method: 'POST',
    token,
    body: form,
  });
  return res.data;
}

export async function modifierMedia(
  token: string,
  id: number,
  payload: { legende?: string | null; ordre?: number; est_public?: boolean },
): Promise<MediaItem> {
  const res = await apiRequest<{ data: MediaItem }>(`/medias/${id}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function supprimerMedia(token: string, id: number): Promise<void> {
  await apiRequest<void>(`/medias/${id}`, {
    method: 'DELETE',
    token,
  });
}
