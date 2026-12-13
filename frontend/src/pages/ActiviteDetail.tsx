import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  archiverActivite,
  demarrerActivite,
  detailActivite,
  modifierActivite,
  supprimerActivite,
  terminerActivite,
  validerActivite,
} from '../api/activites';
import { ApiError } from '../api/client';
import type { Activite } from '../api/types';
import { peutEcrireClubs, peutPiloterActivite, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Erreur } from '../components/Erreur';

const DECISIONS = ['VALIDEE', 'REJETEE', 'MISE_EN_VERIFICATION'];

const pourSaisie = (d: string | null) => (d ?? '').replace(' ', 'T');

export function ActiviteDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [activite, setActivite] = useState<Activite | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const [titre, setTitre] = useState('');
  const [lieu, setLieu] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [decision, setDecision] = useState('VALIDEE');
  const [commentaire, setCommentaire] = useState('');
  const [bilan, setBilan] = useState('');

  useEffect(() => {
    detailActivite(token, id)
      .then((a) => {
        setActivite(a);
        setTitre(a.titre);
        setLieu(a.lieu ?? '');
        setDebut(pourSaisie(a.date_debut));
        setFin(pourSaisie(a.date_fin));
      })
      .catch(() => setErreur('Activité introuvable.'));
  }, [token, id]);

  if (!activite) {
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

  const modifiable = ['PROPOSEE', 'EN_VERIFICATION'].includes(activite.statut);
  const supprimable = ['PROPOSEE', 'REJETEE'].includes(activite.statut);
  const aValider = ['PROPOSEE', 'EN_VERIFICATION'].includes(activite.statut);

  const agir = async (action: () => Promise<Activite>, ok?: () => void) => {
    try {
      setActivite(await action());
      setErreur(null);
      ok?.();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Action impossible.');
    }
  };

  const enregistrer = (event: FormEvent) => {
    event.preventDefault();
    agir(() => modifierActivite(token, activite.id, { titre, lieu, date_debut: debut, date_fin: fin }));
  };

  const supprimer = async () => {
    if (!window.confirm(`Supprimer « ${activite.titre} » ?`)) {
      return;
    }
    try {
      await supprimerActivite(token, activite.id);
      navigate('/activites');
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Suppression impossible.');
    }
  };

  const valider = (event: FormEvent) => {
    event.preventDefault();
    agir(() => validerActivite(token, activite.id, { decision, commentaire: commentaire || undefined }), () =>
      setCommentaire(''),
    );
  };

  const terminer = (event: FormEvent) => {
    event.preventDefault();
    agir(() => terminerActivite(token, activite.id, bilan), () => setBilan(''));
  };

  return (
    <>
      <section>
        <p>
          <Link to="/activites">← Activités</Link>
        </p>
        <h2>
          {activite.titre} <span className={`badge st-${activite.statut}`}>{activite.statut}</span>
        </h2>
        <p className="sous-titre">
          {activite.club.nom} · {activite.date_debut} → {activite.date_fin}
          {activite.lieu && ` · ${activite.lieu}`}
          {activite.salle && ` · ${activite.salle.nom}`}
        </p>
        {activite.description && <p>{activite.description}</p>}
        {activite.bilan && (
          <p>
            <strong>Bilan :</strong> {activite.bilan}
          </p>
        )}
        <Erreur message={erreur} />

        {modifiable && (
          <details className="pliable">
            <summary>Modifier</summary>
            <form onSubmit={enregistrer} className="formulaire">
              <label>
                Titre
                <input value={titre} onChange={(e) => setTitre(e.target.value)} maxLength={200} />
              </label>
              <label>
                Lieu
                <input value={lieu} onChange={(e) => setLieu(e.target.value)} maxLength={255} />
              </label>
              <label>
                Début
                <input type="datetime-local" value={debut} onChange={(e) => setDebut(e.target.value)} />
              </label>
              <label>
                Fin
                <input type="datetime-local" value={fin} onChange={(e) => setFin(e.target.value)} />
              </label>
              <button type="submit">Enregistrer</button>
            </form>
          </details>
        )}

        {supprimable && (
          <p>
            <button type="button" className="secondaire" onClick={supprimer}>
              Supprimer
            </button>
          </p>
        )}
      </section>

      <section>
        <h3>Pilotage</h3>
        {aValider && peutValider(user) && (
          <form onSubmit={valider} className="formulaire panneau">
            <h4>Décision de validation</h4>
            <label>
              Décision
              <select value={decision} onChange={(e) => setDecision(e.target.value)}>
                {DECISIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Commentaire
              <textarea value={commentaire} onChange={(e) => setCommentaire(e.target.value)} rows={2} />
            </label>
            <button type="submit">Décider</button>
          </form>
        )}
        {activite.statut === 'VALIDEE' && peutPiloterActivite(user) && (
          <p>
            <button type="button" onClick={() => agir(() => demarrerActivite(token, activite.id))}>
              Démarrer l'activité
            </button>
          </p>
        )}
        {activite.statut === 'EN_COURS' && peutPiloterActivite(user) && (
          <form onSubmit={terminer} className="formulaire panneau">
            <h4>Terminer (bilan exigé)</h4>
            <label>
              Bilan
              <textarea value={bilan} onChange={(e) => setBilan(e.target.value)} required rows={3} />
            </label>
            <button type="submit">Terminer</button>
          </form>
        )}
        {activite.statut === 'TERMINEE' && peutEcrireClubs(user) && (
          <p>
            <button type="button" onClick={() => agir(() => archiverActivite(token, activite.id))}>
              Archiver
            </button>
          </p>
        )}
      </section>

      <section>
        <h3>Décisions ({activite.validations?.length ?? 0})</h3>
        <table className="liste">
          <thead>
            <tr>
              <th>Date</th>
              <th>Décision</th>
              <th>Valideur</th>
              <th>Commentaire</th>
            </tr>
          </thead>
          <tbody>
            {(activite.validations ?? []).map((v) => (
              <tr key={v.id}>
                <td>{v.date_decision}</td>
                <td>
                  <span className={`badge st-${v.decision}`}>{v.decision}</span>
                </td>
                <td>
                  {v.valideur.prenom} {v.valideur.nom}
                </td>
                <td>{v.commentaire}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
