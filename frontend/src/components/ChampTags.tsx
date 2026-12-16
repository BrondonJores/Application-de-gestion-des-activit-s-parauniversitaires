import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { suggestionsTags } from '../api/activites';

type Props = {
  tags: string[];
  onChanger: (miseAJour: string[] | ((actuels: string[]) => string[])) => void;
  token: string | null;
  max?: number;
};

const MAX_DEFAUT = 5;

export function ChampTags({ tags, onChanger, token, max = MAX_DEFAUT }: Props) {
  const [saisie, setSaisie] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [ouvert, setOuvert] = useState(false);
  const [surligne, setSurligne] = useState(0);
  const id = useId();
  const enveloppe = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) {
      return;
    }
    const minuteur = setTimeout(() => {
      suggestionsTags(token, saisie.trim())
        .then((noms) => {
          setSuggestions(
            noms.filter((nom) => !tags.some((t) => t.toLowerCase() === nom.toLowerCase())),
          );
          setSurligne(0);
        })
        .catch(() => setSuggestions([]));
    }, 250);
    return () => clearTimeout(minuteur);
  }, [saisie, ouvert, token, tags]);

  useEffect(() => {
    if (!ouvert) {
      return;
    }
    const dehors = (event: PointerEvent) => {
      if (enveloppe.current && !enveloppe.current.contains(event.target as Node)) {
        setOuvert(false);
      }
    };
    document.addEventListener('pointerdown', dehors);
    return () => document.removeEventListener('pointerdown', dehors);
  }, [ouvert]);

  const ajouter = (brut: string) => {
    const nom = brut.trim().replace(/\s+/g, ' ');
    if (nom.length < 2 || tags.length >= max) {
      return;
    }
    // Mise à jour fonctionnelle : le clic peut partir d'une liste
    // de suggestions rendue avant le dernier ajout (debounce).
    onChanger((actuels) => {
      if (actuels.length >= max) {
        return actuels;
      }
      if (actuels.some((t) => t.toLowerCase() === nom.toLowerCase())) {
        return actuels;
      }
      return [...actuels, nom];
    });
    setSaisie('');
  };

  const retirer = (nom: string) => {
    onChanger((actuels) => actuels.filter((t) => t !== nom));
  };

  const touches = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' && ouvert && suggestions.length > 0) {
      event.preventDefault();
      setSurligne((s) => (s + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp' && ouvert && suggestions.length > 0) {
      event.preventDefault();
      setSurligne((s) => (s - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (ouvert && suggestions.length > 0) {
        ajouter(suggestions[surligne]);
      } else {
        ajouter(saisie);
      }
    } else if (event.key === ',') {
      event.preventDefault();
      ajouter(saisie);
    } else if (event.key === 'Backspace' && saisie === '' && tags.length > 0) {
      retirer(tags[tags.length - 1]);
    } else if (event.key === 'Escape') {
      setOuvert(false);
    }
  };

  return (
    <div className="champ-tags" ref={enveloppe}>
      {tags.map((t) => (
        <span key={t.toLowerCase()} className="pastille-tag">
          {t}
          <button type="button" aria-label={`Retirer ${t}`} onClick={() => retirer(t)}>
            ×
          </button>
        </span>
      ))}
      {tags.length < max ? (
        <input
          role="combobox"
          aria-expanded={ouvert}
          aria-controls={`${id}-suggestions`}
          aria-activedescendant={ouvert && suggestions.length > 0 ? `${id}-${surligne}` : undefined}
          aria-label="Ajouter un tag"
          value={saisie}
          placeholder={tags.length === 0 ? 'Culturelle, sportive… (Entrée pour ajouter)' : 'Ajouter…'}
          onChange={(e) => {
            setSaisie(e.target.value);
            setOuvert(true);
          }}
          onFocus={() => setOuvert(true)}
          onKeyDown={touches}
        />
      ) : (
        <span className="limite-tags">{max} tags maximum</span>
      )}
      {ouvert && suggestions.length > 0 && (
        <ul id={`${id}-suggestions`} role="listbox" className="suggestions-tags">
          {suggestions.map((s, i) => (
            <li
              key={s}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === surligne}
              className={i === surligne ? 'surligne' : undefined}
              onMouseDown={(e) => {
                e.preventDefault();
                ajouter(s);
              }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
