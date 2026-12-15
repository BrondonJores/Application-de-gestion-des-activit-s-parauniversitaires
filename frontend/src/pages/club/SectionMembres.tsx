import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ajouterMembre, listeMembres, modifierMembre, retirerMembre } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { ClubMembre, User } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Avatar } from '../../components/Avatar';
import { Confirmer } from '../../components/Confirmer';
import { LigneVide } from '../../components/LigneVide';
import { Modale } from '../../components/Modale';
import { libelleStatut } from '../../components/statuts';
import { formaterJour } from '../../components/dates';
import { SelectUtilisateur } from '../../components/SelectUtilisateur';
import { useNotifications } from '../../notifications/useNotifications';

type Props = {
  clubId: string;
  ecriture: boolean;
};

export function SectionMembres({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [membres, setMembres] = useState<ClubMembre[]>([]);
  const [choix, setChoix] = useState<User | null>(null);
  const [fonction, setFonction] = useState('Membre');
  const [adhesion, setAdhesion] = useState(() => new Date().toISOString().slice(0, 10));
  const [ajout, setAjout] = useState(false);
  const [ajoutCours, setAjoutCours] = useState(false);
  const [retrait, setRetrait] = useState<ClubMembre | null>(null);
  const [retraitCours, setRetraitCours] = useState(false);

  const excluIds = useMemo(() => membres.map((m) => m.user.id), [membres]);

  const charger = async () => {
    try {
      setMembres(await listeMembres(token, clubId));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement des membres impossible.' });
    }
  };

  useEffect(() => {
    listeMembres(token, clubId)
      .then(setMembres)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement des membres impossible.' }));
  }, [token, clubId, notifier]);

  const ajouter = async (event: FormEvent) => {
    event.preventDefault();
    if (!choix) {
      notifier({ ton: 'alerte', titre: 'Choisissez un compte.' });
      return;
    }
    setAjoutCours(true);
    try {
      const compte = choix;
      await ajouterMembre(token, clubId, { user_id: compte.id, fonction, date_adhesion: adhesion });
      setChoix(null);
      setFonction('Membre');
      setAjout(false);
      await charger();
      notifier({ ton: 'succes', titre: `« ${compte.prenom} ${compte.nom} » ajouté au club.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Ajout impossible.' });
    } finally {
      setAjoutCours(false);
    }
  };

  const basculer = async (membre: ClubMembre) => {
    const statutSuivant = membre.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
    try {
      await modifierMembre(token, clubId, membre.id, { statut: statutSuivant });
      await charger();
      notifier({
        ton: 'succes',
        titre:
          statutSuivant === 'ACTIF'
            ? `« ${membre.user.prenom} ${membre.user.nom} » réactivé.`
            : `« ${membre.user.prenom} ${membre.user.nom} » désactivé.`,
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    }
  };

  const retirer = async (membre: ClubMembre) => {
    setRetraitCours(true);
    try {
      await retirerMembre(token, clubId, membre.id);
      setRetrait(null);
      await charger();
      notifier({ ton: 'succes', titre: `« ${membre.user.prenom} ${membre.user.nom} » retiré du club.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Retrait impossible.' });
    } finally {
      setRetraitCours(false);
    }
  };

  return (
    <section>
      <h3>Membres ({membres.length})</h3>
      {ecriture && (
        <div className="actions actions-entete">
          <button type="button" onClick={() => setAjout(true)}>
            Ajouter un membre
          </button>
        </div>
      )}

      {ajout && (
        <Modale
          titre="Ajouter un membre"
          onFermer={() => setAjout(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setAjout(false)} disabled={ajoutCours}>
                Annuler
              </button>
              <button type="submit" form="ajouter-membre" disabled={ajoutCours} aria-busy={ajoutCours}>
                Ajouter
              </button>
            </>
          }
        >
          <form id="ajouter-membre" onSubmit={ajouter} className="formulaire">
            <label>
              Compte
              <SelectUtilisateur excluIds={excluIds} choix={choix} onChoisir={setChoix} />
            </label>
            <label>
              Fonction
              <input value={fonction} onChange={(e) => setFonction(e.target.value)} maxLength={100} />
            </label>
            <label>
              Adhésion
              <input type="date" value={adhesion} onChange={(e) => setAdhesion(e.target.value)} required />
            </label>
          </form>
        </Modale>
      )}
      <table className="liste">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Fonction</th>
            <th>Adhésion</th>
            <th>Statut</th>
            {ecriture && <th></th>}
          </tr>
        </thead>
        <tbody>
          {membres.map((m) => (
            <tr key={m.id}>
              <td>
                <span className="cellule-personne">
                  <Avatar prenom={m.user.prenom} nom={m.user.nom} email={m.user.email} petit />
                  <span className="pile">
                    <span>
                      {m.user.prenom} {m.user.nom}
                    </span>
                    <small>{m.user.email}</small>
                  </span>
                </span>
              </td>
              <td>{m.fonction}</td>
              <td>{formaterJour(m.date_adhesion)}</td>
              <td>
                <span className={`badge st-${m.statut}`}>{libelleStatut(m.statut)}</span>
              </td>
              {ecriture && (
                <td className="actions">
                  <button type="button" className="secondaire" onClick={() => basculer(m)}>
                    {m.statut === 'ACTIF' ? 'Désactiver' : 'Réactiver'}
                  </button>
                  <button type="button" className="secondaire" onClick={() => setRetrait(m)}>
                    Retirer
                  </button>
                </td>
              )}
            </tr>
          ))}
          {membres.length === 0 && (
            <LigneVide colonnes={ecriture ? 5 : 4} message="Aucun membre pour le moment." />
          )}
        </tbody>
      </table>

      {retrait && (
        <Confirmer
          titre="Retirer ce membre ?"
          message={`« ${retrait.user.prenom} ${retrait.user.nom} » ne fera plus partie du club.`}
          confirmer="Retirer"
          enCours={retraitCours}
          onConfirmer={() => retirer(retrait)}
          onFermer={() => setRetrait(null)}
        />
      )}
    </section>
  );
}