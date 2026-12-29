import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useAuth } from '../auth/useAuth';
import { teinteDepuis } from './teinte';

type Personne = {
  prenom?: string;
  nom?: string;
  email?: string;
  photoUrl?: string | null;
  petit?: boolean;
};

export function Avatar({ prenom, nom, email, photoUrl, petit }: Personne) {
  const { token } = useAuth();
  const [imageChargee, setImageChargee] = useState<{ url: string; source: string } | null>(null);
  const [urlEnErreur, setUrlEnErreur] = useState<string | null>(null);
  const initiales =
    `${prenom?.[0] ?? email?.[0] ?? ''}${nom?.[0] ?? email?.[1] ?? ''}`.toUpperCase() || '?';
  const teinte = teinteDepuis(email || `${prenom ?? ''} ${nom ?? ''}`);

  useEffect(() => {
    if (!photoUrl || !token) {
      return;
    }

    const controleur = new AbortController();
    let source: string | null = null;
    fetch(photoUrl, {
      headers: { Accept: 'image/*', Authorization: `Bearer ${token}` },
      signal: controleur.signal,
    })
      .then((reponse) => {
        if (!reponse.ok) {
          throw new Error(`Chargement de la photo impossible (${reponse.status}).`);
        }
        return reponse.blob();
      })
      .then((blob) => {
        if (!blob.type.startsWith('image/')) {
          throw new Error('La réponse ne contient pas une image.');
        }
        source = URL.createObjectURL(blob);
        setImageChargee({ url: photoUrl, source });
        setUrlEnErreur(null);
      })
      .catch((erreur: unknown) => {
        if (!(erreur instanceof DOMException && erreur.name === 'AbortError')) {
          setUrlEnErreur(photoUrl);
        }
      });

    return () => {
      controleur.abort();
      if (source) {
        URL.revokeObjectURL(source);
      }
    };
  }, [photoUrl, token]);

  if (photoUrl && imageChargee?.url === photoUrl && urlEnErreur !== photoUrl) {
    return (
      <img
        className={`avatar-photo${petit ? ' petit' : ''}`}
        src={imageChargee.source}
        alt=""
        aria-hidden="true"
        onError={() => setUrlEnErreur(photoUrl)}
      />
    );
  }

  return (
    <span
      className={`avatar-initiales${petit ? ' petit' : ''}`}
      style={{ '--teinte': teinte } as CSSProperties}
      aria-hidden="true"
    >
      {initiales}
    </span>
  );
}

export function MonogrammeClub({ sigle, nom }: { sigle?: string | null; nom: string }) {
  const lettres = (sigle || nom).slice(0, 3).toUpperCase();
  const teinte = teinteDepuis(nom);
  return (
    <span className="monogramme-club" style={{ '--teinte': teinte } as CSSProperties} aria-hidden="true">
      {lettres}
    </span>
  );
}
