import { useContext } from 'react';
import { NotificationsContext } from './notificationsState';
import type { NotificationsState } from './notificationsState';

export function useNotifications(): NotificationsState {
  const notifications = useContext(NotificationsContext);
  if (!notifications) {
    throw new Error('useNotifications hors NotificationsProvider');
  }
  return notifications;
}
