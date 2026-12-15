import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  annulerReservation,
  confirmerReservation,
  detailReservation,
  modifierReservation,
  refuserReservation,
} from '../api/reservations';
import { ApiError } from '../api/client';
import type { Reservation } from '../api/types';
import { peutGererSalles } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Avatar, MonogrammeClub } from '../components/Avatar';
import { teinteDepuis } from '../components/teinte';
import { Modale } from '../components/Modale';
import { libelleStatut } from '../components/statuts';
import { formaterDate } from '../components/dates';
import { useNotifications } from '../notifications/useNotifications';

export function ReservationDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [introuvable, setIntrouvable] = useState(false);

  const [edition, setEdition] = useState(false);
  const [editDebut, setEditDebut] = useState('');
  const [editFin, setEditFin] = useState('');
  const [refus, setRefus] = useState(false);
  const [motif, setMotif] = useState('');

  const gestion = peutGererSalles(user);
  const reservationId = Number(id);

  useEffect(() => {
    detailReservation(token, reservationId)
      .then(setReservation)
      .catch(() => {
        setIntrouvable(true);
        notifier({ ton: 'erreur', titre: 'Réservation introuvable.' });
      });
  }, [token, reservationId, notifier]);

  if (!reservation) {
    return (
      <section>
        {introuvable ? (
          <p className="vide">Réservation introuvable.</p>
        ) : (
          <div className="squelette" aria-label="Chargement">
            <i />
            <i />
            <i />
          </div>
        )}
      </section>
    );
  }

  const mienne = reservation.demandeur.id === user?.id;
  const demandee = reservation.statut === 'DEMANDEE';
  const annulable = demandee || reservation.statut === 'CONFIRMEE';
  const modifiable = (gestion || mienne) && demandee;

  const agir = async (action: () => Promise<Reservation>, succes: string) => {
    try {
      setReservation(await action());
      notifier({ ton: 'succes', titre: succes });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    }
  };

  const enregistrer = (event: FormEvent) => {
    event.preventDefault();
    setEdition(false);
    agir(
      () => modifierReservation(token, reservation.id, { date_debut: editDebut, date_fin: editFin }),
      `Demande #${reservation.id} déplacée.`,
    );
  };

  const refuser = (event: FormEvent) => {
    event.preventDefault();
    if (motif.trim() === '') {
      notifier({ ton: 'alerte', titre: 'Le motif du refus est exigé.' });
      return;
    }
    setRefus(false);
    setMotif('');
    agir(() => refuserReservation(token, reservation.id, motif), `Demande #${reservation.id} refusée.`);
  };

  const ouvrirEdition = () => {
    setEditDebut((reservation.date_debut ?? '').replace(' ', 'T'));
    setEditFin((reservation.date_fin ?? '').replace(' ', 'T'));
    setEdition(true);
  };

  return (
    <>
      <section>
        <nav aria-label="Fil d'Ariane">
          <ol className="fil-ariane">
            <li>
              <Link to="/">Accueil</Link>
            </li>
            <li>
              <Link to="/reservations">Réservations</Link>
            </li>
            <li aria-current="page">Demande #{reservation.id}</li>
          </ol>
        </nav>
        <div className="couverture-club" style={{ '--teinte': teinteDepuis(reservation.salle.nom) } as CSSProperties}>
          <MonogrammeClub nom={reservation.salle.nom} />
          <div>
            <h2>
              {reservation.salle.nom} <span className={`badge st-${reservation.statut}`}>{libelleStatut(reservation.statut)}</span>
            </h2>
            <p>
              {formaterDate(reservation.date_debut)} → {formaterDate(reservation.date_fin)}
            </p>
          </div>
        </div>
        {(gestion || mienne) && (demandee || annulable || modifiable) && (
          <div className="actions actions-entete">
            {gestion && demandee && (
              <>
                <button
                  type="button"
                  onClick={() => agir(() => confirmerReservation(token, reservation.id), `Réservation #${reservation.id} confirmée.`)}
                >
                  Confirmer
                </button>
                <button type="button" className="secondaire" onClick={() => setRefus(true)}>
                  Refuser…
                </button>
              </>
            )}
            {annulable && (
              <button
                type="button"
                className="secondaire"
                onClick={() => agir(() => annulerReservation(token, reservation.id), `Réservation #${reservation.id} annulée.`)}
              >
                Annuler
              </button>
            )}
            {modifiable && (
              <button type="button" className="secondaire" onClick={ouvrirEdition}>
                Modifier
              </button>
            )}
          </div>
        )}

        {edition && (
          <Modale
            titre={`Déplacer la demande #${reservation.id}`}
            onFermer={() => setEdition(false)}
            actions={
              <>
                <button type="button" className="secondaire" onClick={() => setEdition(false)}>
                  Fermer
                </button>
                <button type="submit" form="deplacer-demande-detail">
                  Enregistrer
                </button>
              </>
            }
          >
            <form id="deplacer-demande-detail" onSubmit={enregistrer} className="formulaire">
              <label>
                Début
                <input type="datetime-local" value={editDebut} onChange={(e) => setEditDebut(e.target.value)} />
              </label>
              <label>
                Fin
                <input type="datetime-local" value={editFin} onChange={(e) => setEditFin(e.target.value)} />
              </label>
            </form>
          </Modale>
        )}

        {refus && (
          <Modale
            titre={`Refuser la demande #${reservation.id}`}
            onFermer={() => setRefus(false)}
            actions={
              <>
                <button type="button" className="secondaire" onClick={() => setRefus(false)}>
                  Annuler
                </button>
                <button type="submit" form="refuser-demande-detail">
                  Refuser
                </button>
              </>
            }
          >
            <form id="refuser-demande-detail" onSubmit={refuser} className="formulaire">
              <label>
                Motif du refus *
                <input value={motif} onChange={(e) => setMotif(e.target.value)} required maxLength={255} />
              </label>
            </form>
          </Modale>
        )}
      </section>

      <section className="carte" aria-label="Détails de la demande">
        <h3>Détails</h3>
        <div className="ligne-reglage">
          <span>Salle</span>
          <Link to={`/salles/${reservation.salle.id}`}>{reservation.salle.nom}</Link>
        </div>
        <div className="ligne-reglage">
          <span>Créneau</span>
          <strong>
            {formaterDate(reservation.date_debut)} → {formaterDate(reservation.date_fin)}
          </strong>
        </div>
        <div className="ligne-reglage">
          <span>Demandeur</span>
          <span className="cellule-personne">
            <Avatar prenom={reservation.demandeur.prenom} nom={reservation.demandeur.nom} petit />
            <span>
              {reservation.demandeur.prenom} {reservation.demandeur.nom}
            </span>
          </span>
        </div>
        <div className="ligne-reglage">
          <span>Activité</span>
          {reservation.activite ? (
            <Link to={`/activites/${reservation.activite.id}`}>{reservation.activite.titre}</Link>
          ) : (
            <strong>—</strong>
          )}
        </div>
        <div className="ligne-reglage">
          <span>Statut</span>
          <span className={`badge st-${reservation.statut}`}>{libelleStatut(reservation.statut)}</span>
        </div>
        {reservation.motif_refus && (
          <div className="ligne-reglage">
            <span>Motif du refus</span>
            <strong>{reservation.motif_refus}</strong>
          </div>
        )}
      </section>
    </>
  );
}
