import { Link, Outlet, useNavigate } from 'react-router-dom';
import { estPilotage, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const quitter = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <header className="barre">
        <Link to="/" className="logo">
          Parauniversitaire
        </Link>
        <nav>
          <Link to="/">Accueil</Link>
          <Link to="/clubs">Clubs</Link>
          <Link to="/parrains">Parrains</Link>
          <Link to="/activites">Activités</Link>
          <Link to="/calendrier">Calendrier</Link>
          {peutValider(user) && <Link to="/validations">Validations</Link>}
          <Link to="/salles">Salles</Link>
          <Link to="/reservations">Réservations</Link>
          <Link to="/documents">Documents</Link>
          {estPilotage(user) && <Link to="/dashboard">Dashboard</Link>}
          {estPilotage(user) && <Link to="/historique">Journal</Link>}
        </nav>
        <div className="session">
          <span>
            {user?.prenom} {user?.nom} · <span className="badge">{user?.role.libelle}</span>
          </span>
          <button type="button" onClick={quitter}>
            Déconnexion
          </button>
        </div>
      </header>
      <main className="contenu">
        <Outlet />
      </main>
    </>
  );
}
