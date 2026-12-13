import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ajouterMembre, listeMembres, modifierMembre, retirerMembre } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { ClubMembre, User } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Avatar } from '../../components/Avatar';
import { Erreur } from '../../components/Erreur';
import { SelectUtilisateur } from '../../components/SelectUtilisateur';

type Props = {
  clubId: string;
  ecriture: boolean;
};

export function SectionMembres({ clubId, ecriture }: Props) {
  const { token } = useAuth();
  const [membres, setMembres] = useState<ClubMembre[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [choix, setChoix] = useState<User | null>(null);
  const [fonction, setFonction] = useState('Membre');
  const [adhesion, setAdhesion] = useState(() => new Date().toISOString().slice(0, 10));

  const excluIds = useMemo(() => membres.map((m) => m.user.id), [membres]);

  const charger = async () => {
    try {
      setMembres(await listeMembres(token, clubId));
    } catch {
      setErreur('Chargement des membres impossible.');
    }
  };

  useEffect(() => {
    listeMembres(token, clubId)
      .then(setMembres)
      .catch(() => setErreur('Chargement des membres impossible.'));
  }, [token, clubId]);

  const ajouter = async (event: FormEvent) => {
    event.preventDefault();
    if (!choix) {
      setErreur('Choisissez un compte.');
      return;
    }
    try {
      await ajouterMembre(token, clubId, { user_id: choix.id, fonction, date_adhesion: adhesion });
      setChoix(null);
      setFonction('Membre');
      setErreur(null);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Ajout impossible.');
    }
  };

  const basculer = async (membre: ClubMembre) => {
    try {
      await modifierMembre(token, clubId, membre.id, {
        statut: membre.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF',
      });
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Modification impossible.');
    }
  };

  const retirer = async (membre: ClubMembre) => {
    if (!window.confirm(`Retirer ${membre.user.prenom} ${membre.user.nom} ?`)) {
      return;
    }
    try {
      await retirerMembre(token, clubId, membre.id);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Retrait impossible.');
    }
  };

  return (
    <section>
      <h3>Membres ({membres.length})</h3>
      <Erreur message={erreur} />
      {ecriture && (
        <details className="pliable">
          <summary>Ajouter un membre</summary>
          <form onSubmit={ajouter} className="formulaire">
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
            <button type="submit">Ajouter</button>
          </form>
        </details>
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
              <td>{m.date_adhesion}</td>
              <td>
                <span className={`badge st-${m.statut}`}>{m.statut}</span>
              </td>
              {ecriture && (
                <td className="actions">
                  <button type="button" className="secondaire" onClick={() => basculer(m)}>
                    {m.statut === 'ACTIF' ? 'Désactiver' : 'Réactiver'}
                  </button>
                  <button type="button" className="secondaire" onClick={() => retirer(m)}>
                    Retirer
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
