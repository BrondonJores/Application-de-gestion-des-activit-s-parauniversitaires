import { useEffect, useState } from 'react';
import { listeClubs } from '../api/clubs';
import type { Club } from '../api/types';
import { useAuth } from '../auth/useAuth';

type Props = {
  choix: Club | null;
  onChoisir: (club: Club | null) => void;
};

// Recherche d'un club par nom/sigle.
export function SelectClub({ choix, onChoisir }: Props) {
  const { token } = useAuth();
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState<Club[]>([]);

  useEffect(() => {
    if (recherche.trim().length < 2) {
      return;
    }
    const minuteur = setTimeout(() => {
      listeClubs(token, { search: recherche.trim() })
        .then((page) => setResultats(page.data))
        .catch(() => setResultats([]));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche, token]);

  const visibles = recherche.trim().length < 2 ? [] : resultats;

  if (choix) {
    return (
      <p>
        <strong>{choix.nom}</strong>{' '}
        <button type="button" className="secondaire" onClick={() => onChoisir(null)}>
          Changer
        </button>
      </p>
    );
  }

  return (
    <div>
      <input
        type="search"
        placeholder="Nom ou sigle (2 lettres min.)"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      {visibles.length > 0 && (
        <ul className="resultats">
          {visibles.map((c) => (
            <li key={c.id}>
              <button type="button" className="secondaire" onClick={() => onChoisir(c)}>
                {c.nom} {c.sigle && `(${c.sigle})`}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
