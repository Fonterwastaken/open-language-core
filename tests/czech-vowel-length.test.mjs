import test from 'node:test';
import assert from 'node:assert/strict';
import { scaffold, inspect } from '../sdk/pack.mjs';

// OpenQuota/Codex offers this original synthetic example under CC BY 4.0
// to the extent it controls the rights. The pack remains an unreviewed draft.
// Czech být (to be) contrasts with byt (apartment) in vowel length.
// These tests cover fixture structure only, with no linguistic certification.
const example = {
  id: 'cs-vowel-length',
  targetLanguage: 'cs',
  script: 'Latn',
  form: 'být',
  gloss: 'to be',
  author: 'OpenQuota/Codex',
};

function draft() {
  const pack = scaffold(example);
  pack.exercises[0].errorPatterns = [{
    id: 'short-vowel',
    answers: ['byt'],
    feedback: 'Use long ý in the infinitive být.',
  }];
  return pack;
}

test('Czech recall preserves the long vowel alongside a short-vowel error', () => {
  const pack = draft();
  const exercise = pack.exercises[0];
  assert.equal(inspect(pack).reviewStatus, 'draft');
  assert.equal(pack.units[0].form, 'být');
  assert.deepEqual(exercise.answers, ['být']);
  assert.deepEqual(exercise.errorPatterns[0].answers, ['byt']);
});

test('a Czech diagnostic cannot mark the accepted spelling as an error', () => {
  const pack = draft();
  // Adding the long-vowel form makes the diagnostic contradict the answer key.
  pack.exercises[0].errorPatterns[0].answers.push('být');
  assert.throws(() => inspect(pack), { message: 'Invalid error answer' });
});
