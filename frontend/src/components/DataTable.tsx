import { useEffect, useMemo, useState, type ReactNode } from 'react';

export interface ColumnDef<T> {
  key: string;
  label: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  hideable?: boolean;
  defaultHidden?: boolean;
  align?: 'left' | 'center' | 'right';
  render: (row: T) => ReactNode;
}

export interface FilterDef {
  key: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

export interface BulkAction<T> {
  label: string;
  variant?: 'default' | 'secondary' | 'danger';
  onClick: (selected: T[], clearSelection: () => void) => void | Promise<void>;
}

export interface RowAction<T> {
  label: string;
  variant?: 'default' | 'secondary' | 'danger';
  hidden?: (row: T) => boolean;
  disabled?: (row: T) => boolean;
  onClick: (row: T) => void | Promise<void>;
}

export interface DataTableProps<T extends { id: number | string }> {
  rows: T[];
  columns: ColumnDef<T>[];
  loading?: boolean;
  emptyMessage?: string;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: FilterDef[];
  rowActions?: RowAction<T>[];
  bulkActions?: BulkAction<T>[];
  selectable?: boolean;
  toolbarExtra?: ReactNode;
  page?: number;
  lastPage?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  defaultSortKey?: string;
  defaultSortDir?: 'asc' | 'desc';
}

export function DataTable<T extends { id: number | string }>({
  rows,
  columns,
  loading = false,
  emptyMessage = 'Aucun résultat.',
  searchPlaceholder = 'Rechercher...',
  searchValue,
  onSearchChange,
  filters = [],
  rowActions = [],
  bulkActions = [],
  selectable = false,
  toolbarExtra,
  page,
  lastPage,
  total,
  onPageChange,
  defaultSortKey,
  defaultSortDir = 'asc',
}: DataTableProps<T>) {
  const [localSearch, setLocalSearch] = useState(searchValue ?? '');
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey ?? null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSortDir);
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(
    () => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key)),
  );
  const [menuColonnes, setMenuColonnes] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<T['id']>>(new Set());

  // Debounce de la recherche pour éviter le spam API
  useEffect(() => {
    if (!onSearchChange) return;
    const timer = window.setTimeout(() => {
      if (localSearch !== (searchValue ?? '')) {
        onSearchChange(localSearch);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [localSearch, onSearchChange, searchValue]);

  const visibleColumns = useMemo(
    () => columns.filter((c) => !hiddenCols.has(c.key)),
    [columns, hiddenCols],
  );

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col || !col.sortValue) return rows;
    return [...rows].sort((a, b) => {
      const va = col.sortValue!(a);
      const vb = col.sortValue!(b);
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb), 'fr', { sensitivity: 'base' });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, columns, sortKey, sortDir]);

  const allSelected = sortedRows.length > 0 && sortedRows.every((r) => selectedIds.has(r.id));
  const selectedRows = useMemo(
    () => sortedRows.filter((r) => selectedIds.has(r.id)),
    [sortedRows, selectedIds],
  );

  function toggleSort(key: string) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir('asc');
    } else if (sortDir === 'asc') {
      setSortDir('desc');
    } else {
      setSortKey(null);
    }
  }

  function toggleCol(key: string) {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sortedRows.map((r) => r.id)));
    }
  }

  function toggleOne(id: T['id']) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const clearSelection = () => setSelectedIds(new Set());
  const hideableCols = columns.filter((c) => c.hideable !== false);

  return (
    <div className="dt-carte">
      <div className="dt-toolbar">
        <div className="dt-toolbar-gauche">
          {onSearchChange && (
            <div className="dt-recherche">
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
              />
            </div>
          )}
          {filters.length > 0 && (
            <div className="dt-filtres">
              {filters.map((f) => (
                <select
                  key={f.key}
                  className="dt-filtre-select"
                  value={f.value}
                  onChange={(e) => f.onChange(e.target.value)}
                  aria-label={f.label}
                >
                  <option value="">{f.label} : Tous</option>
                  {f.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ))}
            </div>
          )}
        </div>

        <div className="dt-toolbar-droite">
          {toolbarExtra}
          {hideableCols.length > 1 && (
            <>
              <button
                type="button"
                className="secondaire"
                onClick={() => setMenuColonnes((v) => !v)}
              >
                Colonnes
              </button>
              {menuColonnes && (
                <div className="dt-colonnes-menu" role="menu">
                  {hideableCols.map((c) => (
                    <label key={c.key}>
                      <input
                        type="checkbox"
                        checked={!hiddenCols.has(c.key)}
                        onChange={() => toggleCol(c.key)}
                      />
                      <span>{c.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectable && selectedRows.length > 0 && bulkActions.length > 0 && (
        <div className="dt-bulk-bar">
          <span>
            <strong>{selectedRows.length}</strong> élément{selectedRows.length > 1 ? 's' : ''}{' '}
            sélectionné{selectedRows.length > 1 ? 's' : ''}
          </span>
          <div className="dt-bulk-actions">
            {bulkActions.map((act) => (
              <button
                key={act.label}
                type="button"
                className={act.variant === 'secondary' ? 'secondaire' : ''}
                onClick={() => act.onClick(selectedRows, clearSelection)}
              >
                {act.label}
              </button>
            ))}
            <button type="button" className="secondaire" onClick={clearSelection}>
              Annuler
            </button>
          </div>
        </div>
      )}

      <div className="dt-scroll">
        {loading ? (
          <div className="dt-vide">Chargement...</div>
        ) : sortedRows.length === 0 ? (
          <div className="dt-vide">{emptyMessage}</div>
        ) : (
          <table className="dt-table">
            <thead>
              <tr>
                {selectable && (
                  <th className="dt-col-check">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Tout sélectionner"
                    />
                  </th>
                )}
                {visibleColumns.map((col) => {
                  const canSort = Boolean(col.sortable && col.sortValue);
                  return (
                    <th
                      key={col.key}
                      className={canSort ? 'dt-th-tri' : undefined}
                      style={{ textAlign: col.align ?? 'left' }}
                      onClick={() => canSort && toggleSort(col.key)}
                    >
                      {col.label}
                      {canSort && (
                        <span className="dt-tri-indic">
                          {sortKey === col.key ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                        </span>
                      )}
                    </th>
                  );
                })}
                {rowActions.length > 0 && <th className="dt-col-actions">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => {
                const isSelected = selectedIds.has(row.id);
                return (
                  <tr key={row.id} className={isSelected ? 'dt-row-selected' : undefined}>
                    {selectable && (
                      <td className="dt-col-check">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOne(row.id)}
                          aria-label={`Sélectionner la ligne ${row.id}`}
                        />
                      </td>
                    )}
                    {visibleColumns.map((col) => (
                      <td key={col.key} style={{ textAlign: col.align ?? 'left' }}>
                        {col.render(row)}
                      </td>
                    ))}
                    {rowActions.length > 0 && (
                      <td className="dt-col-actions">
                        <div className="dt-actions-cell">
                          {rowActions
                            .filter((a) => !a.hidden?.(row))
                            .map((act) => (
                              <button
                                key={act.label}
                                type="button"
                                className={act.variant === 'secondary' ? 'secondaire' : ''}
                                disabled={act.disabled?.(row)}
                                onClick={() => act.onClick(row)}
                              >
                                {act.label}
                              </button>
                            ))}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="dt-pied">
        <span>
          {typeof total === 'number'
            ? `${total} résultat${total > 1 ? 's' : ''}`
            : `${sortedRows.length} résultat${sortedRows.length > 1 ? 's' : ''}`}
        </span>
        {onPageChange && typeof page === 'number' && typeof lastPage === 'number' && lastPage > 1 && (
          <div className="dt-pagination">
            <button
              type="button"
              className="secondaire"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              Précédent
            </button>
            <span>
              Page {page} / {lastPage}
            </span>
            <button
              type="button"
              className="secondaire"
              disabled={page >= lastPage}
              onClick={() => onPageChange(page + 1)}
            >
              Suivant
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
