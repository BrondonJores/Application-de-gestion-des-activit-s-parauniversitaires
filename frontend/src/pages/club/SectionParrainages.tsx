import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { attacherParrainage, detacherParrainage, listeParrainages } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { Parrain, Parrainage } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Confirmer } from '../../components/Confirmer';
import { LigneVide } from '../../components/LigneVide';
import { Modale } from '../../components/Modale';
import { formaterJour } from '../../components/dates';
import { libelleStatut } from '../../components/statuts';
import { SelectParrain } from '../../components/SelectParrain';
import { usePaginationLocale } from '../../components/usePaginationLocale';
import { useNotifications } from '../../notifications/useNotifications';

type Props = {
  clubId: string;
  ecriture: boolean;
};

export function SectionParrainages({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [liens, setLiens] = useState<Parrainage[]>([]);
  const [choix, setChoix] = useState<Parrain | null>(null);
  const [debut, setDebut] = useState('');
  const [attachement, setAttachement] = useState(false);
  const [attachementCours, setAttachementCours] = useState(false);
  const [detachement, setDetachement] = useState<Parrainage | null>(null);
  const [detachementCours, setDetachementCours] = useState(false);
  const liensPagine = usePaginationLocale(liens, 10);

  const excluIds = useMemo(() => liens.map((l) => l.parrain.id), [liens]);

  const charger = async () => {
    try {
      setLiens(await listeParrainages(token, clubId));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement des parrainages impossible.' });
    }
  };

  useEffect(() => {
    listeParrainages(token, clubId)
      .then(setLiens)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement des parrainages impossible.' }));
  }, [token, clubId, notifier]);

  const attacher = async (event: FormEvent) => {
    event.preventDefault();
    if (!choix) {
      notifier({ ton: 'alerte', titre: 'Choisissez un parrain.' });
      return;
    }
    setAttachementCours(true);
    try {
      const parrain = choix;
      await attacherParrainage(token, clubId, { parrain_id: parrain.id, date_debut: debut });
      setChoix(null);
      setDebut('');
      setAttachement(false);
      await charger();
      notifier({ ton: 'succes', titre: `« ${parrain.prenom} ${parrain.nom} » attaché au club.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Attachement impossible.' });
    } finally {
      setAttachementCours(false);
    }
  };

  const detacher = async (lien: Parrainage) => {
    setDetachementCours(true);
    try {
      await detacherParrainage(token, lien.id);
      setDetachement(null);
      await charger();
      notifier({ ton: 'succes', titre: `« ${lien.parrain.prenom} ${lien.parrain.nom} » détaché.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Détachement impossible.' });
    } finally {
      setDetachementCours(false);
    }
  };

  return (
    <section>
      <h3>Parrainages ({liens.length})</h3>
      {ecriture && (
        <div className="actions actions-entete">
          <button type="button" onClick={() => setAttachement(true)}>
            Attacher un parrain
          </button>
        </div>
      )}

      {attachement && (
        <Modale
          titre="Attacher un parrain / une marraine"
          onFermer={() => setAttachement(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setAttachement(false)} disabled={attachementCours}>
                Annuler
              </button>
              <button type="submit" form="attacher-parrain" disabled={attachementCours} aria-busy={attachementCours}>
                Attacher
              </button>
            </>
          }
        >
          <form id="attacher-parrain" onSubmit={attacher} className="formulaire">
            <label>
              Parrain
              <SelectParrain excluIds={excluIds} choix={choix} onChoisir={setChoix} />
            </label>
            <label>
              Début *
              <input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} required />
            </label>
          </form>
        </Modale>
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
          {liensPagine.elements.map((l) => (
            <tr key={l.id}>
              <td>
                {l.parrain.prenom} {l.parrain.nom}
              </td>
              <td>
                <span className="badge">{libelleStatut(l.parrain.type)}</span>
              </td>
              <td>
                {formaterJour(l.date_debut)} - {l.date_fin ? formaterJour(l.date_fin) : '…'}
              </td>
              {ecriture && (
                <td className="actions">
                  <button type="button" className="secondaire" onClick={() => setDetachement(l)}>
                    Détacher
                  </button>
                </td>
              )}
            </tr>
          ))}
          {liens.length === 0 && (
            <LigneVide colonnes={ecriture ? 4 : 3} message="Aucun parrainage pour le moment." />
          )}
        </tbody>
      </table>
      {liens.length > 10 && liensPagine.navigation}

      {detachement && (
        <Confirmer
          titre="Détacher ce parrain ?"
          message={`« ${detachement.parrain.prenom} ${detachement.parrain.nom} » ne parrainera plus le club.`}
          confirmer="Détacher"
          enCours={detachementCours}
          onConfirmer={() => detacher(detachement)}
          onFermer={() => setDetachement(null)}
        />
      )}
    </section>
  );
}