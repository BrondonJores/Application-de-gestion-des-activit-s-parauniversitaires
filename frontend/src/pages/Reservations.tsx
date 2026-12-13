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
import { Erreur } from '../components/Erreur';
import { Pagination } from '../components/Pagination';
import { SelectActivite } from '../components/SelectActivite';
import { SelectSalle } from '../components/SelectSalle';

const STATUTS = ['', 'DEMANDEE', 'CONFIRMEE', 'REFUSEE', 'ANNULEE'];

export function Reservations() {
  const { token, user } = useAuth();
  const [salleFiltre, setSalleFiltre] = useState<Salle | null>(null);
  const [statut, setStatut] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Reservation> | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const [salle, setSalle] = useState<Salle | null>(null);
  const [activite, setActivite] = useState<Activite | null>(null);
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');

  const [motifs, setMotifs] = useState<Record<number, string>>({});
  const [edition, setEdition] = useState<Reservation | null>(null);
  const [editDebut, setEditDebut] = useState('');
  const [editFin, setEditFin] = useState('');

  const gestion = peutGererSalles(user);

  const charger = async (p = page) => {
    try {
      setListe(
        await listeReservations(token, {
          salle_id: salleFiltre?.id,
          statut,
          page: p,
        }),
      );
      setErreur(null);
    } catch {
      setErreur('Chargement impossible.');
    }
  };

  useEffect(() => {
    listeReservations(token, { salle_id: salleFiltre?.id, statut, page })
      .then((data) => {
        setListe(data);
        setErreur(null);
      })
      .catch(() => setErreur('Chargement impossible.'));
  }, [token, salleFiltre, statut, page]);

  const demander = async (event: FormEvent) => {
    event.preventDefault();
    if (!salle) {
      setErreur('Choisissez une salle.');
      return;
    }
    try {
      await creerReservation(token, {
        salle_id: salle.id,
        activite_id: activite?.id ?? undefined,
        date_debut: debut,
        date_fin: fin,
      });
      setSalle(null);
      setActivite(null);
      setDebut('');
      setFin('');
      setPage(1);
      await charger(1);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Demande impossible.');
    }
  };

  const agir = async (action: () => Promise<unknown>) => {
    try {
      await action();
      setEdition(null);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Action impossible.');
    }
  };

  const enregistrer = (event: FormEvent) => {
    event.preventDefault();
    if (!edition) {
      return;
    }
    agir(() => modifierReservation(token, edition.id, { date_debut: editDebut, date_fin: editFin }));
  };

  const mienne = (r: Reservation) => r.demandeur.id === user?.id;

  return (
    <section>
      <h2>Réservations</h2>
      <Erreur message={erreur} />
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
                {s === '' ? 'Tous' : s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <details className="pliable">
        <summary>Demander une salle</summary>
        <form onSubmit={demander} className="formulaire">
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
          <button type="submit">Demander</button>
        </form>
      </details>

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
              <td>{r.salle.nom}</td>
              <td>
                {r.date_debut} → {r.date_fin}
              </td>
              <td>
                <span className={`badge st-${r.statut}`}>{r.statut}</span>
                {r.motif_refus && <div className="sous-titre">{r.motif_refus}</div>}
              </td>
              <td>
                {r.demandeur.prenom} {r.demandeur.nom}
              </td>
              <td>{r.activite && <Link to={`/activites/${r.activite.id}`}>{r.activite.titre}</Link>}</td>
              <td className="actions">
                {gestion && r.statut === 'DEMANDEE' && (
                  <>
                    <button type="button" onClick={() => agir(() => confirmerReservation(token, r.id))}>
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
                  <button type="button" className="secondaire" onClick={() => agir(() => annulerReservation(token, r.id))}>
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
        </tbody>
      </table>

      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} onPage={setPage} />
      )}

      {edition && edition.statut === 'DEMANDEE' && (
        <form onSubmit={enregistrer} className="formulaire panneau">
          <h4>Déplacer la demande #{edition.id}</h4>
          <label>
            Début
            <input type="datetime-local" value={editDebut} onChange={(e) => setEditDebut(e.target.value)} />
          </label>
          <label>
            Fin
            <input type="datetime-local" value={editFin} onChange={(e) => setEditFin(e.target.value)} />
          </label>
          <div className="actions">
            <button type="submit">Enregistrer</button>
            <button type="button" className="secondaire" onClick={() => setEdition(null)}>
              Fermer
            </button>
          </div>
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
              <button
                type="button"
                className="secondaire"
                onClick={() => {
                  const motif = motifs[edition.id] ?? '';
                  if (motif.trim() === '') {
                    setErreur('Le motif du refus est exigé.');
                    return;
                  }
                  agir(() => refuserReservation(token, edition.id, motif));
                }}
              >
                Refuser
              </button>
            </>
          )}
        </form>
      )}
    </section>
  );
}
