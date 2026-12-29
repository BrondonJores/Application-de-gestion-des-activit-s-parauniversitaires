import { apiFetch, query } from './client';
import type {
  Bureau,
  Club,
  ClubMembre,
  Paginated,
  Parrain,
  Parrainage,
  Prix,
  Trombinoscope,
} from './types';

export type NouveauClub = {
  nom: string;
  sigle?: string;
  description?: string;
  date_creation?: string;
  statut?: string;
};

async function photoCompatiblePdf(photo: File): Promise<File> {
  // Dompdf needs GD for PNG/WebP, so normalize uploads to JPEG for reliable printing.
  const image = await createImageBitmap(photo);
  try {
    const echelle = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * echelle));
    canvas.height = Math.max(1, Math.round(image.height * echelle));
    const contexte = canvas.getContext('2d');
    if (!contexte) {
      throw new Error('Préparation de la photo impossible.');
    }

    contexte.fillStyle = '#fff';
    contexte.fillRect(0, 0, canvas.width, canvas.height);
    contexte.drawImage(image, 0, 0, canvas.width, canvas.height);

    const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    if (!jpeg) {
      throw new Error('Conversion de la photo impossible.');
    }

    const nom = photo.name.replace(/\.[^.]+$/, '') || 'photo';
    return new File([jpeg], `${nom}.jpg`, { type: 'image/jpeg', lastModified: photo.lastModified });
  } finally {
    image.close();
  }
}

export function listeClubs(
  token: string | null,
  filtres: { search?: string; statut?: string; page?: number },
): Promise<Paginated<Club>> {
  return apiFetch(`/clubs${query(filtres)}`, { token });
}

export function detailClub(token: string | null, id: string): Promise<Club> {
  return apiFetch(`/clubs/${id}`, { token });
}

export function creerClub(token: string | null, data: NouveauClub): Promise<Club> {
  return apiFetch('/clubs', { method: 'POST', body: data, token });
}

export function modifierClub(token: string | null, id: number, data: Partial<NouveauClub>): Promise<Club> {
  return apiFetch(`/clubs/${id}`, { method: 'PUT', body: data, token });
}

export function supprimerClub(token: string | null, id: number): Promise<void> {
  return apiFetch(`/clubs/${id}`, { method: 'DELETE', token });
}

export function envoyerImageClub(token: string | null, id: number, image: File): Promise<Club> {
  const donnees = new FormData();
  donnees.append('image', image);
  return apiFetch(`/clubs/${id}/cover-image`, { method: 'POST', body: donnees, token });
}

export function retirerImageClub(token: string | null, id: number): Promise<Club> {
  return apiFetch(`/clubs/${id}/image`, { method: 'DELETE', token });
}

// Membres

export type NouveauMembre = {
  user_id: number;
  fonction?: string;
  date_adhesion: string;
  date_fin?: string;
  statut?: string;
};

export function listeMembres(token: string | null, clubId: string): Promise<ClubMembre[]> {
  return apiFetch(`/clubs/${clubId}/membres`, { token });
}

export async function ajouterMembre(
  token: string | null,
  clubId: string,
  data: NouveauMembre,
  photo?: File | null,
): Promise<ClubMembre> {
  const donnees = new FormData();
  for (const [cle, valeur] of Object.entries(data)) {
    if (valeur !== undefined && valeur !== null) {
      donnees.append(cle, String(valeur));
    }
  }
  if (photo) {
    donnees.append('photo', await photoCompatiblePdf(photo));
  }
  return apiFetch(`/clubs/${clubId}/membres`, { method: 'POST', body: donnees, token });
}

export async function modifierPhotoMembre(
  token: string | null,
  clubId: string,
  membreId: number,
  photo: File | null,
): Promise<ClubMembre> {
  const donnees = new FormData();
  if (photo) {
    donnees.append('photo', await photoCompatiblePdf(photo));
  } else {
    donnees.append('supprimer', '1');
  }
  donnees.append('_method', 'PATCH');
  return apiFetch(`/clubs/${clubId}/membres/${membreId}/photo`, {
    method: 'POST',
    body: donnees,
    token,
  });
}

export function modifierMembre(
  token: string | null,
  clubId: string,
  membreId: number,
  data: Partial<NouveauMembre>,
): Promise<ClubMembre> {
  return apiFetch(`/clubs/${clubId}/membres/${membreId}`, { method: 'PUT', body: data, token });
}

export function retirerMembre(token: string | null, clubId: string, membreId: number): Promise<void> {
  return apiFetch(`/clubs/${clubId}/membres/${membreId}`, { method: 'DELETE', token });
}

// Trombinoscope

export function trombinoscope(token: string | null, clubId: string): Promise<Trombinoscope> {
  return apiFetch(`/clubs/${clubId}/trombinoscope`, { token });
}

// Bureaux

export type NouveauBureau = {
  date_debut: string;
  date_fin?: string;
  statut?: string;
  membres?: { user_id: number; poste: string }[];
};

export function listeBureaux(token: string | null, clubId: string): Promise<Bureau[]> {
  return apiFetch(`/clubs/${clubId}/bureaux`, { token });
}

export function creerBureau(token: string | null, clubId: string, data: NouveauBureau): Promise<Bureau> {
  return apiFetch(`/clubs/${clubId}/bureaux`, { method: 'POST', body: data, token });
}

export function supprimerBureau(token: string | null, id: number): Promise<void> {
  return apiFetch(`/bureaux/${id}`, { method: 'DELETE', token });
}

// Parrains

export type NouveauParrain = {
  nom: string;
  prenom: string;
  email?: string;
  telephone?: string;
  type: string;
};

export function listeParrains(
  token: string | null,
  filtres: { search?: string; page?: number },
): Promise<Paginated<Parrain>> {
  return apiFetch(`/parrains${query(filtres)}`, { token });
}

export function detailParrain(token: string | null, id: number): Promise<Parrain> {
  return apiFetch(`/parrains/${id}`, { token });
}

export function creerParrain(token: string | null, data: NouveauParrain): Promise<Parrain> {
  return apiFetch('/parrains', { method: 'POST', body: data, token });
}

export function modifierParrain(
  token: string | null,
  id: number,
  data: Partial<NouveauParrain>,
): Promise<Parrain> {
  return apiFetch(`/parrains/${id}`, { method: 'PUT', body: data, token });
}

export function supprimerParrain(token: string | null, id: number): Promise<void> {
  return apiFetch(`/parrains/${id}`, { method: 'DELETE', token });
}

// Parrainages

export function listeParrainages(token: string | null, clubId: string): Promise<Parrainage[]> {
  return apiFetch(`/clubs/${clubId}/parrainages`, { token });
}

export function attacherParrainage(
  token: string | null,
  clubId: string,
  data: { parrain_id: number; date_debut: string; date_fin?: string },
): Promise<Parrainage> {
  return apiFetch(`/clubs/${clubId}/parrainages`, { method: 'POST', body: data, token });
}

export function detacherParrainage(token: string | null, id: number): Promise<void> {
  return apiFetch(`/parrainages/${id}`, { method: 'DELETE', token });
}

// Prix

export type NouveauPrix = {
  activite_id?: number | null;
  titre: string;
  organisme?: string;
  rang?: string;
  date_obtention?: string;
};

export function listePrix(token: string | null, clubId: string): Promise<Prix[]> {
  return apiFetch(`/clubs/${clubId}/prix`, { token });
}

export function ajouterPrix(token: string | null, clubId: string, data: NouveauPrix): Promise<Prix> {
  return apiFetch(`/clubs/${clubId}/prix`, { method: 'POST', body: data, token });
}

export function modifierPrix(token: string | null, id: number, data: Partial<NouveauPrix>): Promise<Prix> {
  return apiFetch(`/prix/${id}`, { method: 'PUT', body: data, token });
}

export function supprimerPrix(token: string | null, id: number): Promise<void> {
  return apiFetch(`/prix/${id}`, { method: 'DELETE', token });
}
