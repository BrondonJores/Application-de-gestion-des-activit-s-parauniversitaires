import { useEffect, useState } from 'react';
import { trombinoscope } from '../../api/clubs';
import type { Trombinoscope } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Avatar } from '../../components/Avatar';
import { Erreur } from '../../components/Erreur';

export function SectionTrombinoscope({ clubId }: { clubId: string }) {
  const { token } = useAuth();
  const [trombi, setTrombi] = useState<Trombinoscope | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    trombinoscope(token, clubId)
      .then(setTrombi)
      .catch(() => setErreur('Chargement du trombinoscope impossible.'));
  }, [token, clubId]);

  return (
    <section>
      <h3>Trombinoscope</h3>
      <Erreur message={erreur} />
      {!trombi && !erreur && (
        <div className="squelette" aria-label="Chargement">
          <i />
          <i />
          <i />
        </div>
      )}
      {trombi && (
        <>
          <table className="liste">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Fonction</th>
                <th>Adhésion</th>
              </tr>
            </thead>
            <tbody>
              {trombi.membres.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className="cellule-personne">
                      <Avatar prenom={m.user.prenom} nom={m.user.nom} petit />
                      <span>
                        {m.user.prenom} {m.user.nom}
                      </span>
                    </span>
                  </td>
                  <td>{m.fonction}</td>
                  <td>{m.date_adhesion}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h4>Bureau en cours</h4>
          {trombi.bureau ? (
            <table className="liste">
              <thead>
                <tr>
                  <th>Poste</th>
                  <th>Nom</th>
                </tr>
              </thead>
              <tbody>
                {trombi.bureau.membres.map((m, i) => (
                  <tr key={`${m.user.id}-${i}`}>
                    <td>{m.poste}</td>
                    <td>
                      <span className="cellule-personne">
                        <Avatar prenom={m.user.prenom} nom={m.user.nom} petit />
                        <span>
                          {m.user.prenom} {m.user.nom}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>Aucun bureau en cours.</p>
          )}
        </>
      )}
    </section>
  );
}
