import test from 'node:test';
import assert from 'node:assert/strict';
import {selectOwnedStore,selectVendorSection,vendorUrl} from '../lib/vendor-navigation.mjs';

test('only an owned store can be selected; an invalid id falls back safely', () => {
  const stores=[{id:'first',name:'One'},{id:'second',name:'Two'}];
  assert.equal(selectOwnedStore(stores,'second'),stores[1]);
  assert.equal(selectOwnedStore(stores,'not-owned'),stores[0]);
  assert.equal(selectOwnedStore([], 'not-owned'),null);
  assert.equal(selectOwnedStore(stores, ['second']),stores[0]);
});
test('section and store links retain a valid selection', () => {
  assert.equal(selectVendorSection('messages'),'messages');
  assert.equal(selectVendorSection('unknown'),'overview');
  assert.equal(selectVendorSection(['orders']),'overview');
  assert.equal(vendorUrl('store-1','orders'),'/vendor?store=store-1&section=orders');
  assert.equal(vendorUrl('store-1'),'/vendor?store=store-1');
  assert.equal(vendorUrl(null),'/vendor');
});
