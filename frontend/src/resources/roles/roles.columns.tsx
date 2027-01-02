import type { RoleDetail } from '../../api/roles';
import type { ColumnDef } from '../../components/DataTable';

export const roleColumns: ColumnDef<RoleDetail>[] = [
  {
    key: 'libelle',
    label: 'Rôle',
    sortable: true,
    sortValue: (r) => r.libelle,
    hideable: false,
    render: (r) => (
      <>
        <strong>{r.libelle}</strong>
        {r.protege && <span className="badge badge-discret">Système</span>}
      </>
    ),
  },
  {
    key: 'code',
    label: 'Code',
    sortable: true,
    sortValue: (r) => r.code,
    render: (r) => <span className="badge badge-code">{r.code}</span>,
  },
  {
    key: 'users_count',
    label: 'Utilisateurs',
    sortable: true,
    sortValue: (r) => r.users_count,
    align: 'center',
    render: (r) => (
      <span className="badge badge-info">
        {r.users_count} compte{r.users_count > 1 ? 's' : ''}
      </span>
    ),
  },
  {
    key: 'permissions_count',
    label: 'Permissions',
    sortable: true,
    sortValue: (r) => r.permissions_count,
    align: 'center',
    render: (r) => (
      <span className="badge badge-succes">
        {r.permissions_count} permission{r.permissions_count > 1 ? 's' : ''}
      </span>
    ),
  },
];
