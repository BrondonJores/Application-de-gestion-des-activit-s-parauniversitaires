import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { creerSalle, listeSalles, modifierSalle, supprimerSalle } from '../api/salles';
import { ApiError } from '../api/client';
import type { Paginated, Salle } from '../api/types';
import { peutGererSalles } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Confirmer } from '../components/Confirmer';
import { Modale } from '../components/Modale';
import { LigneVide } from '../components/LigneVide';
import { Pagination } from '../components/Pagination';
import { useDebounce } from '../components/useDebounce';
import { BadgeStatut } from '../components/BadgeStatut';
import { libelleStatut } from '../components/statuts';
import { useNotifications } from '../notifications/useNotifications';

const TYPES = ['', 'SALLE', 'AMPHI', 'ESPACE_EXTERIEUR', 'AUTRE'];
const STATUTS = ['', 'DISPONIBLE', 'INDISPONIBLE'];

export function Salles() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [search, setSearch] = useState('');
  const recherche = useDebounce(search);
  const [type, setType] = useState('');
  const [statut, setStatut] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Salle> | null>(null);
  const [echec, setEchec] = useState(false);

  const [nom, setNom] = useState('');
  const [typeNouveau, setTypeNouveau] = useState('SALLE');
  const [capacite, setCapacite] = useState('');

  const [suppression, setSuppression] = useState<Salle | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);
  const [creation, setCreation] = useState(false);
  const [creationCours, setCreationCours] = useState(false);

  const ecriture = peutGererSalles(user);
  const filtresActifs = search !== '' || type !== '' || statut !== '';

  const reinitialiser = () => {
    setSearch('');
    setType('');
    setStatut('');
    setPage(1);
  };

  const charger = async (p = page) => {
    try {
      setListe(await listeSalles(token, { search, type, statut, page: p }));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
    }
  };

  useEffect(() => {
    listeSalles(token, { search: recherche, type, statut, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, recherche, type, statut, page, notifier]);

  const creer = async (event: FormEvent) => {
    event.preventDefault();
    setCreationCours(true);
    try {
      const nomCree = nom;
      const creee = await creerSalle(token, {
        nom: nomCree,
        type: typeNouveau,
        capacite: capacite === '' ? undefined : Number(capacite),
      });
      setNom('');
      setCapacite('');
      setCreation(false);
      setPage(1);
      await charger(1);
      notifier({
        ton: 'succes',
        titre: `Salle « ${nomCree} » créée.`,
        action: { etiquette: 'Voir la salle', lien: `/salles/${creee.id}` },
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Création impossible.' });
    } finally {
      setCreationCours(false);
    }
  };

  const basculer = async (salle: Salle) => {
    const statutSuivant = salle.statut === 'DISPONIBLE' ? 'INDISPONIBLE' : 'DISPONIBLE';
    try {
      await modifierSalle(token, salle.id, { statut: statutSuivant });
      await charger();
      notifier({
        ton: 'succes',
        titre: statutSuivant === 'DISPONIBLE' ? `Salle « ${salle.nom} » rouverte.` : `Salle « ${salle.nom} » fermée.`,
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    }
  };

  const supprimer = async (salle: Salle) => {
    setSuppressionCours(true);
    try {
      await supprimerSalle(token, salle.id);
      setSuppression(null);
      await charger();
      notifier({ ton: 'succes', titre: `Salle « ${salle.nom} » supprimée.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
    } finally {
      setSuppressionCours(false);
    }
  };

  return (
    <section>
      <h2>Salles et espaces</h2>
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
            placeholder="Nom ou lieu"
            title="Recherche (touche /)"
          />
        </label>
        <label>
          Type
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t === '' ? 'Tous' : libelleStatut(t)}
              </option>
            ))}
          </select>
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
            Nouvelle salle
          </button>
        </div>
      )}

      {creation && (
        <Modale
          titre="Nouvelle salle"
          onFermer={() => setCreation(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setCreation(false)} disabled={creationCours}>
                Annuler
              </button>
              <button type="submit" form="creer-salle" disabled={creationCours} aria-busy={creationCours}>
                Créer
              </button>
            </>
          }
        >
          <form id="creer-salle" onSubmit={creer} className="formulaire">
            <label>
              Nom *
              <input value={nom} onChange={(e) => setNom(e.target.value)} required maxLength={150} />
            </label>
            <label>
              Type
              <select value={typeNouveau} onChange={(e) => setTypeNouveau(e.target.value)}>
                {TYPES.filter((t) => t !== '').map((t) => (
                  <option key={t} value={t}>
                    {libelleStatut(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Capacité
              <input
                type="number"
                min={0}
                value={capacite}
                onChange={(e) => setCapacite(e.target.value)}
              />
            </label>
          </form>
        </Modale>
      )}

      <table className="liste">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Type</th>
            <th>Capacité</th>
            <th>Statut</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((s) => (
            <tr key={s.id}>
              <td>
                <Link to={`/salles/${s.id}`}>{s.nom}</Link>
              </td>
              <td>{libelleStatut(s.type)}</td>
              <td>{s.capacite}</td>
              <td>
                <BadgeStatut code={s.statut} />
              </td>
              <td className="actions">
                {ecriture && (
                  <>
                    <button type="button" className="secondaire" onClick={() => basculer(s)}>
                      {s.statut === 'DISPONIBLE' ? 'Fermer' : 'Rouvrir'}
                    </button>
                    <button type="button" className="secondaire" onClick={() => setSuppression(s)}>
                      Supprimer
                    </button>
                  </>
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
              message={filtresActifs ? 'Aucun résultat pour ces filtres.' : 'Aucune salle pour le moment.'}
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
          titre="Supprimer la salle ?"
          message={`« ${suppression.nom} » sera définitivement supprimée. Cette action est irréversible.`}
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
