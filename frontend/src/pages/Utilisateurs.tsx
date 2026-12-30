import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  creerUtilisateur,
  listerRoles,
  listerUtilisateurs,
  modifierUtilisateur,
  reactiverUtilisateur,
  suspendreUtilisateur,
} from '../api/users';
import type { Role, User } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { useNotifications } from '../notifications/useNotifications';

export function Utilisateurs() {
  const { token, user: courant } = useAuth();
  const { notifier } = useNotifications();
  const [utilisateurs, setUtilisateurs] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [chargement, setChargement] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreRole, setFiltreRole] = useState('');
  const [filtreStatut, setFiltreStatut] = useState<'ACTIF' | 'SUSPENDU' | ''>('');
  const [page, setPage] = useState(1);
  const [dernierePage, setDernierePage] = useState(1);
  const [total, setTotal] = useState(0);

  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [creation, setCreation] = useState({
    prenom: '',
    nom: '',
    email: '',
    password: '',
    role_code: 'MEMBRE',
  });
  const [soumission, setSoumission] = useState(false);

  const charger = useCallback(async () => {
    if (!token) return;
    setChargement(true);
    try {
      const res = await listerUtilisateurs(token, {
        search: search.trim() || undefined,
        role: filtreRole || undefined,
        statut: filtreStatut || undefined,
        page,
      });
      setUtilisateurs(res.data);
      setDernierePage(res.meta?.last_page ?? 1);
      setTotal(res.meta?.total ?? res.data.length);
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Chargement impossible.',
      });
    } finally {
      setChargement(false);
    }
  }, [token, search, filtreRole, filtreStatut, page, notifier]);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    if (!token) return;
    listerRoles(token)
      .then(setRoles)
      .catch(() => setRoles([]));
  }, [token]);

  async function onCreer(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSoumission(true);
    try {
      await creerUtilisateur(token, creation);
      setModaleOuverte(false);
      setCreation({ prenom: '', nom: '', email: '', password: '', role_code: 'MEMBRE' });
      notifier({ ton: 'succes', titre: 'Compte créé avec succès.' });
      charger();
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Création impossible.',
      });
    } finally {
      setSoumission(false);
    }
  }

  async function onChangerRole(cible: User, roleCode: string) {
    if (!token) return;
    try {
      const maj = await modifierUtilisateur(token, cible.id, { role_code: roleCode });
      setUtilisateurs((prev) => prev.map((u) => (u.id === cible.id ? maj : u)));
      notifier({ ton: 'succes', titre: `Rôle mis à jour pour ${cible.prenom} ${cible.nom}.` });
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Modification impossible.',
      });
    }
  }

  async function onBasculerStatut(cible: User) {
    if (!token) return;
    const suspendre = cible.statut === 'ACTIF';
    const ok = window.confirm(
      suspendre
        ? `Suspendre le compte de ${cible.prenom} ${cible.nom} ? Toutes ses sessions actives seront fermées.`
        : `Réactiver le compte de ${cible.prenom} ${cible.nom} ?`,
    );
    if (!ok) return;

    try {
      const maj = suspendre
        ? await suspendreUtilisateur(token, cible.id)
        : await reactiverUtilisateur(token, cible.id);
      setUtilisateurs((prev) => prev.map((u) => (u.id === cible.id ? maj : u)));
      notifier({
        ton: 'succes',
        titre: suspendre ? 'Compte suspendu.' : 'Compte réactivé.',
      });
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Action impossible.',
      });
    }
  }

  const estAdmin = courant?.role.code === 'ADMIN';

  return (
    <div className="page-utilisateurs">
      <div className="page-entete">
        <div>
          <h1>Utilisateurs & accès</h1>
          <p className="texte-discret">
            Créez des comptes, ajustez les rôles et suspendez ou réactivez les accès ({total}{' '}
            compte{total > 1 ? 's' : ''}).
          </p>
        </div>
        <button type="button" onClick={() => setModaleOuverte(true)}>
          + Nouveau compte
        </button>
      </div>

      <section className="carte filtres-barre">
        <label>
          <span>Recherche</span>
          <input
            type="search"
            placeholder="Nom, prénom ou email..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </label>
        <label>
          <span>Rôle</span>
          <select
            value={filtreRole}
            onChange={(e) => {
              setPage(1);
              setFiltreRole(e.target.value);
            }}
          >
            <option value="">Tous</option>
            {roles.map((r) => (
              <option key={r.code} value={r.code}>
                {r.libelle}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Statut</span>
          <select
            value={filtreStatut}
            onChange={(e) => {
              setPage(1);
              setFiltreStatut(e.target.value as 'ACTIF' | 'SUSPENDU' | '');
            }}
          >
            <option value="">Tous</option>
            <option value="ACTIF">Actif</option>
            <option value="SUSPENDU">Suspendu</option>
          </select>
        </label>
      </section>

      <section className="carte tableau-carte">
        {chargement ? (
          <p className="texte-discret">Chargement des utilisateurs...</p>
        ) : utilisateurs.length === 0 ? (
          <p className="texte-discret">Aucun compte ne correspond aux filtres.</p>
        ) : (
          <table className="tableau">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th className="colonne-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {utilisateurs.map((u) => {
                const protege = u.role.code === 'ADMIN' && !estAdmin;
                const soiMeme = u.id === courant?.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>
                        {u.prenom} {u.nom}
                      </strong>
                      {soiMeme && <span className="badge badge-discret"> Vous</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        value={u.role.code}
                        disabled={protege}
                        onChange={(e) => onChangerRole(u, e.target.value)}
                        aria-label={`Rôle de ${u.prenom} ${u.nom}`}
                      >
                        {roles
                          .filter((r) => estAdmin || r.code !== 'ADMIN' || u.role.code === 'ADMIN')
                          .map((r) => (
                            <option key={r.code} value={r.code}>
                              {r.libelle}
                            </option>
                          ))}
                      </select>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.statut === 'ACTIF' ? 'badge-succes' : 'badge-alerte'
                        }`}
                      >
                        {u.statut === 'ACTIF' ? 'Actif' : 'Suspendu'}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        type="button"
                        className={u.statut === 'ACTIF' ? 'secondaire' : ''}
                        disabled={soiMeme || protege}
                        onClick={() => onBasculerStatut(u)}
                      >
                        {u.statut === 'ACTIF' ? 'Suspendre' : 'Réactiver'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {dernierePage > 1 && (
          <div className="pagination">
            <button
              type="button"
              className="secondaire"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Précédent
            </button>
            <span>
              Page {page} / {dernierePage}
            </span>
            <button
              type="button"
              className="secondaire"
              disabled={page >= dernierePage}
              onClick={() => setPage((p) => p + 1)}
            >
              Suivant
            </button>
          </div>
        )}
      </section>

      {modaleOuverte && (
        <div className="galerie-lightbox" role="dialog" aria-modal="true">
          <div className="carte modale-formulaire" onClick={(e) => e.stopPropagation()}>
            <h2>Nouveau compte</h2>
            <form onSubmit={onCreer} className="formulaire-colonne">
              <label>
                <span>Prénom</span>
                <input
                  required
                  value={creation.prenom}
                  onChange={(e) => setCreation((c) => ({ ...c, prenom: e.target.value }))}
                />
              </label>
              <label>
                <span>Nom</span>
                <input
                  required
                  value={creation.nom}
                  onChange={(e) => setCreation((c) => ({ ...c, nom: e.target.value }))}
                />
              </label>
              <label>
                <span>Email</span>
                <input
                  required
                  type="email"
                  value={creation.email}
                  onChange={(e) => setCreation((c) => ({ ...c, email: e.target.value }))}
                />
              </label>
              <label>
                <span>Mot de passe temporaire (min. 8 caractères)</span>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={creation.password}
                  onChange={(e) => setCreation((c) => ({ ...c, password: e.target.value }))}
                />
              </label>
              <label>
                <span>Rôle</span>
                <select
                  value={creation.role_code}
                  onChange={(e) => setCreation((c) => ({ ...c, role_code: e.target.value }))}
                >
                  {roles
                    .filter((r) => estAdmin || r.code !== 'ADMIN')
                    .map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.libelle}
                      </option>
                    ))}
                </select>
              </label>
              <div className="actions-formulaire">
                <button
                  type="button"
                  className="secondaire"
                  onClick={() => setModaleOuverte(false)}
                >
                  Annuler
                </button>
                <button type="submit" disabled={soumission}>
                  {soumission ? 'Création...' : 'Créer le compte'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
