import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { listeActivites, validerActivite } from '../api/activites';
import { ApiError } from '../api/client';
import type { Activite } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Erreur } from '../components/Erreur';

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
  const [proposees, setProposees] = useState<Activite[]>([]);
  const [verification, setVerification] = useState<Activite[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [decision, setDecision] = useState<Record<number, string>>({});
  const [commentaire, setCommentaire] = useState<Record<number, string>>({});

  const charger = async () => {
    try {
      setProposees(await toutes(token, 'PROPOSEE'));
      setVerification(await toutes(token, 'EN_VERIFICATION'));
      setErreur(null);
    } catch {
      setErreur('Chargement impossible.');
    }
  };

  useEffect(() => {
    toutes(token, 'PROPOSEE')
      .then(setProposees)
      .catch(() => setErreur('Chargement impossible.'));
    toutes(token, 'EN_VERIFICATION')
      .then(setVerification)
      .catch(() => setErreur('Chargement impossible.'));
  }, [token]);

  const decider = (activite: Activite) => async (event: FormEvent) => {
    event.preventDefault();
    try {
      await validerActivite(token, activite.id, {
        decision: decision[activite.id] ?? 'VALIDEE',
        commentaire: commentaire[activite.id] || undefined,
      });
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Décision impossible.');
    }
  };

  const bloc = (titre: string, liste: Activite[]) => (
    <>
      <h3>
        {titre} ({liste.length})
      </h3>
      {liste.length === 0 && <p className="sous-titre">Rien en attente.</p>}
      {liste.map((a) => (
        <details key={a.id} className="pliable">
          <summary>
            <Link to={`/activites/${a.id}`}>{a.titre}</Link> · {a.club.nom} · {a.date_debut}
          </summary>
          <form onSubmit={decider(a)} className="formulaire">
            <label>
              Décision
              <select
                value={decision[a.id] ?? 'VALIDEE'}
                onChange={(e) => setDecision((d) => ({ ...d, [a.id]: e.target.value }))}
              >
                {DECISIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Commentaire
              <textarea
                value={commentaire[a.id] ?? ''}
                onChange={(e) => setCommentaire((c) => ({ ...c, [a.id]: e.target.value }))}
                rows={2}
              />
            </label>
            <button type="submit">Décider</button>
          </form>
        </details>
      ))}
    </>
  );

  return (
    <section>
      <h2>Validations</h2>
      <Erreur message={erreur} />
      {bloc('Proposées', proposees)}
      {bloc('En vérification', verification)}
    </section>
  );
}
