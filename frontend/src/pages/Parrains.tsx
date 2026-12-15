import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { creerParrain, listeParrains, supprimerParrain } from '../api/clubs';
import { ApiError } from '../api/client';
import type { Paginated, Parrain } from '../api/types';
import { peutEcrireClubs } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { Confirmer } from '../components/Confirmer';
import { Modale } from '../components/Modale';
import { LigneVide } from '../components/LigneVide';
import { Pagination } from '../components/Pagination';
import { useDebounce } from '../components/useDebounce';
import { libelleStatut } from '../components/statuts';
import { useNotifications } from '../notifications/useNotifications';

const TYPES = ['PARRAIN', 'MARRAINE', 'EXTERNE'];

export function Parrains() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [search, setSearch] = useState('');
  const recherche = useDebounce(search);
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Parrain> | null>(null);
  const [echec, setEchec] = useState(false);
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [type, setType] = useState('PARRAIN');
  const [creation, setCreation] = useState(false);
  const [creationCours, setCreationCours] = useState(false);
  const [suppression, setSuppression] = useState<Parrain | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);
  const ecriture = peutEcrireClubs(user);
  const filtresActifs = search !== '';

  const reinitialiser = () => {
    setSearch('');
    setPage(1);
  };

  const charger = async (p = page) => {
    try {
      setListe(await listeParrains(token, { search, page: p }));
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof Error ? e.message : 'Chargement impossible.' });
    }
  };

  useEffect(() => {
    listeParrains(token, { search: recherche, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, recherche, page, notifier]);

  const creer = async (event: FormEvent) => {
    event.preventDefault();
    setCreationCours(true);
    try {
      const nomCree = nom;
      const prenomCree = prenom;
      const typeCree = type;
      const cree = await creerParrain(token, { nom: nomCree, prenom: prenomCree, type: typeCree });
      setNom('');
      setPrenom('');
      setCreation(false);
      setPage(1);
      await charger(1);
      const etiquette =
        typeCree === 'MARRAINE'
          ? `Marraine « ${prenomCree} ${nomCree} » ajoutée.`
          : typeCree === 'PARRAIN'
            ? `Parrain « ${prenomCree} ${nomCree} » ajouté.`
            : `Contact « ${prenomCree} ${nomCree} » ajouté.`;
      notifier({
        ton: 'succes',
        titre: etiquette,
        action: { etiquette: 'Voir la fiche', lien: `/parrains/${cree.id}` },
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Création impossible.' });
    } finally {
      setCreationCours(false);
    }
  };

  const supprimer = async (parrain: Parrain) => {
    setSuppressionCours(true);
    try {
      await supprimerParrain(token, parrain.id);
      setSuppression(null);
      await charger();
      notifier({ ton: 'succes', titre: `Fiche de « ${parrain.prenom} ${parrain.nom} » supprimée.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
    } finally {
      setSuppressionCours(false);
    }
  };

  return (
    <section>
      <h2>Marraines et parrains</h2>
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
            placeholder="Nom ou prénom"
            title="Recherche (touche /)"
          />
        </label>
      </div>

      {ecriture && (
        <div className="actions actions-entete">
          <button type="button" onClick={() => setCreation(true)}>
            Ajouter un parrain
          </button>
        </div>
      )}

      {creation && (
        <Modale
          titre="Ajouter un parrain / une marraine"
          onFermer={() => setCreation(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setCreation(false)} disabled={creationCours}>
                Annuler
              </button>
              <button type="submit" form="creer-parrain" disabled={creationCours} aria-busy={creationCours}>
                Ajouter
              </button>
            </>
          }
        >
          <form id="creer-parrain" onSubmit={creer} className="formulaire">
            <label>
              Nom *
              <input value={nom} onChange={(e) => setNom(e.target.value)} required maxLength={100} />
            </label>
            <label>
              Prénom *
              <input value={prenom} onChange={(e) => setPrenom(e.target.value)} required maxLength={100} />
            </label>
            <label>
              Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {libelleStatut(t)}
                  </option>
                ))}
              </select>
            </label>
          </form>
        </Modale>
      )}

      <table className="liste">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Type</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((p) => (
            <tr key={p.id}>
              <td>
                <span className="cellule-personne">
                  <Avatar prenom={p.prenom} nom={p.nom} petit />
                  <Link to={`/parrains/${p.id}`}>
                    {p.prenom} {p.nom}
                  </Link>
                </span>
              </td>
              <td>
                <span className="badge">{libelleStatut(p.type)}</span>
              </td>
              <td className="actions">
                {ecriture && (
                  <button type="button" className="secondaire" onClick={() => setSuppression(p)}>
                    Supprimer
                  </button>
                )}
              </td>
            </tr>
          ))}
          {!liste && !echec && (
            <tr>
              <td colSpan={3}>
                <div className="squelette" aria-label="Chargement">
                  <i />
                  <i />
                  <i />
                </div>
              </td>
            </tr>
          )}
          {!liste && echec && <LigneVide colonnes={3} message="Chargement impossible." />}
          {liste && liste.data.length === 0 && (
            <LigneVide
              colonnes={3}
              message={filtresActifs ? 'Aucun résultat pour ces filtres.' : 'Aucun parrain pour le moment.'}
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
          titre="Supprimer cette fiche ?"
          message={`La fiche de « ${suppression.prenom} ${suppression.nom} » sera définitivement supprimée. Cette action est irréversible.`}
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
