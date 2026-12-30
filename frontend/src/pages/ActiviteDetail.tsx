import { useEffect, useState } from 'react';
import type { ChangeEvent, CSSProperties, FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  archiverActivite,
  demarrerActivite,
  detailActivite,
  envoyerImageActivite,
  modifierActivite,
  retirerImageActivite,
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
import { AnalyseValidation } from '../components/AnalyseValidation';
import { ChampTags } from '../components/ChampTags';
import { Confirmer } from '../components/Confirmer';
import { Icone } from '../components/Icone';
import { LigneVide } from '../components/LigneVide';
import { BadgeStatut } from '../components/BadgeStatut';
import { SectionGalerie } from '../components/SectionGalerie';
import { libelleStatut } from '../components/statuts';
import { formaterDate } from '../components/dates';
import { Modale } from '../components/Modale';
import { usePaginationLocale } from '../components/usePaginationLocale';
import { useNotifications } from '../notifications/useNotifications';

const DECISIONS = ['VALIDEE', 'REJETEE', 'MISE_EN_VERIFICATION'];

const ETAPES = ['PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];

const POIDS_MAX = 2 * 1024 * 1024;

const pourSaisie = (d: string | null) => (d ?? '').replace(' ', 'T');

export function ActiviteDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const navigate = useNavigate();
  const [activite, setActivite] = useState<Activite | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const validationsPaginees = usePaginationLocale(activite?.validations ?? [], 10);

  const [titre, setTitre] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [lieu, setLieu] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [decision, setDecision] = useState('VALIDEE');
  const [commentaire, setCommentaire] = useState('');
  const [bilan, setBilan] = useState('');
  const [edition, setEdition] = useState(false);
  const [editionCours, setEditionCours] = useState(false);
  const [suppression, setSuppression] = useState(false);
  const [suppressionCours, setSuppressionCours] = useState(false);
  const [analyse, setAnalyse] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [visuelCours, setVisuelCours] = useState(false);

  useEffect(() => {
    detailActivite(token, id)
      .then((a) => {
        setActivite(a);
        setTitre(a.titre);
        setTags(a.tags);
        setLieu(a.lieu ?? '');
        setDescription(a.description ?? '');
        setBudget(a.budget_previsionnel ?? '');
        setDebut(pourSaisie(a.date_debut));
        setFin(pourSaisie(a.date_fin));
      })
      .catch(() => {
        setIntrouvable(true);
        notifier({ ton: 'erreur', titre: 'Activité introuvable.' });
      });
  }, [token, id, notifier]);

  useEffect(() => {
    return () => {
      if (apercu) {
        URL.revokeObjectURL(apercu);
      }
    };
  }, [apercu]);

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
    if (fin < debut) {
      notifier({ ton: 'alerte', titre: 'La fin doit suivre le début.' });
      return;
    }
    setEditionCours(true);
    const ok = await agir(
      () =>
        modifierActivite(token, activite.id, {
          titre,
          tags,
          lieu,
          description,
          budget_previsionnel: budget === '' ? undefined : Number(budget),
          date_debut: debut,
          date_fin: fin,
        }),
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

  const choisirPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const fichier = event.target.files?.[0] ?? null;
    if (!fichier) {
      return;
    }
    if (!fichier.type.startsWith('image/')) {
      notifier({ ton: 'alerte', titre: 'Choisissez un fichier image.' });
      return;
    }
    if (fichier.size > POIDS_MAX) {
      notifier({ ton: 'alerte', titre: 'Image trop lourde (2 Mo maximum).' });
      return;
    }
    if (apercu) {
      URL.revokeObjectURL(apercu);
    }
    setApercu(URL.createObjectURL(fichier));
    setPhoto(fichier);
  };

  const enregistrerVisuel = async () => {
    if (!photo) {
      return;
    }
    setVisuelCours(true);
    try {
      setActivite(await envoyerImageActivite(token, activite.id, photo));
      if (apercu) {
        URL.revokeObjectURL(apercu);
      }
      setApercu(null);
      setPhoto(null);
      notifier({ ton: 'succes', titre: 'Visuel mis à jour.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Envoi impossible.' });
    } finally {
      setVisuelCours(false);
    }
  };

  const retirerVisuel = async () => {
    setVisuelCours(true);
    try {
      setActivite(await retirerImageActivite(token, activite.id));
      notifier({ ton: 'succes', titre: 'Visuel retiré.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    } finally {
      setVisuelCours(false);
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
        <div
          className={`couverture-club${activite.image_url ? ' avec-image' : ''}`}
          style={
            {
              '--teinte': teinteDepuis(activite.club.nom),
              ...(activite.image_url ? { backgroundImage: `url(${activite.image_url})` } : {}),
            } as CSSProperties
          }
        >
          <MonogrammeClub nom={activite.club.nom} />
          <div>
            <h2>
              {activite.titre} <BadgeStatut code={activite.statut} />
            </h2>
            <p className="sous-titre">
              <Link to={`/clubs/${activite.club.id}`}>{activite.club.nom}</Link>
              {' · '}
              <time dateTime={activite.date_debut ?? undefined}>{formaterDate(activite.date_debut)}</time>
              {' - '}
              <time dateTime={activite.date_fin ?? undefined}>{formaterDate(activite.date_fin)}</time>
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
                {libelleStatut(etape)}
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
        {activite.tags.length > 0 && (
          <p className="ligne-tags">
            {activite.tags.map((t) => (
              <Link key={t} to={`/activites?tag=${encodeURIComponent(t)}`} className="pastille-tag">
                {t}
              </Link>
            ))}
          </p>
        )}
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
                Tags
                <ChampTags tags={tags} onChanger={setTags} token={token} />
              </label>
              <label>
                Description
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
              </label>
              <label>
                Budget prévisionnel
                <input type="number" min={0} step="0.01" value={budget} onChange={(e) => setBudget(e.target.value)} />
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

      {modifiable && (
        <section className="carte" aria-label="Visuel">
          <h3>Visuel</h3>
          <div className="cadre-photo">
            {apercu || activite.image_url ? (
              <img src={apercu ?? activite.image_url ?? ''} alt="Visuel de l'activité" className="apercu-photo" />
            ) : (
              <div className="photo-vide" aria-hidden="true">
                <Icone nom="image" />
                <span>Aucun visuel</span>
              </div>
            )}
            <div className="actions-photo">
              <label className="bouton-fichier">
                <input type="file" accept="image/*" onChange={choisirPhoto} />
                {activite.image_url || photo ? 'Remplacer' : 'Choisir une image'}
              </label>
              {photo && (
                <button type="button" onClick={enregistrerVisuel} disabled={visuelCours} aria-busy={visuelCours}>
                  Enregistrer
                </button>
              )}
              {!photo && activite.image_url && (
                <button type="button" className="secondaire" onClick={retirerVisuel} disabled={visuelCours}>
                  Retirer
                </button>
              )}
            </div>
            <p className="sous-titre">JPG ou PNG, 2 Mo maximum.</p>
          </div>
        </section>
      )}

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
                          {libelleStatut(d)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Commentaire
                    <textarea value={commentaire} onChange={(e) => setCommentaire(e.target.value)} rows={2} />
                  </label>
                  <div className="actions">
                    <button type="button" className="secondaire" onClick={() => setAnalyse(true)}>
                      Pré-analyser
                    </button>
                    <button type="submit">Décider</button>
                  </div>
                </form>
              )}
              {analyse && (
                <AnalyseValidation id={activite.id} titre={activite.titre} onFermer={() => setAnalyse(false)} />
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
            {validationsPaginees.elements.map((v) => (
              <tr key={v.id}>
                <td>{formaterDate(v.date_decision)}</td>
                <td>
                  <BadgeStatut code={v.decision} />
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
            {(activite.validations ?? []).length === 0 && (
              <LigneVide colonnes={4} message="Aucune décision pour le moment." />
            )}
          </tbody>
        </table>
        {(activite.validations?.length ?? 0) > 10 && validationsPaginees.navigation}
      </section>

      <SectionGalerie cibleType="activite" cibleId={activite.id} peutGerer={peutEcrireClubs(user) || peutPiloterActivite(user)} titre="Album photo de l'événement" />
    </>
  );
}
