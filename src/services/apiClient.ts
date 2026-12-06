/** Typed HTTP client used by the HTTP repositories. Mock mode never calls it. */
export interface ApiError { code: string; message: string; status?: number; fieldErrors?: Record<string, string>; }
export class ApiRequestError extends Error implements ApiError {
  constructor(public code: string, message: string, public status?: number, public fieldErrors?: Record<string, string>) { super(message); this.name = 'ApiRequestError'; }
}
type Query = Record<string, string | number | boolean | undefined | null>;
export interface ApiClientOptions { baseUrl?: string; timeoutMs?: number; getAuthHeader?: () => Record<string, string> | undefined; fetchImpl?: typeof fetch; }

const CODES: Record<number, string> = { 400: 'VALIDATION_ERROR', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT_FOUND', 409: 'CONFLICT', 422: 'VALIDATION_ERROR', 429: 'RATE_LIMITED' };

export function createApiClient(opts: ApiClientOptions = {}) {
  const base = (opts.baseUrl ?? import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
  async function request<T>(method: string, path: string, init: { query?: Query; body?: unknown } = {}): Promise<T> {
    if (!base) throw new ApiRequestError('NETWORK_ERROR', 'VITE_API_BASE_URL is not configured. HTTP mode needs a backend base URL.');
    const url = new URL(`${base}${path}`, typeof window === 'undefined' ? 'http://localhost' : window.location.origin);
    Object.entries(init.query ?? {}).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v)); });
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 15000);
    try {
      const res = await (opts.fetchImpl ?? fetch)(url.toString(), { method, signal: ctrl.signal, headers: { Accept: 'application/json', ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...opts.getAuthHeader?.() }, body: init.body !== undefined ? JSON.stringify(init.body) : undefined });
      if (res.status === 204) return undefined as T;
      const text = await res.text(); const data = text ? JSON.parse(text) : undefined;
      if (!res.ok) throw new ApiRequestError(data?.error?.code ?? CODES[res.status] ?? 'SERVER_ERROR', data?.error?.message ?? `Request failed (${res.status})`, res.status, data?.error?.fieldErrors);
      return data as T;
    } catch (e) {
      if (e instanceof ApiRequestError) throw e;
      throw new ApiRequestError('NETWORK_ERROR', e instanceof DOMException && e.name === 'AbortError' ? 'The request timed out.' : 'Could not reach the server.');
    } finally { clearTimeout(timer); }
  }
  return {
    get: <T,>(path: string, query?: Query) => request<T>('GET', path, { query }),
    post: <T,>(path: string, body?: unknown) => request<T>('POST', path, { body }),
    put: <T,>(path: string, body?: unknown) => request<T>('PUT', path, { body }),
    patch: <T,>(path: string, body?: unknown) => request<T>('PATCH', path, { body }),
    delete: <T,>(path: string) => request<T>('DELETE', path),
  };
}
export type ApiClient = ReturnType<typeof createApiClient>;
export const apiClient = createApiClient();
