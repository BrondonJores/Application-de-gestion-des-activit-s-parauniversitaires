function lire(iso: string | null): Date | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "2026-03-01 10:00" -> "1 mars 2026, 10h00". */
export function formaterDate(iso: string | null): string {
  const date = lire(iso);
  if (!date) {
    return '—';
  }
  const texte = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
  return texte.replace(/(\d{2}):(\d{2})$/, '$1h$2');
}

/** "2026-03-01 10:00" -> "1 mars 2026". */
export function formaterJour(iso: string | null): string {
  const date = lire(iso);
  if (!date) {
    return '—';
  }
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

/** "il y a 2 h", "à l'instant", "dans 3 j". */
export function formaterRelatif(iso: string | null): string {
  const date = lire(iso);
  if (!date) {
    return '—';
  }
  const ecart = Date.now() - date.getTime();
  const futur = ecart < 0;
  const minutes = Math.floor(Math.abs(ecart) / 60000);
  if (minutes < 1) {
    return "à l'instant";
  }
  if (minutes < 60) {
    return futur ? `dans ${minutes} min` : `il y a ${minutes} min`;
  }
  const heures = Math.floor(minutes / 60);
  if (heures < 24) {
    return futur ? `dans ${heures} h` : `il y a ${heures} h`;
  }
  const jours = Math.floor(heures / 24);
  if (jours < 7) {
    return futur ? `dans ${jours} j` : `il y a ${jours} j`;
  }
  return formaterJour(iso);
}
