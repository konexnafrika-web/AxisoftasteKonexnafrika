import test from 'node:test';
import assert from 'node:assert/strict';
import { WELCOME_HEADING, nextTypewriterStep, typewriterDelay } from '../lib/typewriter.mjs';

test('types the full heading one character at a time, pauses, and deletes it', () => {
  let step = { length: 0, deleting: false };
  for (let i = 1; i <= WELCOME_HEADING.length; i++) {
    step = nextTypewriterStep(step, WELCOME_HEADING.length);
    assert.equal(step.length, i);
    assert.equal(step.deleting, false);
  }
  assert.equal(typewriterDelay(step, WELCOME_HEADING.length), 2000);
  step = nextTypewriterStep(step, WELCOME_HEADING.length);
  assert.equal(step.deleting, true);
  for (let i = WELCOME_HEADING.length - 1; i >= 0; i--) {
    step = nextTypewriterStep(step, WELCOME_HEADING.length);
    assert.equal(step.length, i);
  }
  assert.equal(typewriterDelay(step, WELCOME_HEADING.length), 700);
  assert.deepEqual(nextTypewriterStep(step, WELCOME_HEADING.length), { length: 0, deleting: false });
});
