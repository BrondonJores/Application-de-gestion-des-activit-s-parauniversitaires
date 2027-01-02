// Types miroir des ressources API (backend/app/Http/Resources).

export type Role = {
  code: string;
  libelle: string;
};

export type User = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  statut: string;
  role: Role;
  permissions?: string[];
};

export type LoginResponse = {
  user: User;
  token: string;
};

export type Paginated<T> = {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type MembreUser = {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  photo_url?: string | null;
};

export type Club = {
  id: number;
  nom: string;
  sigle: string | null;
  description: string | null;
  date_creation: string | null;
  statut: string;
  image_url: string | null;
};

export type ClubMembre = {
  id: number;
  fonction: string;
  date_adhesion: string | null;
  date_fin: string | null;
  statut: string;
  user: MembreUser;
};

export type BureauMembre = {
  poste: string;
  user: MembreUser;
};

export type Bureau = {
  id: number;
  club_id: number;
  date_debut: string | null;
  date_fin: string | null;
  statut: string;
  membres: BureauMembre[];
};

export type Trombinoscope = {
  club: Club;
  membres: ClubMembre[];
  bureau: {
    id: number;
    date_debut: string | null;
    date_fin: string | null;
    membres: BureauMembre[];
  } | null;
};

export type Parrain = {
  id: number;
  nom: string;
  prenom: string;
  email: string | null;
  telephone: string | null;
  type: string;
  clubs?: Club[];
};

export type Parrainage = {
  id: number;
  date_debut: string | null;
  date_fin: string | null;
  parrain: Parrain;
};

export type Prix = {
  id: number;
  titre: string;
  organisme: string | null;
  rang: string | null;
  date_obtention: string | null;
  club: { id: number; nom: string };
  activite: { id: number; titre: string } | null;
};

export type ActiviteCourte = {
  id: number;
  titre: string;
  statut: string;
  date_debut: string | null;
  club: { id: number; nom: string };
};

export type Validation = {
  id: number;
  decision: string;
  commentaire: string | null;
  date_decision: string | null;
  valideur: MembreUser;
};

export type Activite = {
  id: number;
  titre: string;
  description: string | null;
  tags: string[];
  date_debut: string | null;
  date_fin: string | null;
  lieu: string | null;
  statut: string;
  budget_previsionnel: string | null;
  bilan: string | null;
  image_url: string | null;
  club: { id: number; nom: string };
  salle: { id: number; nom: string } | null;
  validations?: Validation[];
};

export type Salle = {
  id: number;
  nom: string;
  type: string;
  capacite: number | null;
  localisation: string | null;
  statut: string;
  image_url: string | null;
};

export type Reservation = {
  id: number;
  date_debut: string | null;
  date_fin: string | null;
  statut: string;
  motif_refus: string | null;
  salle: { id: number; nom: string };
  activite: { id: number; titre: string } | null;
  demandeur: MembreUser;
};

export type Document = {
  id: number;
  type: string;
  titre: string;
  club: { id: number; nom: string } | null;
  activite: { id: number; titre: string } | null;
  genere_par: number | null;
  url: string;
  created_at: string | null;
};

export type HistoriqueEntree = {
  id: number;
  entite: string;
  entite_id: number;
  action: string;
  details: Record<string, unknown> | null;
  // Complet via /historique, allégé {id, email} via /dashboard.
  user: { id: number; email: string; nom?: string; prenom?: string } | null;
  created_at: string | null;
};

export type Dashboard = {
  compteurs: {
    clubs: { total: number; par_statut: Record<string, number> };
    membres_actifs: number;
    activites_par_statut: Record<string, number>;
    reservations_par_statut: Record<string, number>;
    salles: { total: number; disponibles: number };
    documents: number;
    prix: number;
    validations: number;
  };
  prochaines_activites: {
    id: number;
    titre: string;
    statut: string;
    date_debut: string | null;
    club: { id: number; nom: string };
  }[];
  derniers_prix: {
    id: number;
    titre: string;
    rang: string | null;
    date_obtention: string | null;
    club: { id: number; nom: string };
  }[];
  dernier_historique: HistoriqueEntree[];
};

export type NotificationRecue = {
  id: number;
  type: string;
  titre: string;
  message: string | null;
  lien: string | null;
  lue: boolean;
  created_at: string | null;
};
