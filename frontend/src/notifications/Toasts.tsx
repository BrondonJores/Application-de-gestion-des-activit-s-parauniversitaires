import { Link } from 'react-router-dom';
import { Icone } from '../components/Icone';
import type { TonToast } from './notificationsState';
import { useNotifications } from './useNotifications';

const ICONE_PAR_TON: Record<TonToast, string> = {
  succes: 'succes',
  erreur: 'alerte',
  alerte: 'alerte',
  info: 'info',
};

export function Toasts() {
  const { toasts, retirer } = useNotifications();
  if (toasts.length === 0) {
    return null;
  }
  return (
    <div className="toasts" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast t-${toast.ton}`} role={toast.ton === 'erreur' ? 'alert' : 'status'}>
          <span className="toast-icone" aria-hidden="true">
            <Icone nom={ICONE_PAR_TON[toast.ton]} />
          </span>
          <div className="toast-texte">
            <strong>{toast.titre}</strong>
            {toast.message && <p>{toast.message}</p>}
            {toast.action && (
              <Link to={toast.action.lien} className="toast-action" onClick={() => retirer(toast.id)}>
                {toast.action.etiquette} →
              </Link>
            )}
          </div>
          <button type="button" className="toast-fermer" onClick={() => retirer(toast.id)} aria-label="Fermer la notification">
            <Icone nom="fermer" />
          </button>
        </div>
      ))}
    </div>
  );
}
