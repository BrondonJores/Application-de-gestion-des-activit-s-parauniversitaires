import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { listeActivites } from '../../api/activites';
import { ajouterPrix, listePrix, modifierPrix, supprimerPrix } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { ActiviteCourte, Prix } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Confirmer } from '../../components/Confirmer';
import { LigneVide } from '../../components/LigneVide';
import { Modale } from '../../components/Modale';
import { usePaginationLocale } from '../../components/usePaginationLocale';
import { useNotifications } from '../../notifications/useNotifications';

type Props = {
  clubId: string;
  ecriture: boolean;
};

export function SectionPrix({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [prix, setPrix] = useState<Prix[]>([]);
  const [activites, setActivites] = useState<ActiviteCourte[]>([]);
  const [titre, setTitre] = useState('');
  const [organisme, setOrganisme] = useState('');
  const [rang, setRang] = useState('');
  const [activiteId, setActiviteId] = useState('');
  const [ajout, setAjout] = useState(false);
  const [ajoutCours, setAjoutCours] = useState(false);
  const [edition, setEdition] = useState<Prix | null>(null);
  const [editionCours, setEditionCours] = useState(false);
  const [suppression, setSuppression] = useState<Prix | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);
  const prixPagine = usePaginationLocale(prix, 10);

  const charger = async () => {
    try {
      setPrix(await listePrix(token, clubId));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement des prix impossible.' });
    }
  };

  useEffect(() => {
    listePrix(token, clubId)
      .then(setPrix)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement des prix impossible.' }));
    listeActivites(token, { club_id: clubId })
      .then((page) => setActivites(page.data))
      .catch(() => setActivites([]));
  }, [token, clubId, notifier]);

  const ajouter = async (event: FormEvent) => {
    event.preventDefault();
    setAjoutCours(true);
    try {
      const titreCree = titre;
      await ajouterPrix(token, clubId, {
        titre: titreCree,
        organisme: organisme || undefined,
        rang: rang || undefined,
        activite_id: activiteId === '' ? undefined : Number(activiteId),
      });
      setTitre('');
      setOrganisme('');
      setRang('');
      setActiviteId('');
      setAjout(false);
      await charger();
      notifier({ ton: 'succes', titre: `Prix « ${titreCree} » ajouté.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Ajout impossible.' });
    } finally {
      setAjoutCours(false);
    }
  };

  const enregistrer = async (event: FormEvent) => {
    event.preventDefault();
    if (!edition) {
      return;
    }
    setEditionCours(true);
    try {
      await modifierPrix(token, edition.id, {
        titre: edition.titre,
        organisme: edition.organisme ?? undefined,
        rang: edition.rang ?? undefined,
      });
      setEdition(null);
      await charger();
      notifier({ ton: 'succes', titre: 'Prix mis à jour.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    } finally {
      setEditionCours(false);
    }
  };

  const supprimer = async (p: Prix) => {
    setSuppressionCours(true);
    try {
      await supprimerPrix(token, p.id);
      setSuppression(null);
      await charger();
      notifier({ ton: 'succes', titre: `Prix « ${p.titre} » supprimé.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
    } finally {
      setSuppressionCours(false);
    }
  };

  return (
    <section>
      <h3>Prix et distinctions ({prix.length})</h3>
      {ecriture && (
        <div className="actions actions-entete">
          <button type="button" onClick={() => setAjout(true)}>
            Ajouter un prix
          </button>
        </div>
      )}

      {ajout && (
        <Modale
          titre="Ajouter un prix"
          onFermer={() => setAjout(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setAjout(false)} disabled={ajoutCours}>
                Annuler
              </button>
              <button type="submit" form="ajouter-prix" disabled={ajoutCours} aria-busy={ajoutCours}>
                Ajouter
              </button>
            </>
          }
        >
          <form id="ajouter-prix" onSubmit={ajouter} className="formulaire">
            <label>
              Titre *
              <input value={titre} onChange={(e) => setTitre(e.target.value)} required maxLength={200} />
            </label>
            <label>
              Organisme
              <input value={organisme} onChange={(e) => setOrganisme(e.target.value)} maxLength={200} />
            </label>
            <label>
              Rang
              <input value={rang} onChange={(e) => setRang(e.target.value)} maxLength={50} />
            </label>
            <label>
              Activité liée
              <select value={activiteId} onChange={(e) => setActiviteId(e.target.value)}>
                <option value="">Aucune</option>
                {activites.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.titre}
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
            <th>Titre</th>
            <th>Organisme</th>
            <th>Rang</th>
            <th>Activité</th>
            {ecriture && <th></th>}
          </tr>
        </thead>
        <tbody>
          {prixPagine.elements.map((p) => (
            <tr key={p.id}>
              <td>{p.titre}</td>
              <td>{p.organisme}</td>
              <td>{p.rang}</td>
              <td>{p.activite?.titre}</td>
              {ecriture && (
                <td className="actions">
                  <button type="button" className="secondaire" onClick={() => setEdition(p)}>
                    Modifier
                  </button>
                  <button type="button" className="secondaire" onClick={() => setSuppression(p)}>
                    Supprimer
                  </button>
                </td>
              )}
            </tr>
          ))}
          {prix.length === 0 && (
            <LigneVide colonnes={ecriture ? 5 : 4} message="Aucun prix pour le moment." />
          )}
        </tbody>
      </table>
      {prix.length > 10 && prixPagine.navigation}

      {edition && (
        <Modale
          titre={`Modifier « ${edition.titre} »`}
          onFermer={() => setEdition(null)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setEdition(null)} disabled={editionCours}>
                Annuler
              </button>
              <button type="submit" form="modifier-prix" disabled={editionCours} aria-busy={editionCours}>
                Enregistrer
              </button>
            </>
          }
        >
          <form id="modifier-prix" onSubmit={enregistrer} className="formulaire">
            <label>
              Titre
              <input
                value={edition.titre}
                onChange={(e) => setEdition({ ...edition, titre: e.target.value })}
                maxLength={200}
              />
            </label>
            <label>
              Organisme
              <input
                value={edition.organisme ?? ''}
                onChange={(e) => setEdition({ ...edition, organisme: e.target.value })}
                maxLength={200}
              />
            </label>
            <label>
              Rang
              <input
                value={edition.rang ?? ''}
                onChange={(e) => setEdition({ ...edition, rang: e.target.value })}
                maxLength={50}
              />
            </label>
          </form>
        </Modale>
      )}

      {suppression && (
        <Confirmer
          titre="Supprimer ce prix ?"
          message={`« ${suppression.titre} » sera définitivement supprimé. Cette action est irréversible.`}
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