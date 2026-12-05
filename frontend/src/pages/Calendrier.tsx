import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listeActivites } from '../api/activites';
import type { Activite } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { Erreur } from '../components/Erreur';

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const STATUTS = ['', 'PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'REJETEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];

const cleJour = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function Calendrier() {
  const { token } = useAuth();
  const [annee, setAnnee] = useState(() => new Date().getFullYear());
  const [mois, setMois] = useState(() => new Date().getMonth());
  const [statut, setStatut] = useState('');
  const [activites, setActivites] = useState<Activite[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    const du = `${annee}-${String(mois + 1).padStart(2, '0')}-01`;
    const dernier = new Date(annee, mois + 1, 0).getDate();
    const au = `${annee}-${String(mois + 1).padStart(2, '0')}-${dernier} 23:59`;
    // Toutes les pages : le mois doit être complet.
    const charger = async () => {
      const toutes: Activite[] = [];
      let page = 1;
      let last = 1;
      do {
        const lot = await listeActivites(token, { statut, du, au, page });
        toutes.push(...lot.data);
        last = lot.meta.last_page;
        page += 1;
      } while (page <= last);
      return toutes;
    };
    charger()
      .then((data) => {
        setActivites(data);
        setErreur(null);
      })
      .catch(() => setErreur('Chargement impossible.'));
  }, [token, annee, mois, statut]);

  const decaler = (delta: number) => {
    const d = new Date(annee, mois + delta, 1);
    setAnnee(d.getFullYear());
    setMois(d.getMonth());
  };

  const premier = new Date(annee, mois, 1);
  const decalage = (premier.getDay() + 6) % 7; // semaines françaises : lundi d'abord
  const nbJours = new Date(annee, mois + 1, 0).getDate();
  const cases: (number | null)[] = [
    ...Array<null>(decalage).fill(null),
    ...Array.from({ length: nbJours }, (_, i) => i + 1),
  ];

  const parJour = new Map<string, Activite[]>();
  for (const a of activites) {
    if (!a.date_debut || !a.date_fin) {
      continue;
    }
    const debut = new Date(a.date_debut.replace(' ', 'T'));
    const fin = new Date(a.date_fin.replace(' ', 'T'));
    for (let d = new Date(debut); d <= fin; d.setDate(d.getDate() + 1)) {
      const cle = cleJour(d);
      parJour.set(cle, [...(parJour.get(cle) ?? []), a]);
    }
  }

  const nomMois = new Date(annee, mois, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  return (
    <section>
      <h2>Calendrier global</h2>
      <Erreur message={erreur} />
      <div className="barre-outils">
        <button type="button" className="secondaire" onClick={() => decaler(-1)}>
          ←
        </button>
        <strong style={{ textTransform: 'capitalize' }}>{nomMois}</strong>
        <button type="button" className="secondaire" onClick={() => decaler(1)}>
          →
        </button>
        <button
          type="button"
          className="secondaire"
          onClick={() => {
            const maintenant = new Date();
            setAnnee(maintenant.getFullYear());
            setMois(maintenant.getMonth());
          }}
        >
          Aujourd'hui
        </button>
        <label>
          Statut
          <select value={statut} onChange={(e) => setStatut(e.target.value)}>
            {STATUTS.map((s) => (
              <option key={s} value={s}>
                {s === '' ? 'Tous' : s}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="calendrier" role="grid">
        {JOURS.map((j) => (
          <div key={j} className="jour-nom" role="columnheader">
            {j}
          </div>
        ))}
        {cases.map((jour, i) => (
          <div key={i} className="jour" role="gridcell">
            {jour && (
              <>
                <span className="numero">{jour}</span>
                {(parJour.get(`${annee}-${String(mois + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`) ?? []).map(
                  (a) => (
                    <Link key={a.id} to={`/activites/${a.id}`} className={`puce st-${a.statut}`} title={a.statut}>
                      {a.titre}
                    </Link>
                  ),
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
