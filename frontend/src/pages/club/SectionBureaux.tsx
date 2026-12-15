import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { creerBureau, listeBureaux, supprimerBureau } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { Bureau, User } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Confirmer } from '../../components/Confirmer';
import { Modale } from '../../components/Modale';
import { formaterJour } from '../../components/dates';
import { libelleStatut } from '../../components/statuts';
import { SelectUtilisateur } from '../../components/SelectUtilisateur';
import { useNotifications } from '../../notifications/useNotifications';

type Props = {
  clubId: string;
  ecriture: boolean;
};

type Ligne = { cle: number; user: User | null; poste: string };

let compteur = 0;

export function SectionBureaux({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [bureaux, setBureaux] = useState<Bureau[]>([]);
  const [debut, setDebut] = useState('');
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [mandat, setMandat] = useState(false);
  const [mandatCours, setMandatCours] = useState(false);
  const [suppression, setSuppression] = useState<Bureau | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);

  const excluIds = useMemo(
    () => lignes.map((l) => l.user?.id).filter((id): id is number => id !== undefined),
    [lignes],
  );

  const charger = async () => {
    try {
      setBureaux(await listeBureaux(token, clubId));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement des bureaux impossible.' });
    }
  };

  useEffect(() => {
    listeBureaux(token, clubId)
      .then(setBureaux)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement des bureaux impossible.' }));
  }, [token, clubId, notifier]);

  const ajouterLigne = () => {
    compteur += 1;
    setLignes((l) => [...l, { cle: compteur, user: null, poste: '' }]);
  };

  const creer = async (event: FormEvent) => {
    event.preventDefault();
    setMandatCours(true);
    try {
      const debutMandat = debut;
      await creerBureau(token, clubId, {
        date_debut: debutMandat,
        membres: lignes
          .filter((l) => l.user && l.poste.trim() !== '')
          .map((l) => ({ user_id: l.user?.id ?? 0, poste: l.poste.trim() })),
      });
      setDebut('');
      setLignes([]);
      setMandat(false);
      await charger();
      notifier({ ton: 'succes', titre: `Mandat ouvert au ${debutMandat}.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Création impossible.' });
    } finally {
      setMandatCours(false);
    }
  };

  const supprimer = async (bureau: Bureau) => {
    setSuppressionCours(true);
    try {
      await supprimerBureau(token, bureau.id);
      setSuppression(null);
      await charger();
      notifier({ ton: 'succes', titre: `Mandat du ${bureau.date_debut} supprimé.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
    } finally {
      setSuppressionCours(false);
    }
  };

  return (
    <section>
      <h3>Bureaux et mandats ({bureaux.length})</h3>
      {ecriture && (
        <div className="actions actions-entete">
          <button type="button" onClick={() => setMandat(true)}>
            Ouvrir un mandat
          </button>
        </div>
      )}

      {mandat && (
        <Modale
          titre="Ouvrir un mandat"
          onFermer={() => setMandat(false)}
          taille="large"
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setMandat(false)} disabled={mandatCours}>
                Annuler
              </button>
              <button type="submit" form="ouvrir-mandat" disabled={mandatCours} aria-busy={mandatCours}>
                Créer le mandat
              </button>
            </>
          }
        >
          <form id="ouvrir-mandat" onSubmit={creer} className="formulaire">
            <p className="sous-titre">Ouvrir un mandat clôt le mandat en cours.</p>
            <label>
              Début *
              <input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} required />
            </label>
            {lignes.map((ligne) => (
              <fieldset key={ligne.cle}>
                <legend>Membre du bureau</legend>
                <SelectUtilisateur
                  excluIds={excluIds}
                  choix={ligne.user}
                  onChoisir={(user) =>
                    setLignes((ls) => ls.map((l) => (l.cle === ligne.cle ? { ...l, user } : l)))
                  }
                />
                <input
                  placeholder="Poste (ex. Président)"
                  value={ligne.poste}
                  onChange={(e) =>
                    setLignes((ls) => ls.map((l) => (l.cle === ligne.cle ? { ...l, poste: e.target.value } : l)))
                  }
                />
                <button
                  type="button"
                  className="secondaire"
                  onClick={() => setLignes((ls) => ls.filter((l) => l.cle !== ligne.cle))}
                >
                  Retirer
                </button>
              </fieldset>
            ))}
            <button type="button" className="secondaire" onClick={ajouterLigne}>
              + Ajouter un membre
            </button>
          </form>
        </Modale>
      )}
      {bureaux.length === 0 && <p className="vide">Aucun mandat pour le moment.</p>}
      {bureaux.map((b) => (
        <article key={b.id} className="panneau">
          <h4>
            {formaterJour(b.date_debut)} - {b.date_fin ? formaterJour(b.date_fin) : '…'} <span className={`badge st-${b.statut}`}>{libelleStatut(b.statut)}</span>
          </h4>
          <ul>
            {b.membres.map((m, i) => (
              <li key={`${m.user.id}-${i}`}>
                {m.poste} : {m.user.prenom} {m.user.nom}
              </li>
            ))}
          </ul>
          {ecriture && (
            <button type="button" className="secondaire" onClick={() => setSuppression(b)}>
              Supprimer
            </button>
          )}
        </article>
      ))}

      {suppression && (
        <Confirmer
          titre="Supprimer ce mandat ?"
          message={`Le mandat du ${suppression.date_debut} sera définitivement supprimé. Cette action est irréversible.`}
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