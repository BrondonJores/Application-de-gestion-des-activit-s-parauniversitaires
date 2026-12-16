import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  annulerReservation,
  confirmerReservation,
  creerReservation,
  listeReservations,
  modifierReservation,
  refuserReservation,
} from '../api/reservations';
import { ApiError } from '../api/client';
import type { Activite, Paginated, Reservation, Salle } from '../api/types';
import { peutGererSalles } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Modale } from '../components/Modale';
import { LigneVide } from '../components/LigneVide';
import { Pagination } from '../components/Pagination';
import { SelectActivite } from '../components/SelectActivite';
import { SelectSalle } from '../components/SelectSalle';
import { BadgeStatut } from '../components/BadgeStatut';
import { libelleStatut } from '../components/statuts';
import { formaterDate } from '../components/dates';
import { useNotifications } from '../notifications/useNotifications';

const STATUTS = ['', 'DEMANDEE', 'CONFIRMEE', 'REFUSEE', 'ANNULEE'];

export function Reservations() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [salleFiltre, setSalleFiltre] = useState<Salle | null>(null);
  const [statut, setStatut] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Reservation> | null>(null);
  const [echec, setEchec] = useState(false);

  const [salle, setSalle] = useState<Salle | null>(null);
  const [activite, setActivite] = useState<Activite | null>(null);
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [demande, setDemande] = useState(false);
  const [demandeCours, setDemandeCours] = useState(false);

  const [motifs, setMotifs] = useState<Record<number, string>>({});
  const [edition, setEdition] = useState<Reservation | null>(null);
  const [editDebut, setEditDebut] = useState('');
  const [editFin, setEditFin] = useState('');

  const gestion = peutGererSalles(user);
  const filtresActifs = salleFiltre !== null || statut !== '';

  const reinitialiser = () => {
    setSalleFiltre(null);
    setStatut('');
    setPage(1);
  };

  const charger = async (p = page) => {
    try {
      setListe(
        await listeReservations(token, {
          salle_id: salleFiltre?.id,
          statut,
          page: p,
        }),
      );
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
    }
  };

  useEffect(() => {
    listeReservations(token, { salle_id: salleFiltre?.id, statut, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, salleFiltre, statut, page, notifier]);

  const demander = async (event: FormEvent) => {
    event.preventDefault();
    if (!salle) {
      notifier({ ton: 'alerte', titre: 'Choisissez une salle.' });
      return;
    }
    setDemandeCours(true);
    try {
      const salleNom = salle.nom;
      const creee = await creerReservation(token, {
        salle_id: salle.id,
        activite_id: activite?.id ?? undefined,
        date_debut: debut,
        date_fin: fin,
      });
      setSalle(null);
      setActivite(null);
      setDebut('');
      setFin('');
      setDemande(false);
      setPage(1);
      await charger(1);
      notifier({
        ton: 'succes',
        titre: `Demande envoyée pour « ${salleNom} ».`,
        action: { etiquette: 'Voir la demande', lien: `/reservations/${creee.id}` },
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Demande impossible.' });
    } finally {
      setDemandeCours(false);
    }
  };

  const agir = async (action: () => Promise<unknown>, succes: string) => {
    try {
      await action();
      setEdition(null);
      await charger();
      notifier({ ton: 'succes', titre: succes });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    }
  };

  const enregistrer = (event: FormEvent) => {
    event.preventDefault();
    if (!edition) {
      return;
    }
    if (editFin < editDebut) {
      notifier({ ton: 'alerte', titre: 'La fin doit suivre le début.' });
      return;
    }
    agir(
      () => modifierReservation(token, edition.id, { date_debut: editDebut, date_fin: editFin }),
      `Demande #${edition.id} déplacée.`,
    );
  };

  const refuser = (reservation: Reservation) => {
    const motif = motifs[reservation.id] ?? '';
    if (motif.trim() === '') {
      notifier({ ton: 'alerte', titre: 'Le motif du refus est exigé.' });
      return;
    }
    agir(() => refuserReservation(token, reservation.id, motif), `Demande #${reservation.id} refusée.`);
  };

  const mienne = (r: Reservation) => r.demandeur.id === user?.id;

  return (
    <section>
      <h2>Réservations</h2>
      <div className="barre-outils">
        <label>
          Salle
          <SelectSalle
            choix={salleFiltre}
            onChoisir={(s) => {
              setSalleFiltre(s);
              setPage(1);
            }}
          />
        </label>
        <label>
          Statut
          <select
            value={statut}
            onChange={(e) => {
              setStatut(e.target.value);
              setPage(1);
            }}
          >
            {STATUTS.map((s) => (
              <option key={s} value={s}>
                {s === '' ? 'Tous' : libelleStatut(s)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="actions actions-entete">
        <button type="button" onClick={() => setDemande(true)}>
          Demander une salle
        </button>
      </div>

      {demande && (
        <Modale
          titre="Demander une salle"
          onFermer={() => setDemande(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setDemande(false)} disabled={demandeCours}>
                Annuler
              </button>
              <button type="submit" form="demander-salle" disabled={demandeCours} aria-busy={demandeCours}>
                Demander
              </button>
            </>
          }
        >
          <form id="demander-salle" onSubmit={demander} className="formulaire">
            <label>
              Salle *
              <SelectSalle choix={salle} onChoisir={setSalle} />
            </label>
            <label>
              Activité liée
              <SelectActivite choix={activite} onChoisir={setActivite} />
            </label>
            <label>
              Début *
              <input type="datetime-local" value={debut} onChange={(e) => setDebut(e.target.value)} required />
            </label>
            <label>
              Fin *
              <input type="datetime-local" value={fin} onChange={(e) => setFin(e.target.value)} required />
            </label>
          </form>
        </Modale>
      )}

      <table className="liste">
        <thead>
          <tr>
            <th>Salle</th>
            <th>Créneau</th>
            <th>Statut</th>
            <th>Demandeur</th>
            <th>Activité</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((r) => (
            <tr key={r.id}>
              <td>
                <Link to={`/salles/${r.salle.id}`}>{r.salle.nom}</Link>
              </td>
              <td>
                {formaterDate(r.date_debut)} - {formaterDate(r.date_fin)}
              </td>
              <td>
                <BadgeStatut code={r.statut} />
                {r.motif_refus && <div className="sous-titre">{r.motif_refus}</div>}
              </td>
              <td>
                {r.demandeur.prenom} {r.demandeur.nom}
              </td>
              <td>{r.activite && <Link to={`/activites/${r.activite.id}`}>{r.activite.titre}</Link>}</td>
              <td className="actions">
                <Link to={`/reservations/${r.id}`}>Détail</Link>
                {gestion && r.statut === 'DEMANDEE' && (
                  <>
                    <button
                      type="button"
                      onClick={() => agir(() => confirmerReservation(token, r.id), `Réservation #${r.id} confirmée.`)}
                    >
                      Confirmer
                    </button>
                    <button
                      type="button"
                      className="secondaire"
                      onClick={() => setEdition(edition?.id === r.id ? null : r)}
                    >
                      Refuser…
                    </button>
                  </>
                )}
                {(gestion || mienne(r)) && (r.statut === 'DEMANDEE' || r.statut === 'CONFIRMEE') && (
                  <button
                    type="button"
                    className="secondaire"
                    onClick={() => agir(() => annulerReservation(token, r.id), `Réservation #${r.id} annulée.`)}
                  >
                    Annuler
                  </button>
                )}
                {(gestion || mienne(r)) && r.statut === 'DEMANDEE' && (
                  <button
                    type="button"
                    className="secondaire"
                    onClick={() => {
                      setEdition(r);
                      setEditDebut((r.date_debut ?? '').replace(' ', 'T'));
                      setEditFin((r.date_fin ?? '').replace(' ', 'T'));
                    }}
                  >
                    Modifier
                  </button>
                )}
              </td>
            </tr>
          ))}
          {!liste && !echec && (
            <tr>
              <td colSpan={6}>
                <div className="squelette" aria-label="Chargement">
                  <i />
                  <i />
                  <i />
                </div>
              </td>
            </tr>
          )}
          {!liste && echec && <LigneVide colonnes={6} message="Chargement impossible." />}
          {liste && liste.data.length === 0 && (
            <LigneVide
              colonnes={6}
              message={filtresActifs ? 'Aucun résultat pour ces filtres.' : 'Aucune réservation pour le moment.'}
              onReinitialiser={filtresActifs ? reinitialiser : undefined}
            />
          )}
        </tbody>
      </table>

      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} parPage={liste.meta.per_page} onPage={setPage} />
      )}

      {edition && edition.statut === 'DEMANDEE' && (
        <Modale
          titre={`Déplacer la demande #${edition.id}`}
          onFermer={() => setEdition(null)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setEdition(null)}>
                Fermer
              </button>
              <button type="submit" form="deplacer-demande">
                Enregistrer
              </button>
            </>
          }
        >
          <form id="deplacer-demande" onSubmit={enregistrer} className="formulaire">
            <label>
              Début
              <input type="datetime-local" value={editDebut} onChange={(e) => setEditDebut(e.target.value)} />
            </label>
            <label>
              Fin
              <input type="datetime-local" value={editFin} onChange={(e) => setEditFin(e.target.value)} />
            </label>
          </form>
          {gestion && (
            <>
              <h4>Ou refuser avec motif</h4>
              <label>
                Motif du refus
                <input
                  value={motifs[edition.id] ?? ''}
                  onChange={(e) => setMotifs((m) => ({ ...m, [edition.id]: e.target.value }))}
                />
              </label>
              <button type="button" className="secondaire" onClick={() => refuser(edition)}>
                Refuser
              </button>
            </>
          )}
        </Modale>
      )}
    </section>
  );
}
