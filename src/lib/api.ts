const TOKEN_KEY = 'pa_auth_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

// Phase 18: a referral code captured from an instructor storefront link
// (see ReferralCapture in App.tsx), valid for 30 days. Read at the moment
// of checkout/booking so an old, abandoned code never silently reattaches
// itself to an unrelated later purchase.
const REFERRAL_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function getActiveReferralCode(): string | undefined {
  try {
    const code = localStorage.getItem('pa_referral_code');
    const at = Number(localStorage.getItem('pa_referral_code_at') || 0);
    if (code && at && Date.now() - at < REFERRAL_TTL_MS) return code;
  } catch {
    // ignore storage errors
  }
  return undefined;
}

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || `خطای سرور (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}
