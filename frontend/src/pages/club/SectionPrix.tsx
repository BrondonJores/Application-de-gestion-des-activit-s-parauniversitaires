import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { listeActivites } from '../../api/activites';
import { ajouterPrix, listePrix, modifierPrix, supprimerPrix } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { ActiviteCourte, Prix } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Erreur } from '../../components/Erreur';

type Props = {
  clubId: string;
  ecriture: boolean;
};

export function SectionPrix({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const [prix, setPrix] = useState<Prix[]>([]);
  const [activites, setActivites] = useState<ActiviteCourte[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [titre, setTitre] = useState('');
  const [organisme, setOrganisme] = useState('');
  const [rang, setRang] = useState('');
  const [activiteId, setActiviteId] = useState('');
  const [edition, setEdition] = useState<Prix | null>(null);

  const charger = async () => {
    try {
      setPrix(await listePrix(token, clubId));
    } catch {
      setErreur('Chargement des prix impossible.');
    }
  };

  useEffect(() => {
    listePrix(token, clubId)
      .then(setPrix)
      .catch(() => setErreur('Chargement des prix impossible.'));
    listeActivites(token, { club_id: clubId })
      .then((page) => setActivites(page.data))
      .catch(() => setActivites([]));
  }, [token, clubId]);

  const ajouter = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await ajouterPrix(token, clubId, {
        titre,
        organisme: organisme || undefined,
        rang: rang || undefined,
        activite_id: activiteId === '' ? undefined : Number(activiteId),
      });
      setTitre('');
      setOrganisme('');
      setRang('');
      setActiviteId('');
      setErreur(null);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Ajout impossible.');
    }
  };

  const enregistrer = async (event: FormEvent) => {
    event.preventDefault();
    if (!edition) {
      return;
    }
    try {
      await modifierPrix(token, edition.id, {
        titre: edition.titre,
        organisme: edition.organisme ?? undefined,
        rang: edition.rang ?? undefined,
      });
      setEdition(null);
      setErreur(null);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Modification impossible.');
    }
  };

  const supprimer = async (p: Prix) => {
    if (!window.confirm(`Supprimer « ${p.titre} » ?`)) {
      return;
    }
    try {
      await supprimerPrix(token, p.id);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Suppression impossible.');
    }
  };

  return (
    <section>
      <h3>Prix et distinctions ({prix.length})</h3>
      <Erreur message={erreur} />
      {ecriture && (
        <details className="pliable">
          <summary>Ajouter un prix</summary>
          <form onSubmit={ajouter} className="formulaire">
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
            <button type="submit">Ajouter</button>
          </form>
        </details>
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
          {prix.map((p) => (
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
                  <button type="button" className="secondaire" onClick={() => supprimer(p)}>
                    Supprimer
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {edition && (
        <form onSubmit={enregistrer} className="formulaire panneau">
          <h4>Modifier « {edition.titre} »</h4>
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
          <div className="actions">
            <button type="submit">Enregistrer</button>
            <button type="button" className="secondaire" onClick={() => setEdition(null)}>
              Annuler
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
