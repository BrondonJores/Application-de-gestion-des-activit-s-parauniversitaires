import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { NotificationsContext } from './notificationsState';
import type { NouveauToast, ToastEntree } from './notificationsState';

const DUREE_DEFAUT = 5000;
const DUREE_ERREUR = 7000;
const MAX_TOASTS = 5;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntree[]>([]);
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

  useEffect(() => {
    const registres = minuteurs.current;
    return () => {
      for (const minuteur of registres.values()) {
        clearTimeout(minuteur);
      }
      registres.clear();
    };
  }, []);

  return <NotificationsContext.Provider value={{ toasts, notifier, retirer }}>{children}</NotificationsContext.Provider>;
}
