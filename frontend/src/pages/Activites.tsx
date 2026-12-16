import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listeActivites } from '../api/activites';
import type { Activite, Club, Paginated } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { LigneVide } from '../components/LigneVide';
import { Pagination } from '../components/Pagination';
import { useDebounce } from '../components/useDebounce';
import { SelectClub } from '../components/SelectClub';
import { BadgeStatut } from '../components/BadgeStatut';
import { libelleStatut } from '../components/statuts';
import { formaterDate } from '../components/dates';
import { useNotifications } from '../notifications/useNotifications';

const STATUTS = ['', 'PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'REJETEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];

export function Activites() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const recherche = useDebounce(search);
  const [club, setClub] = useState<Club | null>(null);
  const [statut, setStatut] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Activite> | null>(null);
  const [echec, setEchec] = useState(false);
  const filtresActifs = search !== '' || club !== null || statut !== '';

  const reinitialiser = () => {
    setSearch('');
    setClub(null);
    setStatut('');
    setPage(1);
  };

  useEffect(() => {
    listeActivites(token, { search: recherche, club_id: club ? String(club.id) : undefined, statut, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, recherche, club, statut, page, notifier]);

  return (
    <section>
      <h2>Activités</h2>
      <div className="barre-outils">
        <label>
          Recherche
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Titre ou type"
            title="Recherche (touche /)"
          />
        </label>
        <label>
          Club
          <SelectClub choix={club} onChoisir={(c) => {
            setClub(c);
            setPage(1);
          }} />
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
        <button type="button" onClick={() => navigate('/activites/nouvelle')}>
          Proposer une activité
        </button>
      </div>

      <table className="liste">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Club</th>
            <th>Début</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((a) => (
            <tr key={a.id}>
              <td>
                <Link to={`/activites/${a.id}`}>{a.titre}</Link>
              </td>
              <td>{a.club.nom}</td>
              <td>{formaterDate(a.date_debut)}</td>
              <td>
                <BadgeStatut code={a.statut} />
              </td>
            </tr>
          ))}
          {!liste && !echec && (
            <tr>
              <td colSpan={4}>
                <div className="squelette" aria-label="Chargement">
                  <i />
                  <i />
                  <i />
                </div>
              </td>
            </tr>
          )}
          {!liste && echec && <LigneVide colonnes={4} message="Chargement impossible." />}
          {liste && liste.data.length === 0 && (
            <LigneVide
              colonnes={4}
              message={filtresActifs ? 'Aucun résultat pour ces filtres.' : 'Aucune activité pour le moment.'}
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
