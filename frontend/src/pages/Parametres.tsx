import { useState } from 'react';
import { Link } from 'react-router-dom';
import { decrireDroits, estAde, estPilotage, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { useNotifications } from '../notifications/useNotifications';
import type { Densite, PageAccueil, Theme } from '../preferences/preferencesState';
import { usePreferences } from '../preferences/usePreferences';

type Onglet = 'profil' | 'apparence' | 'pilotage';

type ConfigLocale = {
  etablissement: string;
  anneeActive: string;
  lignesParPage: number;
  badgesCompteur: boolean;
};

const CLE_CONFIG = 'agora_config_pilotage';

const CONFIG_DEFAUT: ConfigLocale = {
  etablissement: 'ENSET Mohammedia',
  anneeActive: '2026-2027',
  lignesParPage: 15,
  badgesCompteur: true,
};

function lireConfig(): ConfigLocale {
  try {
    const brut = localStorage.getItem(CLE_CONFIG);
    if (!brut) return CONFIG_DEFAUT;
    return { ...CONFIG_DEFAUT, ...JSON.parse(brut) };
  } catch {
    return CONFIG_DEFAUT;
  }
}

const THEMES: { code: Theme; label: string }[] = [
  { code: 'clair', label: 'Clair' },
  { code: 'sombre', label: 'Sombre' },
  { code: 'systeme', label: 'Système' },
];

const DENSITES: { code: Densite; label: string }[] = [
  { code: 'confort', label: 'Confort' },
  { code: 'compact', label: 'Compact' },
];

export function Parametres() {
  const { user } = useAuth();
  const { notifier } = useNotifications();
  const {
    theme,
    setTheme,
    menuReduit,
    setMenuReduit,
    densite,
    setDensite,
    pageAccueil,
    setPageAccueil,
    afficherAideIA,
    setAfficherAideIA,
    reduireAnimations,
    setReduireAnimations,
  } = usePreferences();

  const peutPiloter = estPilotage(user) || estAde(user);
  const [onglet, setOnglet] = useState<Onglet>('apparence');
  const [config, setConfig] = useState<ConfigLocale>(() => lireConfig());

  const droits = decrireDroits(user);
  const permsRbac = user?.permissions ?? [];

  const pagesDisponibles: { code: PageAccueil; label: string }[] = [
    { code: '/', label: 'Accueil' },
    { code: '/calendrier', label: 'Calendrier' },
    { code: '/activites', label: 'Activités' },
    { code: '/reservations', label: 'Réservations' },
    ...(peutValider(user) ? [{ code: '/validations' as PageAccueil, label: 'Validations' }] : []),
    ...(peutPiloter ? [{ code: '/dashboard' as PageAccueil, label: 'Tableau de bord' }] : []),
  ];

  const sauvegarderConfig = () => {
    localStorage.setItem(CLE_CONFIG, JSON.stringify(config));
    notifier({ ton: 'succes', titre: 'Configuration de pilotage enregistrée sur cet appareil.' });
  };

  const reinitialiserPreferences = () => {
    setTheme('clair');
    setDensite('confort');
    setMenuReduit(false);
    setPageAccueil('/');
    setAfficherAideIA(true);
    setReduireAnimations(false);
    notifier({ ton: 'succes', titre: 'Préférences d’affichage réinitialisées.' });
  };

  return (
    <>
      <section>
        <h2>Paramètres</h2>
        <p className="sous-titre">
          Centre de contrôle de vos préférences, de vos droits RBAC et du pilotage d&apos;Agora.
        </p>
      </section>

      <nav className="params-tabs" role="tablist" aria-label="Sections des paramètres">
        <button
          type="button"
          role="tab"
          aria-selected={onglet === 'apparence'}
          className={`params-tab${onglet === 'apparence' ? ' actif' : ''}`}
          onClick={() => setOnglet('apparence')}
        >
          Apparence & navigation
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={onglet === 'profil'}
          className={`params-tab${onglet === 'profil' ? ' actif' : ''}`}
          onClick={() => setOnglet('profil')}
        >
          Profil & accès
        </button>
        {peutPiloter && (
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'pilotage'}
            className={`params-tab${onglet === 'pilotage' ? ' actif' : ''}`}
            onClick={() => setOnglet('pilotage')}
          >
            Pilotage de l&apos;application
          </button>
        )}
      </nav>

      {onglet === 'apparence' && (
        <>
          <section className="carte" aria-label="Apparence">
            <h3>Apparence et confort</h3>
            <div className="ligne-reglage">
              <div>
                <strong>Thème</strong>
                <p className="sous-titre">Système suit votre appareil.</p>
              </div>
              <div className="segmente" role="group" aria-label="Thème">
                {THEMES.map((t) => (
                  <button
                    key={t.code}
                    type="button"
                    aria-pressed={theme === t.code}
                    className={theme === t.code ? 'actif' : undefined}
                    onClick={() => setTheme(t.code)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="ligne-reglage">
              <div>
                <strong>Densité</strong>
                <p className="sous-titre">Compact resserre tableaux et navigation.</p>
              </div>
              <div className="segmente" role="group" aria-label="Densité">
                {DENSITES.map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    aria-pressed={densite === d.code}
                    className={densite === d.code ? 'actif' : undefined}
                    onClick={() => setDensite(d.code)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="ligne-reglage">
              <span>
                <strong>Réduire les animations</strong>
                <span className="sous-titre">Limite les transitions pour plus de confort visuel.</span>
              </span>
              <input
                type="checkbox"
                checked={reduireAnimations}
                onChange={(e) => setReduireAnimations(e.target.checked)}
              />
            </label>
          </section>

          <section className="carte" aria-label="Navigation et aide">
            <h3>Navigation et aide</h3>
            <label className="ligne-reglage">
              <span>
                <strong>Page par défaut après connexion</strong>
                <span className="sous-titre">Utilisée lorsqu&apos;aucune page précise n&apos;est demandée.</span>
              </span>
              <select
                value={pageAccueil}
                onChange={(e) => setPageAccueil(e.target.value as PageAccueil)}
                aria-label="Page par défaut après connexion"
              >
                {pagesDisponibles.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="ligne-reglage">
              <span>
                <strong>Menu latéral réduit par défaut</strong>
                <span className="sous-titre">N&apos;afficher que les icônes.</span>
              </span>
              <input type="checkbox" checked={menuReduit} onChange={(e) => setMenuReduit(e.target.checked)} />
            </label>
            <label className="ligne-reglage">
              <span>
                <strong>Bouton d&apos;aide IA flottant</strong>
                <span className="sous-titre">Affiche le bouton d&apos;assistance en bas à droite.</span>
              </span>
              <input
                type="checkbox"
                checked={afficherAideIA}
                onChange={(e) => setAfficherAideIA(e.target.checked)}
              />
            </label>

            <div className="params-footer-actions">
              <p className="sous-titre" style={{ margin: 0 }}>
                Astuce : appuyez sur <kbd>?</kbd> n&apos;importe où pour voir tous les raccourcis clavier.
              </p>
              <button type="button" className="secondaire" onClick={reinitialiserPreferences}>
                Réinitialiser l&apos;affichage
              </button>
            </div>
          </section>
        </>
      )}

      {onglet === 'profil' && (
        <>
          <section className="carte" aria-label="Profil">
            <h3>Profil</h3>
            <div className="ligne-profil">
              <Avatar prenom={user?.prenom} nom={user?.nom} email={user?.email} />
              <div>
                <strong>
                  {user?.prenom} {user?.nom}
                </strong>
                <br />
                <span className="sous-titre">{user?.email}</span>{' '}
                <span className="badge">{user?.role.libelle}</span>
              </div>
            </div>
          </section>

          <section className="carte" aria-label="Mes accès">
            <h3>Mes accès et permissions</h3>
            <p className="sous-titre">
              Récapitulatif automatique selon votre rôle ({user?.role.libelle})
              {permsRbac.length > 0 ? ` — ${permsRbac.length} permissions RBAC actives.` : '.'}
            </p>
            <ul className="liste-droits">
              {droits.map((d) => (
                <li key={d.libelle} className={d.autorise ? 'droit-oui' : 'droit-non'}>
                  <span className="droit-puce" aria-hidden="true">
                    {d.autorise ? 'OK' : '-'}
                  </span>
                  <div>
                    <strong>{d.libelle}</strong>
                    <p className="sous-titre">{d.detail}</p>
                  </div>
                </li>
              ))}
            </ul>

            {permsRbac.length > 0 && (
              <>
                <h4 style={{ marginTop: '1.25rem', marginBottom: 0 }}>Codes RBAC actifs</h4>
                <div className="params-perm-chips">
                  {permsRbac.map((code) => (
                    <span key={code} className="params-perm-chip">
                      {code}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      )}

      {onglet === 'pilotage' && peutPiloter && (
        <>
          <section className="carte" aria-label="Raccourcis d'administration">
            <h3>Centre de pilotage</h3>
            <p className="sous-titre">
              Accès rapide aux modules d&apos;administration, de contrôle RBAC et de suivi d&apos;Agora.
            </p>
            <div className="params-shortcuts">
              {estAde(user) && (
                <Link to="/utilisateurs" className="params-shortcut-card">
                  <strong>Utilisateurs & accès</strong>
                  <span>Créer, suspendre, exporter et attribuer des rôles en masse.</span>
                </Link>
              )}
              {estAde(user) && (
                <Link to="/roles" className="params-shortcut-card">
                  <strong>Rôles & droits</strong>
                  <span>Gérer la matrice de permissions par domaine (style Filament).</span>
                </Link>
              )}
              <Link to="/dashboard" className="params-shortcut-card">
                <strong>Tableau de bord</strong>
                <span>Indicateurs globaux clubs, activités, salles et réservations.</span>
              </Link>
              <Link to="/historique" className="params-shortcut-card">
                <strong>Journal d&apos;audit</strong>
                <span>Tracer toutes les actions sensibles effectuées sur la plateforme.</span>
              </Link>
              <Link to="/documents" className="params-shortcut-card">
                <strong>Documents PDF</strong>
                <span>Générer trombinoscopes, listes de membres et états officiels.</span>
              </Link>
              <Link to="/salles" className="params-shortcut-card">
                <strong>Salles & équipements</strong>
                <span>Administrer les locaux disponibles pour les réservations.</span>
              </Link>
            </div>
          </section>

          <section className="carte" aria-label="Configuration de l'instance">
            <h3>Configuration de l&apos;établissement</h3>
            <p className="sous-titre">
              Réglages locaux enregistrés dans votre navigateur (peuvent être persistés en base MySQL si besoin).
            </p>
            <label className="ligne-reglage">
              <span>
                <strong>Nom de l&apos;établissement</strong>
                <span className="sous-titre">Affiché dans vos vues de pilotage.</span>
              </span>
              <input
                type="text"
                value={config.etablissement}
                onChange={(e) => setConfig((c) => ({ ...c, etablissement: e.target.value }))}
              />
            </label>
            <label className="ligne-reglage">
              <span>
                <strong>Année universitaire active</strong>
                <span className="sous-titre">Période de référence pour la gestion des clubs.</span>
              </span>
              <input
                type="text"
                value={config.anneeActive}
                onChange={(e) => setConfig((c) => ({ ...c, anneeActive: e.target.value }))}
              />
            </label>
            <label className="ligne-reglage">
              <span>
                <strong>Lignes par page par défaut</strong>
                <span className="sous-titre">Taille standard des tableaux de données.</span>
              </span>
              <select
                value={config.lignesParPage}
                onChange={(e) => setConfig((c) => ({ ...c, lignesParPage: Number(e.target.value) }))}
              >
                <option value={10}>10 lignes</option>
                <option value={15}>15 lignes</option>
                <option value={25}>25 lignes</option>
                <option value={50}>50 lignes</option>
              </select>
            </label>
            <label className="ligne-reglage">
              <span>
                <strong>Badges de compteurs latéraux</strong>
                <span className="sous-titre">Afficher le nombre d&apos;éléments en attente dans le menu.</span>
              </span>
              <input
                type="checkbox"
                checked={config.badgesCompteur}
                onChange={(e) => setConfig((c) => ({ ...c, badgesCompteur: e.target.checked }))}
              />
            </label>

            <div className="params-footer-actions">
              <span className="sous-titre">Synchronisation serveur (table <code>settings</code>) disponible sur demande.</span>
              <button type="button" onClick={sauvegarderConfig}>
                Enregistrer la configuration
              </button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
