import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import type { Densite, Theme } from '../preferences/preferencesState';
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
  const { theme, setTheme, menuReduit, setMenuReduit, densite, setDensite } = usePreferences();

  return (
    <>
      <section>
        <h2>Paramètres</h2>
        <p className="sous-titre">Préférences enregistrées sur cet appareil.</p>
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

      <section className="carte" aria-label="Apparence">
        <h3>Apparence</h3>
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
      </section>

      <section className="carte" aria-label="Menu latéral">
        <h3>Menu latéral</h3>
        <label className="ligne-reglage">
          <span>
            <strong>Réduit par défaut</strong>
            <span className="sous-titre">N&apos;afficher que les icônes.</span>
          </span>
          <input type="checkbox" checked={menuReduit} onChange={(e) => setMenuReduit(e.target.checked)} />
        </label>
      </section>
    </>
  );
}
