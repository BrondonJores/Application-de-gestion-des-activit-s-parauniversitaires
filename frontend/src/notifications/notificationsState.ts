import { createContext } from 'react';

export type TonToast = 'succes' | 'erreur' | 'alerte' | 'info';

export type ToastEntree = {
  id: number;
  ton: TonToast;
  titre: string;
  message?: string;
};

export type NouveauToast = {
  ton: TonToast;
  titre: string;
  message?: string;
  duree?: number | null;
};

export type NotificationsState = {
  toasts: ToastEntree[];
  notifier: (toast: NouveauToast) => void;
  retirer: (id: number) => void;
};

export const NotificationsContext = createContext<NotificationsState | null>(null);
