import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { PreferencesContext } from './preferencesState';
import type { Densite, PageAccueil, Preferences, Theme } from './preferencesState';

const PAGES_ACCUEIL: PageAccueil[] = ['/', '/calendrier', '/activites', '/reservations', '/validations', '/dashboard'];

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

function pageAccueilInitiale(): PageAccueil {
  const v = lire('prefs-accueil');
  return PAGES_ACCUEIL.includes(v as PageAccueil) ? (v as PageAccueil) : '/';
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeEtat] = useState<Theme>(themeInitial);
  const [menuReduit, setMenuReduitEtat] = useState(
    () => lire('prefs-menu') === '1' || lire('menu-reduit') === '1',
  );
  const [densite, setDensiteEtat] = useState<Densite>(() =>
    lire('prefs-densite') === 'compact' ? 'compact' : 'confort',
  );
  const [pageAccueil, setPageAccueilEtat] = useState<PageAccueil>(pageAccueilInitiale);
  const [afficherAideIA, setAfficherAideIAEtat] = useState(() => lire('prefs-aide-ia') !== '0');
  const [reduireAnimations, setReduireAnimationsEtat] = useState(() => lire('prefs-no-anim') === '1');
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

  useEffect(() => {
    document.documentElement.classList.toggle('reduire-animations', reduireAnimations);
  }, [reduireAnimations]);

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
      pageAccueil,
      setPageAccueil: (page: PageAccueil) => {
        ecrire('prefs-accueil', page);
        setPageAccueilEtat(page);
      },
      afficherAideIA,
      setAfficherAideIA: (visible: boolean) => {
        ecrire('prefs-aide-ia', visible ? '1' : '0');
        setAfficherAideIAEtat(visible);
      },
      reduireAnimations,
      setReduireAnimations: (reduire: boolean) => {
        ecrire('prefs-no-anim', reduire ? '1' : '0');
        setReduireAnimationsEtat(reduire);
      },
    }),
    [theme, sombreActif, menuReduit, densite, pageAccueil, afficherAideIA, reduireAnimations],
  );

  return <PreferencesContext.Provider value={valeur}>{children}</PreferencesContext.Provider>;
}
