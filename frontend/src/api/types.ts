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
};

export type Club = {
  id: number;
  nom: string;
  sigle: string | null;
  description: string | null;
  date_creation: string | null;
  statut: string;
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
