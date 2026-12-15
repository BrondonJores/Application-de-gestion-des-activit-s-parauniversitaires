import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  listeNotifications,
  marquerNotificationLue,
  supprimerNotification,
  toutMarquerNotificationsLues,
} from '../api/notifications';
import { ApiError } from '../api/client';
import type { NotificationRecue, Paginated } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Confirmer } from '../components/Confirmer';
import { DateRelative } from '../components/DateRelative';
import { Icone } from '../components/Icone';
import { Pagination } from '../components/Pagination';
import { useNotifications } from '../notifications/useNotifications';

type Filtre = 'toutes' | 'non_lues';

function tonDe(type: string): string {
  if (type.endsWith('CONFIRMEE') || type.endsWith('VALIDEE')) {
    return 'succes';
  }
  if (type.endsWith('REFUSEE') || type.endsWith('REJETEE')) {
    return 'erreur';
  }
  return 'info';
}

function iconeDe(type: string): string {
  if (type.endsWith('CONFIRMEE') || type.endsWith('VALIDEE')) {
    return 'succes';
  }
  if (type.endsWith('REFUSEE') || type.endsWith('REJETEE')) {
    return 'alerte';
  }
  return 'info';
}

export function Notifications() {
  const { token } = useAuth();
  const { notifier, rafraichirCompteur } = useNotifications();
  const [filtre, setFiltre] = useState<Filtre>('toutes');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<NotificationRecue> | null>(null);
  const [suppression, setSuppression] = useState<NotificationRecue | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);

  const charger = async (p = page, f = filtre) => {
    try {
      setListe(await listeNotifications(token, { non_lues: f === 'non_lues' ? '1' : undefined, page: p }));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
    }
  };

  useEffect(() => {
    listeNotifications(token, { non_lues: filtre === 'non_lues' ? '1' : undefined, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement impossible.' }));
  }, [token, filtre, page, notifier]);

  const marquer = async (notification: NotificationRecue) => {
    try {
      await marquerNotificationLue(token, notification.id);
      rafraichirCompteur();
      await charger();
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    }
  };

  const toutMarquer = async () => {
    try {
      const { marquees } = await toutMarquerNotificationsLues(token);
      rafraichirCompteur();
      await charger();
      notifier({
        ton: 'succes',
        titre: marquees === 0 ? 'Rien à marquer, tout est lu.' : `${marquees} notification${marquees > 1 ? 's' : ''} marquée${marquees > 1 ? 's' : ''} comme lue${marquees > 1 ? 's' : ''}.`,
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    }
  };

  const supprimer = async (notification: NotificationRecue) => {
    setSuppressionCours(true);
    try {
      await supprimerNotification(token, notification.id);
      setSuppression(null);
      rafraichirCompteur();
      await charger();
      notifier({ ton: 'succes', titre: 'Notification supprimée.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
    } finally {
      setSuppressionCours(false);
    }
  };

  return (
    <section>
      <h2>Notifications</h2>
      <p className="sous-titre">Confirmations, refus et activités à valider.</p>
      <div className="barre-outils">
        <div className="segmente" role="group" aria-label="Affichage">
          <button type="button" aria-pressed={filtre === 'toutes'} className={filtre === 'toutes' ? 'actif' : undefined} onClick={() => { setFiltre('toutes'); setPage(1); }}>
            Toutes
          </button>
          <button type="button" aria-pressed={filtre === 'non_lues'} className={filtre === 'non_lues' ? 'actif' : undefined} onClick={() => { setFiltre('non_lues'); setPage(1); }}>
            Non lues
          </button>
        </div>
      </div>

      <div className="actions actions-entete">
        <button type="button" className="secondaire" onClick={toutMarquer}>
          Tout marquer comme lues
        </button>
      </div>

      {!liste ? (
        <div className="squelette" aria-label="Chargement">
          <i />
          <i />
          <i />
        </div>
      ) : liste.meta.total === 0 ? (
        <p className="vide">Aucune notification.</p>
      ) : (
        <table className="liste">
          <thead>
            <tr>
              <th>Notification</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(liste?.data ?? []).map((n) => (
              <tr key={n.id} className={n.lue ? undefined : 'non-lue'}>
                <td>
                  <span className={`cellule-personne t-${tonDe(n.type)}`}>
                    <span className="toast-icone" aria-hidden="true">
                      <Icone nom={iconeDe(n.type)} />
                    </span>
                    <span className="pile">
                      <span>{n.titre}</span>
                      {n.message && <small>{n.message}</small>}
                    </span>
                  </span>
                </td>
                <td>
                  <DateRelative valeur={n.created_at} />
                </td>
                <td className="actions">
                  {n.lien && <Link to={n.lien}>Ouvrir</Link>}
                  {!n.lue && (
                    <button type="button" className="secondaire" onClick={() => marquer(n)}>
                      Marquer lue
                    </button>
                  )}
                  <button type="button" className="secondaire" onClick={() => setSuppression(n)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} parPage={liste.meta.per_page} onPage={setPage} />
      )}

      {suppression && (
        <Confirmer
          titre="Supprimer cette notification ?"
          message={`« ${suppression.titre} » sera définitivement supprimée.`}
          confirmer="Supprimer"
          enCours={suppressionCours}
          onConfirmer={() => supprimer(suppression)}
          onFermer={() => setSuppression(null)}
        />
      )}
    </section>
  );
}
