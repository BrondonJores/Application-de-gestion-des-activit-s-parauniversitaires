import { useEffect, useState } from 'react';
import { trombinoscope } from '../../api/clubs';
import { ApiError } from '../../api/client';
import { genererDocument, telechargerDocument } from '../../api/documents';
import type { Trombinoscope } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { Avatar } from '../../components/Avatar';
import { LigneVide } from '../../components/LigneVide';
import { usePaginationLocale } from '../../components/usePaginationLocale';
import { formaterJour } from '../../components/dates';
import { useNotifications } from '../../notifications/useNotifications';

export function SectionTrombinoscope({ clubId }: { clubId: string }) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [trombi, setTrombi] = useState<Trombinoscope | null>(null);
  const [echec, setEchec] = useState(false);
  const [impression, setImpression] = useState(false);
  const membres = usePaginationLocale(trombi?.membres ?? [], 12);
  const bureauMembres = usePaginationLocale(trombi?.bureau?.membres ?? [], 8);

  useEffect(() => {
    trombinoscope(token, clubId)
      .then(setTrombi)
      .catch(() => {
        setEchec(true);
        notifier({ ton: 'erreur', titre: 'Chargement du trombinoscope impossible.' });
      });
  }, [token, clubId, notifier]);

  const imprimerPdf = async () => {
    setImpression(true);
    try {
      const doc = await genererDocument(token, { type: 'TROMBINOSCOPE', club_id: Number(clubId) });
      await telechargerDocument(token, doc);
      notifier({ ton: 'succes', titre: 'Trombinoscope PDF téléchargé.' });
    } catch (e) {
      notifier({
        ton: 'erreur',
        titre: e instanceof ApiError ? e.message : 'Génération du PDF impossible.',
      });
    } finally {
      setImpression(false);
    }
  };

  return (
    <section>
      <div className="tete-section-action">
        <h3>Trombinoscope</h3>
        {trombi && (
          <button
            type="button"
            className="secondaire"
            onClick={imprimerPdf}
            disabled={impression}
            aria-busy={impression}
          >
            {impression ? 'Génération PDF…' : 'Imprimer en PDF'}
          </button>
        )}
      </div>
      {!trombi && !echec && (
        <div className="squelette" aria-label="Chargement">
          <i />
          <i />
          <i />
        </div>
      )}
      {echec && <p className="vide">Chargement impossible.</p>}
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
              {membres.elements.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className="cellule-personne">
                      <Avatar prenom={m.user.prenom} nom={m.user.nom} photoUrl={m.user.photo_url} petit />
                      <span>
                        {m.user.prenom} {m.user.nom}
                      </span>
                    </span>
                  </td>
                  <td>{m.fonction}</td>
                  <td>{formaterJour(m.date_adhesion)}</td>
                </tr>
              ))}
              {trombi.membres.length === 0 && (
                <LigneVide colonnes={3} message="Aucun membre pour le moment." />
              )}
            </tbody>
          </table>
          {trombi.membres.length > 12 && membres.navigation}
          <h4>Bureau en cours</h4>
          {trombi.bureau ? (
            <>
              <table className="liste">
                <thead>
                  <tr>
                    <th>Poste</th>
                    <th>Nom</th>
                  </tr>
                </thead>
                <tbody>
                  {bureauMembres.elements.map((m, i) => (
                    <tr key={`${m.user.id}-${i}`}>
                      <td>{m.poste}</td>
                      <td>
                        <span className="cellule-personne">
                          <Avatar prenom={m.user.prenom} nom={m.user.nom} photoUrl={m.user.photo_url} petit />
                          <span>
                            {m.user.prenom} {m.user.nom}
                          </span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {trombi.bureau.membres.length > 8 && bureauMembres.navigation}
            </>
          ) : (
            <p>Aucun bureau en cours.</p>
          )}
        </>
      )}
    </section>
  );
}
