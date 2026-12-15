import { useEffect, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { listeActivites } from '../api/activites';
import { listeClubs } from '../api/clubs';
import type { Activite, Club } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { ApercuActivite } from '../components/ApercuActivite';
import { PanneauJour } from '../components/PanneauJour';
import { libelleStatut } from '../components/statuts';
import { teinteDepuis } from '../components/teinte';
import { useNotifications } from '../notifications/useNotifications';

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const STATUTS = ['', 'PROPOSEE', 'EN_VERIFICATION', 'VALIDEE', 'REJETEE', 'EN_COURS', 'TERMINEE', 'ARCHIVEE'];
const MAX_PUCES = 3;

const cleJour = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function heure(dateDebut: string | null): string {
  return dateDebut ? dateDebut.slice(11, 16) : '';
}

export function Calendrier() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [annee, setAnnee] = useState(() => new Date().getFullYear());
  const [mois, setMois] = useState(() => new Date().getMonth());
  const [statut, setStatut] = useState('');
  const [activites, setActivites] = useState<Activite[]>([]);
  const [selectionne, setSelectionne] = useState<string | null>(null);
  const [panneau, setPanneau] = useState<string | null>(null);
  const [apercu, setApercu] = useState<number | null>(null);
  const [honneur, setHonneur] = useState<Club | null>(null);
  const [aujourdhui] = useState(() => cleJour(new Date()));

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
      })
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement impossible.' }));
  }, [token, annee, mois, statut, notifier]);

  useEffect(() => {
    listeClubs(token, {})
      .then((page) => {
        const candidats = page.data
          .filter((club) => club.image_url)
          .sort((a, b) => a.id - b.id);
        if (candidats.length === 0) {
          return;
        }
        const jour = Math.floor(Date.now() / 86400000);
        setHonneur(candidats[jour % candidats.length]);
      })
      .catch(() => {});
  }, [token]);

  const decaler = (delta: number) => {
    const d = new Date(annee, mois + delta, 1);
    setAnnee(d.getFullYear());
    setMois(d.getMonth());
  };

  const touchesMois = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLButtonElement) {
      return;
    }
    if (e.key === 'ArrowLeft') {
      decaler(-1);
    } else if (e.key === 'ArrowRight') {
      decaler(1);
    }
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
  const evenementsPanneau = panneau ? (parJour.get(panneau) ?? []) : [];
  const libellePanneau = panneau
    ? new Date(`${panneau}T12:00:00`).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
    : '';

  const ouvrirPanneau = (cle: string) => {
    setSelectionne(cle);
    setPanneau(cle);
  };

  return (
    <section onKeyDown={touchesMois}>
      <h2>Calendrier global</h2>
      <div className="barre-outils">
        <button type="button" className="secondaire" onClick={() => decaler(-1)} aria-label="Mois précédent">
          ‹
        </button>
        <strong style={{ textTransform: 'capitalize' }} aria-live="polite">
          {nomMois}
        </strong>
        <button type="button" className="secondaire" onClick={() => decaler(1)} aria-label="Mois suivant">
          ›
        </button>
        <button
          type="button"
          className="secondaire"
          onClick={() => {
            const maintenant = new Date();
            setAnnee(maintenant.getFullYear());
            setMois(maintenant.getMonth());
            setSelectionne(cleJour(maintenant));
          }}
        >
          Aujourd&apos;hui
        </button>
        <label>
          Statut
          <select value={statut} onChange={(e) => setStatut(e.target.value)}>
            {STATUTS.map((s) => (
              <option key={s} value={s}>
                {s === '' ? 'Tous' : libelleStatut(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {honneur?.image_url && (
        <Link
          to={`/clubs/${honneur.id}`}
          className="club-honneur"
          style={{ backgroundImage: `linear-gradient(rgba(2, 6, 23, 0.55), rgba(2, 6, 23, 0.75)), url(${honneur.image_url})` }}
        >
          <span className="badge">Club à l&apos;honneur</span>
          <strong>{honneur.nom}</strong>
        </Link>
      )}
      <div className="grille-mois" key={`${annee}-${mois}`}>
        <div className="calendrier" role="grid">
          {JOURS.map((j) => (
            <div key={j} className="jour-nom" role="columnheader">
              {j}
            </div>
          ))}
          {cases.map((jour, i) => {
            if (!jour) {
              return <div key={`vide-${i}`} className="jour" role="gridcell" aria-hidden="true" />;
            }
            const cle = `${annee}-${String(mois + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
            const duJour = parJour.get(cle) ?? [];
            const jourSemaine = new Date(annee, mois, jour).getDay();
            const classes = [
              'jour',
              duJour.length === 0 ? 'sans-evenement' : '',
              cle === aujourdhui ? 'est-aujourdhui' : '',
              cle === selectionne ? 'selectionne' : '',
              jourSemaine === 0 || jourSemaine === 6 ? 'est-weekend' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <div
                key={cle}
                className={classes}
                role="gridcell"
                style={{ '--teinte': teinteDepuis(cle) } as CSSProperties}
              >
                {duJour.length === 0 ? (
                  <span className="numero">{jour}</span>
                ) : (
                  <button type="button" className="numero numero-bouton" onClick={() => ouvrirPanneau(cle)}>
                    {jour}
                  </button>
                )}
                {duJour.slice(0, MAX_PUCES).map((a) => {
                  const debut = a.date_debut ? cleJour(new Date(a.date_debut.replace(' ', 'T'))) : '';
                  const fin = a.date_fin ? cleJour(new Date(a.date_fin.replace(' ', 'T'))) : '';
                  const bords = `${debut !== cle ? 'continue' : ''}${fin !== cle ? ' poursuit' : ''}`.trim();
                  return (
                    <Link
                      key={a.id}
                      to={`/activites/${a.id}`}
                      className={`puce st-${a.statut}${bords ? ` ${bords}` : ''}`}
                      title={`${a.titre} (${libelleStatut(a.statut)})`}
                      onClick={(e) => {
                        e.preventDefault();
                        setApercu(a.id);
                      }}
                    >
                      <span className="heure-puce">{heure(a.date_debut)}</span>
                      {a.titre}
                    </Link>
                  );
                })}
                {duJour.length > MAX_PUCES && (
                  <button type="button" className="reste-jour" onClick={() => ouvrirPanneau(cle)}>
                    +{duJour.length - MAX_PUCES}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {panneau && (
        <PanneauJour
          dateLabel={libellePanneau}
          activites={evenementsPanneau}
          onFermer={() => setPanneau(null)}
          onApercu={setApercu}
        />
      )}
      {apercu !== null && <ApercuActivite id={apercu} onFermer={() => setApercu(null)} />}
    </section>
  );
}
