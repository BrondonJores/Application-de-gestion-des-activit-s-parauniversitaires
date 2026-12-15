import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { creerActivite, listeActivites } from '../api/activites';
import { ApiError } from '../api/client';
import type { Activite, Club, Paginated, Salle } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Modale } from '../components/Modale';
import { Pagination } from '../components/Pagination';
import { SelectClub } from '../components/SelectClub';
import { SelectSalle } from '../components/SelectSalle';
import { useNotifications } from '../notifications/useNotifications';

const STATUTS = ['', 'PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'REJETEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];

export function Activites() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [search, setSearch] = useState('');
  const [club, setClub] = useState<Club | null>(null);
  const [statut, setStatut] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Activite> | null>(null);

  const [clubCible, setClubCible] = useState<Club | null>(null);
  const [titre, setTitre] = useState('');
  const [type, setType] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [lieu, setLieu] = useState('');
  const [salle, setSalle] = useState<Salle | null>(null);
  const [proposition, setProposition] = useState(false);
  const [propositionCours, setPropositionCours] = useState(false);

  useEffect(() => {
    listeActivites(token, { search, club_id: club ? String(club.id) : undefined, statut, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement impossible.' }));
  }, [token, search, club, statut, page, notifier]);

  const proposer = async (event: FormEvent) => {
    event.preventDefault();
    if (!clubCible) {
      notifier({ ton: 'alerte', titre: 'Choisissez le club proposant.' });
      return;
    }
    setPropositionCours(true);
    try {
      const titrePropose = titre;
      await creerActivite(token, {
        club_id: clubCible.id,
        titre: titrePropose,
        type: type || undefined,
        date_debut: debut,
        date_fin: fin,
        lieu: lieu || undefined,
        salle_id: salle?.id ?? undefined,
      });
      setClubCible(null);
      setTitre('');
      setType('');
      setDebut('');
      setFin('');
      setLieu('');
      setSalle(null);
      setProposition(false);
      setPage(1);
      setListe(await listeActivites(token, { search, statut, page: 1 }));
      notifier({ ton: 'succes', titre: `Activité « ${titrePropose} » proposée.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Proposition impossible.' });
    } finally {
      setPropositionCours(false);
    }
  };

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
                {s === '' ? 'Tous' : s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="actions actions-entete">
        <button type="button" onClick={() => setProposition(true)}>
          Proposer une activité
        </button>
      </div>

      {proposition && (
        <Modale
          titre="Proposer une activité"
          onFermer={() => setProposition(false)}
          taille="large"
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setProposition(false)} disabled={propositionCours}>
                Annuler
              </button>
              <button type="submit" form="proposer-activite" disabled={propositionCours} aria-busy={propositionCours}>
                Proposer
              </button>
            </>
          }
        >
          <form id="proposer-activite" onSubmit={proposer} className="formulaire">
            <label>
              Club proposant *
              <SelectClub choix={clubCible} onChoisir={setClubCible} />
            </label>
            <label>
              Titre *
              <input value={titre} onChange={(e) => setTitre(e.target.value)} required maxLength={200} />
            </label>
            <label>
              Type
              <input value={type} onChange={(e) => setType(e.target.value)} maxLength={100} />
            </label>
            <label>
              Début *
              <input type="datetime-local" value={debut} onChange={(e) => setDebut(e.target.value)} required />
            </label>
            <label>
              Fin *
              <input type="datetime-local" value={fin} onChange={(e) => setFin(e.target.value)} required />
            </label>
            <label>
              Lieu
              <input value={lieu} onChange={(e) => setLieu(e.target.value)} maxLength={255} />
            </label>
            <label>
              Salle
              <SelectSalle choix={salle} onChoisir={setSalle} />
            </label>
          </form>
        </Modale>
      )}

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
              <td>{a.date_debut}</td>
              <td>
                <span className={`badge st-${a.statut}`}>{a.statut}</span>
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
