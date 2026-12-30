import { decrireDroits, estPilotage, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import type { Densite, PageAccueil, Theme } from '../preferences/preferencesState';
import { usePreferences } from '../preferences/usePreferences';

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

  const droits = decrireDroits(user);

  const pagesDisponibles: { code: PageAccueil; label: string }[] = [
    { code: '/', label: 'Accueil' },
    { code: '/calendrier', label: 'Calendrier' },
    { code: '/activites', label: 'Activités' },
    { code: '/reservations', label: 'Réservations' },
    ...(peutValider(user) ? [{ code: '/validations' as PageAccueil, label: 'Validations' }] : []),
    ...(estPilotage(user) ? [{ code: '/dashboard' as PageAccueil, label: 'Tableau de bord' }] : []),
  ];

  return (
    <>
      <section>
        <h2>Paramètres</h2>
        <p className="sous-titre">Préférences enregistrées sur cet appareil et aperçu de vos droits.</p>
      </section>

      <section className="carte" aria-label="Profil">
        <h3>Profil</h3>
        <div className="ligne-profil">
          <Avatar prenom={user?.prenom} nom={user?.nom} email={user?.email} />
          <div>
            <strong>
              {user?.prenom} {user?.nom}
            </strong>
            <br />
            <span className="sous-titre">{user?.email}</span> <span className="badge">{user?.role.libelle}</span>
          </div>
        </div>
      </section>

      <section className="carte" aria-label="Mes accès">
        <h3>Mes accès et permissions</h3>
        <p className="sous-titre">Récapitulatif automatique selon votre rôle ({user?.role.libelle}).</p>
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
      </section>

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
        <p className="sous-titre" style={{ marginTop: '0.75rem' }}>
          Astuce : appuyez sur <kbd>?</kbd> n&apos;importe où pour voir tous les raccourcis clavier.
        </p>
      </section>
    </>
  );
}
