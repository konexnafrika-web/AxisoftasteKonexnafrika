import test from 'node:test';
import assert from 'node:assert/strict';
import { verificationDetails, reviewStatusLabel } from '../lib/business-verification.mjs';
const valid = { applicantName:'Ada Example', relationship:'owner', startedYear:'2020', evidenceDescription:'Please check our public business website', evidenceUrl:'https://example.com', attested:'on' };

test('validates applicant, operating year, attestations, and evidence references', () => {
  assert.equal(verificationDetails(valid).started_year, 2020);
  assert.ok(verificationDetails({...valid, relationship:'authorized_representative', evidenceUrl:''}));
  for (const change of [{applicantName:''},{relationship:'other'},{startedYear:'9999'},{startedYear:'1899'},{evidenceDescription:'short'},{evidenceUrl:'javascript:alert(1)'},{evidenceUrl:'https://user:pass@example.com'},{attested:''}]) {
    assert.equal(verificationDetails({...valid,...change}), null);
  }
});
test('review status is presented without a misleading verified badge', () => {
  assert.equal(reviewStatusLabel('reviewed'), 'Review completed');
  assert.equal(reviewStatusLabel('info_requested'), 'More information requested');
  assert.equal(reviewStatusLabel(null), 'Not submitted');
});
