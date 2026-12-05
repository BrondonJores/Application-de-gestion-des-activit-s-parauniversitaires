import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { TYPES_CLUB, TYPES_GENERABLES, genererDocument, listeDocuments, supprimerDocument, telechargerDocument } from '../api/documents';
import { ApiError } from '../api/client';
import type { Activite, Club, Document, Paginated, User } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Erreur } from '../components/Erreur';
import { Pagination } from '../components/Pagination';
import { SelectActivite } from '../components/SelectActivite';
import { SelectClub } from '../components/SelectClub';
import { SelectUtilisateur } from '../components/SelectUtilisateur';

export function Documents() {
  const { token, user } = useAuth();
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [liste, setListe] = useState<Paginated<Document> | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const [typeNouveau, setTypeNouveau] = useState('TROMBINOSCOPE');
  const [club, setClub] = useState<Club | null>(null);
  const [activite, setActivite] = useState<Activite | null>(null);
  const [beneficiaire, setBeneficiaire] = useState<User | null>(null);

  const cibleClub = TYPES_CLUB.includes(typeNouveau);

  const charger = async (p = page) => {
    try {
      setListe(await listeDocuments(token, { type, page: p }));
      setErreur(null);
    } catch {
      setErreur('Chargement impossible.');
    }
  };

  useEffect(() => {
    listeDocuments(token, { type, page })
      .then((data) => {
        setListe(data);
        setErreur(null);
      })
      .catch(() => setErreur('Chargement impossible.'));
  }, [token, type, page]);

  const generer = async (event: FormEvent) => {
    event.preventDefault();
    if (cibleClub && !club) {
      setErreur('Choisissez un club.');
      return;
    }
    if (!cibleClub && !activite) {
      setErreur('Choisissez une activité.');
      return;
    }
    if (typeNouveau === 'ATTESTATION' && !beneficiaire) {
      setErreur('Choisissez le bénéficiaire.');
      return;
    }
    try {
      await genererDocument(token, {
        type: typeNouveau,
        club_id: club?.id,
        activite_id: activite?.id,
        options: beneficiaire ? { user_id: beneficiaire.id } : undefined,
      });
      setClub(null);
      setActivite(null);
      setBeneficiaire(null);
      setPage(1);
      await charger(1);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Génération impossible.');
    }
  };

  const telecharger = async (document: Document) => {
    try {
      await telechargerDocument(token, document);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Téléchargement impossible.');
    }
  };

  const supprimer = async (document: Document) => {
    if (!window.confirm(`Supprimer « ${document.titre} » ?`)) {
      return;
    }
    try {
      await supprimerDocument(token, document.id);
      await charger();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Suppression impossible.');
    }
  };

  const peutSupprimer = (document: Document) =>
    user !== null &&
    (document.genere_par === user.id || ['ADMIN', 'ADE'].includes(user.role.code));

  return (
    <section>
      <h2>Documents</h2>
      <Erreur message={erreur} />
      <div className="barre-outils">
        <label>
          Type
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tous</option>
            {TYPES_GENERABLES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <details className="pliable">
        <summary>Générer un document PDF</summary>
        <form onSubmit={generer} className="formulaire">
          <label>
            Type
            <select value={typeNouveau} onChange={(e) => setTypeNouveau(e.target.value)}>
              {TYPES_GENERABLES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          {cibleClub ? (
            <label>
              Club *
              <SelectClub choix={club} onChoisir={setClub} />
            </label>
          ) : (
            <label>
              Activité *
              <SelectActivite choix={activite} onChoisir={setActivite} />
            </label>
          )}
          {typeNouveau === 'ATTESTATION' && (
            <label>
              Bénéficiaire *
              <SelectUtilisateur choix={beneficiaire} onChoisir={setBeneficiaire} />
            </label>
          )}
          <button type="submit">Générer</button>
        </form>
      </details>

      <table className="liste">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Type</th>
            <th>Cible</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(liste?.data ?? []).map((d) => (
            <tr key={d.id}>
              <td>{d.titre}</td>
              <td>
                <span className="badge">{d.type}</span>
              </td>
              <td>
                {d.club && <Link to={`/clubs/${d.club.id}`}>{d.club.nom}</Link>}
                {d.activite && <Link to={`/activites/${d.activite.id}`}>{d.activite.titre}</Link>}
              </td>
              <td className="actions">
                <button type="button" onClick={() => telecharger(d)}>
                  Télécharger
                </button>
                {peutSupprimer(d) && (
                  <button type="button" className="secondaire" onClick={() => supprimer(d)}>
                    Supprimer
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {liste && (
        <Pagination page={liste.meta.current_page} pages={liste.meta.last_page} total={liste.meta.total} onPage={setPage} />
      )}
    </section>
  );
}
