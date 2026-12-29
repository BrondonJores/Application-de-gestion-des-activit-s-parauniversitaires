import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { TYPES_CLUB, TYPES_GENERABLES, genererDocument, listeDocuments, supprimerDocument, telechargerDocument } from '../api/documents';
import { ApiError } from '../api/client';
import type { Activite, Club, Document, Paginated, User } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Confirmer } from '../components/Confirmer';
import { LigneVide } from '../components/LigneVide';
import { Pagination } from '../components/Pagination';
import { SelectActivite } from '../components/SelectActivite';
import { libelleStatut } from '../components/statuts';
import { SelectClub } from '../components/SelectClub';
import { SelectUtilisateur } from '../components/SelectUtilisateur';
import { useNotifications } from '../notifications/useNotifications';

const DESCRIPTIONS_DOCUMENTS: Record<string, string> = {
  TROMBINOSCOPE: 'Portrait des membres actifs et du bureau en cours, prêt à imprimer.',
  LISTE_MEMBRES: 'Liste officielle des membres et de leurs fonctions dans le club.',
  AFFICHE: 'Affiche récapitulative de l’activité, de ses dates et de son lieu.',
  PV: 'Procès-verbal de l’activité avec les informations connues à ce jour.',
  ATTESTATION: 'Attestation nominative liée à une activité pour un bénéficiaire.',
};

export function Documents() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Document> | null>(null);
  const [echec, setEchec] = useState(false);

  const [typeNouveau, setTypeNouveau] = useState('TROMBINOSCOPE');
  const [club, setClub] = useState<Club | null>(null);
  const [activite, setActivite] = useState<Activite | null>(null);
  const [beneficiaire, setBeneficiaire] = useState<User | null>(null);
  const [generation, setGeneration] = useState(false);
  const [generationCours, setGenerationCours] = useState(false);
  const [suppression, setSuppression] = useState<Document | null>(null);
  const [suppressionCours, setSuppressionCours] = useState(false);

  const cibleClub = TYPES_CLUB.includes(typeNouveau);
  const filtresActifs = type !== '';

  const reinitialiser = () => {
    setType('');
    setPage(1);
  };

  const charger = async (p = page) => {
    try {
      setListe(await listeDocuments(token, { type, page: p }));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
    }
  };

  useEffect(() => {
    listeDocuments(token, { type, page })
      .then((data) => {
        setListe(data);
      })
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, type, page, notifier]);

  const generer = async (event: FormEvent) => {
    event.preventDefault();
    if (cibleClub && !club) {
      notifier({ ton: 'alerte', titre: 'Choisissez un club.' });
      return;
    }
    if (!cibleClub && !activite) {
      notifier({ ton: 'alerte', titre: 'Choisissez une activité.' });
      return;
    }
    if (typeNouveau === 'ATTESTATION' && !beneficiaire) {
      notifier({ ton: 'alerte', titre: 'Choisissez le bénéficiaire.' });
      return;
    }
    setGenerationCours(true);
    try {
      const typeGenere = typeNouveau;
      await genererDocument(token, {
        type: typeGenere,
        club_id: club?.id,
        activite_id: activite?.id,
        options: beneficiaire ? { user_id: beneficiaire.id } : undefined,
      });
      setClub(null);
      setActivite(null);
      setBeneficiaire(null);
      setGeneration(false);
      setPage(1);
      await charger(1);
      notifier({ ton: 'succes', titre: `Document ${typeGenere} généré.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Génération impossible.' });
    } finally {
      setGenerationCours(false);
    }
  };

  const telecharger = async (document: Document) => {
    try {
      await telechargerDocument(token, document);
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Téléchargement impossible.' });
    }
  };

  const supprimer = async (document: Document) => {
    setSuppressionCours(true);
    try {
      await supprimerDocument(token, document.id);
      setSuppression(null);
      await charger();
      notifier({ ton: 'succes', titre: `Document « ${document.titre} » supprimé.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
    } finally {
      setSuppressionCours(false);
    }
  };

  const peutSupprimer = (document: Document) =>
    user !== null &&
    (document.genere_par === user.id || ['ADMIN', 'ADE'].includes(user.role.code));

  return (
    <section>
      <h2>Documents</h2>
      <div className="barre-outils">
        <label>
          Type
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tous</option>
            {TYPES_GENERABLES.map((t) => (
              <option key={t} value={t}>
                {libelleStatut(t)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="actions actions-entete">
        <button type="button" onClick={() => setGeneration(true)}>
          Générer un document
        </button>
      </div>

      {generation && (
        <section className="carte generateur-document">
          <div className="generateur-document-entete">
            <div>
              <span className="badge">PDF</span>
              <h3>Préparer un document</h3>
              <p className="sous-titre">Choisissez le format puis les informations à inclure.</p>
            </div>
            <button type="button" className="secondaire" onClick={() => setGeneration(false)} disabled={generationCours}>
              Fermer
            </button>
          </div>
          <form id="generer-document" onSubmit={generer} className="formulaire generateur-document-formulaire">
            <label>
              Modèle
              <select
                value={typeNouveau}
                onChange={(e) => {
                  setTypeNouveau(e.target.value);
                  setClub(null);
                  setActivite(null);
                  setBeneficiaire(null);
                }}
              >
                {TYPES_GENERABLES.map((t) => (
                  <option key={t} value={t}>
                    {libelleStatut(t)}
                  </option>
                ))}
              </select>
            </label>
            {cibleClub ? (
              <label>
                Club *
                <SelectClub choix={club} onChoisir={setClub} />
              </label>
            ) : (
              <label>
                Activité *
                <SelectActivite choix={activite} onChoisir={setActivite} />
              </label>
            )}
            {typeNouveau === 'ATTESTATION' && (
              <label>
                Bénéficiaire *
                <SelectUtilisateur choix={beneficiaire} onChoisir={setBeneficiaire} />
              </label>
            )}
            <aside className="apercu-generateur" aria-live="polite">
              <span className="apercu-generateur-icone">PDF</span>
              <div>
                <strong>{libelleStatut(typeNouveau)}</strong>
                <p>{DESCRIPTIONS_DOCUMENTS[typeNouveau]}</p>
                <small>
                  {cibleClub ? club?.nom ?? 'Aucun club sélectionné' : activite?.titre ?? 'Aucune activité sélectionnée'}
                </small>
              </div>
            </aside>
            <div className="actions">
              <button
                type="button"
                className="secondaire"
                onClick={() => setGeneration(false)}
                disabled={generationCours}
              >
                Annuler
              </button>
              <button type="submit" disabled={generationCours} aria-busy={generationCours}>
                {generationCours ? 'Génération…' : 'Générer le PDF'}
              </button>
            </div>
          </form>
        </section>
      )}

      <table className="liste">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Type</th>
            <th>Cible</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((d) => (
            <tr key={d.id}>
              <td>{d.titre}</td>
              <td>
                <span className="badge">{libelleStatut(d.type)}</span>
              </td>
              <td>
                {d.club && <Link to={`/clubs/${d.club.id}`}>{d.club.nom}</Link>}
                {d.activite && <Link to={`/activites/${d.activite.id}`}>{d.activite.titre}</Link>}
              </td>
              <td className="actions">
                <button type="button" onClick={() => telecharger(d)}>
                  Télécharger
                </button>
                {peutSupprimer(d) && (
                  <button type="button" className="secondaire" onClick={() => setSuppression(d)}>
                    Supprimer
                  </button>
                )}
              </td>
            </tr>
          ))}
          {!liste && !echec && (
            <tr>
              <td colSpan={4}>
                <div className="squelette" aria-label="Chargement">
                  <i />
                  <i />
                  <i />
                </div>
              </td>
            </tr>
          )}
          {!liste && echec && <LigneVide colonnes={4} message="Chargement impossible." />}
          {liste && liste.data.length === 0 && (
            <LigneVide
              colonnes={4}
              message={filtresActifs ? 'Aucun résultat pour ces filtres.' : 'Aucun document pour le moment.'}
              onReinitialiser={filtresActifs ? reinitialiser : undefined}
            />
          )}
        </tbody>
      </table>

      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} parPage={liste.meta.per_page} onPage={setPage} />
      )}

      {suppression && (
        <Confirmer
          titre="Supprimer le document ?"
          message={`« ${suppression.titre} » sera définitivement supprimé. Cette action est irréversible.`}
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
