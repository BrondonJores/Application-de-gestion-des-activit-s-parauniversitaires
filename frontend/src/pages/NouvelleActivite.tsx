import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useBlocker, useNavigate } from 'react-router-dom';
import { creerActivite, envoyerImageActivite } from '../api/activites';
import { ApiError } from '../api/client';
import { ameliorerTexte } from '../api/ia';
import type { Club, Salle } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { ChampTags } from '../components/ChampTags';
import { Confirmer } from '../components/Confirmer';
import { Icone } from '../components/Icone';
import { SelectClub } from '../components/SelectClub';
import { SelectSalle } from '../components/SelectSalle';
import { useNotifications } from '../notifications/useNotifications';

const POIDS_MAX = 2 * 1024 * 1024;

export function NouvelleActivite() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const navigate = useNavigate();

  const [club, setClub] = useState<Club | null>(null);
  const [titre, setTitre] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [debut, setDebut] = useState('');
  const [fin, setFin] = useState('');
  const [lieu, setLieu] = useState('');
  const [salle, setSalle] = useState<Salle | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [amelioration, setAmelioration] = useState<'titre' | 'description' | null>(null);
  const envoye = useRef(false);
  const sale =
    club !== null ||
    titre !== '' ||
    tags.length > 0 ||
    description !== '' ||
    budget !== '' ||
    debut !== '' ||
    fin !== '' ||
    lieu !== '' ||
    salle !== null ||
    photo !== null;
  const bloqueur = useBlocker(() => sale && !envoye.current);

  useEffect(() => {
    return () => {
      if (apercu) {
        URL.revokeObjectURL(apercu);
      }
    };
  }, [apercu]);

  const choisirPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const fichier = event.target.files?.[0] ?? null;
    if (!fichier) {
      return;
    }
    if (!fichier.type.startsWith('image/')) {
      notifier({ ton: 'alerte', titre: 'Choisissez un fichier image.' });
      return;
    }
    if (fichier.size > POIDS_MAX) {
      notifier({ ton: 'alerte', titre: 'Image trop lourde (2 Mo maximum).' });
      return;
    }
    if (apercu) {
      URL.revokeObjectURL(apercu);
    }
    setApercu(URL.createObjectURL(fichier));
    setPhoto(fichier);
  };

  const retirerPhoto = () => {
    if (apercu) {
      URL.revokeObjectURL(apercu);
    }
    setApercu(null);
    setPhoto(null);
  };

  const ameliorer = async (champ: 'titre' | 'description') => {
    const source = champ === 'titre' ? titre : description;
    if (source.trim() === '') {
      notifier({ ton: 'alerte', titre: 'Écrivez d’abord quelques mots.' });
      return;
    }
    setAmelioration(champ);
    try {
      const { texte } = await ameliorerTexte(token, { texte: source, contexte: champ });
      if (champ === 'titre') {
        setTitre(texte);
      } else {
        setDescription(texte);
      }
      notifier({ ton: 'succes', titre: 'Texte amélioré.' });
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Amélioration impossible.' });
    } finally {
      setAmelioration(null);
    }
  };

  const proposer = async (event: FormEvent) => {
    event.preventDefault();
    if (!club) {
      notifier({ ton: 'alerte', titre: 'Choisissez le club proposant.' });
      return;
    }
    if (fin < debut) {
      notifier({ ton: 'alerte', titre: 'La fin doit suivre le début.' });
      return;
    }
    setEnvoi(true);
    try {
      const creee = await creerActivite(token, {
        club_id: club.id,
        titre,
        description: description === '' ? undefined : description,
        tags: tags.length > 0 ? tags : undefined,
        date_debut: debut,
        date_fin: fin,
        lieu: lieu || undefined,
        salle_id: salle?.id ?? undefined,
        budget_previsionnel: budget === '' ? undefined : Number(budget),
      });
      if (photo) {
        try {
          await envoyerImageActivite(token, creee.id, photo);
        } catch (e) {
          notifier({
            ton: 'alerte',
            titre: e instanceof ApiError ? e.message : 'Activité créée, mais image refusée.',
          });
        }
      }
      notifier({ ton: 'succes', titre: `Activité « ${creee.titre} » proposée.` });
      envoye.current = true;
      navigate(`/activites/${creee.id}`);
    } catch (e) {
      notifier({ ton: 'erreur', titre: e instanceof ApiError ? e.message : 'Proposition impossible.' });
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <form onSubmit={proposer} className="formulaire-page">
      <section>
        <nav aria-label="Fil d'Ariane">
          <ol className="fil-ariane">
            <li>
              <Link to="/">Accueil</Link>
            </li>
            <li>
              <Link to="/activites">Activités</Link>
            </li>
            <li aria-current="page">Proposer</li>
          </ol>
        </nav>
        <h2>Proposer une activité</h2>
        <p className="sous-titre">Décrivez l'activité, son calendrier et son visuel.</p>
      </section>

      <section className="carte" aria-label="Porteur">
        <h3>1 · Porteur</h3>
        <div className="formulaire">
          <label>
            Club proposant *
            <SelectClub choix={club} onChoisir={setClub} />
          </label>
          <label>
            <span className="etiquette-champ">
              <span>Titre *</span>
              <button
                type="button"
                className="bouton-mini"
                onClick={() => ameliorer('titre')}
                disabled={amelioration !== null}
                aria-busy={amelioration === 'titre'}
              >
                Améliorer
              </button>
            </span>
            <input value={titre} onChange={(e) => setTitre(e.target.value)} required maxLength={200} />
          </label>
          <label>
            Tags
            <ChampTags tags={tags} onChanger={setTags} token={token} />
          </label>
        </div>
      </section>

      <section className="carte" aria-label="Contenu">
        <h3>2 · Contenu</h3>
        <div className="formulaire">
          <label>
            <span className="etiquette-champ">
              <span>Description</span>
              <button
                type="button"
                className="bouton-mini"
                onClick={() => ameliorer('description')}
                disabled={amelioration !== null}
                aria-busy={amelioration === 'description'}
              >
                Améliorer
              </button>
            </span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
          </label>
          <label>
            Budget prévisionnel
            <input type="number" min={0} step="0.01" value={budget} onChange={(e) => setBudget(e.target.value)} />
          </label>
        </div>
      </section>

      <section className="carte" aria-label="Calendrier et lieu">
        <h3>3 · Calendrier et lieu</h3>
        <div className="formulaire">
          <label>
            Début *
            <input type="datetime-local" value={debut} onChange={(e) => setDebut(e.target.value)} required />
          </label>
          <label>
            Fin *
            <input type="datetime-local" value={fin} onChange={(e) => setFin(e.target.value)} required />
          </label>
          <label>
            Lieu
            <input value={lieu} onChange={(e) => setLieu(e.target.value)} maxLength={255} />
          </label>
          <label>
            Salle
            <SelectSalle choix={salle} onChoisir={setSalle} />
          </label>
        </div>
      </section>

      <section className="carte" aria-label="Visuel">
        <h3>4 · Visuel</h3>
        <div className="cadre-photo">
          {apercu ? (
            <img src={apercu} alt="Aperçu du visuel" className="apercu-photo" />
          ) : (
            <div className="photo-vide" aria-hidden="true">
              <Icone nom="image" />
              <span>Aucun visuel</span>
            </div>
          )}
          <div className="actions-photo">
            <label className="bouton-fichier">
              <input type="file" accept="image/*" onChange={choisirPhoto} />
              Choisir une image
            </label>
            {photo && (
              <button type="button" className="secondaire" onClick={retirerPhoto}>
                Retirer
              </button>
            )}
          </div>
          <p className="sous-titre">JPG ou PNG, 2 Mo maximum. Affichée sur la page de l'activité.</p>
        </div>
      </section>

      <div className="actions actions-entete">
        <Link to="/activites" className="lien-retour">
          Retour
        </Link>
        <button type="submit" disabled={envoi} aria-busy={envoi}>
          {envoi ? 'Envoi…' : 'Proposer'}
        </button>
      </div>

      {bloqueur.state === 'blocked' && (
        <Confirmer
          titre="Quitter sans enregistrer ?"
          message="Votre proposition sera perdue."
          confirmer="Quitter"
          onConfirmer={() => {
            if (bloqueur.state === 'blocked') {
              bloqueur.proceed();
            }
          }}
          onFermer={() => {
            if (bloqueur.state === 'blocked') {
              bloqueur.reset();
            }
          }}
        />
      )}
    </form>
  );
}
