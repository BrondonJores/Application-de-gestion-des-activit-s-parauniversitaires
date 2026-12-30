import { createContext } from 'react';

export type Theme = 'clair' | 'sombre' | 'systeme';
export type Densite = 'confort' | 'compact';
export type PageAccueil = '/' | '/calendrier' | '/activites' | '/reservations' | '/validations' | '/dashboard';

export type Preferences = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  sombreActif: boolean;
  menuReduit: boolean;
  setMenuReduit: (reduite: boolean) => void;
  densite: Densite;
  setDensite: (d: Densite) => void;
  pageAccueil: PageAccueil;
  setPageAccueil: (page: PageAccueil) => void;
  afficherAideIA: boolean;
  setAfficherAideIA: (visible: boolean) => void;
  reduireAnimations: boolean;
  setReduireAnimations: (reduire: boolean) => void;
};

export const PreferencesContext = createContext<Preferences | null>(null);
