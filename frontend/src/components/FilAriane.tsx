import { Link, useLocation } from 'react-router-dom';

type Segment = {
  label: string;
  to?: string;
};

const LIBELLES: Record<string, string> = {
  clubs: 'Clubs',
  membres: 'Membres',
  parrains: 'Parrains',
  activites: 'Activités',
  nouvelle: 'Proposer une activité',
  calendrier: 'Calendrier',
  salles: 'Salles',
  reservations: 'Réservations',
  documents: 'Documents',
  validations: 'Validations',
  dashboard: 'Tableau de bord',
  historique: 'Journal',
  notifications: 'Notifications',
  parametres: 'Paramètres',
};

export function FilAriane() {
  const { pathname } = useLocation();
  const parts = pathname.split('/').filter(Boolean);

  // Pas de fil d'Ariane sur l'accueil ni sur une page de premier niveau.
  if (parts.length < 2) {
    return null;
  }

  const segments: Segment[] = [{ label: 'Accueil', to: '/' }];
  let cumul = '';

  parts.forEach((part, index) => {
    cumul += `/${part}`;
    const isLast = index === parts.length - 1;
    const isId = /^\d+$/.test(part);
    const label = isId ? `#${part}` : (LIBELLES[part] ?? part);

    segments.push({
      label,
      to: isLast ? undefined : cumul,
    });
  });

  return (
    <nav className="fil-ariane" aria-label="Fil d’Ariane">
      <ol>
        {segments.map((seg, idx) => (
          <li key={`${seg.label}-${idx}`}>
            {seg.to ? <Link to={seg.to}>{seg.label}</Link> : <span aria-current="page">{seg.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
