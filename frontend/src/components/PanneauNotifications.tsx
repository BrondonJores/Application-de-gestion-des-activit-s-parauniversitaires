import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../api/client';
import {
  listeNotifications,
  marquerNotificationLue,
  toutMarquerNotificationsLues,
} from '../api/notifications';
import type { NotificationRecue } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { DateRelative } from '../components/DateRelative';
import { Icone } from '../components/Icone';
import { iconeNotification, tonNotification } from '../notifications/tons';
import { useNotifications } from '../notifications/useNotifications';

const MAX_PANNEAU = 8;

export function PanneauNotifications({ onFermer }: { onFermer: (rendreFocus: boolean) => void }) {
  const { token } = useAuth();
  const { notifier, rafraichirCompteur } = useNotifications();
  const [items, setItems] = useState<NotificationRecue[] | null>(null);
  const [echec, setEchec] = useState(false);
  const [marquage, setMarquage] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let actif = true;
    listeNotifications(token, { page: 1 })
      .then((page) => {
        if (actif) {
          setItems(page.data.slice(0, MAX_PANNEAU));
        }
      })
      .catch(() => {
        if (actif) {
          setEchec(true);
        }
      });
    return () => {
      actif = false;
    };
  }, [token]);

  const pret = items !== null;

  useEffect(() => {
    if (pret) {
      ref.current?.querySelector<HTMLElement>('[data-item]')?.focus();
    }
  }, [pret]);

  const lire = async (notification: NotificationRecue) => {
    onFermer(false);
    if (notification.lue) {
      return;
    }
    try {
      await marquerNotificationLue(token, notification.id);
      rafraichirCompteur();
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    }
  };

  const toutMarquer = async () => {
    setMarquage(true);
    try {
      await toutMarquerNotificationsLues(token);
      rafraichirCompteur();
      setItems((actuels) => (actuels ?? []).map((n) => ({ ...n, lue: true })));
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    } finally {
      setMarquage(false);
    }
  };

  return (
    <div ref={ref} id="panneau-notifications" role="menu" aria-label="Notifications récentes" className="panneau-notifications">
      <div className="panneau-entete">
        <strong>Notifications</strong>
        <button type="button" className="lien" onClick={toutMarquer} disabled={marquage}>
          Tout marquer
        </button>
      </div>
      {!items && !echec && (
        <div className="squelette panneau-chargement" aria-label="Chargement">
          <i />
          <i />
          <i />
        </div>
      )}
      {echec && <p className="vide">Chargement impossible.</p>}
      {items && items.length === 0 && <p className="vide">Aucune notification.</p>}
      {items && items.length > 0 && (
        <div className="panneau-liste">
          {items.map((n) => (
            <Link
              key={n.id}
              data-item
              role="menuitem"
              to={n.lien || '/notifications'}
              className={`notif-ligne t-${tonNotification(n.type)}${n.lue ? '' : ' non-lue'}`}
              onClick={() => lire(n)}
            >
              <span className="toast-icone" aria-hidden="true">
                <Icone nom={iconeNotification(n.type)} />
              </span>
              <span className="notif-texte">
                <span className="notif-titre">{n.titre}</span>
                <span className="notif-date">
                  <DateRelative valeur={n.created_at} />
                </span>
              </span>
              {!n.lue && <span className="point-non-lu" aria-hidden="true" />}
            </Link>
          ))}
        </div>
      )}
      <Link to="/notifications" className="panneau-pied" onClick={() => onFermer(false)}>
        Tout voir
      </Link>
    </div>
  );
}
