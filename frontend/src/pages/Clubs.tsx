import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { creerClub, listeClubs, supprimerClub } from '../api/clubs';
import { ApiError } from '../api/client';
import type { Club, Paginated } from '../api/types';
import { peutEcrireClubs } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { MonogrammeClub } from '../components/Avatar';
import { BadgeStatut } from '../components/BadgeStatut';
import { libelleStatut } from '../components/statuts';
import { Confirmer } from '../components/Confirmer';
import { Modale } from '../components/Modale';
import { LigneVide } from '../components/LigneVide';
import { Pagination } from '../components/Pagination';
import { useDebounce } from '../components/useDebounce';
import { useNotifications } from '../notifications/useNotifications';

const STATUTS = ['', 'ACTIF', 'EN_SOMMEIL', 'DISSOUS'];

export function Clubs() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [search, setSearch] = useState('');
  const recherche = useDebounce(search);
  const [statut, setStatut] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Club> | null>(null);
  const [echec, setEchec] = useState(false);
  const [nom, setNom] = useState('');
  const [sigle, setSigle] = useState('');
  const [creation, setCreation] = useState(false);
  const [creationCours, setCreationCours] = useState(false);
  const [suppression, setSuppression] = useState<Club | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);
  const ecriture = peutEcrireClubs(user);
  const filtresActifs = search !== '' || statut !== '';

  const reinitialiser = () => {
    setSearch('');
    setStatut('');
    setPage(1);
  };

  useEffect(() => {
    listeClubs(token, { search: recherche, statut, page })
      .then((data) => {
        setListe(data);
      })
      .catch((e: unknown) => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: e instanceof Error ? e.message : 'Chargement impossible.' });
      });
  }, [token, recherche, statut, page, notifier]);

  const creer = async (event: FormEvent) => {
    event.preventDefault();
    setCreationCours(true);
    try {
      const nomCree = nom;
      const cree = await creerClub(token, { nom: nomCree, sigle: sigle || undefined });
      setNom('');
      setSigle('');
      setCreation(false);
      setPage(1);
      setListe(await listeClubs(token, { search, statut, page: 1 }));
      notifier({
        ton: 'succes',
        titre: `Club « ${nomCree} » créé.`,
        action: { etiquette: 'Voir le club', lien: `/clubs/${cree.id}` },
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Création impossible.' });
    } finally {
      setCreationCours(false);
    }
  };

  const supprimer = async (club: Club) => {
    setSuppressionCours(true);
    try {
      await supprimerClub(token, club.id);
      setSuppression(null);
      setListe(await listeClubs(token, { search, statut, page }));
      notifier({ ton: 'succes', titre: `Club « ${club.nom} » supprimé.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
    } finally {
      setSuppressionCours(false);
    }
  };

  return (
    <section>
      <h2>Clubs</h2>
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
            title="Recherche (touche /)"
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

      {ecriture && (
        <div className="actions actions-entete">
          <button type="button" onClick={() => setCreation(true)}>
            Nouveau club
          </button>
        </div>
      )}

      {creation && (
        <Modale
          titre="Nouveau club"
          onFermer={() => setCreation(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setCreation(false)} disabled={creationCours}>
                Annuler
              </button>
              <button type="submit" form="creer-club" disabled={creationCours} aria-busy={creationCours}>
                Créer
              </button>
            </>
          }
        >
          <form id="creer-club" onSubmit={creer} className="formulaire">
            <label>
              Nom *
              <input value={nom} onChange={(e) => setNom(e.target.value)} required maxLength={150} />
            </label>
            <label>
              Sigle
              <input value={sigle} onChange={(e) => setSigle(e.target.value)} maxLength={20} />
            </label>
          </form>
        </Modale>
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
                <BadgeStatut code={club.statut} />
              </td>
              <td className="actions">
                {ecriture && (
                  <button type="button" className="secondaire" onClick={() => setSuppression(club)}>
                    Supprimer
                  </button>
                )}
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
              message={filtresActifs ? 'Aucun résultat pour ces filtres.' : 'Aucun club pour le moment.'}
              onReinitialiser={filtresActifs ? reinitialiser : undefined}
            />
          )}
        </tbody>
      </table>

      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} parPage={liste.meta.per_page} onPage={setPage} />
      )}

      {suppression && (
        <Confirmer
          titre="Supprimer le club ?"
          message={`« ${suppression.nom} » sera définitivement supprimé. Cette action est irréversible.`}
          confirmer="Supprimer"
          danger
          enCours={suppressionCours}
          onConfirmer={() => supprimer(suppression)}
          onFermer={() => setSuppression(null)}
        />
      )}
    </section>
  );
}
