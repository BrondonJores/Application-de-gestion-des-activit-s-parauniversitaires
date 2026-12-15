import { useEffect, useState } from 'react';

export function useDebounce<T>(valeur: T, delai = 350): T {
  const [retard, setRetard] = useState(valeur);

  useEffect(() => {
    const minuteur = setTimeout(() => setRetard(valeur), delai);
    return () => clearTimeout(minuteur);
  }, [valeur, delai]);

  return retard;
}
