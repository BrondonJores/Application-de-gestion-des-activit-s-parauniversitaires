import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { detailClub } from '../../api/clubs';
import type { Club } from '../../api/types';
import { peutGererMembres } from '../../auth/droits';
import { useAuth } from '../../auth/useAuth';
import { SectionMembres } from './SectionMembres';

export function ClubMembres() {
  const { id = '' } = useParams();
  const { token, user } = useAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    detailClub(token, id)
      .then(setClub)
      .catch(() => setEchec(true));
  }, [token, id]);

  if (!club) {
    return (
      <section>
        {echec ? (
          <p className="vide">Club introuvable.</p>
        ) : (
          <div className="squelette" aria-label="Chargement">
            <i />
            <i />
            <i />
          </div>
        )}
      </section>
    );
  }

  return (
    <section>
      <nav aria-label="Fil d'Ariane">
        <ol className="fil-ariane">
          <li>
            <Link to="/clubs">Clubs</Link>
          </li>
          <li>
            <Link to={`/clubs/${club.id}`}>{club.nom}</Link>
          </li>
          <li aria-current="page">Membres</li>
        </ol>
      </nav>
      <h2>Membres — {club.nom}</h2>
      <p className="sous-titre">Gérez les adhésions, les fonctions, les statuts et les photos du club.</p>
      <SectionMembres clubId={id} ecriture={peutGererMembres(user)} />
    </section>
  );
}
