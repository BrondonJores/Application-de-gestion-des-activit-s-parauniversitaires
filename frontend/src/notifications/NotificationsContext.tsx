import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { compteurNotifications } from '../api/notifications';
import { useAuth } from '../auth/useAuth';
import { NotificationsContext } from './notificationsState';
import type { NouveauToast, ToastEntree } from './notificationsState';

const DUREE_DEFAUT = 5000;
const DUREE_ERREUR = 7000;
const MAX_TOASTS = 5;
const RAFRAICHIR_COMPTEUR_MS = 60000;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const { pathname } = useLocation();
  const [toasts, setToasts] = useState<ToastEntree[]>([]);
  const [nonLues, setNonLues] = useState(0);
  const compteur = useRef(0);
  const minuteurs = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const retirer = useCallback((id: number) => {
    const minuteur = minuteurs.current.get(id);
    if (minuteur) {
      clearTimeout(minuteur);
      minuteurs.current.delete(id);
    }
    setToasts((actuels) => actuels.filter((toast) => toast.id !== id));
  }, []);

  const notifier = useCallback(
    (toast: NouveauToast) => {
      compteur.current += 1;
      const id = compteur.current;
      const entree: ToastEntree = { id, ton: toast.ton, titre: toast.titre, message: toast.message, action: toast.action };
      setToasts((actuels) => [...actuels, entree].slice(-MAX_TOASTS));
      const duree = toast.duree === undefined ? (toast.ton === 'erreur' ? DUREE_ERREUR : DUREE_DEFAUT) : toast.duree;
      if (duree !== null) {
        minuteurs.current.set(id, setTimeout(() => retirer(id), duree));
      }
    },
    [retirer],
  );

  const rafraichirCompteur = useCallback(() => {
    if (!token) {
      return;
    }
    compteurNotifications(token)
      .then((compte) => setNonLues(compte.non_lues))
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!token) {
      return;
    }
    let actif = true;
    const lire = () => {
      compteurNotifications(token)
        .then((compte) => {
          if (actif) {
            setNonLues(compte.non_lues);
          }
        })
        .catch(() => {});
    };
    lire();
    const minuteur = setInterval(lire, RAFRAICHIR_COMPTEUR_MS);
    return () => {
      actif = false;
      clearInterval(minuteur);
    };
  }, [token, pathname]);

  useEffect(() => {
    const registres = minuteurs.current;
    return () => {
      for (const minuteur of registres.values()) {
        clearTimeout(minuteur);
      }
      registres.clear();
    };
  }, []);

  return (
    <NotificationsContext.Provider value={{ toasts, notifier, retirer, nonLues, rafraichirCompteur }}>
      {children}
    </NotificationsContext.Provider>
  );
}
