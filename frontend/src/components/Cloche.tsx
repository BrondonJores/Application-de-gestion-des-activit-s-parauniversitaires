import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { Icone } from './Icone';
import { useNotifications } from '../notifications/useNotifications';

export function Cloche() {
  const { token } = useAuth();
  const { nonLues } = useNotifications();
  const compteur = token ? nonLues : 0;

  const libelle =
    compteur === 0 ? 'Notifications' : `${compteur} notification${compteur > 1 ? 's' : ''} non lue${compteur > 1 ? 's' : ''}`;

  return (
    <Link to="/notifications" className="bouton-cloche" aria-label={libelle} title="Notifications">
      <Icone nom="cloche" />
      {compteur > 0 && (
        <span className="compteur-cloche" aria-hidden="true">
          {compteur > 9 ? '9+' : compteur}
        </span>
      )}
    </Link>
  );
}
