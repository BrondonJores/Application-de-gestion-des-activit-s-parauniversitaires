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
