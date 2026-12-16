import { useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError } from '../api/client';
import { poserQuestion } from '../api/ia';
import { useAuth } from '../auth/useAuth';
import { Modale } from './Modale';
import { useNotifications } from '../notifications/useNotifications';

type Message = {
  role: 'moi' | 'ia';
  texte: string;
};

export function AideIA() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [ouvert, setOuvert] = useState(false);
  const [question, setQuestion] = useState('');
  const [echanges, setEchanges] = useState<Message[]>([]);
  const [attente, setAttente] = useState(false);

  const envoyer = async (event: FormEvent) => {
    event.preventDefault();
    const texte = question.trim();
    if (texte === '' || attente) {
      return;
    }
    setQuestion('');
    setEchanges((actuels) => [...actuels, { role: 'moi', texte }]);
    setAttente(true);
    try {
      const { texte: reponse } = await poserQuestion(token, texte);
      setEchanges((actuels) => [...actuels, { role: 'ia', texte: reponse }]);
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Réponse impossible.' });
    } finally {
      setAttente(false);
    }
  };

  return (
    <>
      <button type="button" className="bouton-aide" onClick={() => setOuvert(true)} aria-label="Aide">
        ?
      </button>
      {ouvert && (
        <Modale
          titre="Aide Agora"
          onFermer={() => setOuvert(false)}
          actions={
            <button type="submit" form="poser-question" disabled={attente} aria-busy={attente}>
              Envoyer
            </button>
          }
        >
          <div className="conversation" aria-live="polite">
            {echanges.length === 0 && !attente && (
              <p className="sous-titre">Posez votre question sur l&apos;utilisation d&apos;Agora.</p>
            )}
            {echanges.map((message, i) => (
              <p key={`${message.role}-${i}`} className={message.role === 'moi' ? 'message-moi' : 'message-ia'}>
                {message.texte}
              </p>
            ))}
            {attente && <p className="message-ia attente">Réflexion…</p>}
          </div>
          <form id="poser-question" onSubmit={envoyer} className="formulaire">
            <label>
              Question
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={500}
                placeholder="Comment valider une activité ?"
              />
            </label>
          </form>
        </Modale>
      )}
    </>
  );
}
