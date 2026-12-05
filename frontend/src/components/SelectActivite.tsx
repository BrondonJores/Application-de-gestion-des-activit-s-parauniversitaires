import { useEffect, useState } from 'react';
import { listeActivites } from '../api/activites';
import type { Activite } from '../api/types';
import { useAuth } from '../auth/useAuth';

type Props = {
  choix: Activite | null;
  onChoisir: (activite: Activite | null) => void;
};

// Recherche d'une activité par titre.
export function SelectActivite({ choix, onChoisir }: Props) {
  const { token } = useAuth();
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState<Activite[]>([]);

  useEffect(() => {
    if (recherche.trim().length < 2) {
      return;
    }
    const minuteur = setTimeout(() => {
      listeActivites(token, { search: recherche.trim() })
        .then((page) => setResultats(page.data))
        .catch(() => setResultats([]));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche, token]);

  const visibles = recherche.trim().length < 2 ? [] : resultats;

  if (choix) {
    return (
      <p>
        <strong>{choix.titre}</strong> ({choix.club.nom}){' '}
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
        placeholder="Titre (2 lettres min.)"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      {visibles.length > 0 && (
        <ul className="resultats">
          {visibles.map((a) => (
            <li key={a.id}>
              <button type="button" className="secondaire" onClick={() => onChoisir(a)}>
                {a.titre} · {a.club.nom}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
