import { useNavigate } from 'react-router-dom';

export function NonTrouve() {
  const navigate = useNavigate();
  return (
    <section className="centre">
      <p className="code-404" aria-hidden="true">
        404
      </p>
      <h2>Page introuvable</h2>
      <p className="sous-titre">Cette page n'existe pas ou a été déplacée.</p>
      <div className="actions actions-centre">
        <button type="button" className="secondaire" onClick={() => navigate(-1)}>
          Retour
        </button>
        <button type="button" onClick={() => navigate('/')}>
          Accueil
        </button>
      </div>
    </section>
  );
}
