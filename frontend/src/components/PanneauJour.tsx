import { Link } from 'react-router-dom';
import type { Activite, Reservation } from '../api/types';
import { libelleStatut } from './statuts';
import { useDialogue } from './useDialogue';

type Props = {
  dateLabel: string;
  activites: Activite[];
  reservations: Reservation[];
  onFermer: () => void;
  onApercu?: (id: number) => void;
};

function heure(dateDebut: string | null): string {
  return dateDebut ? dateDebut.slice(11, 16) : '';
}

export function PanneauJour({ dateLabel, activites, reservations, onFermer, onApercu }: Props) {
  const { dialogueRef, titreRef } = useDialogue<HTMLHeadingElement>(onFermer);

  return (
    <>
      <button type="button" className="voile-jour" aria-label="Fermer le panneau" onClick={onFermer} />
      <aside
        ref={(element) => {
          dialogueRef.current = element;
        }}
        className="panneau-jour"
        role="dialog"
        aria-modal="true"
        aria-label={`Événements du ${dateLabel}`}
      >
        <header>
          <h3 ref={titreRef} tabIndex={-1}>
            {dateLabel}
          </h3>
          <button type="button" className="secondaire" onClick={onFermer}>
            Fermer
          </button>
        </header>
        {activites.length === 0 && reservations.length === 0 ? (
          <p className="vide">Rien de prévu ce jour-là.</p>
        ) : (
          <>
            {activites.length > 0 && (
              <>
                <h4>Activités</h4>
                <ul className="fil">
                  {activites.map((a) => (
                    <li className="entree-fil" key={a.id}>
                      <span className="point" aria-hidden="true" />
                      <span className="contenu-fil">
                        <span className="titre-fil">
                          {onApercu ? (
                            <button type="button" className="lien" onClick={() => onApercu(a.id)}>
                              {a.titre}
                            </button>
                          ) : (
                            <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                          )}
                        </span>
                        <br />
                        <span className="meta-fil">
                          {heure(a.date_debut)} · {a.club.nom} · {libelleStatut(a.statut)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {reservations.length > 0 && (
              <>
                <h4>Réservations</h4>
                <ul className="fil">
                  {reservations.map((r) => (
                    <li className="entree-fil" key={`resa-${r.id}`}>
                      <span className="point" aria-hidden="true" />
                      <span className="contenu-fil">
                        <span className="titre-fil">
                          <Link to={`/reservations/${r.id}`}>{r.salle.nom}</Link>
                        </span>
                        <br />
                        <span className="meta-fil">
                          {heure(r.date_debut)}-{heure(r.date_fin)} · {r.demandeur.prenom} {r.demandeur.nom} ·{' '}
                          {libelleStatut(r.statut)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </aside>
    </>
  );
}
