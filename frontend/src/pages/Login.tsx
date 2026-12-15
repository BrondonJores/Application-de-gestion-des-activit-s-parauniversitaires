import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/useAuth';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [voirMotDePasse, setVoirMotDePasse] = useState(false);

  useEffect(() => {
    document.title = 'Connexion · Parauniversitaire';
  }, []);

  const soumettre = async (event: FormEvent) => {
    event.preventDefault();
    setErreur(null);
    setEnvoi(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Connexion impossible.');
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <main className="connexion">
      <div className="bloc-connexion">
        <div className="bloc-marque">
          <span className="monogramme" aria-hidden="true">
            P
          </span>
          <strong>Parauniversitaire</strong>
          <span>Vie estudiantine</span>
        </div>
        <form onSubmit={soumettre} className="carte">
          <h1>Se connecter</h1>
          <p className="sous-titre">Bienvenue, identifiez-vous pour continuer.</p>
          {erreur && (
            <p role="alert" className="erreur">
              {erreur}
            </p>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              autoFocus
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </label>
          <label>
            Mot de passe
            <span className="champ-mot-de-passe">
              <input
                type={voirMotDePasse ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="secondaire"
                onClick={() => setVoirMotDePasse((v) => !v)}
                aria-label={voirMotDePasse ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={voirMotDePasse}
              >
                {voirMotDePasse ? 'Masquer' : 'Afficher'}
              </button>
            </span>
          </label>
          <button type="submit" disabled={envoi} aria-busy={envoi}>
            {envoi ? 'Connexion…' : 'Se connecter'}
          </button>
          <p className="astuce">
            Démo : <code>admin@demo.test</code> / <code>password</code>
          </p>
        </form>
      </div>
    </main>
  );
}
