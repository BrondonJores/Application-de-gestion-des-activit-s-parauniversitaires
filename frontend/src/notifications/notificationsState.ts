import { createContext } from 'react';

export type TonToast = 'succes' | 'erreur' | 'alerte' | 'info';

export type ActionToast = {
  etiquette: string;
  lien: string;
};

export type ToastEntree = {
  id: number;
  ton: TonToast;
  titre: string;
  message?: string;
  action?: ActionToast;
};

export type NouveauToast = {
  ton: TonToast;
  titre: string;
  message?: string;
  action?: ActionToast;
  duree?: number | null;
};

export type NotificationsState = {
  toasts: ToastEntree[];
  notifier: (toast: NouveauToast) => void;
  retirer: (id: number) => void;
  nonLues: number;
  rafraichirCompteur: () => void;
};

export const NotificationsContext = createContext<NotificationsState | null>(null);
