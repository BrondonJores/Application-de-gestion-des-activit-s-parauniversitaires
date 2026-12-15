import { useEffect, useState } from 'react';
import { listeSalles } from '../api/salles';
import type { Salle } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { libelleStatut } from './statuts';

type Props = {
  choix: Salle | null;
  onChoisir: (salle: Salle | null) => void;
};

// Recherche d'une salle par nom.
export function SelectSalle({ choix, onChoisir }: Props) {
  const { token } = useAuth();
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState<Salle[]>([]);

  useEffect(() => {
    if (recherche.trim().length < 2) {
      return;
    }
    const minuteur = setTimeout(() => {
      listeSalles(token, { search: recherche.trim() })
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
        placeholder="Nom de salle (2 lettres min.)"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      {visibles.length > 0 && (
        <ul className="resultats">
          {visibles.map((s) => (
            <li key={s.id}>
              <button type="button" className="secondaire" onClick={() => onChoisir(s)}>
                {s.nom} · {libelleStatut(s.type)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
