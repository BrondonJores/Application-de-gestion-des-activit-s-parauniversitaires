import { useState, type FormEvent } from 'react';
import type { PermissionItem, RoleDetail } from '../../api/roles';

interface RoleFormModalProps {
  role?: RoleDetail | null;
  groupes: Record<string, PermissionItem[]>;
  soumission: boolean;
  onClose: () => void;
  onSubmit: (payload: { code: string; libelle: string; permissions: string[] }) => Promise<void>;
}

const LIBELLES_DOMAINES: Record<string, string> = {
  users: 'Utilisateurs',
  roles: 'Rôles & droits',
  clubs: 'Clubs',
  activites: 'Activités',
  salles: 'Salles',
  reservations: 'Réservations',
  documents: 'Documents PDF',
  audit: 'Journal & audit',
};

export function RoleFormModal({
  role,
  groupes,
  soumission,
  onClose,
  onSubmit,
}: RoleFormModalProps) {
  const edition = Boolean(role);
  const [code, setCode] = useState(role?.code ?? '');
  const [libelle, setLibelle] = useState(role?.libelle ?? '');
  const [selected, setSelected] = useState<Set<string>>(() => new Set(role?.permissions ?? []));

  function togglePerm(permCode: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(permCode)) next.delete(permCode);
      else next.add(permCode);
      return next;
    });
  }

  function toggleDomaine(items: PermissionItem[]) {
    const allChecked = items.every((i) => selected.has(i.code));
    setSelected((prev) => {
      const next = new Set(prev);
      for (const item of items) {
        if (allChecked) next.delete(item.code);
        else next.add(item.code);
      }
      return next;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSubmit({
      code: code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_'),
      libelle: libelle.trim(),
      permissions: Array.from(selected),
    });
  }

  return (
    <div className="galerie-lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="carte modale-large" onClick={(e) => e.stopPropagation()}>
        <h2>{edition ? `Modifier le rôle : ${role?.libelle}` : 'Nouveau rôle'}</h2>
        <form onSubmit={handleSubmit} className="formulaire-colonne">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
            <label>
              <span>Code (MAJUSCULES)</span>
              <input
                required
                disabled={edition}
                placeholder="EX: CHARGE_COM"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </label>
            <label>
              <span>Libellé</span>
              <input
                required
                placeholder="Ex : Chargé de communication"
                value={libelle}
                onChange={(e) => setLibelle(e.target.value)}
              />
            </label>
          </div>

          <div>
            <strong>Permissions ({selected.size} sélectionnée{selected.size > 1 ? 's' : ''})</strong>
            <div className="perm-grid">
              {Object.entries(groupes).map(([domaine, items]) => {
                const allChecked = items.every((i) => selected.has(i.code));
                return (
                  <div key={domaine} className="perm-groupe">
                    <div className="perm-groupe-entete">
                      <strong>{LIBELLES_DOMAINES[domaine] ?? domaine}</strong>
                      {!role?.protege && (
                        <button
                          type="button"
                          className="perm-toggle-btn"
                          onClick={() => toggleDomaine(items)}
                        >
                          {allChecked ? 'Tout retirer' : 'Tout cocher'}
                        </button>
                      )}
                    </div>
                    {items.map((item) => (
                      <label key={item.code} className="perm-item">
                        <input
                          type="checkbox"
                          disabled={role?.protege}
                          checked={role?.protege || selected.has(item.code)}
                          onChange={() => togglePerm(item.code)}
                        />
                        <span>{item.libelle}</span>
                      </label>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="actions-formulaire">
            <button type="button" className="secondaire" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" disabled={soumission}>
              {soumission ? 'Enregistrement...' : edition ? 'Enregistrer' : 'Créer le rôle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
