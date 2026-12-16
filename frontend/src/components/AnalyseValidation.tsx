import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { preanalyserActivite } from '../api/ia';
import { useAuth } from '../auth/useAuth';
import { Modale } from './Modale';
import { useNotifications } from '../notifications/useNotifications';

type Props = {
  id: number;
  titre: string;
  onFermer: () => void;
};

export function AnalyseValidation({ id, titre, onFermer }: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [texte, setTexte] = useState<string | null>(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    preanalyserActivite(token, id)
      .then((reponse) => setTexte(reponse.texte))
      .catch((e: unknown) => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Analyse impossible.' });
      });
  }, [token, id, notifier]);

  return (
    <Modale
      titre={`Pré-analyse : ${titre}`}
      onFermer={onFermer}
      taille="large"
      actions={
        <button type="button" className="secondaire" onClick={onFermer}>
          Fermer
        </button>
      }
    >
      {!texte && !echec && (
        <div className="squelette" aria-label="Analyse en cours">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      {echec && <p className="vide">Analyse impossible pour le moment.</p>}
      {texte && <div className="analyse-texte">{texte}</div>}
    </Modale>
  );
}
