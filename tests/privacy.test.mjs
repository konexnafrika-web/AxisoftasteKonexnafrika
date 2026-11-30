import test from 'node:test';
import assert from 'node:assert/strict';
import { readAnalyticsChoice, analyticsAllowed } from '../lib/privacy.mjs';

test('analytics is off without a saved choice and on only for explicit allow', () => {
  assert.equal(readAnalyticsChoice({getItem: () => null}), null);
  assert.equal(readAnalyticsChoice({getItem: () => 'unexpected'}), null);
  assert.equal(readAnalyticsChoice({getItem: () => 'allow'}), 'allow');
  assert.equal(readAnalyticsChoice({getItem: () => 'deny'}), 'deny');
  assert.equal(readAnalyticsChoice({getItem: () => { throw new Error('blocked'); }}), 'deny');
  for (const choice of [null, 'deny', 'unexpected']) assert.equal(analyticsAllowed(choice, {}), false);
  assert.equal(analyticsAllowed('allow', {}), true);
});
test('privacy signals override a stored allow', () => {
  assert.equal(analyticsAllowed('allow', { globalPrivacyControl: true }), false);
  assert.equal(analyticsAllowed('allow', { doNotTrack: '1' }), false);
  assert.equal(analyticsAllowed('allow', { windowDoNotTrack: '1' }), false);
});
