import { useAuth } from '../auth/useAuth';

export function Accueil() {
  const { user } = useAuth();

  return (
    <section>
      <h2>
        Bonjour, {user?.prenom} {user?.nom}
      </h2>
      <p>
        Connecté en tant que <span className="badge">{user?.role.libelle}</span>.
      </p>
      <p>Les écrans (clubs, activités, salles, documents, pilotage) arrivent aux prochaines étapes.</p>
    </section>
  );
}
