import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { creerClub, listeClubs, supprimerClub } from '../api/clubs';
import { ApiError } from '../api/client';
import type { Club, Paginated } from '../api/types';
import { peutEcrireClubs } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { MonogrammeClub } from '../components/Avatar';
import { Erreur } from '../components/Erreur';
import { Pagination } from '../components/Pagination';

const STATUTS = ['', 'ACTIF', 'EN_SOMMEIL', 'DISSOUS'];

export function Clubs() {
  const { token, user } = useAuth();
  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Club> | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [nom, setNom] = useState('');
  const [sigle, setSigle] = useState('');
  const ecriture = peutEcrireClubs(user);

  useEffect(() => {
    listeClubs(token, { search, statut, page })
      .then((data) => {
        setListe(data);
        setErreur(null);
      })
      .catch((e: unknown) => setErreur(e instanceof Error ? e.message : 'Chargement impossible.'));
  }, [token, search, statut, page]);

  const creer = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await creerClub(token, { nom, sigle: sigle || undefined });
      setNom('');
      setSigle('');
      setPage(1);
      setListe(await listeClubs(token, { search, statut, page: 1 }));
      setErreur(null);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Création impossible.');
    }
  };

  const supprimer = async (club: Club) => {
    if (!window.confirm(`Supprimer « ${club.nom} » ?`)) {
      return;
    }
    try {
      await supprimerClub(token, club.id);
      setListe(await listeClubs(token, { search, statut, page }));
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Suppression impossible.');
    }
  };

  return (
    <section>
      <h2>Clubs</h2>
      <Erreur message={erreur} />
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
            placeholder="Nom ou sigle"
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

      {ecriture && (
        <details className="pliable">
          <summary>Créer un club</summary>
          <form onSubmit={creer} className="formulaire">
            <label>
              Nom *
              <input value={nom} onChange={(e) => setNom(e.target.value)} required maxLength={150} />
            </label>
            <label>
              Sigle
              <input value={sigle} onChange={(e) => setSigle(e.target.value)} maxLength={20} />
            </label>
            <button type="submit">Créer</button>
          </form>
        </details>
      )}

      <table className="liste">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Sigle</th>
            <th>Statut</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((club) => (
            <tr key={club.id}>
              <td>
                <span className="cellule-personne">
                  <MonogrammeClub sigle={club.sigle} nom={club.nom} />
                  <Link to={`/clubs/${club.id}`}>{club.nom}</Link>
                </span>
              </td>
              <td>{club.sigle}</td>
              <td>
                <span className={`badge st-${club.statut}`}>{club.statut}</span>
              </td>
              <td className="actions">
                {ecriture && (
                  <button type="button" className="secondaire" onClick={() => supprimer(club)}>
                    Supprimer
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
    </section>
  );
}
