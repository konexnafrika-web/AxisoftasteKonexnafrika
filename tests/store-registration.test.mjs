import test from 'node:test';
import assert from 'node:assert/strict';
import { REGISTRATION_OPTIONS, registrationLabel, showOpenShop, validRegistration } from '../lib/store-registration.mjs';

test('open shop is hidden for owners, including admins and pending stores', () => {
  assert.equal(showOpenShop(null), true);
  assert.equal(showOpenShop({ role: 'customer', hasStore: false }), true);
  assert.equal(showOpenShop({ role: 'admin', hasStore: false }), true);
  assert.equal(showOpenShop({ role: 'vendor', hasStore: true }), false);
  assert.equal(showOpenShop({ role: 'admin', hasStore: true }), false);
});

test('only supported registration statuses are accepted', () => {
  assert.deepEqual(REGISTRATION_OPTIONS.map(option => option.value), ['registered', 'unregistered', 'unsure']);
  for (const option of REGISTRATION_OPTIONS) {
    assert.equal(validRegistration(option.value), true);
    assert.equal(registrationLabel(option.value), option.label);
  }
  for (const invalid of [null, '', 'verified', 'REGISTERED']) assert.equal(validRegistration(invalid), false);
  assert.equal(registrationLabel(null), 'Not provided');
});
