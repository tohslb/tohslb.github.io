import { supabaseUrl } from './supabase';

export interface RobloxProfile {
  found: boolean;
  userId?: number;
  username?: string;
  displayName?: string;
  avatarUrl?: string | null;
  profileUrl?: string;
}

const FALLBACK_FUNCTIONS_BASE = 'https://flpbmbaauqwqcypnfcqb.supabase.co';
const profileCache = new Map<string, RobloxProfile>();

export function getRobloxFallbackUrl(username: string): string {
  return `https://www.roblox.com/search/users?keyword=${encodeURIComponent(
    username.replace(/^@+/, '')
  )}`;
}

export async function fetchRobloxProfile(
  username: string,
  signal?: AbortSignal
): Promise<RobloxProfile> {
  const clean = username.trim().replace(/^@+/, '');
  const key = clean.toLowerCase();

  if (!clean) {
    return { found: false };
  }

  const cached = profileCache.get(key);
  if (cached) {
    return cached;
  }

  const baseUrl = (supabaseUrl || FALLBACK_FUNCTIONS_BASE).replace(/\/+$/, '');
  const endpoint = `${baseUrl}/functions/v1/roblox-profile?username=${encodeURIComponent(
    clean
  )}`;

  try {
    const res = await fetch(endpoint, {
      method: 'GET',
      signal,
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      return { found: false };
    }

    const data = (await res.json()) as RobloxProfile;
    if (data && typeof data.found === 'boolean') {
      profileCache.set(key, data);
      return data;
    }
    return { found: false };
  } catch {
    return { found: false };
  }
}
