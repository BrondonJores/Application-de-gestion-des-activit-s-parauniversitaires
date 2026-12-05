import { Link } from 'react-router-dom';
import { estPilotage, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';

export function Accueil() {
  const { user } = useAuth();

  return (
    <section>
      <h2>
        Bonjour, {user?.prenom} {user?.nom}
      </h2>
      <p>
        Connecté en tant que <span className="badge">{user?.role.libelle}</span>.
      </p>
      <ul>
        <li>
          <Link to="/clubs">Clubs</Link> (membres, trombinoscope, bureaux, parrainages, prix)
        </li>
        <li>
          <Link to="/parrains">Marraines et parrains</Link>
        </li>
        <li>
          <Link to="/activites">Activités</Link> et <Link to="/calendrier">calendrier global</Link>
        </li>
        {peutValider(user) && (
          <li>
            <Link to="/validations">Validations en attente</Link>
          </li>
        )}
        <li>
          <Link to="/salles">Salles</Link> et <Link to="/reservations">réservations</Link>
        </li>
        <li>
          <Link to="/documents">Documents PDF</Link>
        </li>
        {estPilotage(user) && (
          <li>
            <Link to="/dashboard">Tableau de bord</Link> et <Link to="/historique">journal</Link>
          </li>
        )}
      </ul>
    </section>
  );
}
