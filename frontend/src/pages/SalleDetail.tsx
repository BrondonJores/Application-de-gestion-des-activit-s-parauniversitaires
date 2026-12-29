import { useEffect, useState } from 'react';
import type { ChangeEvent, CSSProperties, FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { detailSalle, disponibilites, envoyerImageSalle, modifierSalle, retirerImageSalle, supprimerSalle } from '../api/salles';
import { ApiError } from '../api/client';
import type { Reservation, Salle } from '../api/types';
import { peutGererSalles } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { MonogrammeClub } from '../components/Avatar';
import { teinteDepuis } from '../components/teinte';
import { Confirmer } from '../components/Confirmer';
import { Icone } from '../components/Icone';
import { BadgeStatut } from '../components/BadgeStatut';
import { libelleStatut } from '../components/statuts';
import { formaterDate } from '../components/dates';
import { Modale } from '../components/Modale';
import { usePaginationLocale } from '../components/usePaginationLocale';
import { useNotifications } from '../notifications/useNotifications';

const TYPES = ['SALLE', 'AMPHI', 'ESPACE_EXTERIEUR', 'AUTRE'];

const POIDS_MAX = 2 * 1024 * 1024;

export function SalleDetail() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const navigate = useNavigate();
  const [salle, setSalle] = useState<Salle | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const [creneaux, setCreneaux] = useState<Reservation[]>([]);
  const creneauxPaginees = usePaginationLocale(creneaux, 10);

  const [nom, setNom] = useState('');
  const [type, setType] = useState('SALLE');
  const [capacite, setCapacite] = useState('');
  const [localisation, setLocalisation] = useState('');
  const [edition, setEdition] = useState(false);
  const [editionCours, setEditionCours] = useState(false);
  const [suppression, setSuppression] = useState(false);
  const [suppressionCours, setSuppressionCours] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [visuelCours, setVisuelCours] = useState(false);

  const ecriture = peutGererSalles(user);
  const salleId = Number(id);

  useEffect(() => {
    detailSalle(token, salleId)
      .then((s) => {
        setSalle(s);
        setNom(s.nom);
        setType(s.type);
        setCapacite(s.capacite === null ? '' : String(s.capacite));
        setLocalisation(s.localisation ?? '');
      })
      .catch(() => {
        setIntrouvable(true);
        notifier({ ton: 'erreur', titre: 'Salle introuvable.' });
      });
    disponibilites(token, salleId, {})
      .then(setCreneaux)
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement des créneaux impossible.' }));
  }, [token, salleId, notifier]);

  useEffect(() => {
    return () => {
      if (apercu) {
        URL.revokeObjectURL(apercu);
      }
    };
  }, [apercu]);

  if (!salle) {
    return (
      <section>
        {introuvable ? (
          <p className="vide">Salle introuvable.</p>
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
      const maj = await modifierSalle(token, salle.id, {
        nom,
        type,
        capacite: capacite === '' ? null : Number(capacite),
        localisation: localisation === '' ? null : localisation,
      });
      setSalle(maj);
      setEdition(false);
      notifier({ ton: 'succes', titre: 'Salle mise à jour.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    } finally {
      setEditionCours(false);
    }
  };

  const basculer = async () => {
    const statutSuivant = salle.statut === 'DISPONIBLE' ? 'INDISPONIBLE' : 'DISPONIBLE';
    try {
      setSalle(await modifierSalle(token, salle.id, { statut: statutSuivant }));
      notifier({
        ton: 'succes',
        titre: statutSuivant === 'DISPONIBLE' ? `Salle « ${salle.nom} » rouverte.` : `Salle « ${salle.nom} » fermée.`,
      });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Modification impossible.' });
    }
  };

  const supprimer = async () => {
    setSuppressionCours(true);
    try {
      const nomSupprime = salle.nom;
      await supprimerSalle(token, salle.id);
      notifier({ ton: 'succes', titre: `Salle « ${nomSupprime} » supprimée.` });
      navigate('/salles');
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Suppression impossible.' });
      setSuppressionCours(false);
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
      setSalle(await envoyerImageSalle(token, salle.id, photo));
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
      setSalle(await retirerImageSalle(token, salle.id));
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
              <Link to="/salles">Salles</Link>
            </li>
            <li aria-current="page">{salle.nom}</li>
          </ol>
        </nav>
        <div
          className={`couverture-club${salle.image_url ? ' avec-image' : ''}`}
          style={
            {
              '--teinte': teinteDepuis(salle.nom),
              ...(salle.image_url ? { backgroundImage: `url(${salle.image_url})` } : {}),
            } as CSSProperties
          }
        >
          <MonogrammeClub nom={salle.nom} />
          <div>
            <h2>
              {salle.nom} <BadgeStatut code={salle.statut} />
            </h2>
            <p>
              {libelleStatut(salle.type)}
              {salle.localisation && ` · ${salle.localisation}`}
            </p>
          </div>
        </div>
        {ecriture && (
          <div className="actions actions-entete">
            <button type="button" className="secondaire" onClick={() => setEdition(true)}>
              Modifier
            </button>
            <button type="button" className="secondaire" onClick={basculer}>
              {salle.statut === 'DISPONIBLE' ? 'Fermer' : 'Rouvrir'}
            </button>
            <button type="button" className="secondaire" onClick={() => setSuppression(true)}>
              Supprimer
            </button>
          </div>
        )}

        {edition && (
          <Modale
            titre="Modifier la salle"
            onFermer={() => setEdition(false)}
            actions={
              <>
                <button type="button" className="secondaire" onClick={() => setEdition(false)} disabled={editionCours}>
                  Annuler
                </button>
                <button type="submit" form="modifier-salle" disabled={editionCours} aria-busy={editionCours}>
                  Enregistrer
                </button>
              </>
            }
          >
            <form id="modifier-salle" onSubmit={enregistrer} className="formulaire">
              <label>
                Nom *
                <input value={nom} onChange={(e) => setNom(e.target.value)} required maxLength={150} />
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
              <label>
                Capacité
                <input type="number" min={0} value={capacite} onChange={(e) => setCapacite(e.target.value)} />
              </label>
              <label>
                Localisation
                <input value={localisation} onChange={(e) => setLocalisation(e.target.value)} maxLength={255} />
              </label>
            </form>
          </Modale>
        )}

        {suppression && (
          <Confirmer
            titre="Supprimer la salle ?"
            message={`« ${salle.nom} » sera définitivement supprimée. Cette action est irréversible.`}
            confirmer="Supprimer"
            danger
            enCours={suppressionCours}
            onConfirmer={supprimer}
            onFermer={() => setSuppression(false)}
          />
        )}
      </section>

      {ecriture && (
        <section className="carte" aria-label="Visuel">
          <h3>Visuel</h3>
          <div className="cadre-photo">
            {apercu || salle.image_url ? (
              <img src={apercu ?? salle.image_url ?? ''} alt="Visuel de la salle" className="apercu-photo" />
            ) : (
              <div className="photo-vide" aria-hidden="true">
                <Icone nom="image" />
                <span>Aucun visuel</span>
              </div>
            )}
            <div className="actions-photo">
              <label className="bouton-fichier">
                <input type="file" accept="image/*" onChange={choisirPhoto} />
                {salle.image_url || photo ? 'Remplacer' : 'Choisir une image'}
              </label>
              {photo && (
                <button type="button" onClick={enregistrerVisuel} disabled={visuelCours} aria-busy={visuelCours}>
                  Enregistrer
                </button>
              )}
              {!photo && salle.image_url && (
                <button type="button" className="secondaire" onClick={retirerVisuel} disabled={visuelCours}>
                  Retirer
                </button>
              )}
            </div>
            <p className="sous-titre">JPG ou PNG, 2 Mo maximum.</p>
          </div>
        </section>
      )}

      <section className="carte" aria-label="Informations">
        <h3>Informations</h3>
        <div className="ligne-reglage">
          <span>Type</span>
          <strong>{libelleStatut(salle.type)}</strong>
        </div>
        <div className="ligne-reglage">
          <span>Capacité</span>
          <strong>{salle.capacite ?? '—'}</strong>
        </div>
        <div className="ligne-reglage">
          <span>Localisation</span>
          <strong>{salle.localisation ?? '—'}</strong>
        </div>
        <div className="ligne-reglage">
          <span>Statut</span>
          <BadgeStatut code={salle.statut} />
        </div>
      </section>

      <section aria-label="Créneaux occupés">
        <h3>Créneaux occupés ({creneaux.length})</h3>
        {creneaux.length === 0 ? (
          <p className="vide">Aucun créneau demandé ou confirmé.</p>
        ) : (
          <>
            <table className="liste">
              <thead>
                <tr>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Statut</th>
                  <th>Activité</th>
                </tr>
              </thead>
              <tbody>
                {creneauxPaginees.elements.map((c) => (
                  <tr key={c.id}>
                    <td>{formaterDate(c.date_debut)}</td>
                    <td>{formaterDate(c.date_fin)}</td>
                    <td>
                      <BadgeStatut code={c.statut} />
                    </td>
                    <td>
                      {c.activite && <Link to={`/activites/${c.activite.id}`}>{c.activite.titre}</Link>}
                      {!c.activite && <Link to={`/reservations/${c.id}`}>Voir la demande</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {creneaux.length > 10 && creneauxPaginees.navigation}
          </>
        )}
      </section>
    </>
  );
}
