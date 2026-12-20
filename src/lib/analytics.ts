const PII_KEYS = new Set([
  'email',
  'phone',
  'mobile',
  'name',
  'fullname',
  'password',
  'token',
  'ip',
  'useragent',
]);

export interface AnalyticsPayload {
  path?: string;
  category?: string;
  label?: string;
  meta?: Record<string, string | number | boolean>;
}

/**
 * Sends a PII-free product analytics event to POST /api/analytics/event.
 * Never includes user identifiers, emails, phones, or auth tokens.
 */
export function trackEvent(event: string, payload: AnalyticsPayload = {}): void {
  const cleanEvent = String(event || '').trim();
  if (!cleanEvent) return;

  const safeMeta: Record<string, string | number | boolean> = {};
  if (payload.meta) {
    Object.entries(payload.meta).forEach(([k, v]) => {
      if (PII_KEYS.has(k.toLowerCase())) return;
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
        safeMeta[k] = v;
      }
    });
  }

  const body = JSON.stringify({
    event: cleanEvent,
    path: payload.path ?? (typeof window !== 'undefined' ? window.location.pathname : ''),
    category: payload.category ?? '',
    label: payload.label ?? '',
    meta: safeMeta,
  });

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/event', blob);
      return;
    }
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics must never interrupt user flows
  }
}
