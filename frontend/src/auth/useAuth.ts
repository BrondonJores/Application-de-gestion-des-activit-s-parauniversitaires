import { useContext } from 'react';
import { AuthContext } from './authState';
import type { AuthState } from './authState';

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error('useAuth hors AuthProvider');
  }
  return auth;
}
