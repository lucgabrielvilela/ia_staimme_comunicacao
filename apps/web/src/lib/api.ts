import { useAuthStore } from '../stores/auth';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Cliente da API: envia o token da sessão e converte erros em `ApiError`.
 * Um 401 encerra a sessão local, já que o token deixou de valer.
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { token, signOut } = useAuthStore.getState();
  const headers = new Headers(init.headers);
  if (init.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`/api${path}`, { ...init, headers });
  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && token) signOut();
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : 'Não foi possível falar com o servidor';
    throw new ApiError(res.status, message);
  }
  return data as T;
}
