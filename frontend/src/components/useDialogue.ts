import { useEffect, useRef } from 'react';

const FOCUSABLES =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function useDialogue<Titre extends HTMLElement>(onFermer: () => void) {
  const dialogueRef = useRef<HTMLElement | null>(null);
  const titreRef = useRef<Titre | null>(null);
  const fermure = useRef(onFermer);

  useEffect(() => {
    fermure.current = onFermer;
  });

  useEffect(() => {
    const declencheur = document.activeElement;
    titreRef.current?.focus();
    const touche = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        fermure.current();
        return;
      }
      if (event.key !== 'Tab' || !dialogueRef.current) {
        return;
      }
      const focusables = Array.from(dialogueRef.current.querySelectorAll<HTMLElement>(FOCUSABLES)).filter(
        (element) => element.offsetParent !== null,
      );
      if (focusables.length === 0) {
        return;
      }
      const premier = focusables[0];
      const dernier = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === premier) {
        event.preventDefault();
        dernier.focus();
      } else if (!event.shiftKey && document.activeElement === dernier) {
        event.preventDefault();
        premier.focus();
      }
    };
    document.addEventListener('keydown', touche);
    const defilement = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', touche);
      document.body.style.overflow = defilement;
      if (declencheur instanceof HTMLElement) {
        declencheur.focus();
      }
    };
  }, []);

  return { dialogueRef, titreRef };
}
