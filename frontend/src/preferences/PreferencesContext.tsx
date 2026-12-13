import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { PreferencesContext } from './preferencesState';
import type { Densite, Preferences, Theme } from './preferencesState';

function lire(cle: string): string | null {
  try {
    return window.localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function ecrire(cle: string, valeur: string) {
  try {
    window.localStorage.setItem(cle, valeur);
  } catch {
    // Stockage indisponible : préférence de session uniquement.
  }
}

function themeInitial(): Theme {
  const v = lire('prefs-theme');
  if (v === 'clair' || v === 'sombre' || v === 'systeme') {
    return v;
  }
  if (lire('theme-sombre') === '1') {
    return 'sombre';
  }
  return 'clair';
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeEtat] = useState<Theme>(themeInitial);
  const [menuReduit, setMenuReduitEtat] = useState(
    () => lire('prefs-menu') === '1' || lire('menu-reduit') === '1',
  );
  const [densite, setDensiteEtat] = useState<Densite>(() =>
    lire('prefs-densite') === 'compact' ? 'compact' : 'confort',
  );
  const [systemeSombre, setSystemeSombre] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = (e: MediaQueryListEvent) => setSystemeSombre(e.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const sombreActif = theme === 'sombre' || (theme === 'systeme' && systemeSombre);

  useEffect(() => {
    document.documentElement.classList.toggle('sombre', sombreActif);
  }, [sombreActif]);

  const valeur = useMemo<Preferences>(
    () => ({
      theme,
      setTheme: (t: Theme) => {
        ecrire('prefs-theme', t);
        setThemeEtat(t);
      },
      sombreActif,
      menuReduit,
      setMenuReduit: (r: boolean) => {
        ecrire('prefs-menu', r ? '1' : '0');
        setMenuReduitEtat(r);
      },
      densite,
      setDensite: (d: Densite) => {
        ecrire('prefs-densite', d);
        setDensiteEtat(d);
      },
    }),
    [theme, sombreActif, menuReduit, densite],
  );

  return <PreferencesContext.Provider value={valeur}>{children}</PreferencesContext.Provider>;
}
