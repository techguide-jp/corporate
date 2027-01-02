import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lpBoostHref, lpBoostPaths } from '../data/lpboost.ts';

void test('LP Boostの紹介位置ごとにリンク先と流入識別子を固定する', () => {
  const placements = Object.keys(lpBoostPaths) as (keyof typeof lpBoostPaths)[];
  assert.equal(placements.length, 9);
  for (const placement of placements) {
    const url = new URL(lpBoostHref(placement));
    assert.equal(url.origin, 'https://lpboost.techguide.jp');
    assert.equal(url.pathname, lpBoostPaths[placement]);
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      utm_source: 'techguide',
      utm_medium: 'referral',
      utm_campaign: 'lpboost_referral',
      utm_content: placement,
    });
  }
  assert.equal(lpBoostPaths.contact_estimate, '/pricing-calculator');
});
