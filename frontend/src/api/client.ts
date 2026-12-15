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
  const formulaire = options.body instanceof FormData;
  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      ...(formulaire ? {} : { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body === undefined ? undefined : formulaire ? (options.body as FormData) : JSON.stringify(options.body),
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json().catch(() => null)) as {
    message?: string;
    errors?: Record<string, string[]>;
  } | null;

  if (response.status === 401 && options.token) {
    window.dispatchEvent(new Event('auth:expiree'));
  }

  if (!response.ok) {
    const generique = response.status === 401 ? 'Session expirée, reconnectez-vous.' : `Erreur ${response.status}`;
    throw new ApiError(response.status, data?.message ?? generique, data?.errors);
  }

  return data as T;
}
