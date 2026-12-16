import { useEffect, useState } from 'react';
import type { CSSProperties, FocusEvent, KeyboardEvent, MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { listeActivites } from '../api/activites';
import { listeClubs } from '../api/clubs';
import { listeReservations } from '../api/reservations';
import type { Activite, Club, Reservation } from '../api/types';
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

type Infobulle = {
  cible: string;
  gauche: number;
  haut: number;
  titre: string;
  detail: string;
};

function placer(element: HTMLElement): { gauche: number; haut: number } {
  const rect = element.getBoundingClientRect();
  const haut =
    rect.bottom + 170 > window.innerHeight ? Math.max(8, rect.top - 130) : rect.bottom + 8;
  return { gauche: Math.max(8, Math.min(rect.left, window.innerWidth - 270)), haut };
}

export function Calendrier() {
  const { token } = useAuth();
  const { notifier } = useNotifications();
  const [annee, setAnnee] = useState(() => new Date().getFullYear());
  const [mois, setMois] = useState(() => new Date().getMonth());
  const [statut, setStatut] = useState('');
  const [activites, setActivites] = useState<Activite[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [cleActivites, setCleActivites] = useState('');
  const [cleResas, setCleResas] = useState('');
  const [selectionne, setSelectionne] = useState<string | null>(null);
  const [panneau, setPanneau] = useState<string | null>(null);
  const [apercu, setApercu] = useState<number | null>(null);
  const [infobulle, setInfobulle] = useState<Infobulle | null>(null);
  const [honneur, setHonneur] = useState<Club | null>(null);
  const [aujourdhui] = useState(() => cleJour(new Date()));

  useEffect(() => {
    const du = `${annee}-${String(mois + 1).padStart(2, '0')}-01`;
    const dernier = new Date(annee, mois + 1, 0).getDate();
    const au = `${annee}-${String(mois + 1).padStart(2, '0')}-${dernier} 23:59`;
    const cle = `${annee}-${mois}-${statut}`;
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
        setCleActivites(cle);
      })
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement impossible.' }));
  }, [token, annee, mois, statut, notifier]);

  useEffect(() => {
    const du = `${annee}-${String(mois + 1).padStart(2, '0')}-01`;
    const dernier = new Date(annee, mois + 1, 0).getDate();
    const au = `${annee}-${String(mois + 1).padStart(2, '0')}-${dernier} 23:59`;
    const cle = `${annee}-${mois}`;
    const charger = async () => {
      const toutes: Reservation[] = [];
      let page = 1;
      let last = 1;
      do {
        const lot = await listeReservations(token, { du, au, page });
        toutes.push(...lot.data);
        last = lot.meta.last_page;
        page += 1;
      } while (page <= last);
      return toutes;
    };
    charger()
      .then((data) => {
        setReservations(data.filter((r) => r.statut === 'DEMANDEE' || r.statut === 'CONFIRMEE'));
        setCleResas(cle);
      })
      .catch(() => notifier({ ton: 'erreur', titre: 'Chargement des réservations impossible.' }));
  }, [token, annee, mois, notifier]);

  useEffect(() => {
    listeClubs(token, {})
      .then((page) => {
        const candidats = [...page.data].sort((a, b) => a.id - b.id);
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

  const allerAujourdHui = () => {
    const maintenant = new Date();
    setAnnee(maintenant.getFullYear());
    setMois(maintenant.getMonth());
    setSelectionne(cleJour(maintenant));
  };

  const touchesMois = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLButtonElement) {
      return;
    }
    if (e.target instanceof HTMLElement && e.target.closest('[role="dialog"]')) {
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      decaler(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      decaler(1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      allerAujourdHui();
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

  const parJourResa = new Map<string, Reservation[]>();
  for (const r of reservations) {
    if (!r.date_debut || !r.date_fin) {
      continue;
    }
    const debut = new Date(r.date_debut.replace(' ', 'T'));
    const fin = new Date(r.date_fin.replace(' ', 'T'));
    for (let d = new Date(debut); d <= fin; d.setDate(d.getDate() + 1)) {
      const cle = cleJour(d);
      parJourResa.set(cle, [...(parJourResa.get(cle) ?? []), r]);
    }
  }

  const nomMois = new Date(annee, mois, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const totalMois = activites.length + reservations.length;
  const moisCharge = cleActivites === `${annee}-${mois}-${statut}` && cleResas === `${annee}-${mois}`;
  const evenementsPanneau = panneau ? (parJour.get(panneau) ?? []) : [];
  const resasPanneau = panneau ? (parJourResa.get(panneau) ?? []) : [];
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

  const montrer = (cible: string, titre: string, detail: string) => (
    e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
  ) => {
    setInfobulle({ cible, titre, detail, ...placer(e.currentTarget) });
  };

  const cacher = () => setInfobulle(null);

  const decritPar = (cible: string) => (infobulle?.cible === cible ? 'infobulle-calendrier' : undefined);

  return (
    <section onKeyDown={touchesMois}>
      <h2>Calendrier global</h2>
      <div className="barre-outils">
        <button
          type="button"
          className="secondaire"
          onClick={() => decaler(-1)}
          aria-label="Mois précédent"
          title="Mois précédent (PageUp)"
        >
          ‹
        </button>
        <strong style={{ textTransform: 'capitalize' }} aria-live="polite">
          {nomMois}
        </strong>
        <button
          type="button"
          className="secondaire"
          onClick={() => decaler(1)}
          aria-label="Mois suivant"
          title="Mois suivant (PageDown)"
        >
          ›
        </button>
        <button type="button" className="secondaire" onClick={allerAujourdHui} title="Retour à aujourd'hui (Home)">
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
      {honneur && (
        <Link
          to={`/clubs/${honneur.id}`}
          className={`club-honneur${honneur.image_url ? '' : ' sans-photo'}`}
          style={
            honneur.image_url
              ? {
                  backgroundImage: `linear-gradient(rgba(2, 6, 23, 0.55), rgba(2, 6, 23, 0.75)), url(${honneur.image_url})`,
                }
              : undefined
          }
        >
          <span className="badge">Club à l&apos;honneur</span>
          {!honneur.image_url && (
            <span className="medaillon-honneur" aria-hidden="true">
              {honneur.nom.charAt(0).toUpperCase()}
            </span>
          )}
          <strong>{honneur.nom}</strong>
        </Link>
      )}
      <div className="legende-calendrier" aria-label="Légende">
        <span>
          <i className="acti" aria-hidden="true" /> Activités
        </span>
        <span>
          <i className="resa" aria-hidden="true" /> Réservations
        </span>
      </div>
      {moisCharge && totalMois === 0 && (
        <p className="vide vide-mois">
          Aucun événement en {nomMois}. <Link to="/activites/nouvelle">Proposer une activité</Link>
        </p>
      )}
      <div
        className="grille-mois"
        key={`${annee}-${mois}`}
        style={
          honneur?.image_url
            ? ({ '--fond-honneur': `url(${honneur.image_url})` } as CSSProperties)
            : undefined
        }
      >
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
            const resaJour = parJourResa.get(cle) ?? [];
            const pucesActivites = duJour.slice(0, MAX_PUCES);
            const pucesResas = resaJour.slice(0, Math.max(0, MAX_PUCES - pucesActivites.length));
            const totalJour = duJour.length + resaJour.length;
            const affichees = pucesActivites.length + pucesResas.length;
            const cachees = [
              ...duJour.slice(pucesActivites.length).map((a) => a.titre),
              ...resaJour.slice(pucesResas.length).map((r) => r.salle.nom),
            ];
            const jourSemaine = new Date(annee, mois, jour).getDay();
            const classes = [
              'jour',
              totalJour === 0 ? 'sans-evenement' : '',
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
                {totalJour === 0 ? (
                  <span className="numero">{jour}</span>
                ) : (
                  <button type="button" className="numero numero-bouton" onClick={() => ouvrirPanneau(cle)}>
                    {jour}
                  </button>
                )}
                {pucesActivites.map((a) => {
                  const debut = a.date_debut ? cleJour(new Date(a.date_debut.replace(' ', 'T'))) : '';
                  const fin = a.date_fin ? cleJour(new Date(a.date_fin.replace(' ', 'T'))) : '';
                  const bords = `${debut !== cle ? 'continue' : ''}${fin !== cle ? ' poursuit' : ''}`.trim();
                  return (
                    <Link
                      key={a.id}
                      to={`/activites/${a.id}`}
                      className={`puce st-${a.statut}${bords ? ` ${bords}` : ''}`}
                      aria-describedby={decritPar(`a-${a.id}-${cle}`)}
                      onMouseEnter={montrer(
                        `a-${a.id}-${cle}`,
                        a.titre,
                        `${heure(a.date_debut)} - ${libelleStatut(a.statut)}`,
                      )}
                      onMouseLeave={cacher}
                      onFocus={montrer(
                        `a-${a.id}-${cle}`,
                        a.titre,
                        `${heure(a.date_debut)} - ${libelleStatut(a.statut)}`,
                      )}
                      onBlur={cacher}
                      onClick={(e) => {
                        e.preventDefault();
                        cacher();
                        setApercu(a.id);
                      }}
                    >
                      <span className="heure-puce">{heure(a.date_debut)}</span>
                      {a.titre}
                    </Link>
                  );
                })}
                {pucesResas.map((r) => {
                  const debut = r.date_debut ? cleJour(new Date(r.date_debut.replace(' ', 'T'))) : '';
                  const fin = r.date_fin ? cleJour(new Date(r.date_fin.replace(' ', 'T'))) : '';
                  const bords = `${debut !== cle ? 'continue' : ''}${fin !== cle ? ' poursuit' : ''}`.trim();
                  return (
                    <Link
                      key={`resa-${r.id}`}
                      to={`/reservations/${r.id}`}
                      className={`puce resa st-${r.statut}${bords ? ` ${bords}` : ''}`}
                      aria-describedby={decritPar(`r-${r.id}-${cle}`)}
                      onMouseEnter={montrer(
                        `r-${r.id}-${cle}`,
                        r.salle.nom,
                        `${heure(r.date_debut)} - ${libelleStatut(r.statut)}`,
                      )}
                      onMouseLeave={cacher}
                      onFocus={montrer(
                        `r-${r.id}-${cle}`,
                        r.salle.nom,
                        `${heure(r.date_debut)} - ${libelleStatut(r.statut)}`,
                      )}
                      onBlur={cacher}
                    >
                      <span className="heure-puce">{heure(r.date_debut)}</span>
                      {r.salle.nom}
                    </Link>
                  );
                })}
                {totalJour > affichees && (
                  <button
                    type="button"
                    className="reste-jour"
                    aria-describedby={decritPar(`plus-${cle}`)}
                    onMouseEnter={montrer(
                      `plus-${cle}`,
                      `${totalJour - affichees} autres`,
                      cachees.slice(0, 3).join(' - '),
                    )}
                    onMouseLeave={cacher}
                    onFocus={montrer(
                      `plus-${cle}`,
                      `${totalJour - affichees} autres`,
                      cachees.slice(0, 3).join(' - '),
                    )}
                    onBlur={cacher}
                    onClick={() => ouvrirPanneau(cle)}
                  >
                    +{totalJour - affichees}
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
          reservations={resasPanneau}
          onFermer={() => setPanneau(null)}
          onApercu={setApercu}
        />
      )}
      {apercu !== null && <ApercuActivite id={apercu} onFermer={() => setApercu(null)} />}
      {infobulle && (
        <div
          id="infobulle-calendrier"
          role="tooltip"
          className="infobulle"
          style={{ left: infobulle.gauche, top: infobulle.haut }}
        >
          <strong>{infobulle.titre}</strong>
          <span>{infobulle.detail}</span>
        </div>
      )}
    </section>
  );
}
