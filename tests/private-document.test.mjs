import test from 'node:test';
import assert from 'node:assert/strict';
import {documentType, documentExtension, MAX_DOCUMENT_BYTES} from '../lib/private-document.mjs';

test('recognizes only supported file signatures', () => {
  for (const [hex,type] of [
    ['255044462d312e37','application/pdf'], ['ffd8ffe000','image/jpeg'],
    ['89504e470d0a1a0a','image/png'], ['524946460000000057454250','image/webp'],
  ]) assert.equal(documentType(Buffer.from(hex,'hex')),type);
  assert.equal(documentType(Buffer.from('hello')),null);
  assert.equal(documentType(Buffer.from('524946460000000041424344','hex')),null);
  assert.equal(documentExtension('application/pdf'),'pdf');
  assert.equal(documentExtension('text/html'),undefined);
  assert.equal(MAX_DOCUMENT_BYTES,2097152);
});
