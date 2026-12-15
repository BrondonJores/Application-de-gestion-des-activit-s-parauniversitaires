import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  creerParrain,
  detailParrain,
  listeParrains,
  modifierParrain,
  supprimerParrain,
} from '../api/clubs';
import { ApiError } from '../api/client';
import type { Paginated, Parrain } from '../api/types';
import { peutEcrireClubs } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { Confirmer } from '../components/Confirmer';
import { Modale } from '../components/Modale';
import { Pagination } from '../components/Pagination';
import { useNotifications } from '../notifications/useNotifications';

const TYPES = ['PARRAIN', 'MARRAINE', 'EXTERNE'];

export function Parrains() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Parrain> | null>(null);
  const [choisi, setChoisi] = useState<Parrain | null>(null);
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [type, setType] = useState('PARRAIN');
  const [creation, setCreation] = useState(false);
  const [creationCours, setCreationCours] = useState(false);
  const [suppression, setSuppression] = useState<Parrain | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);
  const ecriture = peutEcrireClubs(user);

  const charger = async (p = page) => {
    try {
      setListe(await listeParrains(token, { search, page: p }));
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof Error ? e.message : 'Chargement impossible.' });
    }
  };

  useEffect(() => {
    listeParrains(token, { search, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement impossible.' }));
  }, [token, search, page, notifier]);

  const ouvrir = async (id: number) => {
    try {
      setChoisi(await detailParrain(token, id));
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof Error ? e.message : 'Chargement impossible.' });
    }
  };

  const creer = async (event: FormEvent) => {
    event.preventDefault();
    setCreationCours(true);
    try {
      const nomCree = nom;
      const prenomCree = prenom;
      const typeCree = type;
      await creerParrain(token, { nom: nomCree, prenom: prenomCree, type: typeCree });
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
      notifier({ ton: 'succes', titre: etiquette });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Création impossible.' });
    } finally {
      setCreationCours(false);
    }
  };

  const changerType = async (id: number, nouveau: string) => {
    try {
      const maj = await modifierParrain(token, id, { type: nouveau });
      setChoisi((c) => (c && c.id === id ? { ...c, type: maj.type } : c));
      await charger();
      notifier({ ton: 'succes', titre: 'Type mis à jour.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    }
  };

  const supprimer = async (parrain: Parrain) => {
    setSuppressionCours(true);
    try {
      await supprimerParrain(token, parrain.id);
      setChoisi(null);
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
                    {t}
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
                  <button type="button" className="lien" onClick={() => ouvrir(p.id)}>
                    {p.prenom} {p.nom}
                  </button>
                </span>
              </td>
              <td>
                <span className="badge">{p.type}</span>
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
        </tbody>
      </table>

      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} onPage={setPage} />
      )}

      {choisi && (
        <article className="panneau">
          <h3>
            {choisi.prenom} {choisi.nom} <span className="badge">{choisi.type}</span>
          </h3>
          {choisi.email && <p>{choisi.email}</p>}
          {choisi.telephone && <p>{choisi.telephone}</p>}
          <h4>Clubs suivis ({choisi.clubs?.length ?? 0})</h4>
          <ul>
            {(choisi.clubs ?? []).map((c) => (
              <li key={c.id}>
                <Link to={`/clubs/${c.id}`}>{c.nom}</Link>
              </li>
            ))}
          </ul>
          {ecriture && (
            <label>
              Changer le type
              <select value={choisi.type} onChange={(e) => changerType(choisi.id, e.target.value)}>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          )}
        </article>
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
