import { useEffect, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listeActivites } from '../../api/activites';
import { detailClub, listeBureaux, listePrix, modifierClub, trombinoscope } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { Club } from '../../api/types';
import { peutEcrireClubs, peutGererMembres } from '../../auth/droits';
import { useAuth } from '../../auth/useAuth';
import { MonogrammeClub } from '../../components/Avatar';
import { teinteDepuis } from '../../components/teinte';
import { Icone } from '../../components/Icone';
import { Modale } from '../../components/Modale';
import { useNotifications } from '../../notifications/useNotifications';
import { SectionBureaux } from './SectionBureaux';
import { SectionMembres } from './SectionMembres';
import { SectionParrainages } from './SectionParrainages';
import { SectionPrix } from './SectionPrix';
import { SectionTrombinoscope } from './SectionTrombinoscope';

const STATUTS = ['ACTIF', 'EN_SOMMEIL', 'DISSOUS'];

export function ClubDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [club, setClub] = useState<Club | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const [stats, setStats] = useState<{ membres: number; bureaux: number; prix: number; activites: number } | null>(
    null,
  );
  const [sigle, setSigle] = useState('');
  const [description, setDescription] = useState('');
  const [statut, setStatut] = useState('ACTIF');
  const [edition, setEdition] = useState(false);
  const [editionCours, setEditionCours] = useState(false);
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
      .catch(() => {
        setIntrouvable(true);
        notifier({ ton: 'erreur', titre: 'Club introuvable.' });
      });
  }, [token, id, notifier]);

  useEffect(() => {
    Promise.all([
      trombinoscope(token, id),
      listeBureaux(token, id),
      listePrix(token, id),
      listeActivites(token, { club_id: id, page: 1 }),
    ])
      .then(([trombi, bureaux, prix, activites]) =>
        setStats({
          membres: trombi.membres.length,
          bureaux: bureaux.length,
          prix: prix.length,
          activites: activites.meta.total,
        }),
      )
      .catch(() => setStats(null));
  }, [token, id]);

  const enregistrer = async (event: FormEvent) => {
    event.preventDefault();
    if (!club) {
      return;
    }
    setEditionCours(true);
    try {
      setClub(await modifierClub(token, club.id, { sigle, description, statut }));
      setEdition(false);
      notifier({ ton: 'succes', titre: 'Club mis à jour.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    } finally {
      setEditionCours(false);
    }
  };

  if (!club) {
    return (
      <section>
        {introuvable ? (
          <p className="vide">Club introuvable.</p>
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

  return (
    <>
      <section>
        <nav aria-label="Fil d'Ariane">
          <ol className="fil-ariane">
            <li>
              <Link to="/">Accueil</Link>
            </li>
            <li>
              <Link to="/clubs">Clubs</Link>
            </li>
            <li aria-current="page">{club.nom}</li>
          </ol>
        </nav>
        <div className="couverture-club" style={{ '--teinte': teinteDepuis(club.nom) } as CSSProperties}>
          <MonogrammeClub sigle={club.sigle} nom={club.nom} />
          <div>
            <h2>
              {club.nom} {club.sigle && <span className="badge">{club.sigle}</span>}{' '}
              <span className={`badge st-${club.statut}`}>{club.statut}</span>
            </h2>
            {club.description && <p>{club.description}</p>}
          </div>
        </div>
        {stats && (
          <div className="stats">
            <div className="stat">
              <span className="stat-tete">
                <span className="pastille bleu">
                  <Icone nom="clubs" />
                </span>
              </span>
              <strong>{stats.membres}</strong>
              <span>membres</span>
            </div>
            <div className="stat">
              <span className="stat-tete">
                <span className="pastille vert">
                  <Icone nom="journal" />
                </span>
              </span>
              <strong>{stats.bureaux}</strong>
              <span>bureaux</span>
            </div>
            <div className="stat">
              <span className="stat-tete">
                <span className="pastille ambre">
                  <Icone nom="trophee" />
                </span>
              </span>
              <strong>{stats.prix}</strong>
              <span>prix</span>
            </div>
            <div className="stat">
              <span className="stat-tete">
                <span className="pastille ciel">
                  <Icone nom="activites" />
                </span>
              </span>
              <strong>{stats.activites}</strong>
              <span>activités</span>
            </div>
          </div>
        )}
        {ecriture && (
          <div className="actions actions-entete">
            <button type="button" className="secondaire" onClick={() => setEdition(true)}>
              Modifier le club
            </button>
          </div>
        )}

        {edition && (
          <Modale
            titre="Modifier le club"
            onFermer={() => setEdition(false)}
            actions={
              <>
                <button type="button" className="secondaire" onClick={() => setEdition(false)} disabled={editionCours}>
                  Annuler
                </button>
                <button type="submit" form="modifier-club" disabled={editionCours} aria-busy={editionCours}>
                  Enregistrer
                </button>
              </>
            }
          >
            <form id="modifier-club" onSubmit={enregistrer} className="formulaire">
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
            </form>
          </Modale>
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