import { useContext } from 'react';
import { PreferencesContext } from './preferencesState';
import type { Preferences } from './preferencesState';

export function usePreferences(): Preferences {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences hors PreferencesProvider');
  }
  return ctx;
}
