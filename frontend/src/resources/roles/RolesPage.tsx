import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  creerRole,
  listerPermissions,
  listerRolesComplets,
  modifierRole,
  supprimerRole,
  type PermissionItem,
  type RoleDetail,
} from '../../api/roles';
import { useAuth } from '../../auth/useAuth';
import { DataTable } from '../../components/DataTable';
import { useNotifications } from '../../notifications/useNotifications';
import { RoleFormModal } from './RoleFormModal';
import { roleColumns } from './roles.columns';

export function RolesPage() {
  const { token, user } = useAuth();
  const { notifier } = useNotifications();
  const [roles, setRoles] = useState<RoleDetail[]>([]);
  const [groupes, setGroupes] = useState<Record<string, PermissionItem[]>>({});
  const [chargement, setChargement] = useState(true);
  const [search, setSearch] = useState('');
  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [roleEdite, setRoleEdite] = useState<RoleDetail | null>(null);
  const [soumission, setSoumission] = useState(false);

  const estAdmin = user?.role.code === 'ADMIN';

  const charger = useCallback(async () => {
    if (!token) return;
    setChargement(true);
    try {
      const [listeRoles, perms] = await Promise.all([
        listerRolesComplets(token),
        listerPermissions(token),
      ]);
      setRoles(listeRoles);
      setGroupes(perms.groupes);
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Chargement des rôles impossible.',
      });
    } finally {
      setChargement(false);
    }
  }, [token, notifier]);

  useEffect(() => {
    charger();
  }, [charger]);

  const filteredRoles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) => r.libelle.toLowerCase().includes(q) || r.code.toLowerCase().includes(q),
    );
  }, [roles, search]);

  async function onSubmit(payload: { code: string; libelle: string; permissions: string[] }) {
    if (!token) return;
    setSoumission(true);
    try {
      if (roleEdite) {
        await modifierRole(token, roleEdite.id, {
          libelle: payload.libelle,
          permissions: payload.permissions,
        });
        notifier({ ton: 'succes', titre: `Rôle « ${payload.libelle} » mis à jour.` });
      } else {
        await creerRole(token, payload);
        notifier({ ton: 'succes', titre: `Rôle « ${payload.libelle} » créé.` });
      }
      setModaleOuverte(false);
      setRoleEdite(null);
      charger();
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Enregistrement impossible.',
      });
    } finally {
      setSoumission(false);
    }
  }

  async function onSupprimer(role: RoleDetail) {
    if (!token) return;
    if (!window.confirm(`Supprimer le rôle « ${role.libelle} » ?`)) return;
    try {
      await supprimerRole(token, role.id);
      notifier({ ton: 'succes', titre: 'Rôle supprimé.' });
      charger();
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Suppression impossible.',
      });
    }
  }

  return (
    <div className="page-utilisateurs">
      <div className="page-entete">
        <div>
          <h1>Rôles & permissions</h1>
          <p className="texte-discret">
            Architecture RBAC inspirée de Filament : chaque rôle regroupe ses permissions par
            domaine fonctionnel.
          </p>
        </div>
        {estAdmin && (
          <button
            type="button"
            onClick={() => {
              setRoleEdite(null);
              setModaleOuverte(true);
            }}
          >
            + Nouveau rôle
          </button>
        )}
      </div>

      <DataTable<RoleDetail>
        rows={filteredRoles}
        columns={roleColumns}
        loading={chargement}
        emptyMessage="Aucun rôle trouvé."
        searchPlaceholder="Rechercher un rôle..."
        searchValue={search}
        onSearchChange={setSearch}
        total={filteredRoles.length}
        defaultSortKey="libelle"
        rowActions={
          estAdmin
            ? [
                {
                  label: 'Configurer',
                  variant: 'secondary',
                  onClick: (r) => {
                    setRoleEdite(r);
                    setModaleOuverte(true);
                  },
                },
                {
                  label: 'Supprimer',
                  variant: 'secondary',
                  hidden: (r) => r.protege || r.users_count > 0,
                  onClick: onSupprimer,
                },
              ]
            : []
        }
      />

      {modaleOuverte && (
        <RoleFormModal
          role={roleEdite}
          groupes={groupes}
          soumission={soumission}
          onClose={() => {
            setModaleOuverte(false);
            setRoleEdite(null);
          }}
          onSubmit={onSubmit}
        />
      )}
    </div>
  );
}
