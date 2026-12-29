import { useEffect, useState } from 'react';
import type { ChangeEvent, CSSProperties, FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listeActivites } from '../../api/activites';
import { detailClub, envoyerImageClub, listeBureaux, listePrix, modifierClub, retirerImageClub, trombinoscope } from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { Club } from '../../api/types';
import { peutEcrireClubs, peutGererMembres } from '../../auth/droits';
import { useAuth } from '../../auth/useAuth';
import { MonogrammeClub } from '../../components/Avatar';
import { teinteDepuis } from '../../components/teinte';
import { Icone } from '../../components/Icone';
import { BadgeStatut } from '../../components/BadgeStatut';
import { libelleStatut } from '../../components/statuts';
import { Modale } from '../../components/Modale';
import { useNotifications } from '../../notifications/useNotifications';
import { SectionBureaux } from './SectionBureaux';
import { SectionMembres } from './SectionMembres';
import { SectionParrainages } from './SectionParrainages';
import { SectionPrix } from './SectionPrix';
import { SectionTrombinoscope } from './SectionTrombinoscope';

const STATUTS = ['ACTIF', 'EN_SOMMEIL', 'DISSOUS'];

const POIDS_MAX = 2 * 1024 * 1024;
const TYPES_IMAGE = ['image/jpeg', 'image/png', 'image/webp'];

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
  const [photo, setPhoto] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [visuelCours, setVisuelCours] = useState(false);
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

  useEffect(() => {
    return () => {
      if (apercu) {
        URL.revokeObjectURL(apercu);
      }
    };
  }, [apercu]);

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

  const choisirPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const fichier = event.target.files?.[0] ?? null;
    if (!fichier) {
      return;
    }
    if (!TYPES_IMAGE.includes(fichier.type)) {
      notifier({ ton: 'alerte', titre: 'Formats acceptés : JPEG, PNG ou WebP.' });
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
    if (!club || !photo) {
      return;
    }
    setVisuelCours(true);
    try {
      setClub(await envoyerImageClub(token, club.id, photo));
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
    if (!club) {
      return;
    }
    setVisuelCours(true);
    try {
      setClub(await retirerImageClub(token, club.id));
      notifier({ ton: 'succes', titre: 'Visuel retiré.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Action impossible.' });
    } finally {
      setVisuelCours(false);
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
        <div
          className={`couverture-club${club.image_url ? ' avec-image' : ''}`}
          style={
            {
              '--teinte': teinteDepuis(club.nom),
              ...(club.image_url ? { backgroundImage: `url(${club.image_url})` } : {}),
            } as CSSProperties
          }
        >
          <MonogrammeClub sigle={club.sigle} nom={club.nom} />
          <div>
            <h2>
              {club.nom} {club.sigle && <span className="badge">{club.sigle}</span>}{' '}
              <BadgeStatut code={club.statut} />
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
                      {libelleStatut(s)}
                    </option>
                  ))}
                </select>
              </label>
            </form>
          </Modale>
        )}
      </section>

      {ecriture && (
        <section className="carte" aria-label="Visuel">
          <h3>Visuel</h3>
          <div className="cadre-photo">
            {apercu || club.image_url ? (
              <img src={apercu ?? club.image_url ?? ''} alt="Visuel du club" className="apercu-photo" />
            ) : (
              <div className="photo-vide" aria-hidden="true">
                <Icone nom="image" />
                <span>Aucun visuel</span>
              </div>
            )}
            <div className="actions-photo">
              <label className="bouton-fichier">
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choisirPhoto} />
                {club.image_url || photo ? 'Remplacer' : 'Choisir une image'}
              </label>
              {photo && (
                <button type="button" onClick={enregistrerVisuel} disabled={visuelCours} aria-busy={visuelCours}>
                  Enregistrer
                </button>
              )}
              {!photo && club.image_url && (
                <button type="button" className="secondaire" onClick={retirerVisuel} disabled={visuelCours}>
                  Retirer
                </button>
              )}
            </div>
            <p className="sous-titre">JPEG, PNG ou WebP; 2 Mo maximum.</p>
          </div>
        </section>
      )}

      <SectionTrombinoscope clubId={id} />
      <SectionMembres clubId={id} ecriture={gestionMembres} compact />
      <SectionBureaux clubId={id} ecriture={ecriture} />
      <SectionParrainages clubId={id} ecriture={ecriture} />
      <SectionPrix clubId={id} ecriture={gestionMembres} />
    </>
  );
}