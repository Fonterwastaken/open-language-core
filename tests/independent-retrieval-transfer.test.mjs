import assert from 'node:assert/strict';
import {test} from 'node:test';
import {scaffold} from '../sdk/pack.mjs';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {
  assessmentCandidates, chooseNext, DAY, demonstrated, evaluateDetailed, POLICY_VERSION, replay
} from '../dist/packages/learning-runtime/src/index.js';
import {classifyResponse} from '../dist/packages/learning-runtime/src/knowledge.js';
import {emptyTransfer, transferEvidence} from '../dist/packages/learning-runtime/src/transfer.js';

const start = Date.UTC(2026, 0, 15, 12);
const seed = scaffold({
  id: 'retrieval-transfer-es', targetLanguage: 'es', script: 'Latn',
  form: 'mesa', gloss: 'table', author: 'Open Language Core test contributor'
});
const provenance = {...seed.provenance, license: 'Apache-2.0'};
const skill = seed.competencies[0].id;
const firstRecall = {...seed.exercises[0], contextId: 'vocabulary-card', provenance};
const secondRecall = {
  ...firstRecall, id: 'word.1.recall-2', contextId: 'furniture-label',
  prompt: 'Write the Spanish noun for a piece of furniture with a flat top and legs.'
};
const recognition = {
  ...firstRecall, id: 'word.1.choice', type: 'recognize', guidedStage: 'recognize',
  contextId: 'multiple-choice', prompt: 'Which word means table?', choices: ['silla', 'mesa']
};
const assessment = {
  ...firstRecall, id: 'word.1.cafe', type: 'construct', partition: 'assessment',
  contextId: 'cafe-order', prompt: 'Type a sentence telling a server that there is a cup on the table.',
  answers: ['Hay una taza en la mesa.'], hint: 'Write a complete sentence.',
  explanation: 'State the location of the cup in a full sentence.'
};
const pack = validatePack({
  ...seed, provenance, units: seed.units.map(unit => ({...unit, provenance})),
  exercises: [firstRecall, secondRecall, recognition, assessment]
});

function attempt(exercise, response, at, hintsUsed = 0) {
  return {
    id: exercise.id + ':' + at, packId: pack.id, packVersion: pack.version,
    exerciseId: exercise.id, at, hintsUsed, durationMs: 1250, policyVersion: POLICY_VERSION,
    responseForm: classifyResponse(pack, exercise, response),
    ...evaluateDetailed(pack, exercise, response)
  };
}

test('cue-assisted choices show recognition without independent retrieval or transfer', () => {
  const match = attempt(recognition, 'mesa', start);
  const miss = attempt(recognition, 'silla', start + 1);
  assert.equal(match.correct, true);
  assert.equal(miss.correct, false);
  assert.equal(match.observedModality, 'recognition');
  assert.equal(match.responseForm, 'choice');

  const state = replay(pack, [match, miss]);
  assert.equal(state[skill].assistedCorrect, 1);
  assert.equal(state[skill].incorrect, 1);
  assert.equal(state[skill].unassistedCorrect, 0);
  assert.equal(state[skill].memory.lastReviewAt, null);
  assert.equal(state[skill].knowledge.written, undefined);
  assert.equal(demonstrated(state[skill]), false);
  assert.deepEqual(state[skill].transfer.contexts, []);
  assert.deepEqual(assessmentCandidates(pack, state, start + DAY), []);
});

test('two unaided written recall cues unlock assessment without awarding transfer', () => {
  const initial = replay(pack, []);
  const first = chooseNext(pack, initial, start);
  assert.equal(first?.id, firstRecall.id);
  const miss = attempt(first, 'silla', start);
  assert.equal(miss.correct, false);
  assert.equal(replay(pack, [miss])[skill].knowledge.written.latestCorrect, false);

  const firstMatch = attempt(first, 'mesa', start);
  assert.equal(firstMatch.correct, true);
  assert.equal(firstMatch.observedModality, 'recall');
  assert.equal(firstMatch.responseForm, 'other');
  const afterFirst = replay(pack, [firstMatch]);
  assert.deepEqual(assessmentCandidates(pack, afterFirst, start + DAY), []);

  const second = chooseNext(pack, afterFirst, start + 60_000, [first.id]);
  assert.equal(second?.id, secondRecall.id);
  const secondMatch = attempt(second, 'mesa', start + 60_000);
  const state = replay(pack, [firstMatch, secondMatch]);
  assert.equal(state[skill].unassistedCorrect, 2);
  assert.deepEqual(state[skill].knowledge.written.distinct, [firstRecall.id, secondRecall.id]);
  assert.equal(demonstrated(state[skill]), true);
  assert.deepEqual(state[skill].transfer.contexts, []);
  assert.deepEqual(assessmentCandidates(pack, state, start + 60_000 + DAY, true).map(e => e.id), [assessment.id]);
});

test('an unseen typed utterance earns transfer only when correctly produced without help', () => {
  const trained = [attempt(firstRecall, 'mesa', start), attempt(secondRecall, 'mesa', start + 60_000)];
  const at = trained[1].at + DAY;
  const match = attempt(assessment, 'Hay una taza en la mesa.', at);
  assert.equal(match.correct, true);
  assert.equal(match.observedModality, 'writing');
  const transferred = replay(pack, [...trained, match])[skill];
  assert.equal(transferred.unassistedCorrect, 2);
  assert.deepEqual(transferred.transfer.contexts, [assessment.contextId]);
  assert.deepEqual(transferred.transfer.delayedContexts, [assessment.contextId]);

  const assisted = attempt(assessment, 'Hay una taza en la mesa.', at, 1);
  assert.equal(assisted.correct, true);
  const aided = replay(pack, [...trained, assisted])[skill];
  assert.equal(aided.assistedCorrect, 1);
  assert.deepEqual(aided.transfer.contexts, []);
  assert.deepEqual(aided.transfer.delayedContexts, []);

  const miss = attempt(assessment, 'Hay una taza debajo de la mesa.', at);
  assert.equal(miss.correct, false);
  const failed = replay(pack, [...trained, miss])[skill];
  assert.equal(failed.transfer.failedProbes, 1);
  assert.equal(failed.transferRepair, true);
  assert.deepEqual(failed.transfer.contexts, []);
  const repeated = replay(pack, [...trained, miss, attempt(assessment, 'Hay una taza en la mesa.', at + 1)]);
  assert.deepEqual(repeated[skill].transfer.contexts, []);
  assert.deepEqual(assessmentCandidates(pack, repeated, at + 1), []);
});

test('transferEvidence separates practiced, assisted, and novel assessment contexts', () => {
  const practice = transferEvidence(emptyTransfer(), 'seen', 'practice', true, false, start, 1);
  const seen = transferEvidence(practice, 'seen', 'assessment', true, false, start + DAY, 1);
  const aided = transferEvidence(seen, 'helped', 'assessment', true, true, start + DAY, 1);
  const repeated = transferEvidence(aided, 'helped', 'assessment', true, false, start + DAY + 1, 1);
  assert.deepEqual(repeated.contexts, []);
  assert.deepEqual(repeated.delayedContexts, []);

  const immediate = transferEvidence(practice, 'early', 'assessment', true, false, start + DAY - 1, 1);
  assert.deepEqual(immediate.contexts, ['early']);
  assert.deepEqual(immediate.delayedContexts, []);
  const delayed = transferEvidence(repeated, 'new', 'assessment', true, false, start + DAY, 1);
  assert.deepEqual(delayed.contexts, ['new']);
  assert.deepEqual(delayed.delayedContexts, ['new']);
});
