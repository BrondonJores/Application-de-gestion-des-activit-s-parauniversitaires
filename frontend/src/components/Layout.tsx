import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { estPilotage, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { usePreferences } from '../preferences/usePreferences';

const ICONES: Record<string, string> = {
  accueil: 'M3 11.5 12 3l9 8.5M5.5 10.5V21h5v-6h3v6h5V10.5',
  clubs: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20c0-3.6 2.5-6 5.5-6s5.5 2.4 5.5 6M16 4.6a3.5 3.5 0 0 1 0 5.9M17.5 14.4c2 .8 3.5 2.7 3.9 5.1',
  parrains: 'M12 20.5S4.5 15.5 4.5 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8c0 5.7-7.5 10.7-7.5 10.7z',
  activites: 'M6 3.5V21M6 4.5h11.5l-2.8 4 2.8 4H6',
  calendrier: 'M5 5.5h14V20H5zM5 10h14M8.5 3v4M15.5 3v4',
  validations: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.3l2.4 2.4 4.6-5.2',
  salles: 'M6 3.5h12V21H6zM14.5 12h.01',
  reservations: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3.5 2',
  documents: 'M7 3.5h7l4 4V21H7zM14 3.5V8h4',
  dashboard: 'M4 20h16M7 20v-6M12 20V6M17 20v-9',
  journal: 'M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01',
  trophee: 'M8 4h8v6a4 4 0 0 1-8 0V4zM8 6H5.5A1.5 1.5 0 0 0 4 7.5C4 10 6 12 8.2 12.3M16 6h2.5A1.5 1.5 0 0 1 20 7.5C20 10 18 12 15.8 12.3M12 14v3M9 21h6',
  reglages: 'M4 8h9M19 8h1M4 16h3M13 16h7M16 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM10 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  sortie: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  menu: 'M4 7h16M4 12h16M4 17h16',
  soleil: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  lune: 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z',
};

export function Icone({ nom }: { nom: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONES[nom]} />
    </svg>
  );
}

function Lien({ to, icone, label }: { to: string; icone: string; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      title={label}
      className={({ isActive }) => (isActive ? 'actif' : undefined)}
    >
      <Icone nom={icone} />
      <span>{label}</span>
    </NavLink>
  );
}

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="section-laterale" aria-label={titre}>
      <p className="section-titre">{titre}</p>
      <nav>{children}</nav>
    </section>
  );
}

export function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const { menuReduit, setMenuReduit, sombreActif, setTheme, densite } = usePreferences();
  const navigate = useNavigate();
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);

  useEffect(() => {
    const lire = () => setDefile(window.scrollY > 4);
    lire();
    window.addEventListener('scroll', lire, { passive: true });
    return () => window.removeEventListener('scroll', lire);
  }, []);
  const initiales = `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase() || '?';

  const quitter = async () => {
    await logout();
    navigate('/login');
  };

  const basculerMenu = () => {
    if (window.matchMedia('(max-width: 60rem)').matches) {
      setOuvert((o) => !o);
    } else {
      setMenuReduit(!menuReduit);
    }
  };

  const fermerMobile = () => setOuvert(false);

  return (
    <div
      className={`app${menuReduit ? ' menu-reduit' : ''}${ouvert ? ' menu-ouvert' : ''}${densite === 'compact' ? ' densite-compact' : ''}`}
    >
      <a className="aller-contenu" href="#contenu">
        Aller au contenu
      </a>
      <aside className={`lateral${menuReduit ? ' reduit' : ''}`} aria-label="Menu">
        <Link to="/" className="lateral-marque" onClick={fermerMobile}>
          <span className="monogramme" aria-hidden="true">
            P
          </span>
          <span className="marque-texte">
            <span className="marque-nom">Parauniversitaire</span>
            <span className="marque-tagline">Vie estudiantine</span>
          </span>
        </Link>
        <div className="lateral-corps" onClick={fermerMobile}>
          <Section titre="Principal">
            <Lien to="/" icone="accueil" label="Accueil" />
            <Lien to="/clubs" icone="clubs" label="Clubs" />
            <Lien to="/parrains" icone="parrains" label="Parrains" />
          </Section>
          <Section titre="Activités">
            <Lien to="/activites" icone="activites" label="Activités" />
            <Lien to="/calendrier" icone="calendrier" label="Calendrier" />
            {peutValider(user) && <Lien to="/validations" icone="validations" label="Validations" />}
          </Section>
          <Section titre="Ressources">
            <Lien to="/salles" icone="salles" label="Salles" />
            <Lien to="/reservations" icone="reservations" label="Réservations" />
            <Lien to="/documents" icone="documents" label="Documents" />
          </Section>
          {estPilotage(user) && (
            <Section titre="Pilotage">
              <Lien to="/dashboard" icone="dashboard" label="Dashboard" />
              <Lien to="/historique" icone="journal" label="Journal" />
            </Section>
          )}
          <Section titre="Compte">
            <Lien to="/parametres" icone="reglages" label="Paramètres" />
          </Section>
        </div>
      </aside>
      <div className="avec-lateral">
        <header className={`barre${defile ? ' defile' : ''}`}>
          <button
            type="button"
            className="bouton-menu"
            onClick={basculerMenu}
            aria-label="Afficher ou masquer le menu"
            title="Menu"
          >
            <Icone nom="menu" />
          </button>
          <div className="session">
            <button
              type="button"
              className="bouton-theme"
              onClick={() => setTheme(sombreActif ? 'clair' : 'sombre')}
              aria-label={sombreActif ? 'Passer en mode clair' : 'Passer en mode sombre'}
              title={sombreActif ? 'Mode clair' : 'Mode sombre'}
            >
              <Icone nom={sombreActif ? 'soleil' : 'lune'} />
            </button>
            <span className="utilisateur">
              <span className="avatar" aria-hidden="true">
                {initiales}
              </span>
              <span className="identite">
                <strong>
                  {user?.prenom} {user?.nom}
                </strong>
                <span className="badge">{user?.role.libelle}</span>
              </span>
            </span>
            <button type="button" className="secondaire bouton-sortie" onClick={quitter} title="Se déconnecter">
              <Icone nom="sortie" />
              <span>Déconnexion</span>
            </button>
          </div>
        </header>
        <main id="contenu" className="contenu entree-route" key={pathname}>
          <Outlet />
        </main>
        <footer className="pied">Plateforme de gestion des activités parauniversitaires</footer>
      </div>
    </div>
  );
}
