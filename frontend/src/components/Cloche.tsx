import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { compteurNotifications } from '../api/notifications';
import { useAuth } from '../auth/useAuth';
import { Icone } from './Icone';

const RAFRAICHIR_MS = 60000;

export function Cloche() {
  const { token } = useAuth();
  const { pathname } = useLocation();
  const [nonLues, setNonLues] = useState(0);

  useEffect(() => {
    let actif = true;
    const lire = () => {
      compteurNotifications(token)
        .then((compteur) => {
          if (actif) {
            setNonLues(compteur.non_lues);
          }
        })
        .catch(() => {});
    };
    lire();
    const minuteur = setInterval(lire, RAFRAICHIR_MS);
    return () => {
      actif = false;
      clearInterval(minuteur);
    };
  }, [token, pathname]);

  const libelle = nonLues === 0 ? 'Notifications' : `${nonLues} notification${nonLues > 1 ? 's' : ''} non lue${nonLues > 1 ? 's' : ''}`;

  return (
    <Link to="/notifications" className="bouton-cloche" aria-label={libelle} title="Notifications">
      <Icone nom="cloche" />
      {nonLues > 0 && (
        <span className="compteur-cloche" aria-hidden="true">
          {nonLues > 9 ? '9+' : nonLues}
        </span>
      )}
    </Link>
  );
}
