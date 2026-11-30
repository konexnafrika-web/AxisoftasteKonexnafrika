import test from 'node:test';
import assert from 'node:assert/strict';
import { trustedVisitorIp } from '../lib/visitor-log.mjs';

test('accepts only a single valid Vercel IP in the production environment', () => {
  const headers = value => new Headers(value === null ? {} : {'x-vercel-forwarded-for':value});
  assert.equal(trustedVisitorIp(headers('203.0.113.42'), 'production'), '203.0.113.42');
  assert.equal(trustedVisitorIp(headers('2001:db8::1'), 'production'), '2001:db8::1');
  for (const val of [null, 'garbage', '203.0.113.42, 203.0.113.43', '10.1.2.3/8', '127.0.0.1:80']) assert.equal(trustedVisitorIp(headers(val), 'production'), null);
  assert.equal(trustedVisitorIp(headers('203.0.113.42'), 'preview'), null);
  assert.equal(trustedVisitorIp(headers('203.0.113.42'), undefined), null);
});
