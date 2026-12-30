import { Modale } from './Modale';

const RACCOURCIS: { touches: string; action: string }[] = [
  { touches: '/', action: 'Focus sur la barre de recherche de la page' },
  { touches: '?', action: 'Afficher ou fermer ce mémo des raccourcis' },
  { touches: 'Échap', action: 'Fermer la fenêtre active' },
  { touches: 'g puis a', action: 'Aller à l’Accueil' },
  { touches: 'g puis c', action: 'Aller aux Clubs' },
  { touches: 'g puis v', action: 'Aller aux Activités' },
  { touches: 'g puis k', action: 'Aller au Calendrier' },
  { touches: 'g puis d', action: 'Aller au Tableau de bord (pilotage)' },
  { touches: 'g puis p', action: 'Aller aux Paramètres' },
];

export function RaccourcisModale({ onFermer }: { onFermer: () => void }) {
  return (
    <Modale titre="Raccourcis clavier" onFermer={onFermer}>
      <ul className="raccourcis-grille">
        {RACCOURCIS.map((item) => (
          <li key={item.touches}>
            <kbd>{item.touches}</kbd>
            <span>{item.action}</span>
          </li>
        ))}
      </ul>
    </Modale>
  );
}
