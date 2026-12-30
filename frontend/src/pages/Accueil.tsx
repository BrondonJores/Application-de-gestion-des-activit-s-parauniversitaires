import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listeActivites } from '../api/activites';
import { apercuDashboard } from '../api/pilotage';
import { listeReservations } from '../api/reservations';
import type { Activite, Dashboard, Reservation } from '../api/types';
import { estAde, estParrain, estPilotage, peutProposerActivite, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { BadgeStatut } from '../components/BadgeStatut';
import { Icone } from '../components/Icone';
import { libelleStatut } from '../components/statuts';

type Raccourci = {
  to: string;
  titre: string;
  icone: string;
};

type ActiviteProche = {
  id: number;
  titre: string;
  statut: string;
  date: string;
  club: string;
};

type FaitRecent = {
  id: number;
  titre: string;
  meta: string;
};

const ORDRE_STATUTS = ['PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'REJETEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];

function formaterDateCourt(iso: string | null): string {
  if (!iso) {
    return '-';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function pluriel(n: number, singulier: string): string {
  return `${n} ${singulier}${n > 1 ? 's' : ''}`;
}

export function Accueil() {
  const { user, token } = useAuth();
  const [apercu, setApercu] = useState<Dashboard | null>(null);
  const [enAttente, setEnAttente] = useState<number | null>(null);
  const [demandesSalle, setDemandesSalle] = useState<number | null>(null);
  const [mesReservations, setMesReservations] = useState<Reservation[] | null>(null);
  const [activitesCampus, setActivitesCampus] = useState<Activite[] | null>(null);
  const [maintenant] = useState(() => new Date());
  const heure = maintenant.getHours();
  const salutation = heure >= 6 && heure < 18 ? 'Bonjour' : 'Bonsoir';
  const dateJour = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(maintenant);

  const pilotage = estPilotage(user);
  const validation = peutValider(user);
  const gestionnaireAde = estAde(user);
  const parrain = estParrain(user);
  const peutProposer = peutProposerActivite(user);

  useEffect(() => {
    if (!pilotage) {
      return;
    }
    apercuDashboard(token)
      .then(setApercu)
      .catch(() => setApercu(null));
  }, [token, pilotage]);

  useEffect(() => {
    if (!validation) {
      return;
    }
    Promise.all([
      listeActivites(token, { statut: 'PROPOSEE', page: 1 }),
      listeActivites(token, { statut: 'EN_VERIFICATION', page: 1 }),
    ])
      .then(([a, b]) => setEnAttente(a.meta.total + b.meta.total))
      .catch(() => setEnAttente(null));
  }, [token, validation]);

  useEffect(() => {
    if (!gestionnaireAde) {
      return;
    }
    listeReservations(token, { statut: 'DEMANDEE', page: 1 })
      .then((res) => setDemandesSalle(res.meta.total))
      .catch(() => setDemandesSalle(null));
  }, [token, gestionnaireAde]);

  // Vue personnalisée pour membres, présidents et parrains (hors pilotage).
  useEffect(() => {
    if (pilotage) {
      return;
    }
    listeActivites(token, { page: 1 })
      .then((res) => setActivitesCampus(res.data.slice(0, 5)))
      .catch(() => setActivitesCampus([]));

    if (!parrain) {
      listeReservations(token, { page: 1 })
        .then((res) => setMesReservations(res.data.slice(0, 4)))
        .catch(() => setMesReservations([]));
    }
  }, [token, pilotage, parrain]);

  let messageAction = 'Ouvrez votre espace de travail.';
  let raccourci: Raccourci = { to: '/calendrier', titre: 'Calendrier', icone: 'calendrier' };
  let labelBoutonAction = 'Ouvrir : Calendrier';

  if (validation) {
    raccourci = { to: '/validations', titre: 'Validations', icone: 'validations' };
    labelBoutonAction = 'Ouvrir les validations';
    messageAction =
      enAttente === null
        ? 'Consultez les activités à examiner.'
        : enAttente === 0
          ? 'Rien en attente, toutes les activités sont traitées.'
          : `${pluriel(enAttente, 'activité')} en attente de décision.`;
  } else if (gestionnaireAde) {
    raccourci = { to: '/reservations', titre: 'Réservations', icone: 'reservations' };
    labelBoutonAction = 'Traiter les réservations';
    messageAction =
      demandesSalle === null
        ? 'Suivez les demandes de salles et les clubs.'
        : demandesSalle === 0
          ? 'Aucune demande de salle en attente.'
          : `${pluriel(demandesSalle, 'demande')} de salle à confirmer ou refuser.`;
  } else if (peutProposer) {
    raccourci = { to: '/activites/nouvelle', titre: 'Proposer une activité', icone: 'activites' };
    labelBoutonAction = 'Proposer une activité';
    messageAction = 'Soumettez une nouvelle activité ou gérez vos clubs et réservations.';
  } else if (parrain) {
    raccourci = { to: '/calendrier', titre: 'Calendrier', icone: 'calendrier' };
    labelBoutonAction = 'Voir le calendrier';
    messageAction = 'Consultez les prochaines activités et les clubs suivis en lecture seule.';
  }

  const raccourcis: Raccourci[] = [
    { to: '/clubs', titre: 'Clubs', icone: 'clubs' },
    { to: '/parrains', titre: 'Parrains', icone: 'parrains' },
    { to: '/activites', titre: 'Activités', icone: 'activites' },
    { to: '/calendrier', titre: 'Calendrier', icone: 'calendrier' },
    { to: '/salles', titre: 'Salles', icone: 'salles' },
    { to: '/reservations', titre: 'Réservations', icone: 'reservations' },
    { to: '/documents', titre: 'Documents', icone: 'documents' },
  ];
  if (validation) {
    raccourcis.push({ to: '/validations', titre: 'Validations', icone: 'validations' });
  }
  if (pilotage) {
    raccourcis.push({ to: '/dashboard', titre: 'Dashboard', icone: 'dashboard' });
    raccourcis.push({ to: '/historique', titre: 'Journal', icone: 'journal' });
  }

  const parStatut = apercu
    ? ORDRE_STATUTS.filter((s) => (apercu.compteurs.activites_par_statut[s] ?? 0) > 0).map((s) => ({
        statut: s,
        total: apercu.compteurs.activites_par_statut[s] ?? 0,
      }))
    : [];
  const maxStatut = Math.max(1, ...parStatut.map((e) => e.total));

  const proches: ActiviteProche[] = (apercu?.prochaines_activites ?? []).map((a) => ({
    id: a.id,
    titre: a.titre,
    statut: a.statut,
    date: formaterDateCourt(a.date_debut),
    club: a.club.nom,
  }));

  const faits: FaitRecent[] = (apercu?.dernier_historique ?? []).slice(0, 6).map((h) => ({
    id: h.id,
    titre: `${h.action} - ${h.entite} #${h.entite_id}`,
    meta: `${h.user?.email ?? 'système'} - ${formaterDateCourt(h.created_at)}`,
  }));

  return (
    <>
      <section className="hero-accueil">
        <h2>
          {salutation}, {user?.prenom}
        </h2>
        <p className="date-jour">
          {dateJour} - {user?.role.libelle}
        </p>
      </section>

      <section aria-label="Action prioritaire">
        <div className="bandeau-action">
          <span className="pastille ciel" aria-hidden="true">
            <Icone nom={raccourci.icone} />
          </span>
          <p>{messageAction}</p>
          <Link to={raccourci.to}>{labelBoutonAction}</Link>
        </div>
      </section>

      {pilotage && !apercu && (
        <section aria-label="Chargement">
          <div className="squelette" aria-label="Chargement">
            <i />
            <i />
            <i />
          </div>
        </section>
      )}

      {pilotage && apercu && (
        <section aria-label="Chiffres clés">
          <div className="stats">
            <Link to="/clubs" className="stat">
              <span className="stat-tete">
                <span className="pastille bleu">
                  <Icone nom="clubs" />
                </span>
              </span>
              <strong>{apercu.compteurs.clubs.total}</strong>
              <span>clubs</span>
              <span className="sous-compte">dont {apercu.compteurs.clubs.par_statut.ACTIF ?? 0} actifs</span>
            </Link>
            <Link to="/clubs" className="stat">
              <span className="stat-tete">
                <span className="pastille vert">
                  <Icone nom="parrains" />
                </span>
              </span>
              <strong>{apercu.compteurs.membres_actifs}</strong>
              <span>membres actifs</span>
              <span className="sous-compte">dans {apercu.compteurs.clubs.total} clubs</span>
            </Link>
            <Link to={validation ? '/validations' : '/historique'} className="stat">
              <span className="stat-tete">
                <span className="pastille ambre">
                  <Icone nom="validations" />
                </span>
              </span>
              <strong>{apercu.compteurs.validations}</strong>
              <span>décisions</span>
              <span className="sous-compte">rendues au total</span>
            </Link>
            <Link to="/documents" className="stat">
              <span className="stat-tete">
                <span className="pastille ciel">
                  <Icone nom="documents" />
                </span>
              </span>
              <strong>{apercu.compteurs.documents}</strong>
              <span>{apercu.compteurs.documents > 1 ? 'documents' : 'document'}</span>
              <span className="sous-compte">PDF générés</span>
            </Link>
          </div>
        </section>
      )}

      {pilotage && apercu && (
        <section aria-label="Activités par statut">
          <div className="carte">
            <h3>Activités par statut</h3>
            {parStatut.length === 0 ? (
              <p className="vide">Aucune activité pour le moment.</p>
            ) : (
              <div className="graphique">
                {parStatut.map((e) => (
                  <div className="ligne-graph" key={e.statut}>
                    <span className="etiquette">{libelleStatut(e.statut)}</span>
                    <span className="piste">
                      <span className="remplissage" style={{ width: `${Math.round((e.total / maxStatut) * 100)}%` }} />
                    </span>
                    <span className="valeur">{e.total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {pilotage && apercu && (
        <section aria-label="Suivi">
          <div className="grille-2">
            <div className="carte">
              <h3>Prochaines activités</h3>
              {proches.length === 0 ? (
                <p className="vide">Rien de prévu.</p>
              ) : (
                <table className="liste">
                  <thead>
                    <tr>
                      <th>Activité</th>
                      <th>Date</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {proches.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                          <br />
                          <span className="sous-compte">{a.club}</span>
                        </td>
                        <td>{a.date}</td>
                        <td>
                          <BadgeStatut code={a.statut} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="carte">
              <h3>Activité récente</h3>
              {faits.length === 0 ? (
                <p className="vide">Aucun événement récent.</p>
              ) : (
                <ul className="fil">
                  {faits.map((f) => (
                    <li className="entree-fil" key={f.id}>
                      <span className="point" aria-hidden="true" />
                      <span className="contenu-fil">
                        <span className="titre-fil">{f.titre}</span>
                        <br />
                        <span className="meta-fil">{f.meta}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {!pilotage && (
        <section aria-label="Votre activité">
          <div className={parrain ? '' : 'grille-2'}>
            <div className="carte">
              <h3>Activités récentes sur le campus</h3>
              {!activitesCampus ? (
                <div className="squelette" aria-label="Chargement">
                  <i />
                  <i />
                </div>
              ) : activitesCampus.length === 0 ? (
                <p className="vide">Aucune activité publiée pour le moment.</p>
              ) : (
                <table className="liste">
                  <thead>
                    <tr>
                      <th>Activité</th>
                      <th>Date</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activitesCampus.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                          <br />
                          <span className="sous-compte">{a.club.nom}</span>
                        </td>
                        <td>{formaterDateCourt(a.date_debut)}</td>
                        <td>
                          <BadgeStatut code={a.statut} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {!parrain && (
              <div className="carte">
                <h3>Mes réservations de salles</h3>
                {!mesReservations ? (
                  <div className="squelette" aria-label="Chargement">
                    <i />
                    <i />
                  </div>
                ) : mesReservations.length === 0 ? (
                  <p className="vide">
                    Aucune réservation en cours. <Link to="/reservations">Faire une demande</Link>.
                  </p>
                ) : (
                  <table className="liste">
                    <thead>
                      <tr>
                        <th>Salle</th>
                        <th>Date</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mesReservations.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <Link to={`/reservations/${r.id}`}>{r.salle.nom}</Link>
                          </td>
                          <td>{formaterDateCourt(r.date_debut)}</td>
                          <td>
                            <BadgeStatut code={r.statut} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      <section aria-label="Accès rapide">
        <h3>Accès rapide</h3>
        <ul className="cartes">
          {raccourcis.map((c) => (
            <li key={c.to}>
              <Link to={c.to} className="carte-lien">
                <Icone nom={c.icone} />
                <strong>{c.titre}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
