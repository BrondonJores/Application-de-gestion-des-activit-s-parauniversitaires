import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apercuDashboard } from '../api/pilotage';
import type { Dashboard } from '../api/types';
import { peutValider } from '../auth/droits';
import { useAuth } from '../auth/useAuth';
import { Avatar, MonogrammeClub } from '../components/Avatar';
import { DateRelative } from '../components/DateRelative';
import { Icone } from '../components/Icone';
import { BadgeStatut } from '../components/BadgeStatut';
import { libelleStatut } from '../components/statuts';
import { formaterDate } from '../components/dates';
import { useNotifications } from '../notifications/useNotifications';

const ORDRE_ACTIVITES = ['PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'REJETEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];
const ORDRE_RESERVATIONS = ['DEMANDEE', 'CONFIRMEE', 'REFUSEE', 'ANNULEE'];

function Barres({ valeurs, ordre }: { valeurs: Record<string, number>; ordre: string[] }) {
  const max = Math.max(1, ...ordre.map((s) => valeurs[s] ?? 0));
  return (
    <div className="graphique">
      {ordre.map((s) => (
        <div className="ligne-graph" key={s}>
          <span className="etiquette">{libelleStatut(s)}</span>
          <span className="piste">
            <span className="remplissage" style={{ width: `${Math.round(((valeurs[s] ?? 0) / max) * 100)}%` }} />
          </span>
          <span className="valeur">{valeurs[s] ?? 0}</span>
        </div>
      ))}
    </div>
  );
}

export function TableauDeBord() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [apercu, setApercu] = useState<Dashboard | null>(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    apercuDashboard(token)
      .then(setApercu)
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, notifier]);

  if (!apercu) {
    return (
      <section>
        <h2>Tableau de bord</h2>
        {echec ? (
          <p className="vide">Chargement impossible.</p>
        ) : (
          <div className="squelette" aria-label="Chargement">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        )}
      </section>
    );
  }

  const c = apercu.compteurs;

  return (
    <>
      <section>
        <h2>Tableau de bord</h2>
        <div className="stats">
          <Link to="/clubs" className="stat">
            <span className="stat-tete">
              <span className="pastille bleu">
                <Icone nom="clubs" />
              </span>
            </span>
            <strong>{c.clubs.total}</strong>
            <span>clubs</span>
            <span className="sous-compte">dont {c.clubs.par_statut.ACTIF ?? 0} actifs</span>
          </Link>
          <Link to="/clubs" className="stat">
            <span className="stat-tete">
              <span className="pastille vert">
                <Icone nom="parrains" />
              </span>
            </span>
            <strong>{c.membres_actifs}</strong>
            <span>membres actifs</span>
            <span className="sous-compte">dans {c.clubs.total} clubs</span>
          </Link>
          <Link to="/salles" className="stat">
            <span className="stat-tete">
              <span className="pastille ciel">
                <Icone nom="salles" />
              </span>
            </span>
            <strong>{c.salles.total}</strong>
            <span>salles</span>
            <span className="sous-compte">{c.salles.disponibles} libres</span>
          </Link>
          <Link to="/documents" className="stat">
            <span className="stat-tete">
              <span className="pastille ambre">
                <Icone nom="documents" />
              </span>
            </span>
            <strong>{c.documents}</strong>
            <span>{c.documents > 1 ? 'documents' : 'document'}</span>
            <span className="sous-compte">PDF générés</span>
          </Link>
          <div className="stat">
            <span className="stat-tete">
              <span className="pastille ambre">
                <Icone nom="trophee" />
              </span>
            </span>
            <strong>{c.prix}</strong>
            <span>prix</span>
            <span className="sous-compte">décernés</span>
          </div>
          <Link to={peutValider(user) ? '/validations' : '/historique'} className="stat">
            <span className="stat-tete">
              <span className="pastille vert">
                <Icone nom="validations" />
              </span>
            </span>
            <strong>{c.validations}</strong>
            <span>décisions</span>
            <span className="sous-compte">rendues au total</span>
          </Link>
        </div>
      </section>

      <section aria-label="Répartitions">
        <div className="grille-2">
          <div className="carte">
            <h3>Activités par statut</h3>
            <Barres valeurs={c.activites_par_statut} ordre={ORDRE_ACTIVITES} />
          </div>
          <div className="carte">
            <h3>Réservations par statut</h3>
            <Barres valeurs={c.reservations_par_statut} ordre={ORDRE_RESERVATIONS} />
          </div>
        </div>
      </section>

      <section aria-label="Prochaines activités">
        <div className="carte">
          <h3>Prochaines activités</h3>
          {apercu.prochaines_activites.length === 0 ? (
            <p className="vide">Rien de prévu.</p>
          ) : (
            <table className="liste">
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Club</th>
                  <th>Début</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {apercu.prochaines_activites.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                    </td>
                    <td>
                      <span className="cellule-personne">
                        <MonogrammeClub nom={a.club.nom} />
                        <span>{a.club.nom}</span>
                      </span>
                    </td>
                    <td>{formaterDate(a.date_debut)}</td>
                    <td>
                      <BadgeStatut code={a.statut} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section aria-label="Derniers prix">
        <div className="carte">
          <h3>Derniers prix</h3>
          {apercu.derniers_prix.length === 0 ? (
            <p className="vide">Aucun prix pour le moment.</p>
          ) : (
            <table className="liste">
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Club</th>
                  <th>Rang</th>
                </tr>
              </thead>
              <tbody>
                {apercu.derniers_prix.map((p) => (
                  <tr key={p.id}>
                    <td>{p.titre}</td>
                    <td>
                      <span className="cellule-personne">
                        <MonogrammeClub nom={p.club.nom} />
                        <span>{p.club.nom}</span>
                      </span>
                    </td>
                    <td>{p.rang}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section aria-label="Journal récent">
        <div className="carte">
          <h3>
            Dernières activités du journal (<Link to="/historique">tout voir</Link>)
          </h3>
          {apercu.dernier_historique.length === 0 ? (
            <p className="vide">Aucun événement récent.</p>
          ) : (
            <table className="liste">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Entité</th>
                  <th>Action</th>
                  <th>Auteur</th>
                </tr>
              </thead>
              <tbody>
                {apercu.dernier_historique.map((h) => (
                  <tr key={h.id}>
                    <td>
                      <DateRelative valeur={h.created_at} />
                    </td>
                    <td>
                      {h.entite} #{h.entite_id}
                    </td>
                    <td>{h.action}</td>
                    <td>
                      {h.user ? (
                        <span className="cellule-personne">
                          <Avatar email={h.user.email} petit />
                          <span>{h.user.email}</span>
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  );
}
