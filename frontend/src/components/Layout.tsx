import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { estPilotage, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { usePreferences } from '../preferences/usePreferences';
import { useNotifications } from '../notifications/useNotifications';
import { AideIA } from './AideIA';
import { Cloche } from './Cloche';
import { Icone } from './Icone';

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

const TITRES: [RegExp, string][] = [
  [/^\/$/, 'Accueil'],
  [/^\/login$/, 'Connexion'],
  [/^\/clubs\/[^/]+$/, 'Détail club'],
  [/^\/clubs$/, 'Clubs'],
  [/^\/parrains\/[^/]+$/, 'Détail parrain'],
  [/^\/parrains$/, 'Parrains'],
  [/^\/activites\/nouvelle$/, 'Proposer une activité'],
  [/^\/activites\/[^/]+$/, "Détail activité"],
  [/^\/activites$/, 'Activités'],
  [/^\/calendrier$/, 'Calendrier'],
  [/^\/salles\/[^/]+$/, 'Détail salle'],
  [/^\/salles$/, 'Salles'],
  [/^\/reservations\/[^/]+$/, 'Détail réservation'],
  [/^\/reservations$/, 'Réservations'],
  [/^\/documents$/, 'Documents'],
  [/^\/validations$/, 'Validations'],
  [/^\/dashboard$/, 'Tableau de bord'],
  [/^\/historique$/, 'Journal'],
  [/^\/notifications$/, 'Notifications'],
  [/^\/parametres$/, 'Paramètres'],
];

export function Layout() {
  const { user, logout } = useAuth();
  const { notifier } = useNotifications();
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

  useEffect(() => {
    const titre = TITRES.find(([motif]) => motif.test(pathname))?.[1] ?? 'Page introuvable';
    document.title = `${titre} · Agora`;
    document.getElementById('contenu')?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    const expirer = async () => {
      await logout();
      notifier({ ton: 'alerte', titre: 'Session expirée, reconnectez-vous.' });
      navigate('/login');
    };
    window.addEventListener('auth:expiree', expirer);
    return () => window.removeEventListener('auth:expiree', expirer);
  }, [logout, navigate, notifier]);

  useEffect(() => {
    const touche = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const cible = event.target as HTMLElement | null;
      if (cible && (cible.tagName === 'INPUT' || cible.tagName === 'TEXTAREA' || cible.tagName === 'SELECT' || cible.isContentEditable)) {
        return;
      }
      const recherche = document.querySelector<HTMLInputElement>('input[type="search"]');
      if (recherche) {
        event.preventDefault();
        recherche.focus();
      }
    };
    document.addEventListener('keydown', touche);
    return () => document.removeEventListener('keydown', touche);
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
          <img src="/logo.svg" alt="" className="logo-app" />
          <span className="marque-texte">
            <span className="marque-nom">Agora</span>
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
            <Cloche />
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
        <main id="contenu" className="contenu entree-route" key={pathname} tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="pied">Agora · Plateforme de gestion des activités parauniversitaires</footer>
      </div>
      <AideIA />
    </div>
  );
}
