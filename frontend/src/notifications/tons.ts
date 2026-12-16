import type { TonToast } from './notificationsState';

export function tonNotification(type: string): TonToast {
  if (type.endsWith('CONFIRMEE') || type.endsWith('VALIDEE')) {
    return 'succes';
  }
  if (type.endsWith('REFUSEE') || type.endsWith('REJETEE')) {
    return 'erreur';
  }
  return 'info';
}

export function iconeNotification(type: string): string {
  if (type.endsWith('CONFIRMEE') || type.endsWith('VALIDEE')) {
    return 'succes';
  }
  if (type.endsWith('REFUSEE') || type.endsWith('REJETEE')) {
    return 'alerte';
  }
  return 'info';
}
