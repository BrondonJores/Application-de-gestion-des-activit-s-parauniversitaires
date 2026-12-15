import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { Activite } from '../api/types';

type Props = {
  dateLabel: string;
  activites: Activite[];
  onFermer: () => void;
};

function heure(dateDebut: string | null): string {
  return dateDebut ? dateDebut.slice(11, 16) : '';
}

export function PanneauJour({ dateLabel, activites, onFermer }: Props) {
  const titreRef = useRef<HTMLHeadingElement>(null);
  const declencheur = useRef<Element | null>(null);

  useEffect(() => {
    declencheur.current = document.activeElement;
    titreRef.current?.focus();
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onFermer();
      }
    };
    document.addEventListener('keydown', touche);
    return () => {
      document.removeEventListener('keydown', touche);
      if (declencheur.current instanceof HTMLElement) {
        declencheur.current.focus();
      }
    };
  }, [onFermer]);

  return (
    <>
      <button type="button" className="voile-jour" aria-label="Fermer le panneau" onClick={onFermer} />
      <aside className="panneau-jour" role="dialog" aria-modal="true" aria-label={`Événements du ${dateLabel}`}>
        <header>
          <h3 ref={titreRef} tabIndex={-1}>
            {dateLabel}
          </h3>
          <button type="button" className="secondaire" onClick={onFermer}>
            Fermer
          </button>
        </header>
        {activites.length === 0 ? (
          <p className="vide">Rien de prévu ce jour-là.</p>
        ) : (
          <ul className="fil">
            {activites.map((a) => (
              <li className="entree-fil" key={a.id}>
                <span className="point" aria-hidden="true" />
                <span className="contenu-fil">
                  <span className="titre-fil">
                    <Link to={`/activites/${a.id}`}>{a.titre}</Link>
                  </span>
                  <br />
                  <span className="meta-fil">
                    {heure(a.date_debut)} · {a.club.nom} · {a.statut}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
