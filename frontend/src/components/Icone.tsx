const ICONES: Record<string, string> = {
  accueil: 'M3 11.5 12 3l9 8.5M5.5 10.5V21h5v-6h3v6h5V10.5',
  clubs: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20c0-3.6 2.5-6 5.5-6s5.5 2.4 5.5 6M16 4.6a3.5 3.5 0 0 1 0 5.9M17.5 14.4c2 .8 3.5 2.7 3.9 5.1',
  parrains: 'M12 20.5S4.5 15.5 4.5 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8c0 5.7-7.5 10.7-7.5 10.7z',
  activites: 'M6 3.5V21M6 4.5h11.5l-2.8 4 2.8 4H6',
  calendrier: 'M5 5.5h14V20H5zM5 10h14M8.5 3v4M15.5 3v4',
  validations: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.3l2.4 2.4 4.6-5.2',
  salles: 'M6 3.5h12V21H6zM14.5 12h.01',
  reservations: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3.5 2',
  documents: 'M7 3.5h7l4 4V21H7zM14 3.5V8h4',
  dashboard: 'M4 20h16M7 20v-6M12 20V6M17 20v-9',
  journal: 'M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01',
  trophee: 'M8 4h8v6a4 4 0 0 1-8 0V4zM8 6H5.5A1.5 1.5 0 0 0 4 7.5C4 10 6 12 8.2 12.3M16 6h2.5A1.5 1.5 0 0 1 20 7.5C20 10 18 12 15.8 12.3M12 14v3M9 21h6',
  reglages: 'M4 8h9M19 8h1M4 16h3M13 16h7M16 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM10 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  sortie: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  menu: 'M4 7h16M4 12h16M4 17h16',
  soleil: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  lune: 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z',
  succes: 'M4 12.5l5 5L20 6.5',
  alerte: 'M12 3.5 2.5 20h19L12 3.5zM12 10v4.5M12 17.5h.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5h.01',
  fermer: 'M6 6l12 12M18 6 6 18',
  cloche: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
  image: 'M4 4h16v16H4zM4 15.5l4.5-4.5 3.5 3.5 3-3 5 4.5M9 9h.01',
  plus: 'M12 5v14M5 12h14',
};

export function Icone({ nom }: { nom: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONES[nom]} />
    </svg>
  );
}
