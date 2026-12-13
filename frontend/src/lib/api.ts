import { clearAuthToken, getAuthToken } from './authToken';

const localDevelopmentApiBaseUrl = import.meta.env.DEV ? 'http://127.0.0.1:8000/api/v1' : undefined;
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || localDevelopmentApiBaseUrl;

if (!configuredApiBaseUrl) {
  throw new Error('VITE_API_BASE_URL must be configured for production builds.');
}

function normalizeBaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('VITE_API_BASE_URL must be an absolute HTTP or HTTPS URL.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('VITE_API_BASE_URL must use HTTP or HTTPS.');
  }
  if (url.search || url.hash) {
    throw new Error('VITE_API_BASE_URL must not include a query string or fragment.');
  }

  url.pathname = url.pathname.replace(/\/+$/, '');
  return url.toString().replace(/\/$/, '');
}

export const API_BASE_URL = normalizeBaseUrl(configuredApiBaseUrl);

function getBackendRootUrl(baseUrl: string): string {
  const root = new URL(baseUrl);
  root.pathname = root.pathname.replace(/\/api\/v\d+$/i, '').replace(/\/+$/, '');
  return root.toString().replace(/\/$/, '');
}

export const API_ROOT_URL = getBackendRootUrl(API_BASE_URL);

/** Build a URL relative to the configured versioned API base (normally /api/v1). */
export function buildApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    throw new TypeError('API paths must be relative to VITE_API_BASE_URL.');
  }

  const relativePath = path.replace(/^\/+/, '');
  return relativePath ? `${API_BASE_URL}/${relativePath}` : API_BASE_URL;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly statusText: string,
    readonly responseBody: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ApiNetworkError extends Error {
  constructor(message: string, readonly originalError?: unknown) {
    super(message);
    this.name = 'ApiNetworkError';
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  /** Optional bearer token for protected endpoints. */
  token?: string;
  /** JSON request payload; set Content-Type automatically. */
  json?: unknown;
  /** Raw body such as FormData; multipart Content-Type is left to the browser. */
  body?: BodyInit;
}

function messageFromBody(body: unknown, fallback: string): string {
  if (typeof body === 'string' && body.trim()) return body.slice(0, 500);
  if (typeof body !== 'object' || body === null || !('detail' in body)) return fallback;

  const detail = (body as { detail?: unknown }).detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (typeof item !== 'object' || item === null) return '';
        const error = item as { loc?: unknown; msg?: unknown };
        const location = Array.isArray(error.loc) ? error.loc.join('.') : '';
        return [location, typeof error.msg === 'string' ? error.msg : ''].filter(Boolean).join(': ');
      })
      .filter(Boolean);
    if (messages.length) return messages.join('; ');
  }
  return fallback;
}

async function decodeResponse(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (contentType.includes('json')) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }
  return text;
}

async function requestUrl<T>(url: string, options: ApiRequestOptions = {}): Promise<T> {
  const { token, json, body: rawBody, ...requestOptions } = options;
  const headers = new Headers(requestOptions.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  const credentialEndpoint = /\/auth\/(login|register)\/?$/.test(new URL(url).pathname);
  const authToken = token ?? (credentialEndpoint ? null : getAuthToken());
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`);

  const init: RequestInit = { ...requestOptions, headers };
  if (Object.prototype.hasOwnProperty.call(options, 'json')) {
    headers.set('Content-Type', 'application/json');
    init.body = JSON.stringify(json);
  } else if (rawBody !== undefined) {
    if (typeof FormData !== 'undefined' && rawBody instanceof FormData) {
      // The browser must add the multipart boundary parameter itself.
      headers.delete('Content-Type');
    }
    init.body = rawBody;
  }

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiNetworkError(
      'Unable to reach the CareerBridge API. Check that the backend is running, VITE_API_BASE_URL is correct, and CORS allows this frontend origin.',
      error
    );
  }

  if (response.status === 401 && authToken && !credentialEndpoint) {
    clearAuthToken();
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('careerbridge:auth-expired'));
  }

  const responseBody = await decodeResponse(response);
  if (!response.ok) {
    const fallback = response.statusText || `Request failed with HTTP ${response.status}`;
    throw new ApiError(messageFromBody(responseBody, fallback), response.status, response.statusText, responseBody);
  }

  return responseBody as T;
}

export interface BackendHealthResponse {
  status: string;
  service: string;
}

/** Health is served from the backend root, outside the /api/v1 prefix. */
export function checkBackendHealth(): Promise<BackendHealthResponse> {
  return requestUrl<BackendHealthResponse>(`${API_ROOT_URL}/health`, { method: 'GET' });
}

type RequestOverrides = Omit<ApiRequestOptions, 'method' | 'body' | 'json'>;

/** Shared client for future versioned API calls. Paths are relative to /api/v1. */
export const apiClient = {
  request: <T>(path: string, options: ApiRequestOptions = {}) =>
    requestUrl<T>(buildApiUrl(path), options),

  get: <T>(path: string, options: RequestOverrides = {}) =>
    requestUrl<T>(buildApiUrl(path), { ...options, method: 'GET' }),

  post: <T>(path: string, json?: unknown, options: RequestOverrides = {}) =>
    requestUrl<T>(buildApiUrl(path), {
      ...options,
      method: 'POST',
      ...(json !== undefined ? { json } : {}),
    }),

  postForm: <T>(path: string, formData: FormData, options: RequestOverrides = {}) =>
    requestUrl<T>(buildApiUrl(path), { ...options, method: 'POST', body: formData }),

  put: <T>(path: string, json?: unknown, options: RequestOverrides = {}) =>
    requestUrl<T>(buildApiUrl(path), {
      ...options,
      method: 'PUT',
      ...(json !== undefined ? { json } : {}),
    }),

  patch: <T>(path: string, json?: unknown, options: RequestOverrides = {}) =>
    requestUrl<T>(buildApiUrl(path), {
      ...options,
      method: 'PATCH',
      ...(json !== undefined ? { json } : {}),
    }),

  delete: <T>(path: string, options: RequestOverrides = {}) =>
    requestUrl<T>(buildApiUrl(path), { ...options, method: 'DELETE' }),
};




