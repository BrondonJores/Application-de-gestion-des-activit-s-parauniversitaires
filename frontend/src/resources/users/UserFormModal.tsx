import { useState, type FormEvent } from 'react';
import type { Role } from '../../api/types';

interface UserFormModalProps {
  roles: Role[];
  estAdmin: boolean;
  soumission: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    prenom: string;
    nom: string;
    email: string;
    password: string;
    role_code: string;
  }) => Promise<void>;
}

export function UserFormModal({
  roles,
  estAdmin,
  soumission,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const [form, setForm] = useState({
    prenom: '',
    nom: '',
    email: '',
    password: '',
    role_code: 'MEMBRE',
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSubmit(form);
  }

  return (
    <div className="galerie-lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="carte modale-formulaire" onClick={(e) => e.stopPropagation()}>
        <h2>Nouveau compte</h2>
        <form onSubmit={handleSubmit} className="formulaire-colonne">
          <label>
            <span>Prénom</span>
            <input
              required
              value={form.prenom}
              onChange={(e) => setForm((c) => ({ ...c, prenom: e.target.value }))}
            />
          </label>
          <label>
            <span>Nom</span>
            <input
              required
              value={form.nom}
              onChange={(e) => setForm((c) => ({ ...c, nom: e.target.value }))}
            />
          </label>
          <label>
            <span>Email</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))}
            />
          </label>
          <label>
            <span>Mot de passe temporaire (min. 8 caractères)</span>
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) => setForm((c) => ({ ...c, password: e.target.value }))}
            />
          </label>
          <label>
            <span>Rôle</span>
            <select
              value={form.role_code}
              onChange={(e) => setForm((c) => ({ ...c, role_code: e.target.value }))}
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
            <button type="button" className="secondaire" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" disabled={soumission}>
              {soumission ? 'Création...' : 'Créer le compte'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
