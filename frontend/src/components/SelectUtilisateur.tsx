import { useEffect, useState } from 'react';
import { rechercherUsers } from '../api/annuaire';
import type { User } from '../api/types';
import { useAuth } from '../auth/useAuth';

type Props = {
  excluIds?: number[];
  choix: User | null;
  onChoisir: (user: User | null) => void;
};

// Recherche d'un compte par nom/prénom/email (annuaire).
export function SelectUtilisateur({ excluIds = [], choix, onChoisir }: Props) {
  const { token } = useAuth();
  const [recherche, setRecherche] = useState('');
  const [resultats, setResultats] = useState<User[]>([]);

  useEffect(() => {
    if (recherche.trim().length < 2) {
      return;
    }
    const minuteur = setTimeout(() => {
      rechercherUsers(token, recherche.trim())
        .then((page) => setResultats(page.data.filter((u) => !excluIds.includes(u.id))))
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
        ({choix.email}){' '}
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
        placeholder="Nom, prénom ou email (2 lettres min.)"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      {visibles.length > 0 && (
        <ul className="resultats">
          {visibles.map((u) => (
            <li key={u.id}>
              <button type="button" className="secondaire" onClick={() => onChoisir(u)}>
                {u.prenom} {u.nom} · {u.email}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
