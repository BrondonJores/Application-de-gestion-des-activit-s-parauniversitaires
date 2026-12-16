import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listeActivites } from '../api/activites';
import { apercuDashboard } from '../api/pilotage';
import type { Dashboard } from '../api/types';
import { estPilotage, peutPiloterActivite, peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Icone } from '../components/Icone';
import { BadgeStatut } from '../components/BadgeStatut';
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
    return '—';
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

  const raccourci: Raccourci = validation
    ? { to: '/validations', titre: 'Validations', icone: 'validations' }
    : peutPiloterActivite(user)
      ? { to: '/activites', titre: 'Activités', icone: 'activites' }
      : pilotage
        ? { to: '/dashboard', titre: 'Tableau de bord', icone: 'dashboard' }
        : { to: '/calendrier', titre: 'Calendrier', icone: 'calendrier' };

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
    titre: `${h.action} · ${h.entite} #${h.entite_id}`,
    meta: `${h.user?.email ?? 'système'} · ${formaterDateCourt(h.created_at)}`,
  }));

  return (
    <>
      <section className="hero-accueil">
        <h2>
          {salutation}, {user?.prenom}
        </h2>
        <p className="date-jour">{dateJour}</p>
      </section>

      <section aria-label="Action prioritaire">
        <div className="bandeau-action">
          <span className="pastille ciel" aria-hidden="true">
            <Icone nom={raccourci.icone} />
          </span>
          {validation && enAttente !== null ? (
            <p>
              {enAttente === 0 ? 'Rien en attente, tout est à jour.' : pluriel(enAttente, 'activité') + ' en attente de décision.'}
            </p>
          ) : (
            <p>Ouvrez votre espace de travail.</p>
          )}
          <Link to={raccourci.to}>{validation ? 'Valider' : `Ouvrir : ${raccourci.titre}`}</Link>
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
