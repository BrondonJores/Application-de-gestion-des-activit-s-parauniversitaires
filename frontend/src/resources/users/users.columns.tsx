import type { ColumnDef } from '../../components/DataTable';
import type { Role, User } from '../../api/types';

export function buildUserColumns(params: {
  roles: Role[];
  courantId?: number;
  estAdmin: boolean;
  onChangerRole: (user: User, roleCode: string) => void;
}): ColumnDef<User>[] {
  const { roles, courantId, estAdmin, onChangerRole } = params;

  return [
    {
      key: 'nom',
      label: 'Utilisateur',
      sortable: true,
      sortValue: (u) => `${u.prenom} ${u.nom}`,
      hideable: false,
      render: (u) => (
        <>
          <strong>
            {u.prenom} {u.nom}
          </strong>
          {u.id === courantId && <span className="badge badge-discret">Vous</span>}
        </>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      sortValue: (u) => u.email,
      render: (u) => u.email,
    },
    {
      key: 'role',
      label: 'Rôle',
      sortable: true,
      sortValue: (u) => u.role.libelle,
      render: (u) => {
        const protege = u.role.code === 'ADMIN' && !estAdmin;
        return (
          <select
            value={u.role.code}
            disabled={protege}
            style={{ width: 'auto', minWidth: 200, padding: '0.32rem 0.55rem', margin: 0, fontSize: '0.85rem' }}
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
        );
      },
    },
    {
      key: 'statut',
      label: 'Statut',
      sortable: true,
      sortValue: (u) => u.statut,
      render: (u) => (
        <span className={`badge ${u.statut === 'ACTIF' ? 'badge-succes' : 'badge-alerte'}`}>
          {u.statut === 'ACTIF' ? 'Actif' : 'Suspendu'}
        </span>
      ),
    },
  ];
}
