import { useEffect, useState } from 'react';
import { listeParrains } from '../api/clubs';
import type { Parrain } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { libelleStatut } from './statuts';

type Props = {
  excluIds?: number[];
  choix: Parrain | null;
  onChoisir: (parrain: Parrain | null) => void;
};

// Recherche d'un parrain/marraine par nom/prénom.
export function SelectParrain({ excluIds = [], choix, onChoisir }: Props) {
  const { token } = useAuth();
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState<Parrain[]>([]);

  useEffect(() => {
    if (recherche.trim().length < 2) {
      return;
    }
    const minuteur = setTimeout(() => {
      listeParrains(token, { search: recherche.trim() })
        .then((page) => setResultats(page.data.filter((p) => !excluIds.includes(p.id))))
        .catch(() => setResultats([]));
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche, token, excluIds]);

  const visibles = recherche.trim().length < 2 ? [] : resultats;

  if (choix) {
    return (
      <p>
        <strong>
          {choix.prenom} {choix.nom}
        </strong>{' '}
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
        placeholder="Nom ou prénom (2 lettres min.)"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      {visibles.length > 0 && (
        <ul className="resultats">
          {visibles.map((p) => (
            <li key={p.id}>
              <button type="button" className="secondaire" onClick={() => onChoisir(p)}>
                {p.prenom} {p.nom} · {libelleStatut(p.type)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
