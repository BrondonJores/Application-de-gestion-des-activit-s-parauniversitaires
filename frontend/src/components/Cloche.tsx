import { Link } from 'react-router-dom';
import { Icone } from './Icone';
import { useNotifications } from '../notifications/useNotifications';

export function Cloche() {
  const { nonLues } = useNotifications();

  const libelle =
    nonLues === 0 ? 'Notifications' : `${nonLues} notification${nonLues > 1 ? 's' : ''} non lue${nonLues > 1 ? 's' : ''}`;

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
