import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { detailClub, modifierClub } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { Club } from '../../api/types';
import { peutEcrireClubs, peutGererMembres } from '../../auth/droits';
import { useAuth } from '../../auth/useAuth';
import { Erreur } from '../../components/Erreur';
import { SectionBureaux } from './SectionBureaux';
import { SectionMembres } from './SectionMembres';
import { SectionParrainages } from './SectionParrainages';
import { SectionPrix } from './SectionPrix';
import { SectionTrombinoscope } from './SectionTrombinoscope';

const STATUTS = ['ACTIF', 'EN_SOMMEIL', 'DISSOUS'];

export function ClubDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [sigle, setSigle] = useState('');
  const [description, setDescription] = useState('');
  const [statut, setStatut] = useState('ACTIF');
  const ecriture = peutEcrireClubs(user);
  const gestionMembres = peutGererMembres(user);

  useEffect(() => {
    detailClub(token, id)
      .then((c) => {
        setClub(c);
        setSigle(c.sigle ?? '');
        setDescription(c.description ?? '');
        setStatut(c.statut);
      })
      .catch(() => setErreur('Club introuvable.'));
  }, [token, id]);

  const enregistrer = async (event: FormEvent) => {
    event.preventDefault();
    if (!club) {
      return;
    }
    try {
      setClub(await modifierClub(token, club.id, { sigle, description, statut }));
      setErreur(null);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Modification impossible.');
    }
  };

  if (!club) {
    return (
      <section>
        <Erreur message={erreur} />
        {!erreur && (
          <div className="squelette" aria-label="Chargement">
            <i />
            <i />
            <i />
          </div>
        )}
      </section>
    );
  }

  return (
    <>
      <section>
        <p>
          <Link to="/clubs">← Clubs</Link>
        </p>
        <h2>
          {club.nom} {club.sigle && <span className="badge">{club.sigle}</span>}{' '}
          <span className="badge">{club.statut}</span>
        </h2>
        {club.description && <p>{club.description}</p>}
        <Erreur message={erreur} />
        {ecriture && (
          <details className="pliable">
            <summary>Modifier le club</summary>
            <form onSubmit={enregistrer} className="formulaire">
              <label>
                Sigle
                <input value={sigle} onChange={(e) => setSigle(e.target.value)} maxLength={20} />
              </label>
              <label>
                Description
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
              </label>
              <label>
                Statut
                <select value={statut} onChange={(e) => setStatut(e.target.value)}>
                  {STATUTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit">Enregistrer</button>
            </form>
          </details>
        )}
      </section>

      <SectionTrombinoscope clubId={id} />
      <SectionMembres clubId={id} ecriture={gestionMembres} />
      <SectionBureaux clubId={id} ecriture={ecriture} />
      <SectionParrainages clubId={id} ecriture={ecriture} />
      <SectionPrix clubId={id} ecriture={gestionMembres} />
    </>
  );
}
