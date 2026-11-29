export const API_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || '/api/v1').replace(/\/$/, '');
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = '',
    public fields: { field: string; message: string }[] = [],
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  token?: string | null,
  options: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (options.signal?.aborted) abort();
  options.signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(abort, 15000);
  try {
    const headers = new Headers(options.headers);
    if (options.body) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    const response = await fetch(`${API_URL}${path}`, {
  ...options,
  cache: 'no-store',
  headers,
  signal: controller.signal,
});
    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      if (response.status === 401 && token && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('session-expired', { detail: token }));
      }
      throw new ApiError(
        response.status,
        problem.detail || problem.title || 'No pudimos completar la operación.',
        problem.code,
        problem.errors,
      );
    }
    return response.status === 204 ? (undefined as T) : await response.json();
  } catch (error) {
    if (error instanceof ApiError || options.signal?.aborted) throw error;
    throw new ApiError(
      0,
      controller.signal.aborted
        ? 'La conexión está tardando demasiado. Volvé a intentar.'
        : 'No pudimos conectar con el servidor. Revisá tu conexión.',
    );
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', abort);
  }
}
export const json = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});
export const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
export const resourceId = (id: string) => encodeURIComponent(id);
