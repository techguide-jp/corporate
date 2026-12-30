const SAFE_QUERY_KEYS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
]);

const SAFEQR_PATH = /^\/safeqr(?:\/|$)/;
const SAFEQR_SUBJECTS = new Set(['SafeQR', 'SafeQRについて', 'SafeQRのプライバシーについて']);

export function isSafeQrPage(url: {
  readonly pathname: string;
  readonly searchParams: Pick<URLSearchParams, 'get'>;
}): boolean {
  if (SAFEQR_PATH.test(url.pathname)) return true;
  if (!/^\/contact\/?$/.test(url.pathname)) return false;
  return (
    SAFEQR_SUBJECTS.has(url.searchParams.get('subject') ?? '') ||
    SAFEQR_PATH.test(url.searchParams.get('source_page') ?? '')
  );
}

export function sanitizeAnalyticsUrl(value: string): string {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (isSafeQrPage(url)) return '';
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (!SAFE_QUERY_KEYS.has(key)) url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return '';
  }
}

export function analyticsPagePath(location: string): string {
  const safe = sanitizeAnalyticsUrl(location);
  return safe ? new URL(safe).pathname : '/';
}
