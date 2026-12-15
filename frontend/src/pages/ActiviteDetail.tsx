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
import { Confirmer } from '../components/Confirmer';
import { Modale } from '../components/Modale';
import { useNotifications } from '../notifications/useNotifications';

const DECISIONS = ['VALIDEE', 'REJETEE', 'MISE_EN_VERIFICATION'];

const ETAPES = ['PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];

const pourSaisie = (d: string | null) => (d ?? '').replace(' ', 'T');

export function ActiviteDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const navigate = useNavigate();
  const [activite, setActivite] = useState<Activite | null>(null);
  const [introuvable, setIntrouvable] = useState(false);

  const [titre, setTitre] = useState('');
  const [lieu, setLieu] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [decision, setDecision] = useState('VALIDEE');
  const [commentaire, setCommentaire] = useState('');
  const [bilan, setBilan] = useState('');
  const [edition, setEdition] = useState(false);
  const [editionCours, setEditionCours] = useState(false);
  const [suppression, setSuppression] = useState(false);
  const [suppressionCours, setSuppressionCours] = useState(false);

  useEffect(() => {
    detailActivite(token, id)
      .then((a) => {
        setActivite(a);
        setTitre(a.titre);
        setLieu(a.lieu ?? '');
        setDebut(pourSaisie(a.date_debut));
        setFin(pourSaisie(a.date_fin));
      })
      .catch(() => {
        setIntrouvable(true);
        notifier({ ton: 'erreur', titre: 'Activité introuvable.' });
      });
  }, [token, id, notifier]);

  if (!activite) {
    return (
      <section>
        {introuvable ? (
          <p className="vide">Activité introuvable.</p>
        ) : (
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

  const agir = async (action: () => Promise<Activite>, succes?: string): Promise<boolean> => {
    try {
      setActivite(await action());
      if (succes) {
        notifier({ ton: 'succes', titre: succes });
      }
      return true;
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
      return false;
    }
  };

  const enregistrer = async (event: FormEvent) => {
    event.preventDefault();
    setEditionCours(true);
    const ok = await agir(
      () => modifierActivite(token, activite.id, { titre, lieu, date_debut: debut, date_fin: fin }),
      'Activité mise à jour.',
    );
    setEditionCours(false);
    if (ok) {
      setEdition(false);
    }
  };

  const supprimer = async () => {
    setSuppressionCours(true);
    try {
      const titreSupprime = activite.titre;
      await supprimerActivite(token, activite.id);
      notifier({ ton: 'succes', titre: `Activité « ${titreSupprime} » supprimée.` });
      navigate('/activites');
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
      setSuppressionCours(false);
    }
  };

  const valider = async (event: FormEvent) => {
    event.preventDefault();
    const decisionChoisie = decision;
    const ok = await agir(
      () => validerActivite(token, activite.id, { decision: decisionChoisie, commentaire: commentaire || undefined }),
      `Décision ${decisionChoisie} enregistrée.`,
    );
    if (ok) {
      setCommentaire('');
    }
  };

  const terminer = async (event: FormEvent) => {
    event.preventDefault();
    const ok = await agir(() => terminerActivite(token, activite.id, bilan), 'Activité terminée.');
    if (ok) {
      setBilan('');
    }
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
          modifiable ||
          supprimable) && (
          <div className="actions actions-entete">
            {activite.statut === 'VALIDEE' && peutPiloterActivite(user) && (
              <button
                type="button"
                onClick={() => agir(() => demarrerActivite(token, activite.id), 'Activité démarrée.')}
              >
                Démarrer l&apos;activité
              </button>
            )}
            {activite.statut === 'TERMINEE' && peutEcrireClubs(user) && (
              <button
                type="button"
                onClick={() => agir(() => archiverActivite(token, activite.id), 'Activité archivée.')}
              >
                Archiver
              </button>
            )}
            {modifiable && (
              <button type="button" className="secondaire" onClick={() => setEdition(true)}>
                Modifier
              </button>
            )}
            {supprimable && (
              <button type="button" className="secondaire" onClick={() => setSuppression(true)}>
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

        {edition && (
          <Modale
            titre="Modifier l'activité"
            onFermer={() => setEdition(false)}
            actions={
              <>
                <button type="button" className="secondaire" onClick={() => setEdition(false)} disabled={editionCours}>
                  Annuler
                </button>
                <button type="submit" form="modifier-activite" disabled={editionCours} aria-busy={editionCours}>
                  Enregistrer
                </button>
              </>
            }
          >
            <form id="modifier-activite" onSubmit={enregistrer} className="formulaire">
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
            </form>
          </Modale>
        )}

        {suppression && (
          <Confirmer
            titre="Supprimer l'activité ?"
            message={`« ${activite.titre} » sera définitivement supprimée. Cette action est irréversible.`}
            confirmer="Supprimer"
            danger
            enCours={suppressionCours}
            onConfirmer={supprimer}
            onFermer={() => setSuppression(false)}
          />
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
