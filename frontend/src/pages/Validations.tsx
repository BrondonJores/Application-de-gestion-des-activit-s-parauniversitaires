import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { listeActivites, validerActivite } from '../api/activites';
import { ApiError } from '../api/client';
import type { Activite } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { AnalyseValidation } from '../components/AnalyseValidation';
import { Modale } from '../components/Modale';
import { libelleStatut } from '../components/statuts';
import { formaterDate } from '../components/dates';
import { usePaginationLocale } from '../components/usePaginationLocale';
import { useNotifications } from '../notifications/useNotifications';

const DECISIONS = ['VALIDEE', 'REJETEE', 'MISE_EN_VERIFICATION'];

async function toutes(token: string | null, statut: string): Promise<Activite[]> {
  const liste: Activite[] = [];
  let page = 1;
  let last = 1;
  do {
    const lot = await listeActivites(token, { statut, page });
    liste.push(...lot.data);
    last = lot.meta.last_page;
    page += 1;
  } while (page <= last);
  return liste;
}

export function Validations() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [proposees, setProposees] = useState<Activite[]>([]);
  const [verification, setVerification] = useState<Activite[]>([]);
  const [cible, setCible] = useState<Activite | null>(null);
  const [analyse, setAnalyse] = useState<Activite | null>(null);
  const [decision, setDecision] = useState('VALIDEE');
  const [commentaire, setCommentaire] = useState('');
  const [decisionCours, setDecisionCours] = useState(false);
  const proposeesPaginees = usePaginationLocale(proposees, 10);
  const verificationPaginee = usePaginationLocale(verification, 10);

  const charger = async () => {
    try {
      setProposees(await toutes(token, 'PROPOSEE'));
      setVerification(await toutes(token, 'EN_VERIFICATION'));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
    }
  };

  useEffect(() => {
    toutes(token, 'PROPOSEE')
      .then(setProposees)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement impossible.' }));
    toutes(token, 'EN_VERIFICATION')
      .then(setVerification)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement impossible.' }));
  }, [token, notifier]);

  const ouvrir = (activite: Activite) => {
    setCible(activite);
    setDecision('VALIDEE');
    setCommentaire('');
  };

  const decider = async (event: FormEvent) => {
    event.preventDefault();
    if (!cible) {
      return;
    }
    setDecisionCours(true);
    try {
      const decisionChoisie = decision;
      await validerActivite(token, cible.id, {
        decision: decisionChoisie,
        commentaire: commentaire || undefined,
      });
      const cibleId = cible.id;
      setCible(null);
      await charger();
      notifier({
        ton: 'succes',
        titre: `« ${cible.titre} » : ${libelleStatut(decisionChoisie)}.`,
        action: { etiquette: "Voir l'activité", lien: `/activites/${cibleId}` },
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Décision impossible.' });
    } finally {
      setDecisionCours(false);
    }
  };

  const bloc = (titre: string, liste: Activite[], visibles: Activite[], navigation: ReactNode) => (
    <>
      <h3>
        {titre} ({liste.length})
      </h3>
      {liste.length === 0 ? (
        <p className="sous-titre">Rien en attente.</p>
      ) : (
        <table className="liste">
          <thead>
            <tr>
              <th>Activité</th>
              <th>Club</th>
              <th>Début</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((a) => (
              <tr key={a.id}>
                <td>
                  <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                </td>
                <td>{a.club.nom}</td>
                <td>{formaterDate(a.date_debut)}</td>
                <td className="actions">
                  <button type="button" className="secondaire" onClick={() => setAnalyse(a)}>
                    Analyser
                  </button>
                  <button type="button" onClick={() => ouvrir(a)}>
                    Décider
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {liste.length > 10 && navigation}
    </>
  );

  return (
    <section>
      <h2>Validations</h2>
      {bloc('Proposées', proposees, proposeesPaginees.elements, proposeesPaginees.navigation)}
      {bloc('En vérification', verification, verificationPaginee.elements, verificationPaginee.navigation)}

      {analyse && (
        <AnalyseValidation id={analyse.id} titre={analyse.titre} onFermer={() => setAnalyse(null)} />
      )}

      {cible && (
        <Modale
          titre={`Décider : ${cible.titre}`}
          onFermer={() => setCible(null)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setCible(null)} disabled={decisionCours}>
                Annuler
              </button>
              <button type="submit" form="decider-validation" disabled={decisionCours} aria-busy={decisionCours}>
                Décider
              </button>
            </>
          }
        >
          <form id="decider-validation" onSubmit={decider} className="formulaire">
            <p className="sous-titre">
              {cible.club.nom} · {cible.date_debut}
            </p>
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
          </form>
        </Modale>
      )}
    </section>
  );
}
