import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { detailActivite } from '../api/activites';
import type { Activite } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Modale } from './Modale';
import { libelleStatut } from './statuts';
import { useNotifications } from '../notifications/useNotifications';

type Props = {
  id: number;
  onFermer: () => void;
};

export function ApercuActivite({ id, onFermer }: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const navigate = useNavigate();
  const [activite, setActivite] = useState<Activite | null>(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    detailActivite(token, String(id))
      .then(setActivite)
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement impossible.' });
      });
  }, [token, id, notifier]);

  return (
    <Modale
      titre={activite?.titre ?? 'Événement'}
      onFermer={onFermer}
      actions={
        <>
          <button type="button" className="secondaire" onClick={onFermer}>
            Fermer
          </button>
          {activite && (
            <button type="button" onClick={() => navigate(`/activites/${activite.id}`)}>
              Ouvrir la page
            </button>
          )}
        </>
      }
    >
      {!activite && !echec && (
        <div className="squelette" aria-label="Chargement">
          <i />
          <i />
          <i />
        </div>
      )}
      {echec && <p className="vide">Chargement impossible.</p>}
      {activite && (
        <>
          {activite.image_url && <img src={activite.image_url} alt="" className="apercu-photo" />}
          <div className="ligne-reglage">
            <span>Statut</span>
            <span className={`badge st-${activite.statut}`}>{libelleStatut(activite.statut)}</span>
          </div>
          <div className="ligne-reglage">
            <span>Club</span>
            <Link to={`/clubs/${activite.club.id}`}>{activite.club.nom}</Link>
          </div>
          <div className="ligne-reglage">
            <span>Début</span>
            <strong>{activite.date_debut}</strong>
          </div>
          <div className="ligne-reglage">
            <span>Fin</span>
            <strong>{activite.date_fin}</strong>
          </div>
          {activite.lieu && (
            <div className="ligne-reglage">
              <span>Lieu</span>
              <strong>{activite.lieu}</strong>
            </div>
          )}
          {activite.salle && (
            <div className="ligne-reglage">
              <span>Salle</span>
              <span className="badge">{activite.salle.nom}</span>
            </div>
          )}
          {activite.description && <p>{activite.description}</p>}
        </>
      )}
    </Modale>
  );
}
