import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldNoIndex } from '../lib/indexing.mjs';

test('preview hosts are noindex even for public pages', () => {
  assert.equal(shouldNoIndex('preview.vercel.app', '/'), true);
  assert.equal(shouldNoIndex('example.com', '/businesses'), true);
});
test('public production content can be indexed', () => {
  assert.equal(shouldNoIndex('konexnafrika.com', '/'), false);
  assert.equal(shouldNoIndex('www.konexnafrika.com', '/b/sample'), false);
});
test('private and incomplete routes remain noindex on production', () => {
  for (const path of ['/admin', '/account', '/account/settings', '/vendor', '/checkout', '/login', '/signup', '/submit-listing', '/api/analytics', '/forums', '/how-to-create-listing-that-gets-traffic']) assert.equal(shouldNoIndex('konexnafrika.com', path), true, path);
  assert.equal(shouldNoIndex('konexnafrika.com', '/accounting'), false);
});
