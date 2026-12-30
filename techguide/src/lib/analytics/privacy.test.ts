import assert from 'node:assert/strict';
import test from 'node:test';
import { analyticsPagePath, isSafeQrPage, sanitizeAnalyticsUrl } from './privacy.ts';

void test('SafeQR pages and dedicated support links are excluded even as referrers', () => {
  for (const path of [
    '/safeqr',
    '/safeqr/privacy/#local',
    '/contact/?category=other&subject=SafeQR',
    '/contact/?subject=SafeQRについて',
    '/contact?subject=SafeQRのプライバシーについて',
    '/contact/?source_page=%2Fsafeqr%2Fprivacy%2F',
  ]) {
    const url = new URL(path, 'https://techguide.jp');
    assert.equal(isSafeQrPage(url), true, path);
    assert.equal(sanitizeAnalyticsUrl(url.href), '', path);
  }
});

void test('normal pages and other contact routes retain analytics', () => {
  for (const path of [
    '/',
    '/safeqrx/',
    '/contact/',
    '/contact/?subject=SafeQRx',
    '/?subject=SafeQR',
    '/contact/?source_page=/safeqrx/',
  ]) {
    assert.equal(isSafeQrPage(new URL(path, 'https://techguide.jp')), false, path);
  }
});

void test('contact prefills and fragments are excluded while campaign context is retained', () => {
  assert.equal(
    sanitizeAnalyticsUrl(
      'https://techguide.jp/contact/?category=ai&subject=private&message=secret&email=x&token=y&utm_source=article#private',
    ),
    'https://techguide.jp/contact/?utm_source=article',
  );
  assert.equal(analyticsPagePath('https://techguide.jp/contact/?message=secret'), '/contact/');
});
void test('invalid and empty referrers do not leak their input', () => {
  assert.equal(sanitizeAnalyticsUrl('secret'), '');
  assert.equal(sanitizeAnalyticsUrl(''), '');
});
