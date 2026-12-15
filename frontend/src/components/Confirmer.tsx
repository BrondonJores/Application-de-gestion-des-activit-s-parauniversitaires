import { Modale } from './Modale';

type Props = {
  titre: string;
  message: string;
  confirmer?: string;
  annuler?: string;
  danger?: boolean;
  enCours?: boolean;
  onConfirmer: () => void;
  onFermer: () => void;
};

export function Confirmer({
  titre,
  message,
  confirmer = 'Confirmer',
  annuler = 'Annuler',
  danger = false,
  enCours = false,
  onConfirmer,
  onFermer,
}: Props) {
  return (
    <Modale
      titre={titre}
      onFermer={onFermer}
      taille="etroite"
      actions={
        <>
          <button type="button" className="secondaire" onClick={onFermer} disabled={enCours}>
            {annuler}
          </button>
          <button
            type="button"
            className={danger ? 'danger' : undefined}
            onClick={onConfirmer}
            disabled={enCours}
            aria-busy={enCours}
          >
            {confirmer}
          </button>
        </>
      }
    >
      <p>{message}</p>
    </Modale>
  );
}
