import { useEffect, useState, type ChangeEvent } from 'react';
import {
  listerMedias,
  supprimerMedia,
  televerserMedias,
  type MediaItem,
} from '../api/medias';
import { useAuth } from '../auth/useAuth';
import { useNotifications } from '../notifications/useNotifications';

type Props = {
  cibleType: 'club' | 'activite';
  cibleId: number;
  peutGerer: boolean;
  titre?: string;
};

export function SectionGalerie({
  cibleType,
  cibleId,
  peutGerer,
  titre = 'Galerie photo',
}: Props) {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [medias, setMedias] = useState<MediaItem[]>([]);
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [legende, setLegende] = useState('');
  const [selection, setSelection] = useState<MediaItem | null>(null);

  useEffect(() => {
    if (!token) return;
    let actif = true;
    setChargement(true);
    listerMedias(token, cibleType, cibleId)
      .then((liste) => {
        if (actif) setMedias(liste);
      })
      .catch(() => {
        if (actif) setMedias([]);
      })
      .finally(() => {
        if (actif) setChargement(false);
      });
    return () => {
      actif = false;
    };
  }, [token, cibleType, cibleId]);

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!token || files.length === 0) return;

    setEnvoi(true);
    try {
      const ajoutes = await televerserMedias(token, cibleType, cibleId, files, legende);
      setMedias((prev) => [...ajoutes, ...prev]);
      setLegende('');
      notifier({
        ton: 'succes',
        titre: ajoutes.length > 1 ? `${ajoutes.length} photos ajoutées.` : 'Photo ajoutée.',
      });
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Envoi impossible.',
      });
    } finally {
      setEnvoi(false);
      e.target.value = '';
    }
  }

  async function onSupprimer(item: MediaItem) {
    if (!token || !window.confirm('Supprimer cette photo de la galerie ?')) return;
    try {
      await supprimerMedia(token, item.id);
      setMedias((prev) => prev.filter((m) => m.id !== item.id));
      if (selection?.id === item.id) setSelection(null);
      notifier({ ton: 'succes', titre: 'Photo supprimée.' });
    } catch (err) {
      notifier({
        ton: 'erreur',
        titre: err instanceof Error ? err.message : 'Suppression impossible.',
      });
    }
  }

  return (
    <section className="carte galerie-carte" aria-label={titre}>
      <div className="galerie-entete">
        <div>
          <h2>{titre}</h2>
          <p className="texte-discret">
            {medias.length === 0
              ? 'Aucune photo publiée pour le moment.'
              : `${medias.length} photo${medias.length > 1 ? 's' : ''} dans l’album.`}
          </p>
        </div>

        {peutGerer && (
          <div className="galerie-actions">
            <input
              type="text"
              placeholder="Légende optionnelle..."
              value={legende}
              onChange={(e) => setLegende(e.target.value)}
              maxLength={255}
              disabled={envoi}
              className="galerie-input-legende"
            />
            <label className="bouton-principal galerie-upload-btn">
              {envoi ? 'Envoi...' : '+ Ajouter des photos'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                disabled={envoi}
                onChange={onUpload}
              />
            </label>
          </div>
        )}
      </div>

      {chargement ? (
        <p className="texte-discret">Chargement de la galerie...</p>
      ) : medias.length === 0 ? null : (
        <div className="galerie-grille">
          {medias.map((item) => (
            <figure key={item.id} className="galerie-tuile">
              <button
                type="button"
                className="galerie-image-btn"
                onClick={() => setSelection(item)}
                title={item.legende ?? 'Agrandir la photo'}
              >
                <img src={item.url} alt={item.legende ?? titre} loading="lazy" />
              </button>
              {(item.legende || peutGerer) && (
                <figcaption className="galerie-legende">
                  <span>{item.legende ?? ''}</span>
                  {peutGerer && (
                    <button
                      type="button"
                      className="galerie-suppr"
                      onClick={() => onSupprimer(item)}
                      title="Supprimer cette photo"
                    >
                      Supprimer
                    </button>
                  )}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {selection && (
        <div
          className="galerie-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelection(null)}
        >
          <div className="galerie-lightbox-contenu" onClick={(e) => e.stopPropagation()}>
            <img src={selection.url} alt={selection.legende ?? titre} />
            <div className="galerie-lightbox-pied">
              <span>{selection.legende ?? 'Photo de la galerie'}</span>
              <button type="button" className="secondaire" onClick={() => setSelection(null)}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
