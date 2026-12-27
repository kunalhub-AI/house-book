import {
  DatabaseStats,
  ListingStatus,
  PaginatedPropertiesResponse,
  Property,
  PropertyCategory,
} from '../types';
import {
  createStaticPropertyListing,
  getStaticCurrentUser,
  getStaticDatabaseStats,
  getStaticFeaturedBundle,
  getStaticLocations,
  getStaticPropertyById,
  loginStaticAccount,
  queryStaticProperties,
  registerStaticAccount,
  submitStaticInquiry,
  subscribeStaticNewsletter,
  triggerStaticSync,
} from './staticFallbackDb';

export interface PropertyQueryParams {
  search?: string;
  location?: string;
  status?: 'all' | ListingStatus;
  category?: 'all' | PropertyCategory;
  minPrice?: string;
  maxPrice?: string;
  bedrooms?: string;
  bathrooms?: string;
  minArea?: string;
  maxArea?: string;
  sort?: string;
  onlyNew?: boolean;
  page?: number;
  pageSize?: number;
}

export interface CreateListingPayload {
  title: string;
  location: string;
  category: PropertyCategory;
  listingStatus: ListingStatus;
  currency: 'INR' | 'USD';
  price: number;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  availability?: string;
  image?: string;
  description?: string;
}

export interface SyncResponse {
  synced: boolean;
  configured: boolean;
  providerName: string;
  fetchedCount: number;
  upsertedCount: number;
  message: string;
  error?: string;
  stats: DatabaseStats;
}

export interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'client' | 'agent' | 'admin';
    createdAt?: string;
  };
  token: string;
}

export interface InquiryPayload {
  propertyId?: string;
  inquiryType?: 'contact' | 'property_inquiry' | 'visit_request';
  fullName: string;
  email: string;
  phone?: string;
  office?: string;
  preferredDate?: string;
  preferredTime?: string;
  message: string;
}

const AUTH_TOKEN_STORAGE_KEY = 'estately_auth_token_v1';

/**
 * Tracks whether the Node `/api` backend is unavailable (e.g. static deployment on GitHub Pages).
 * Once static hosting is detected, requests resolve immediately against `staticFallbackDb`
 * without generating repeated 404 console errors.
 */
let staticModeDetected =
  typeof window !== 'undefined' &&
  window.location.hostname.toLowerCase().endsWith('.github.io');

class BackendUnavailableError extends Error {
  constructor(message = 'Backend API unavailable on static host') {
    super(message);
    this.name = 'BackendUnavailableError';
  }
}

export function getStoredAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage restrictions
  }
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getStoredAuthToken();
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleJson<T>(res: Response): Promise<T> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');

  // Static hosts (such as GitHub Pages) return text/html 404/405 for `/api/*` endpoints
  if (!isJson) {
    staticModeDetected = true;
    throw new BackendUnavailableError();
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error) message = errBody.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

async function withStaticFallback<T>(
  apiCall: () => Promise<T>,
  fallbackCall: () => T | Promise<T>,
  signal?: AbortSignal
): Promise<T> {
  if (staticModeDetected) {
    return fallbackCall();
  }
  try {
    return await apiCall();
  } catch (err) {
    if (signal?.aborted) throw err;
    if (
      err instanceof BackendUnavailableError ||
      err instanceof TypeError ||
      (err instanceof SyntaxError && err.message.includes('JSON'))
    ) {
      staticModeDetected = true;
      return fallbackCall();
    }
    throw err;
  }
}

export async function fetchProperties(
  params: PropertyQueryParams = {},
  signal?: AbortSignal
): Promise<PaginatedPropertiesResponse> {
  return withStaticFallback(
    async () => {
      const qs = new URLSearchParams();
      if (params.search) qs.set('q', params.search);
      if (params.location) qs.set('location', params.location);
      if (params.status && params.status !== 'all') qs.set('status', params.status);
      if (params.category && params.category !== 'all') qs.set('category', params.category);
      if (params.minPrice) qs.set('minPrice', params.minPrice);
      if (params.maxPrice) qs.set('maxPrice', params.maxPrice);
      if (params.bedrooms) qs.set('bedrooms', params.bedrooms);
      if (params.bathrooms) qs.set('bathrooms', params.bathrooms);
      if (params.minArea) qs.set('minArea', params.minArea);
      if (params.maxArea) qs.set('maxArea', params.maxArea);
      if (params.sort) qs.set('sort', params.sort);
      if (params.onlyNew) qs.set('onlyNew', 'true');
      if (params.page) qs.set('page', String(params.page));
      if (params.pageSize) qs.set('pageSize', String(params.pageSize));

      const query = qs.toString();
      const res = await fetch(`/api/properties${query ? `?${query}` : ''}`, { signal });
      return handleJson<PaginatedPropertiesResponse>(res);
    },
    () => queryStaticProperties(params),
    signal
  );
}

export async function fetchFeaturedBundle(signal?: AbortSignal): Promise<{
  featured: Property[];
  propertyOfTheWeek: Property | null;
  stats: DatabaseStats;
}> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/properties/featured', { signal });
      return handleJson(res);
    },
    () => getStaticFeaturedBundle(),
    signal
  );
}

export async function fetchPropertyById(
  id: string,
  signal?: AbortSignal
): Promise<{ property: Property; similar: Property[] }> {
  return withStaticFallback(
    async () => {
      const res = await fetch(`/api/properties/${encodeURIComponent(id)}`, { signal });
      return handleJson(res);
    },
    () => getStaticPropertyById(id),
    signal
  );
}

export async function fetchDatabaseStats(signal?: AbortSignal): Promise<DatabaseStats> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/stats', { signal });
      return handleJson<DatabaseStats>(res);
    },
    () => getStaticDatabaseStats(),
    signal
  );
}

export async function fetchDatabaseLocations(signal?: AbortSignal): Promise<string[]> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/locations', { signal });
      const data = await handleJson<{ locations: string[] }>(res);
      return data.locations || [];
    },
    () => getStaticLocations(),
    signal
  );
}

export async function createPropertyListing(
  payload: CreateListingPayload
): Promise<{ property: Property; stats: DatabaseStats }> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      return handleJson(res);
    },
    () => createStaticPropertyListing(payload)
  );
}

export async function triggerProviderSync(): Promise<SyncResponse> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: authHeaders(),
      });
      return handleJson<SyncResponse>(res);
    },
    () => triggerStaticSync()
  );
}

export async function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return handleJson<AuthResponse>(res);
    },
    () => registerStaticAccount(payload)
  );
}

export async function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return handleJson<AuthResponse>(res);
    },
    () => loginStaticAccount(payload)
  );
}

export async function fetchCurrentUser(): Promise<AuthResponse['user']> {
  const token = getStoredAuthToken();
  if (token?.startsWith('static-jwt:')) {
    return getStaticCurrentUser(token);
  }
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/auth/me', {
        headers: authHeaders(),
      });
      const data = await handleJson<{ user: AuthResponse['user'] }>(res);
      return data.user;
    },
    () => getStaticCurrentUser(token)
  );
}

export async function submitInquiryRequest(
  payload: InquiryPayload
): Promise<{ inquiry: { id: string } }> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      return handleJson(res);
    },
    () => submitStaticInquiry(payload)
  );
}

export async function subscribeToNewsletterApi(
  email: string
): Promise<{ ok: boolean; email: string }> {
  return withStaticFallback(
    async () => {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return handleJson(res);
    },
    () => subscribeStaticNewsletter(email)
  );
}

export function isStaticHostingMode(): boolean {
  return staticModeDetected;
}

export function subscribeToPropertyStream(handlers: {
  onConnected?: (stats: DatabaseStats) => void;
  onPropertyAdded?: (data: { property: Property; stats: DatabaseStats }) => void;
  onPropertiesSynced?: (data: SyncResponse) => void;
  onError?: () => void;
}): () => void {
  if (
    staticModeDetected ||
    typeof window === 'undefined' ||
    typeof EventSource === 'undefined'
  ) {
    return () => {};
  }

  let es: EventSource | null = null;
  let cancelled = false;

  // Probe `/api/health` first so static hosts like GitHub Pages never open a failing SSE loop
  fetch('/api/health')
    .then((res) => {
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('application/json')) {
        staticModeDetected = true;
        return;
      }
      if (cancelled) return;

      es = new EventSource('/api/stream');

      es.addEventListener('connected', (event) => {
        try {
          const payload = JSON.parse((event as MessageEvent).data);
          if (payload?.stats) handlers.onConnected?.(payload.stats);
        } catch {
          // ignore malformed payload
        }
      });

      es.addEventListener('property_added', (event) => {
        try {
          const payload = JSON.parse((event as MessageEvent).data);
          handlers.onPropertyAdded?.(payload);
        } catch {
          // ignore
        }
      });

      es.addEventListener('properties_synced', (event) => {
        try {
          const payload = JSON.parse((event as MessageEvent).data);
          handlers.onPropertiesSynced?.(payload);
        } catch {
          // ignore
        }
      });

      es.onerror = () => {
        if (staticModeDetected && es) {
          es.close();
          es = null;
          return;
        }
        handlers.onError?.();
      };
    })
    .catch(() => {
      staticModeDetected = true;
    });

  return () => {
    cancelled = true;
    if (es) {
      es.close();
      es = null;
    }
  };
}
