// Read-only checks against a running site. These do not create users or orders.
// Set SMOKE_BASE_URL explicitly, for example to the public production origin.
import test from 'node:test';
import assert from 'node:assert/strict';

const value = process.env.SMOKE_BASE_URL;
if (!value) throw new Error('Set SMOKE_BASE_URL to the site origin before running smoke tests.');
const base = new URL(value);
if (base.username || base.password || base.search || base.hash || base.pathname !== '/' ||
    (base.protocol !== 'https:' && !(base.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(base.hostname)))) {
  throw new Error('SMOKE_BASE_URL must be an HTTPS origin (HTTP is allowed only on localhost).');
}

async function request(path, options = {}) {
  return fetch(new URL(path, base), { ...options, redirect: 'manual', signal: AbortSignal.timeout(15000) });
}

test('public pages render without deployment authentication', async () => {
  for (const [path, text] of [['/', 'Welcome To Konexn Afrika'], ['/businesses', 'Find African Businesses'], ['/login', 'Welcome Back']]) {
    const response = await request(path);
    assert.equal(response.status, 200, `${path}: expected a public page`);
    assert.match(await response.text(), new RegExp(text, 'i'), `${path}: expected marketplace content`);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  }
});

test('anonymous dashboard requests stay on the public site and require login', async () => {
  for (const path of ['/account', '/vendor', '/admin']) {
    const response = await request(path);
    assert.ok([302, 303, 307, 308].includes(response.status), `${path}: expected a login redirect, got ${response.status}`);
    const location = response.headers.get('location');
    assert.ok(location, `${path}: missing location`);
    const destination = new URL(location, base);
    assert.equal(destination.origin, base.origin, `${path}: redirect left site origin`);
    assert.equal(destination.pathname, '/login', `${path}: did not redirect to app login`);
  }
});

test('anonymous checkout is rejected without creating an order', async () => {
  const response = await request('/api/checkout', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ method: 'request', items: [] }),
  });
  assert.equal(response.status, 401);
});

// This direct writer is public at the network layer but must reject requests
// without a valid production Vercel identity. These attempts create no visits.
test('private visit writer rejects unauthenticated requests', { skip: !process.env.SMOKE_VISIT_WRITER_URL }, async () => {
  const endpoint = process.env.SMOKE_VISIT_WRITER_URL;
  for (const authorization of [undefined, 'Bearer invalid-token']) {
    const headers = { 'content-type': 'application/json' };
    if (authorization) headers.authorization = authorization;
    const response = await fetch(endpoint, { method: 'POST', headers,
      body: JSON.stringify({ page: 'home', ip: '203.0.113.1', user: null }),
      signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 401, 'unauthorized writer must be rejected');
  }
});

test('open shop requires login and preserves the storefront destination', async () => {
  const response = await request('/submit-listing');
  assert.ok([302, 303, 307, 308].includes(response.status));
  const destination = new URL(response.headers.get('location'), base);
  assert.equal(destination.origin, base.origin);
  assert.equal(destination.pathname, '/login');
  assert.equal(destination.searchParams.get('next'), '/submit-listing');
});
