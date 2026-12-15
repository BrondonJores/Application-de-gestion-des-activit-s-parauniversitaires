import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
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
import { Avatar, MonogrammeClub } from '../components/Avatar';
import { teinteDepuis } from '../components/teinte';
import { Erreur } from '../components/Erreur';

const DECISIONS = ['VALIDEE', 'REJETEE', 'MISE_EN_VERIFICATION'];

const ETAPES = ['PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];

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
  const peutDecider = aValider && peutValider(user);
  const peutTerminer = activite.statut === 'EN_COURS' && peutPiloterActivite(user);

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
        <nav aria-label="Fil d'Ariane">
          <ol className="fil-ariane">
            <li>
              <Link to="/">Accueil</Link>
            </li>
            <li>
              <Link to="/activites">Activités</Link>
            </li>
            <li aria-current="page">{activite.titre}</li>
          </ol>
        </nav>
        <div className="couverture-club" style={{ '--teinte': teinteDepuis(activite.club.nom) } as CSSProperties}>
          <MonogrammeClub nom={activite.club.nom} />
          <div>
            <h2>
              {activite.titre} <span className={`badge st-${activite.statut}`}>{activite.statut}</span>
            </h2>
            <p className="sous-titre">
              <Link to={`/clubs/${activite.club.id}`}>{activite.club.nom}</Link>
              {' · '}
              <time dateTime={activite.date_debut ?? undefined}>{activite.date_debut}</time>
              {' → '}
              <time dateTime={activite.date_fin ?? undefined}>{activite.date_fin}</time>
              {activite.lieu && ` · ${activite.lieu}`}
              {activite.salle && (
                <>
                  {' · '} <span className="badge">{activite.salle.nom}</span>
                </>
              )}
            </p>
          </div>
        </div>
        <ol className="frise" aria-label="Cycle de vie">
          {(activite.statut === 'REJETEE'
            ? ['PROPOSEE', 'EN_VERIFICATION', 'REJETEE']
            : ETAPES
          ).map((etape, i, toutes) => {
            const index = toutes.indexOf(activite.statut);
            const classe =
              etape === 'REJETEE' ? 'rejetee' : i < index ? 'faite' : i === index ? 'actuelle' : '';
            return (
              <li
                key={etape}
                className={`etape${i > 0 ? ' suite' : ''}${classe ? ` ${classe}` : ''}`}
                aria-current={classe === 'actuelle' ? 'step' : undefined}
              >
                {etape}
              </li>
            );
          })}
        </ol>
        {((activite.statut === 'VALIDEE' && peutPiloterActivite(user)) ||
          (activite.statut === 'TERMINEE' && peutEcrireClubs(user)) ||
          supprimable) && (
          <div className="actions">
            {activite.statut === 'VALIDEE' && peutPiloterActivite(user) && (
              <button type="button" onClick={() => agir(() => demarrerActivite(token, activite.id))}>
                Démarrer l&apos;activité
              </button>
            )}
            {activite.statut === 'TERMINEE' && peutEcrireClubs(user) && (
              <button type="button" onClick={() => agir(() => archiverActivite(token, activite.id))}>
                Archiver
              </button>
            )}
            {supprimable && (
              <button type="button" className="secondaire" onClick={supprimer}>
                Supprimer
              </button>
            )}
          </div>
        )}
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

      </section>

      <section>
        <h3>Pilotage</h3>
        {!peutDecider && !peutTerminer ? (
          <p className="vide">Aucune action de pilotage disponible.</p>
        ) : (
          <div className="carte">
            <div className="grille-2">
              {peutDecider && (
                <form onSubmit={valider} className="formulaire">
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
              {peutTerminer && (
                <form onSubmit={terminer} className="formulaire">
                  <h4>Terminer (bilan exigé)</h4>
                  <label>
                    Bilan
                    <textarea value={bilan} onChange={(e) => setBilan(e.target.value)} required rows={3} />
                  </label>
                  <button type="submit">Terminer</button>
                </form>
              )}
            </div>
          </div>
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
                  <span className="cellule-personne">
                    <Avatar prenom={v.valideur.prenom} nom={v.valideur.nom} petit />
                    <span>
                      {v.valideur.prenom} {v.valideur.nom}
                    </span>
                  </span>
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
