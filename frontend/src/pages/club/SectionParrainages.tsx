import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { attacherParrainage, detacherParrainage, listeParrainages } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { Parrain, Parrainage } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Erreur } from '../../components/Erreur';
import { SelectParrain } from '../../components/SelectParrain';

type Props = {
  clubId: string;
  ecriture: boolean;
};

export function SectionParrainages({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const [liens, setLiens] = useState<Parrainage[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [choix, setChoix] = useState<Parrain | null>(null);
  const [debut, setDebut] = useState('');

  const excluIds = useMemo(() => liens.map((l) => l.parrain.id), [liens]);

  const charger = async () => {
    try {
      setLiens(await listeParrainages(token, clubId));
    } catch {
      setErreur('Chargement des parrainages impossible.');
    }
  };

  useEffect(() => {
    listeParrainages(token, clubId)
      .then(setLiens)
      .catch(() => setErreur('Chargement des parrainages impossible.'));
  }, [token, clubId]);

  const attacher = async (event: FormEvent) => {
    event.preventDefault();
    if (!choix) {
      setErreur('Choisissez un parrain.');
      return;
    }
    try {
      await attacherParrainage(token, clubId, { parrain_id: choix.id, date_debut: debut });
      setChoix(null);
      setDebut('');
      setErreur(null);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Attachement impossible.');
    }
  };

  const detacher = async (lien: Parrainage) => {
    if (!window.confirm(`Détacher ${lien.parrain.prenom} ${lien.parrain.nom} ?`)) {
      return;
    }
    try {
      await detacherParrainage(token, lien.id);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Détachement impossible.');
    }
  };

  return (
    <section>
      <h3>Parrainages ({liens.length})</h3>
      <Erreur message={erreur} />
      {ecriture && (
        <details className="pliable">
          <summary>Attacher un parrain / une marraine</summary>
          <form onSubmit={attacher} className="formulaire">
            <label>
              Parrain
              <SelectParrain excluIds={excluIds} choix={choix} onChoisir={setChoix} />
            </label>
            <label>
              Début *
              <input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} required />
            </label>
            <button type="submit">Attacher</button>
          </form>
        </details>
      )}
      <table className="liste">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Type</th>
            <th>Période</th>
            {ecriture && <th></th>}
          </tr>
        </thead>
        <tbody>
          {liens.map((l) => (
            <tr key={l.id}>
              <td>
                {l.parrain.prenom} {l.parrain.nom}
              </td>
              <td>
                <span className="badge">{l.parrain.type}</span>
              </td>
              <td>
                {l.date_debut} → {l.date_fin ?? '…'}
              </td>
              {ecriture && (
                <td className="actions">
                  <button type="button" className="secondaire" onClick={() => detacher(l)}>
                    Détacher
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
