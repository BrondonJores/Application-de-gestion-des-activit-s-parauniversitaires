import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ajouterMembre,
  listeMembres,
  modifierMembre,
  modifierPhotoMembre,
  retirerMembre,
} from '../../api/clubs';
import { ApiError } from '../../api/client';
import type { ClubMembre, User } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Avatar } from '../../components/Avatar';
import { Confirmer } from '../../components/Confirmer';
import { LigneVide } from '../../components/LigneVide';
import { Modale } from '../../components/Modale';
import { BadgeStatut } from '../../components/BadgeStatut';
import { formaterJour } from '../../components/dates';
import { SelectUtilisateur } from '../../components/SelectUtilisateur';
import { usePaginationLocale } from '../../components/usePaginationLocale';
import { useNotifications } from '../../notifications/useNotifications';

type Props = {
  clubId: string;
  ecriture: boolean;
  compact?: boolean;
};

const TYPES_PHOTO = ['image/jpeg', 'image/png', 'image/webp'];
const POIDS_MAX_PHOTO = 2 * 1024 * 1024;

export function SectionMembres({ clubId, ecriture, compact = false }: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [membres, setMembres] = useState<ClubMembre[]>([]);
  const [choix, setChoix] = useState<User | null>(null);
  const [fonction, setFonction] = useState('Membre');
  const [adhesion, setAdhesion] = useState(() => new Date().toISOString().slice(0, 10));
  const [recherche, setRecherche] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('');
  const [statut, setStatut] = useState('ACTIF');
  const [photo, setPhoto] = useState<File | null>(null);
  const [apercuPhoto, setApercuPhoto] = useState<string | null>(null);
  const [ajout, setAjout] = useState(false);
  const [ajoutCours, setAjoutCours] = useState(false);
  const [photoMembreCours, setPhotoMembreCours] = useState<number | null>(null);
  const [retrait, setRetrait] = useState<ClubMembre | null>(null);
  const [retraitCours, setRetraitCours] = useState(false);

  const excluIds = useMemo(() => membres.map((m) => m.user.id), [membres]);
  const membresFiltres = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase();
    return membres.filter((m) => {
      const nom = `${m.user.prenom} ${m.user.nom}`.toLocaleLowerCase();
      const correspondRecherche =
        terme === '' ||
        nom.includes(terme) ||
        m.user.email.toLocaleLowerCase().includes(terme) ||
        m.fonction.toLocaleLowerCase().includes(terme);
      return correspondRecherche && (!filtreStatut || m.statut === filtreStatut);
    });
  }, [membres, recherche, filtreStatut]);
  const pagination = usePaginationLocale(membresFiltres, compact ? 5 : 10);
  const membresAffiches = compact ? membresFiltres.slice(0, 5) : pagination.elements;

  const charger = async () => {
    try {
      setMembres(await listeMembres(token, clubId));
    } catch {
      notifier({ ton: 'erreur', titre: 'Chargement des membres impossible.' });
    }
  };

  useEffect(() => {
    listeMembres(token, clubId)
      .then(setMembres)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement des membres impossible.' }));
  }, [token, clubId, notifier]);

  useEffect(() => {
    return () => {
      if (apercuPhoto) {
        URL.revokeObjectURL(apercuPhoto);
      }
    };
  }, [apercuPhoto]);

  const choisirPhoto = (fichier: File | null) => {
    if (!fichier) {
      setPhoto(null);
      setApercuPhoto(null);
      return;
    }
    if (!TYPES_PHOTO.includes(fichier.type)) {
      notifier({ ton: 'alerte', titre: 'Formats acceptés : JPEG, PNG ou WebP.' });
      return;
    }
    if (fichier.size > POIDS_MAX_PHOTO) {
      notifier({ ton: 'alerte', titre: 'Photo trop lourde (2 Mo maximum).' });
      return;
    }
    setPhoto(fichier);
    setApercuPhoto(URL.createObjectURL(fichier));
  };

  const deposerPhoto = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    choisirPhoto(event.dataTransfer.files[0] ?? null);
  };

  const ajouter = async (event: FormEvent) => {
    event.preventDefault();
    if (!choix) {
      notifier({ ton: 'alerte', titre: 'Choisissez un compte.' });
      return;
    }
    setAjoutCours(true);
    try {
      const compte = choix;
      await ajouterMembre(
        token,
        clubId,
        { user_id: compte.id, fonction, date_adhesion: adhesion, statut },
        photo,
      );
      setChoix(null);
      setFonction('Membre');
      setStatut('ACTIF');
      choisirPhoto(null);
      setAjout(false);
      await charger();
      pagination.setPage(1);
      notifier({ ton: 'succes', titre: `« ${compte.prenom} ${compte.nom} » ajouté au club.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Ajout impossible.' });
    } finally {
      setAjoutCours(false);
    }
  };

  const modifierPhoto = async (membre: ClubMembre, fichier: File | null) => {
    if (fichier && (!TYPES_PHOTO.includes(fichier.type) || fichier.size > POIDS_MAX_PHOTO)) {
      notifier({
        ton: 'alerte',
        titre: TYPES_PHOTO.includes(fichier.type)
          ? 'Photo trop lourde (2 Mo maximum).'
          : 'Formats acceptés : JPEG, PNG ou WebP.',
      });
      return;
    }
    setPhotoMembreCours(membre.id);
    try {
      await modifierPhotoMembre(token, clubId, membre.id, fichier);
      await charger();
      notifier({ ton: 'succes', titre: fichier ? 'Photo du membre mise à jour.' : 'Photo du membre retirée.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification de la photo impossible.' });
    } finally {
      setPhotoMembreCours(null);
    }
  };

  const basculer = async (membre: ClubMembre) => {
    const statutSuivant = membre.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';
    try {
      await modifierMembre(token, clubId, membre.id, { statut: statutSuivant });
      await charger();
      pagination.setPage(1);
      notifier({
        ton: 'succes',
        titre:
          statutSuivant === 'ACTIF'
            ? `« ${membre.user.prenom} ${membre.user.nom} » réactivé.`
            : `« ${membre.user.prenom} ${membre.user.nom} » désactivé.`,
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    }
  };

  const retirer = async (membre: ClubMembre) => {
    setRetraitCours(true);
    try {
      await retirerMembre(token, clubId, membre.id);
      setRetrait(null);
      await charger();
      pagination.setPage(1);
      notifier({ ton: 'succes', titre: `« ${membre.user.prenom} ${membre.user.nom} » retiré du club.` });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Retrait impossible.' });
    } finally {
      setRetraitCours(false);
    }
  };

  return (
    <section>
      <h3>Membres ({membresFiltres.length})</h3>
      {compact ? (
        <div className="actions actions-entete">
          <Link className="bouton-principal" to={`/clubs/${clubId}/membres`}>
            {ecriture ? 'Gérer les membres' : 'Voir les membres'}
          </Link>
        </div>
      ) : (
        <div className="barre-outils">
          <label>
            Recherche
            <input
              type="search"
              value={recherche}
              onChange={(event) => {
                setRecherche(event.target.value);
                pagination.setPage(1);
              }}
              placeholder="Nom, email ou fonction"
            />
          </label>
          <label>
            Statut
            <select
              value={filtreStatut}
              onChange={(event) => {
                setFiltreStatut(event.target.value);
                pagination.setPage(1);
              }}
            >
              <option value="">Tous</option>
              <option value="ACTIF">Actif</option>
              <option value="INACTIF">Inactif</option>
            </select>
          </label>
        </div>
      )}
      {ecriture && !compact && (
        <div className="actions actions-entete">
          <button type="button" onClick={() => setAjout(true)}>
            Ajouter un membre
          </button>
        </div>
      )}

      {ajout && (
        <Modale
          titre="Ajouter un membre"
          onFermer={() => setAjout(false)}
          actions={
            <>
              <button type="button" className="secondaire" onClick={() => setAjout(false)} disabled={ajoutCours}>
                Annuler
              </button>
              <button type="submit" form="ajouter-membre" disabled={ajoutCours} aria-busy={ajoutCours}>
                Ajouter
              </button>
            </>
          }
        >
          <form id="ajouter-membre" onSubmit={ajouter} className="formulaire">
            <label>
              Compte
              <SelectUtilisateur excluIds={excluIds} choix={choix} onChoisir={setChoix} />
            </label>
            <label>
              Fonction
              <select value={fonction} onChange={(e) => setFonction(e.target.value)}>
                {['Membre', 'Président', 'Secrétaire', 'Trésorière'].map((poste) => (
                  <option key={poste} value={poste}>
                    {poste}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Adhésion
              <input type="date" value={adhesion} onChange={(e) => setAdhesion(e.target.value)} required />
            </label>
            <label>
              Statut
              <select value={statut} onChange={(e) => setStatut(e.target.value)}>
                <option value="ACTIF">Actif</option>
                <option value="INACTIF">Inactif</option>
              </select>
            </label>
            <div
              className="depot-photo-membre"
              onDragOver={(event) => event.preventDefault()}
              onDrop={deposerPhoto}
            >
              <span>Photo du membre (facultative)</span>
              {apercuPhoto ? (
                <img src={apercuPhoto} alt="Aperçu de la photo du membre" />
              ) : (
                <p>Déposez une image ici ou choisissez un fichier.</p>
              )}
              <div className="actions-photo">
                <label className="bouton-fichier">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event: ChangeEvent<HTMLInputElement>) => choisirPhoto(event.target.files?.[0] ?? null)}
                  />
                  Choisir une image
                </label>
                {photo && (
                  <button type="button" className="secondaire" onClick={() => choisirPhoto(null)}>
                    Retirer la photo
                  </button>
                )}
              </div>
              <small>JPEG, PNG ou WebP; 2 Mo maximum. Les PNG et WebP sont optimisés pour l’impression PDF.</small>
            </div>
          </form>
        </Modale>
      )}
      <table className="liste">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Fonction</th>
            <th>Adhésion</th>
            <th>Statut</th>
            {ecriture && !compact && <th></th>}
          </tr>
        </thead>
        <tbody>
          {membresAffiches.map((m) => (
            <tr key={m.id}>
              <td>
                <span className="cellule-personne">
                  <Avatar
                    prenom={m.user.prenom}
                    nom={m.user.nom}
                    email={m.user.email}
                    photoUrl={m.user.photo_url}
                    petit
                  />
                  <span className="pile">
                    <span>
                      {m.user.prenom} {m.user.nom}
                    </span>
                    <small>{m.user.email}</small>
                  </span>
                </span>
              </td>
              <td>{m.fonction}</td>
              <td>{formaterJour(m.date_adhesion)}</td>
              <td>
                <BadgeStatut code={m.statut} />
              </td>
              {ecriture && !compact && (
                <td className="actions">
                  <button type="button" className="secondaire" onClick={() => basculer(m)}>
                    {m.statut === 'ACTIF' ? 'Désactiver' : 'Réactiver'}
                  </button>
                  <button type="button" className="secondaire" onClick={() => setRetrait(m)}>
                    Retirer
                  </button>
                  <label className="bouton-fichier bouton-photo-membre">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={photoMembreCours === m.id}
                      onChange={(event) => {
                        const fichier = event.target.files?.[0] ?? null;
                        event.target.value = '';
                        if (fichier) {
                          void modifierPhoto(m, fichier);
                        }
                      }}
                    />
                    {m.user.photo_url ? 'Remplacer la photo' : 'Ajouter une photo'}
                  </label>
                  {m.user.photo_url && (
                    <button
                      type="button"
                      className="secondaire"
                      onClick={() => void modifierPhoto(m, null)}
                      disabled={photoMembreCours === m.id}
                    >
                      Retirer la photo
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
          {membresFiltres.length === 0 && (
            <LigneVide colonnes={ecriture && !compact ? 5 : 4} message="Aucun membre pour le moment." />
          )}
        </tbody>
      </table>
      {!compact && membresFiltres.length > 0 && pagination.navigation}

      {retrait && (
        <Confirmer
          titre="Retirer ce membre ?"
          message={`« ${retrait.user.prenom} ${retrait.user.nom} » ne fera plus partie du club.`}
          confirmer="Retirer"
          enCours={retraitCours}
          onConfirmer={() => retirer(retrait)}
          onFermer={() => setRetrait(null)}
        />
      )}
    </section>
  );
}