import { useEffect, useState } from 'react';
import { listeHistorique } from '../api/pilotage';
import type { HistoriqueEntree, Paginated } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { DateRelative } from '../components/DateRelative';
import { libelleStatut } from '../components/statuts';
import { LigneVide } from '../components/LigneVide';
import { Pagination } from '../components/Pagination';
import { useNotifications } from '../notifications/useNotifications';

const ENTITES = ['', 'club', 'activite', 'reservation', 'validation', 'document', 'prix', 'bureau', 'membre'];

export function Historique() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [entite, setEntite] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<HistoriqueEntree> | null>(null);
  const [echec, setEchec] = useState(false);
  const filtresActifs = entite !== '';

  const reinitialiser = () => {
    setEntite('');
    setPage(1);
  };

  useEffect(() => {
    listeHistorique(token, { entite, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, entite, page, notifier]);

  return (
    <section>
      <h2>Journal des décisions</h2>
      <div className="barre-outils">
        <label>
          Entité
          <select
            value={entite}
            onChange={(e) => {
              setEntite(e.target.value);
              setPage(1);
            }}
          >
            {ENTITES.map((s) => (
              <option key={s} value={s}>
                {s === '' ? 'Toutes' : libelleStatut(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <table className="liste">
        <thead>
          <tr>
            <th>Date</th>
            <th>Entité</th>
            <th>Action</th>
            <th>Détails</th>
            <th>Auteur</th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((h) => (
            <tr key={h.id}>
              <td>
                <DateRelative valeur={h.created_at} />
              </td>
              <td>
                {h.entite} #{h.entite_id}
              </td>
              <td>{h.action}</td>
              <td className="details">{h.details ? JSON.stringify(h.details) : ''}</td>
              <td>
                {h.user ? (
                  <span className="cellule-personne">
                    <Avatar prenom={h.user.prenom} nom={h.user.nom} email={h.user.email} petit />
                    <span>{`${h.user.prenom ?? ''} ${h.user.nom ?? ''} (${h.user.email})`.trim()}</span>
                  </span>
                ) : (
                  '—'
                )}
              </td>
            </tr>
          ))}
          {!liste && !echec && (
            <tr>
              <td colSpan={5}>
                <div className="squelette" aria-label="Chargement">
                  <i />
                  <i />
                  <i />
                </div>
              </td>
            </tr>
          )}
          {!liste && echec && <LigneVide colonnes={5} message="Chargement impossible." />}
          {liste && liste.data.length === 0 && (
            <LigneVide
              colonnes={5}
              message={filtresActifs ? 'Aucun résultat pour ces filtres.' : 'Aucun événement pour le moment.'}
              onReinitialiser={filtresActifs ? reinitialiser : undefined}
            />
          )}
        </tbody>
      </table>
      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} parPage={liste.meta.per_page} onPage={setPage} />
      )}
    </section>
  );
}
