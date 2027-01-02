import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { listeActivites } from '../api/activites';
import { listeReservations } from '../api/reservations';
import { estAde, estPilotage, peutProposerActivite, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { usePreferences } from '../preferences/usePreferences';
import { useNotifications } from '../notifications/useNotifications';
import { AideIA } from './AideIA';
import { Avatar } from './Avatar';
import { Cloche } from './Cloche';
import { FilAriane } from './FilAriane';
import { Icone } from './Icone';
import { RaccourcisModale } from './RaccourcisModale';

function Lien({
  to,
  icone,
  label,
  compteur,
}: {
  to: string;
  icone: string;
  label: string;
  compteur?: number | null;
}) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      title={label}
      className={({ isActive }) => (isActive ? 'actif' : undefined)}
    >
      <Icone nom={icone} />
      <span>{label}</span>
      {typeof compteur === 'number' && compteur > 0 && (
        <span className="badge-compteur" aria-label={`${compteur} en attente`}>
          {compteur > 99 ? '99+' : compteur}
        </span>
      )}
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
  [/^\/clubs\/[^/]+\/membres$/, 'Membres du club'],
  [/^\/clubs\/[^/]+$/, 'Détail club'],
  [/^\/clubs$/, 'Clubs'],
  [/^\/parrains\/[^/]+$/, 'Détail parrain'],
  [/^\/parrains$/, 'Parrains'],
  [/^\/activites\/nouvelle$/, 'Proposer une activité'],
  [/^\/activites\/[^/]+$/, 'Détail activité'],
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
  [/^\/utilisateurs$/, 'Utilisateurs'],
  [/^\/roles$/, 'Rôles & droits'],
  [/^\/parametres$/, 'Paramètres'],
];

export function Layout() {
  const { user, token, logout } = useAuth();
  const { notifier } = useNotifications();
  const { pathname, search } = useLocation();
  const { menuReduit, setMenuReduit, sombreActif, setTheme, densite, afficherAideIA } = usePreferences();
  const navigate = useNavigate();
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const [raccourcisOuverts, setRaccourcisOuverts] = useState(false);
  const [nbValidations, setNbValidations] = useState<number | null>(null);
  const [nbReservations, setNbReservations] = useState<number | null>(null);
  const attenteChord = useRef(false);
  const timerChord = useRef<number | null>(null);

  const peutVal = peutValider(user);
  const estGestionnaireAde = estAde(user);
  const pilotage = estPilotage(user);

  useEffect(() => {
    const lire = () => setDefile(window.scrollY > 4);
    lire();
    window.addEventListener('scroll', lire, { passive: true });
    return () => window.removeEventListener('scroll', lire);
  }, []);

  // Rafraîchit les compteurs de la barre latérale selon le rôle.
  useEffect(() => {
    if (!token || !peutVal) {
      return;
    }
    Promise.all([
      listeActivites(token, { statut: 'PROPOSEE', page: 1 }),
      listeActivites(token, { statut: 'EN_VERIFICATION', page: 1 }),
    ])
      .then(([a, b]) => setNbValidations(a.meta.total + b.meta.total))
      .catch(() => setNbValidations(null));
  }, [token, peutVal, pathname]);

  useEffect(() => {
    if (!token || !estGestionnaireAde) {
      return;
    }
    listeReservations(token, { statut: 'DEMANDEE', page: 1 })
      .then((res) => setNbReservations(res.meta.total))
      .catch(() => setNbReservations(null));
  }, [token, estGestionnaireAde, pathname]);

  useEffect(() => {
    const titre = TITRES.find(([motif]) => motif.test(pathname))?.[1] ?? 'Page introuvable';
    document.title = `${titre} - Agora`;
    document.getElementById('contenu')?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    const expirer = async () => {
      const retour = `${pathname}${search}`;
      await logout();
      notifier({ ton: 'alerte', titre: 'Session expirée, reconnectez-vous.' });
      navigate(`/login?next=${encodeURIComponent(retour)}`);
    };
    window.addEventListener('auth:expiree', expirer);
    return () => window.removeEventListener('auth:expiree', expirer);
  }, [logout, navigate, notifier, pathname, search]);

  useEffect(() => {
    const estChampSaisie = (cible: EventTarget | null) => {
      if (!(cible instanceof HTMLElement)) {
        return false;
      }
      return (
        cible.tagName === 'INPUT' ||
        cible.tagName === 'TEXTAREA' ||
        cible.tagName === 'SELECT' ||
        cible.isContentEditable
      );
    };

    const touche = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      if (estChampSaisie(event.target)) {
        return;
      }

      if (event.key === '/') {
        const recherche = document.querySelector<HTMLInputElement>('input[type="search"]');
        if (recherche) {
          event.preventDefault();
          recherche.focus();
        }
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setRaccourcisOuverts((v) => !v);
        return;
      }

      if (event.key === 'g') {
        attenteChord.current = true;
        if (timerChord.current !== null) {
          window.clearTimeout(timerChord.current);
        }
        timerChord.current = window.setTimeout(() => {
          attenteChord.current = false;
        }, 1200);
        return;
      }

      if (attenteChord.current) {
        attenteChord.current = false;
        if (timerChord.current !== null) {
          window.clearTimeout(timerChord.current);
        }
        const destinations: Record<string, string | null> = {
          a: '/',
          c: '/clubs',
          v: '/activites',
          k: '/calendrier',
          d: pilotage ? '/dashboard' : null,
          p: '/parametres',
        };
        const cible = destinations[event.key.toLowerCase()];
        if (cible) {
          event.preventDefault();
          navigate(cible);
        }
      }
    };

    document.addEventListener('keydown', touche);
    return () => {
      document.removeEventListener('keydown', touche);
      if (timerChord.current !== null) {
        window.clearTimeout(timerChord.current);
      }
    };
  }, [navigate, pilotage]);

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
            {peutProposerActivite(user) && (
              <Lien to="/activites/nouvelle" icone="plus" label="Proposer" />
            )}
            <Lien to="/calendrier" icone="calendrier" label="Calendrier" />
            {peutVal && (
              <Lien to="/validations" icone="validations" label="Validations" compteur={nbValidations} />
            )}
          </Section>
          <Section titre="Ressources">
            <Lien to="/salles" icone="salles" label="Salles" />
            <Lien
              to="/reservations"
              icone="reservations"
              label="Réservations"
              compteur={estGestionnaireAde ? nbReservations : null}
            />
            <Lien to="/documents" icone="documents" label="Documents" />
          </Section>
          {pilotage && (
            <Section titre="Pilotage">
              <Lien to="/dashboard" icone="dashboard" label="Dashboard" />
              <Lien to="/historique" icone="journal" label="Journal" />
              {estAde(user) && <Lien to="/utilisateurs" icone="parrains" label="Utilisateurs" />}
              {estAde(user) && <Lien to="/roles" icone="reglages" label="Rôles & droits" />}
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
              onClick={() => setRaccourcisOuverts(true)}
              aria-label="Raccourcis clavier"
              title="Raccourcis clavier (?)"
            >
              <span>?</span>
            </button>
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
            <Link to="/parametres" className="utilisateur" title="Mon compte et mes accès">
              <Avatar prenom={user?.prenom} nom={user?.nom} email={user?.email} petit />
              <span className="identite">
                <strong>
                  {user?.prenom} {user?.nom}
                </strong>
                <span className="badge">{user?.role.libelle}</span>
              </span>
            </Link>
            <button type="button" className="secondaire bouton-sortie" onClick={quitter} title="Se déconnecter">
              <Icone nom="sortie" />
              <span>Déconnexion</span>
            </button>
          </div>
        </header>
        <main id="contenu" className="contenu entree-route" key={pathname} tabIndex={-1}>
          <FilAriane />
          <Outlet />
        </main>
        <footer className="pied">Agora - Plateforme de gestion des activités parauniversitaires</footer>
      </div>
      {afficherAideIA && <AideIA />}
      {raccourcisOuverts && <RaccourcisModale onFermer={() => setRaccourcisOuverts(false)} />}
    </div>
  );
}
