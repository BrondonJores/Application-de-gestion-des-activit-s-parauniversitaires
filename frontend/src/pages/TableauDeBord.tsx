import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apercuDashboard } from '../api/pilotage';
import type { Dashboard } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Erreur } from '../components/Erreur';

export function TableauDeBord() {
  const { token } = useAuth();
  const [apercu, setApercu] = useState<Dashboard | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    apercuDashboard(token)
      .then(setApercu)
      .catch(() => setErreur('Chargement impossible.'));
  }, [token]);

  if (!apercu) {
    return (
      <section>
        <h2>Tableau de bord</h2>
        <Erreur message={erreur} />
        {!erreur && (
          <div className="squelette" aria-label="Chargement">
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
          <div className="stat">
            <strong>{c.clubs.total}</strong>
            <span>clubs</span>
          </div>
          <div className="stat">
            <strong>{c.membres_actifs}</strong>
            <span>membres actifs</span>
          </div>
          <div className="stat">
            <strong>{c.salles.total}</strong>
            <span>salles ({c.salles.disponibles} libres)</span>
          </div>
          <div className="stat">
            <strong>{c.documents}</strong>
            <span>documents</span>
          </div>
          <div className="stat">
            <strong>{c.prix}</strong>
            <span>prix</span>
          </div>
          <div className="stat">
            <strong>{c.validations}</strong>
            <span>décisions</span>
          </div>
        </div>
      </section>

      <section>
        <h3>Activités par statut</h3>
        <table className="liste">
          <thead>
            <tr>
              {Object.keys(c.activites_par_statut).map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {Object.values(c.activites_par_statut).map((n, i) => (
                <td key={i}>{n}</td>
              ))}
            </tr>
          </tbody>
        </table>
        <h3>Réservations par statut</h3>
        <table className="liste">
          <thead>
            <tr>
              {Object.keys(c.reservations_par_statut).map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {Object.values(c.reservations_par_statut).map((n, i) => (
                <td key={i}>{n}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h3>Prochaines activités</h3>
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
                <td>{a.club.nom}</td>
                <td>{a.date_debut}</td>
                <td>
                  <span className={`badge st-${a.statut}`}>{a.statut}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h3>Derniers prix</h3>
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
                <td>{p.club.nom}</td>
                <td>{p.rang}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h3>
          Dernières activités du journal (<Link to="/historique">tout voir</Link>)
        </h3>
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
                <td>{h.created_at}</td>
                <td>
                  {h.entite} #{h.entite_id}
                </td>
                <td>{h.action}</td>
                <td>{h.user?.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
