import test from 'node:test';
import assert from 'node:assert/strict';
import { readAnalyticsChoice, analyticsAllowed, analyticsPage } from '../lib/privacy.mjs';

test('anonymous aggregate analytics preserves saved refusals and waits for storage', () => {
  assert.equal(readAnalyticsChoice({getItem: () => null}), null);
  assert.equal(readAnalyticsChoice({getItem: () => 'unexpected'}), null);
  assert.equal(readAnalyticsChoice({getItem: () => 'allow'}), 'allow');
  assert.equal(readAnalyticsChoice({getItem: () => 'deny'}), 'deny');
  assert.equal(readAnalyticsChoice({getItem: () => { throw new Error('blocked'); }}), 'deny');
  assert.equal(analyticsAllowed(undefined, {}), false);
  assert.equal(analyticsAllowed('deny', {}), false);
  assert.equal(analyticsAllowed(null, {}), true);
  assert.equal(analyticsAllowed('allow', {}), true);
});
test('privacy signals override default and saved allow', () => {
  for (const choice of [null, 'allow']) {
    assert.equal(analyticsAllowed(choice, { globalPrivacyControl: true }), false);
    assert.equal(analyticsAllowed(choice, { doNotTrack: '1' }), false);
    assert.equal(analyticsAllowed(choice, { windowDoNotTrack: '1' }), false);
  }
});
test('all route categories omit individual paths and sensitive details', () => {
  assert.equal(analyticsPage('/'), 'home');
  assert.equal(analyticsPage('/businesses'), 'businesses');
  assert.equal(analyticsPage('/b/example'), 'storefront');
  for (const path of ['/account', '/admin', '/checkout', '/auth/callback', '/anything/private-id']) assert.equal(analyticsPage(path), 'other');
});
