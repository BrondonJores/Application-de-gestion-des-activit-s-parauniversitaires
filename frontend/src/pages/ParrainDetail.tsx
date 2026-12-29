import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { detailParrain, modifierParrain, supprimerParrain } from '../api/clubs';
import { ApiError } from '../api/client';
import type { Parrain } from '../api/types';
import { peutEcrireClubs } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { teinteDepuis } from '../components/teinte';
import { Confirmer } from '../components/Confirmer';
import { BadgeStatut } from '../components/BadgeStatut';
import { libelleStatut } from '../components/statuts';
import { Modale } from '../components/Modale';
import { usePaginationLocale } from '../components/usePaginationLocale';
import { useNotifications } from '../notifications/useNotifications';

const TYPES = ['PARRAIN', 'MARRAINE', 'EXTERNE'];

export function ParrainDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const navigate = useNavigate();
  const [parrain, setParrain] = useState<Parrain | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const clubsPaginees = usePaginationLocale(parrain?.clubs ?? [], 10);

  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [type, setType] = useState('PARRAIN');
  const [edition, setEdition] = useState(false);
  const [editionCours, setEditionCours] = useState(false);
  const [suppression, setSuppression] = useState(false);
  const [suppressionCours, setSuppressionCours] = useState(false);

  const ecriture = peutEcrireClubs(user);
  const parrainId = Number(id);

  useEffect(() => {
    detailParrain(token, parrainId)
      .then((p) => {
        setParrain(p);
        setNom(p.nom);
        setPrenom(p.prenom);
        setEmail(p.email ?? '');
        setTelephone(p.telephone ?? '');
        setType(p.type);
      })
      .catch(() => {
        setIntrouvable(true);
        notifier({ ton: 'erreur', titre: 'Fiche introuvable.' });
      });
  }, [token, parrainId, notifier]);

  if (!parrain) {
    return (
      <section>
        {introuvable ? (
          <p className="vide">Fiche introuvable.</p>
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

  const enregistrer = async (event: FormEvent) => {
    event.preventDefault();
    setEditionCours(true);
    try {
      const maj = await modifierParrain(token, parrain.id, {
        nom,
        prenom,
        email: email === '' ? undefined : email,
        telephone: telephone === '' ? undefined : telephone,
        type,
      });
      setParrain(maj);
      setEdition(false);
      notifier({ ton: 'succes', titre: 'Fiche mise à jour.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    } finally {
      setEditionCours(false);
    }
  };

  const supprimer = async () => {
    setSuppressionCours(true);
    try {
      const fiche = `${parrain.prenom} ${parrain.nom}`;
      await supprimerParrain(token, parrain.id);
      notifier({ ton: 'succes', titre: `Fiche de « ${fiche} » supprimée.` });
      navigate('/parrains');
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
      setSuppressionCours(false);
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
              <Link to="/parrains">Parrains</Link>
            </li>
            <li aria-current="page">
              {parrain.prenom} {parrain.nom}
            </li>
          </ol>
        </nav>
        <div className="couverture-club" style={{ '--teinte': teinteDepuis(parrain.nom) } as CSSProperties}>
          <Avatar prenom={parrain.prenom} nom={parrain.nom} />
          <div>
            <h2>
              {parrain.prenom} {parrain.nom} <span className="badge">{libelleStatut(parrain.type)}</span>
            </h2>
            <p>{parrain.email ?? 'Aucun email renseigné.'}</p>
          </div>
        </div>
        {ecriture && (
          <div className="actions actions-entete">
            <button type="button" className="secondaire" onClick={() => setEdition(true)}>
              Modifier
            </button>
            <button type="button" className="secondaire" onClick={() => setSuppression(true)}>
              Supprimer
            </button>
          </div>
        )}

        {edition && (
          <Modale
            titre="Modifier la fiche"
            onFermer={() => setEdition(false)}
            actions={
              <>
                <button type="button" className="secondaire" onClick={() => setEdition(false)} disabled={editionCours}>
                  Annuler
                </button>
                <button type="submit" form="modifier-parrain" disabled={editionCours} aria-busy={editionCours}>
                  Enregistrer
                </button>
              </>
            }
          >
            <form id="modifier-parrain" onSubmit={enregistrer} className="formulaire">
              <label>
                Nom *
                <input value={nom} onChange={(e) => setNom(e.target.value)} required maxLength={100} />
              </label>
              <label>
                Prénom *
                <input value={prenom} onChange={(e) => setPrenom(e.target.value)} required maxLength={100} />
              </label>
              <label>
                Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
              </label>
              <label>
                Téléphone
                <input value={telephone} onChange={(e) => setTelephone(e.target.value)} maxLength={30} />
              </label>
              <label>
                Type
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {libelleStatut(t)}
                    </option>
                  ))}
                </select>
              </label>
            </form>
          </Modale>
        )}

        {suppression && (
          <Confirmer
            titre="Supprimer cette fiche ?"
            message={`La fiche de « ${parrain.prenom} ${parrain.nom} » sera définitivement supprimée. Cette action est irréversible.`}
            confirmer="Supprimer"
            danger
            enCours={suppressionCours}
            onConfirmer={supprimer}
            onFermer={() => setSuppression(false)}
          />
        )}
      </section>

      <section className="carte" aria-label="Coordonnées">
        <h3>Coordonnées</h3>
        <div className="ligne-reglage">
          <span>Email</span>
          <strong>{parrain.email ?? '—'}</strong>
        </div>
        <div className="ligne-reglage">
          <span>Téléphone</span>
          <strong>{parrain.telephone ?? '—'}</strong>
        </div>
        <div className="ligne-reglage">
          <span>Type</span>
          <span className="badge">{libelleStatut(parrain.type)}</span>
        </div>
      </section>

      <section aria-label="Clubs suivis">
        <h3>Clubs suivis ({parrain.clubs?.length ?? 0})</h3>
        {(parrain.clubs?.length ?? 0) === 0 ? (
          <p className="vide">Aucun club suivi pour le moment.</p>
        ) : (
          <>
            <table className="liste">
              <thead>
                <tr>
                  <th>Club</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {clubsPaginees.elements.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link to={`/clubs/${c.id}`}>{c.nom}</Link>
                    </td>
                    <td>
                      <BadgeStatut code={c.statut} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(parrain.clubs?.length ?? 0) > 10 && clubsPaginees.navigation}
          </>
        )}
      </section>
    </>
  );
}
