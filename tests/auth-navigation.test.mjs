import test from 'node:test';
import assert from 'node:assert/strict';
import { dashboardFor, safeNext } from '../lib/auth-navigation.mjs';

test('default landing prioritizes admin access, then owned storefronts', () => {
  assert.equal(dashboardFor({ role: 'admin', hasStore: false }), '/admin');
  assert.equal(dashboardFor({ role: 'admin', hasStore: true }), '/admin');
  assert.equal(dashboardFor({ role: 'vendor', hasStore: true }), '/vendor');
  assert.equal(dashboardFor({ role: 'customer', hasStore: false }), '/account');
});

test('post-login destinations stay on the current origin', () => {
  assert.equal(safeNext(null), '/auth/landing');
  assert.equal(safeNext('/checkout?step=1#summary'), '/checkout?step=1#summary');
  for (const value of ['https://evil.example', '//evil.example', '/\\evil.example', '/\nevil.example', 'javascript:alert(1)']) {
    assert.equal(safeNext(value), '/auth/landing');
  }
});
