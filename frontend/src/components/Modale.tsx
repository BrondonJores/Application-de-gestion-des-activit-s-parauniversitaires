import { useId } from 'react';
import type { ReactNode } from 'react';
import { Icone } from './Icone';
import { useDialogue } from './useDialogue';

type Taille = 'etroite' | 'moyenne' | 'large';

type Props = {
  titre: string;
  onFermer: () => void;
  actions?: ReactNode;
  taille?: Taille;
  imageFond?: string;
  children: ReactNode;
};

export function Modale({ titre, onFermer, actions, taille = 'moyenne', imageFond, children }: Props) {
  const { dialogueRef, titreRef } = useDialogue<HTMLHeadingElement>(onFermer);
  const titreId = useId();
  return (
    <>
      <button type="button" className="voile-modale" aria-label="Fermer la fenêtre" onClick={onFermer} />
      <div className="modale-position">
        <div
          ref={(element) => {
            dialogueRef.current = element;
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titreId}
          className={`modale t-${taille}${imageFond ? ' avec-fond' : ''}`}
          style={
            imageFond
              ? { backgroundImage: `linear-gradient(rgba(2, 6, 23, 0.78), rgba(2, 6, 23, 0.88)), url(${imageFond})` }
              : undefined
          }
        >
          <div className="modale-entete">
            <h3 ref={titreRef} id={titreId} tabIndex={-1}>
              {titre}
            </h3>
            <button type="button" className="modale-fermer" onClick={onFermer} aria-label="Fermer la fenêtre">
              <Icone nom="fermer" />
            </button>
          </div>
          <div className="modale-corps">{children}</div>
          {actions && <div className="modale-pied">{actions}</div>}
        </div>
      </div>
    </>
  );
}
