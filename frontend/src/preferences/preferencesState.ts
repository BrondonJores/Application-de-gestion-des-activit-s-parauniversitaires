import { createContext } from 'react';

export type Theme = 'clair' | 'sombre' | 'systeme';
export type Densite = 'confort' | 'compact';

export type Preferences = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  sombreActif: boolean;
  menuReduit: boolean;
  setMenuReduit: (reduite: boolean) => void;
  densite: Densite;
  setDensite: (d: Densite) => void;
};

export const PreferencesContext = createContext<Preferences | null>(null);
