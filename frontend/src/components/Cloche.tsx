import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { Icone } from './Icone';
import { PanneauNotifications } from './PanneauNotifications';
import { useNotifications } from '../notifications/useNotifications';

export function Cloche() {
  const { token } = useAuth();
  const { nonLues } = useNotifications();
  const [ouvert, setOuvert] = useState(false);
  const boutonRef = useRef<HTMLButtonElement>(null);
  const enveloppeRef = useRef<HTMLDivElement>(null);
  const compteur = token ? nonLues : 0;

  useEffect(() => {
    if (!ouvert) {
      return;
    }
    const dehors = (event: PointerEvent) => {
      if (enveloppeRef.current && !enveloppeRef.current.contains(event.target as Node)) {
        setOuvert(false);
      }
    };
    const echap = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOuvert(false);
        boutonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dehors);
    document.addEventListener('keydown', echap);
    return () => {
      document.removeEventListener('pointerdown', dehors);
      document.removeEventListener('keydown', echap);
    };
  }, [ouvert]);

  const fermer = (rendreFocus: boolean) => {
    setOuvert(false);
    if (rendreFocus) {
      boutonRef.current?.focus();
    }
  };

  const libelle =
    compteur === 0 ? 'Notifications' : `${compteur} notification${compteur > 1 ? 's' : ''} non lue${compteur > 1 ? 's' : ''}`;

  return (
    <div className="cloche" ref={enveloppeRef}>
      <button
        ref={boutonRef}
        type="button"
        className="bouton-cloche"
        aria-label={libelle}
        aria-expanded={ouvert}
        aria-controls="panneau-notifications"
        title="Notifications"
        onClick={() => (ouvert ? fermer(true) : setOuvert(true))}
      >
        <Icone nom="cloche" />
        {compteur > 0 && (
          <span className="compteur-cloche" aria-hidden="true">
            {compteur > 9 ? '9+' : compteur}
          </span>
        )}
      </button>
      {ouvert && <PanneauNotifications onFermer={fermer} />}
    </div>
  );
}
