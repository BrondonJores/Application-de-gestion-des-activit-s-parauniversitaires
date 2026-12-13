import { useEffect, useState } from 'react';
import { listeHistorique } from '../api/pilotage';
import type { HistoriqueEntree, Paginated } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { Erreur } from '../components/Erreur';
import { Pagination } from '../components/Pagination';

const ENTITES = ['', 'club', 'activite', 'reservation', 'validation', 'document', 'prix', 'bureau', 'membre'];

export function Historique() {
  const { token } = useAuth();
  const [entite, setEntite] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<HistoriqueEntree> | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    listeHistorique(token, { entite, page })
      .then((data) => {
        setListe(data);
        setErreur(null);
      })
      .catch(() => setErreur('Chargement impossible.'));
  }, [token, entite, page]);

  return (
    <section>
      <h2>Journal des décisions</h2>
      <Erreur message={erreur} />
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
                {s === '' ? 'Toutes' : s}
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
              <td>{h.created_at}</td>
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
        </tbody>
      </table>
      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} onPage={setPage} />
      )}
    </section>
  );
}
