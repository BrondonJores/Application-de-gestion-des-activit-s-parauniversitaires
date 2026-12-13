import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { creerBureau, listeBureaux, supprimerBureau } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { Bureau, User } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Erreur } from '../../components/Erreur';
import { SelectUtilisateur } from '../../components/SelectUtilisateur';

type Props = {
  clubId: string;
  ecriture: boolean;
};

type Ligne = { cle: number; user: User | null; poste: string };

let compteur = 0;

export function SectionBureaux({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const [bureaux, setBureaux] = useState<Bureau[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [debut, setDebut] = useState('');
  const [lignes, setLignes] = useState<Ligne[]>([]);

  const excluIds = useMemo(
    () => lignes.map((l) => l.user?.id).filter((id): id is number => id !== undefined),
    [lignes],
  );

  const charger = async () => {
    try {
      setBureaux(await listeBureaux(token, clubId));
    } catch {
      setErreur('Chargement des bureaux impossible.');
    }
  };

  useEffect(() => {
    listeBureaux(token, clubId)
      .then(setBureaux)
      .catch(() => setErreur('Chargement des bureaux impossible.'));
  }, [token, clubId]);

  const ajouterLigne = () => {
    compteur += 1;
    setLignes((l) => [...l, { cle: compteur, user: null, poste: '' }]);
  };

  const creer = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await creerBureau(token, clubId, {
        date_debut: debut,
        membres: lignes
          .filter((l) => l.user && l.poste.trim() !== '')
          .map((l) => ({ user_id: l.user?.id ?? 0, poste: l.poste.trim() })),
      });
      setDebut('');
      setLignes([]);
      setErreur(null);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Création impossible.');
    }
  };

  const supprimer = async (bureau: Bureau) => {
    if (!window.confirm(`Supprimer le mandat du ${bureau.date_debut} ?`)) {
      return;
    }
    try {
      await supprimerBureau(token, bureau.id);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Suppression impossible.');
    }
  };

  return (
    <section>
      <h3>Bureaux et mandats ({bureaux.length})</h3>
      <Erreur message={erreur} />
      {ecriture && (
        <details className="pliable">
          <summary>Ouvrir un mandat (clôt le mandat en cours)</summary>
          <form onSubmit={creer} className="formulaire">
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
            <button type="submit">Créer le mandat</button>
          </form>
        </details>
      )}
      {bureaux.map((b) => (
        <article key={b.id} className="panneau">
          <h4>
            {b.date_debut} → {b.date_fin ?? '…'} <span className={`badge st-${b.statut}`}>{b.statut}</span>
          </h4>
          <ul>
            {b.membres.map((m, i) => (
              <li key={`${m.user.id}-${i}`}>
                {m.poste} : {m.user.prenom} {m.user.nom}
              </li>
            ))}
          </ul>
          {ecriture && (
            <button type="button" className="secondaire" onClick={() => supprimer(b)}>
              Supprimer
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
