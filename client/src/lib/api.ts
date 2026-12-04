import { ApiResponse, AuthResponse, Era, HomepageSettings, Region, Kingdom, War, Battle, Commander, Source } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

/**
 * Generic fetch wrapper for the Historical Atlas API.
 * Used by server components (no axios needed for SSR).
 */
async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const res = await fetch(url, {
    signal: AbortSignal.timeout(10000),
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    cache: 'no-store',
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'API request failed' }));
    throw new Error(error.message || `API error: ${res.status}`);
  }

  return res.json();
}

/**
 * Fetch wrapper for authenticated requests (client-side only).
 */
async function authFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'API request failed' }));
    throw new Error(error.message || `API error: ${res.status}`);
  }

  return res.json();
}

// ─── Auth API ───

export async function loginAdmin(username: string, password: string): Promise<ApiResponse<AuthResponse>> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Login failed' }));
    throw new Error(error.message || 'Login failed');
  }

  return res.json();
}

export async function getCurrentAdmin(): Promise<ApiResponse<AuthResponse>> {
  return authFetch<ApiResponse<AuthResponse>>('/auth/me');
}

// ─── Region API ───

export async function getRegions(): Promise<Region[]> {
  const res = await apiFetch<ApiResponse<Region[]>>('/regions');
  return res.data;
}

export async function getHomepageSettings(): Promise<HomepageSettings> {
  const res = await apiFetch<ApiResponse<HomepageSettings>>('/homepage-settings');
  return res.data;
}

export async function getRegionBySlug(slug: string): Promise<Region> {
  const res = await apiFetch<ApiResponse<Region>>(`/regions/${slug}`);
  return res.data;
}

// ─── Era API ───

export async function getEras(): Promise<Era[]> {
  const res = await apiFetch<ApiResponse<Era[]>>('/eras');
  return res.data;
}

export async function getEraBySlug(slug: string): Promise<Era> {
  const res = await apiFetch<ApiResponse<Era>>(`/eras/${slug}`);
  return res.data;
}

export async function getErasByRegion(regionId: string): Promise<Era[]> {
  const res = await apiFetch<ApiResponse<Era[]>>(`/eras/region/${regionId}`);
  return res.data;
}

// ─── Kingdom API ───

export async function getKingdomsByEra(eraId: string): Promise<Kingdom[]> {
  const res = await apiFetch<ApiResponse<Kingdom[]>>(`/kingdoms/era/${eraId}`);
  return res.data;
}

// ─── War API ───

export async function getWarsByEra(eraId: string): Promise<War[]> {
  const res = await apiFetch<ApiResponse<War[]>>(`/wars/era/${eraId}`);
  return res.data;
}

// ─── Battle API ───

export async function getBattlesByEra(eraId: string): Promise<Battle[]> {
  const res = await apiFetch<ApiResponse<Battle[]>>(`/battles/era/${eraId}`);
  return res.data;
}

export async function getKingdoms(): Promise<Kingdom[]> {
  return (await apiFetch<ApiResponse<Kingdom[]>>('/kingdoms')).data;
}
export async function getWars(): Promise<War[]> {
  return (await apiFetch<ApiResponse<War[]>>('/wars')).data;
}
export async function getBattles(): Promise<Battle[]> {
  return (await apiFetch<ApiResponse<Battle[]>>('/battles')).data;
}
export async function getCommanders(): Promise<Commander[]> {
  return (await apiFetch<ApiResponse<Commander[]>>('/commanders')).data;
}
export async function getSources(): Promise<Source[]> {
  return (await apiFetch<ApiResponse<Source[]>>('/sources')).data;
}
