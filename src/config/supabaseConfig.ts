/**
 * Supabase config helpers
 * - Purpose: Centralize access to environment variables for Supabase.
 * - Reads from Vite env first, then optional browser localStorage overrides, then safe fallbacks.
 *
 * DO NOT hardcode secrets across the app. Keep fallback here only.
 */

const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_cxL9ogzt2Suv0qStqlrJyg_Z6poxJqo';

/**
 * Safely read a value from localStorage (browser only).
 */
function readLocalStorage(key: string): string | '' {
  try {
    if (typeof window === 'undefined') return '';
    const v = window.localStorage.getItem(key);
    return v ? v : '';
  } catch {
    return '';
  }
}

/**
 * Get Supabase URL
 * - Order: VITE_SUPABASE_URL env -> localStorage SUPABASE_URL -> ''
 */
export function getSupabaseUrl(): string {
  const envUrl = (import.meta as any)?.env?.VITE_SUPABASE_URL as string | undefined;
  const lsUrl = readLocalStorage('SUPABASE_URL');
  const url = (envUrl && envUrl.trim()) || (lsUrl && lsUrl.trim()) || '';
  return url.replace(/\/*$/, ''); // strip trailing slashes
}

/**
 * Get Supabase anon key
 * - Order: VITE_SUPABASE_ANON_KEY env -> localStorage SUPABASE_ANON_KEY -> DEFAULT_SUPABASE_ANON_KEY
 */
export function getSupabaseAnonKey(): string {
  const envKey = (import.meta as any)?.env?.VITE_SUPABASE_ANON_KEY as string | undefined;
  const lsKey = readLocalStorage('SUPABASE_ANON_KEY');
  return (envKey && envKey.trim()) || (lsKey && lsKey.trim()) || DEFAULT_SUPABASE_ANON_KEY;
}
