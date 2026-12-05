export class ApiError extends Error {
  status: number;

  errors?: Record<string, string[]>;

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api';

export async function telechargerFichier(path: string, token: string | null): Promise<Blob> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      Accept: 'application/pdf',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!response.ok) {
    throw new ApiError(response.status, `Téléchargement impossible (${response.status}).`);
  }
  return response.blob();
}

export function query(params: Record<string, unknown>): string {
  const qs = new URLSearchParams();
  for (const [cle, valeur] of Object.entries(params)) {
    if (valeur !== undefined && valeur !== null && valeur !== '') {
      qs.set(cle, String(valeur));
    }
  }
  const texte = qs.toString();
  return texte ? `?${texte}` : '';
}

type Options = {
  method?: string;
  body?: unknown;
  token?: string | null;
};

export async function apiFetch<T>(path: string, options: Options = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json().catch(() => null)) as {
    message?: string;
    errors?: Record<string, string[]>;
  } | null;

  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? `Erreur ${response.status}`, data?.errors);
  }

  return data as T;
}
