import type { CSSProperties } from 'react';

function teinteDepuis(texte: string): number {
  let h = 0;
  for (let i = 0; i < texte.length; i++) {
    h = (h * 31 + texte.charCodeAt(i)) % 360;
  }
  return h;
}

type Personne = {
  prenom?: string;
  nom?: string;
  email?: string;
  petit?: boolean;
};

export function Avatar({ prenom, nom, email, petit }: Personne) {
  const initiales = `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`.toUpperCase() || '?';
  const teinte = teinteDepuis(email || `${prenom ?? ''} ${nom ?? ''}`);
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
