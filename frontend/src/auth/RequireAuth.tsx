import { Navigate, Outlet } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from './useAuth';

export function RequireAuth() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="connexion">
        <div className="bloc-connexion">
          <div className="bloc-marque">
            <span className="monogramme" aria-hidden="true">
              P
            </span>
            <strong>Parauniversitaire</strong>
          </div>
          <div className="squelette" aria-label="Chargement de la session">
            <i />
            <i />
            <i />
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function RequireRole({ roles, children }: { roles: string[]; children: ReactNode }) {
  const { user } = useAuth();

  // ADMIN passe partout, comme sur l'API (Gate::before + middleware role:).
  if (!user || (!roles.includes(user.role.code) && user.role.code !== 'ADMIN')) {
    return (
      <section>
        <h2>Accès réservé</h2>
        <p>Votre profil ({user?.role.libelle ?? 'inconnu'}) ne permet pas d'ouvrir cette page.</p>
      </section>
    );
  }

  return <>{children}</>;
}
