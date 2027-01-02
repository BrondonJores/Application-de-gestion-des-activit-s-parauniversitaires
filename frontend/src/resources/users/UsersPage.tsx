import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  creerUtilisateur,
  listerRoles,
  listerUtilisateurs,
  modifierUtilisateur,
  reactiverUtilisateur,
  suspendreUtilisateur,
} from '../../api/users';
import type { Role, User } from '../../api/types';
import { useAuth } from '../../auth/useAuth';
import { DataTable } from '../../components/DataTable';
import { useNotifications } from '../../notifications/useNotifications';
import { UserFormModal } from './UserFormModal';
import { buildUserColumns } from './users.columns';

function exporterCsv(rows: User[]) {
  const entete = ['ID', 'Prenom', 'Nom', 'Email', 'Role', 'Statut'];
  const lignes = rows.map((u) => [
    u.id,
    u.prenom,
    u.nom,
    u.email,
    u.role.libelle,
    u.statut,
  ]);
  const csv = [entete, ...lignes]
    .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'utilisateurs-agora.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function UsersPage() {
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
  const [soumission, setSoumission] = useState(false);

  const estAdmin = courant?.role.code === 'ADMIN';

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

  const onChangerRole = useCallback(
    async (cible: User, roleCode: string) => {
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
    },
    [token, notifier],
  );

  const onBasculerStatut = useCallback(
    async (cible: User) => {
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
    },
    [token, notifier],
  );

  async function onCreer(payload: {
    prenom: string;
    nom: string;
    email: string;
    password: string;
    role_code: string;
  }) {
    if (!token) return;
    setSoumission(true);
    try {
      await creerUtilisateur(token, payload);
      setModaleOuverte(false);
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

  const columns = useMemo(
    () =>
      buildUserColumns({
        roles,
        courantId: courant?.id,
        estAdmin,
        onChangerRole,
      }),
    [roles, courant?.id, estAdmin, onChangerRole],
  );

  return (
    <div className="page-utilisateurs">
      <div className="page-entete">
        <div>
          <h1>Utilisateurs & accès</h1>
          <p className="texte-discret">
            Gestion centralisée des comptes, rôles et suspensions ({total} compte
            {total > 1 ? 's' : ''}).
          </p>
        </div>
        <button type="button" onClick={() => setModaleOuverte(true)}>
          + Nouveau compte
        </button>
      </div>

      <DataTable<User>
        rows={utilisateurs}
        columns={columns}
        loading={chargement}
        emptyMessage="Aucun compte ne correspond aux filtres."
        searchPlaceholder="Nom, prénom ou email..."
        searchValue={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        selectable
        filters={[
          {
            key: 'role',
            label: 'Rôle',
            value: filtreRole,
            onChange: (val) => {
              setPage(1);
              setFiltreRole(val);
            },
            options: roles.map((r) => ({ value: r.code, label: r.libelle })),
          },
          {
            key: 'statut',
            label: 'Statut',
            value: filtreStatut,
            onChange: (val) => {
              setPage(1);
              setFiltreStatut(val as 'ACTIF' | 'SUSPENDU' | '');
            },
            options: [
              { value: 'ACTIF', label: 'Actif' },
              { value: 'SUSPENDU', label: 'Suspendu' },
            ],
          },
        ]}
        rowActions={[
          {
            label: 'Suspendre',
            variant: 'secondary',
            hidden: (u) => u.statut !== 'ACTIF',
            disabled: (u) => u.id === courant?.id || (u.role.code === 'ADMIN' && !estAdmin),
            onClick: onBasculerStatut,
          },
          {
            label: 'Réactiver',
            hidden: (u) => u.statut === 'ACTIF',
            disabled: (u) => u.role.code === 'ADMIN' && !estAdmin,
            onClick: onBasculerStatut,
          },
        ]}
        bulkActions={[
          {
            label: 'Exporter CSV',
            variant: 'secondary',
            onClick: (selection, clear) => {
              exporterCsv(selection);
              clear();
            },
          },
          {
            label: 'Suspendre la sélection',
            onClick: async (selection, clear) => {
              if (!token) return;
              const cibles = selection.filter(
                (u) => u.statut === 'ACTIF' && u.id !== courant?.id && (estAdmin || u.role.code !== 'ADMIN'),
              );
              if (cibles.length === 0) return;
              if (!window.confirm(`Suspendre ${cibles.length} compte(s) sélectionné(s) ?`)) return;
              await Promise.all(cibles.map((u) => suspendreUtilisateur(token, u.id)));
              notifier({ ton: 'succes', titre: `${cibles.length} compte(s) suspendu(s).` });
              clear();
              charger();
            },
          },
        ]}
        page={page}
        lastPage={dernierePage}
        total={total}
        onPageChange={setPage}
      />

      {modaleOuverte && (
        <UserFormModal
          roles={roles}
          estAdmin={estAdmin}
          soumission={soumission}
          onClose={() => setModaleOuverte(false)}
          onSubmit={onCreer}
        />
      )}
    </div>
  );
}
