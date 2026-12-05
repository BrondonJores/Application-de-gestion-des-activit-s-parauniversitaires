import { useState } from 'react';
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
      <form onSubmit={soumettre} className="carte">
        <h1>Gestion parauniversitaire</h1>
        <p className="sous-titre">Clubs, activités, salles et validations.</p>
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
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>
        <button type="submit" disabled={envoi}>
          {envoi ? 'Connexion…' : 'Se connecter'}
        </button>
        <p className="astuce">
          Démo : <code>admin@demo.test</code> / <code>password</code>
        </p>
      </form>
    </main>
  );
}
